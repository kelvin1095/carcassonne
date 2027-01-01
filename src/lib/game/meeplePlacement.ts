import type { ExpansionId } from '#lib/types/game.ts';
import type {
    AvailableMeepleType,
    Meeple,
    MeeplePlacementOptions,
    MeepleType,
} from '#lib/types/meeple.ts';
import type { FeatureType } from '#lib/types/tiles.ts';
import type { MeeplePlacementTarget, PlacedTile } from '#lib/types/tiles.ts';
import type { Player } from '#lib/types/player.ts';
import type { TowerState } from '#lib/types/game.ts';
import { getAllFeatureComponents, getPlacedFeatures } from '#lib/game/feature.ts';
import { getTileFeatures } from '#lib/game/placement.ts';
import { canPlaceMeepleOnFeatureType } from '#lib/game/expansionRules.ts';
import { getOccupiedTileCells } from '#lib/game/placement.ts';
import { isCellInTowerRange } from '#lib/game/tower.ts';
import { TOWER_HEIGHT_LIMIT } from '#lib/game/config.ts';
import { meepleDefinitions } from '#lib/data/meeples.ts';

export interface MeeplePlacementChoice {
    target: MeeplePlacementTarget;
    options: MeeplePlacementOptions;
}

/** Resolves the display orientation for a Meeple placement. */
export function getMeeplePlacementState(type: MeepleType, featureType: FeatureType | null) {
    const definition = meepleDefinitions[type];
    return {
        state:
            (featureType
                ? definition.defaultPlacementStatesByFeatureType?.[featureType]
                : undefined) ?? definition.defaultPlacementState,
    };
}

/** Checks whether a meeple type is allowed for an expansion and feature type. */
function canPlaceMeepleType(
    type: MeepleType,
    featureType: FeatureType,
    selectedExpansionIds: readonly ExpansionId[],
): boolean {
    const definition = meepleDefinitions[type];
    if (definition.expansionId && !selectedExpansionIds.includes(definition.expansionId)) {
        return false;
    }
    return definition.placeableFeatureTypes.includes(featureType);
}

/** Builds the primary and additional meeple choices for a feature. */
export function getMeeplePlacementOptions(
    availableMeeples: Meeple[],
    featureType: FeatureType,
    selectedExpansionIds: readonly ExpansionId[],
    occupied = false,
): MeeplePlacementOptions {
    const getAvailableTypes = (types: MeepleType[]): AvailableMeepleType[] =>
        types.flatMap((type) => {
            if (!canPlaceMeepleType(type, featureType, selectedExpansionIds)) return [];
            if (occupied && !meepleDefinitions[type].canShareOccupiedFeature) return [];
            const count = availableMeeples.filter((meeple) => meeple.type === type).length;
            return count > 0 ? [{ type, count }] : [];
        });

    const meepleTypes = Object.keys(meepleDefinitions) as MeepleType[];
    const primary = getAvailableTypes(
        meepleTypes.filter((type) => meepleDefinitions[type].placementCategory === 'primary'),
    );
    const hasPigFarmer = primary.some(({ type }) => meepleDefinitions[type].canBePigFarmer);
    const hasBuilderFollower = primary.some(
        ({ type }) => meepleDefinitions[type].canBeBuilderFollower,
    );
    return {
        primary,
        additional:
            occupied || primary.length > 0
                ? getAvailableTypes(
                      meepleTypes.filter(
                          (type) =>
                              meepleDefinitions[type].placementCategory === 'additional' &&
                              (type !== 'pig' || hasPigFarmer) &&
                              (type !== 'builder' || hasBuilderFollower),
                      ),
                  )
                : [],
    };
}

/** Resolves one valid primary meeple and optional additional meeples. */
export function resolveMeeplePlacement(
    meepleTypes: MeepleType[],
    options: MeeplePlacementOptions,
    availableMeeples: Meeple[],
): Meeple[] | null {
    if (meepleTypes.length === 0 || new Set(meepleTypes).size !== meepleTypes.length) {
        return null;
    }

    const primaryTypes = new Set(options.primary.map(({ type }) => type));
    const additionalTypes = new Set(options.additional.map(({ type }) => type));
    const selectedPrimaryTypes = meepleTypes.filter((type) => primaryTypes.has(type));
    if (
        selectedPrimaryTypes.length !== 1 ||
        meepleTypes.some((type) => !primaryTypes.has(type) && !additionalTypes.has(type))
    ) {
        return null;
    }

    const meeples = meepleTypes.map((type) =>
        availableMeeples.find((meeple) => meeple.type === type),
    );
    if (meeples.some((meeple) => !meeple)) return null;
    if (
        meepleTypes.includes('builder') &&
        !meepleTypes.some((type) => meepleDefinitions[type].canBeBuilderFollower)
    ) {
        return null;
    }

    return meeples.filter((meeple): meeple is Meeple => meeple !== undefined);
}

/** Applies a validated Meeple set to a pending tile and target feature. */
export function applyMeeplePlacement({
    placedTiles,
    pendingTile,
    target,
    selectedMeeples,
    farmer,
    replaceExistingPlacement = false,
}: {
    placedTiles: readonly PlacedTile[];
    pendingTile: PlacedTile;
    target: MeeplePlacementTarget;
    selectedMeeples: readonly Meeple[];
    farmer: Meeple | undefined;
    replaceExistingPlacement?: boolean;
}): PlacedTile[] {
    const feature = getTileFeatures(pendingTile.tile).find(({ id }) => id === target.featureId);

    return placedTiles.map((tile) =>
        tile.x === target.tileX && tile.y === target.tileY
            ? {
                  ...tile,
                  meeplePlacements: [
                      ...tile.meeplePlacements.filter(
                          (placement) =>
                              !replaceExistingPlacement ||
                              placement.featureId !== target.featureId ||
                              placement.cellX !== target.cellX ||
                              placement.cellY !== target.cellY,
                      ),
                      ...selectedMeeples.map(({ id, type }) => ({
                          meepleId: id,
                          featureId: target.featureId,
                          cellX: target.cellX,
                          cellY: target.cellY,
                          ...(type === 'pig' ? { attachedMeepleId: farmer?.id } : {}),
                          ...(getMeeplePlacementState(type, feature?.type ?? null).state === 'lying'
                              ? { state: 'lying' as const }
                              : {}),
                      })),
                  ],
              }
            : tile,
    );
}

/** Returns Meeples still available to a player after board and Builder reservations. */
export function getAvailableMeeplesForPlacement(
    player: Player,
    placedTiles: PlacedTile[],
    reservedMeepleIds: readonly string[] = [],
): Meeple[] {
    const usedMeepleIds = new Set(
        placedTiles.flatMap((tile) => tile.meeplePlacements.map(({ meepleId }) => meepleId)),
    );
    const reservedIds = new Set(reservedMeepleIds);
    return player.meeples.filter(({ id }) => !usedMeepleIds.has(id) && !reservedIds.has(id));
}

/** Calculates every legal board target and the Meeple choices available there. */
export function calculateMeeplePlacementChoices({
    placedTiles,
    pendingTile,
    currentPlayer,
    selectedExpansionIds,
    reservedMeepleIds = [],
    towers = [],
}: {
    placedTiles: PlacedTile[];
    pendingTile: PlacedTile;
    currentPlayer: Player;
    selectedExpansionIds: readonly ExpansionId[];
    reservedMeepleIds?: readonly string[];
    towers?: readonly TowerState[];
}): MeeplePlacementChoice[] {
    const availableMeeples = getAvailableMeeplesForPlacement(
        currentPlayer,
        placedTiles,
        reservedMeepleIds,
    );
    const hoardCells = new Set(
        placedTiles
            .flatMap(getPlacedFeatures)
            .flatMap(({ feature, x, y }) => (feature.type === 'dragonHoard' ? [`${x},${y}`] : [])),
    );
    const isPortal = pendingTile.tile.effect === 'magicPortal';
    const choices: MeeplePlacementChoice[] = [];

    if (selectedExpansionIds.includes('towers-and-thieves')) {
        const pendingCells = getOccupiedTileCells(pendingTile);
        const count = availableMeeples.filter(({ type }) => type === 'regular').length;

        for (const tower of towers) {
            const towerKey = `${tower.tileX},${tower.tileY}:${tower.featureId}`;
            if (
                count === 0 ||
                tower.height <= 0 ||
                tower.height > TOWER_HEIGHT_LIMIT ||
                !pendingCells.some((cell) => isCellInTowerRange(tower, cell))
            ) {
                continue;
            }
            choices.push({
                target: {
                    tileX: tower.tileX,
                    tileY: tower.tileY,
                    cellX: tower.cellX,
                    cellY: tower.cellY,
                    featureId: tower.featureId,
                },
                options: {
                    primary: [{ type: 'regular', count }],
                    additional: [],
                },
            });
        }
    }

    for (const component of getAllFeatureComponents(placedTiles)) {
        if (!['city', 'road', 'field', 'monastery'].includes(component.type)) continue;
        if (!canPlaceMeepleOnFeatureType(selectedExpansionIds, component.type)) continue;

        const featureIsOccupied = component.features.some(({ tile, feature }) =>
            tile.meeplePlacements.some((placement) => placement.featureId === feature.id),
        );
        const options = getMeeplePlacementOptions(
            availableMeeples,
            component.type,
            selectedExpansionIds,
            featureIsOccupied,
        );
        if (options.primary.length === 0) continue;

        for (const { tile, feature, x, y } of component.features) {
            const isPendingTile = tile.x === pendingTile.x && tile.y === pendingTile.y;
            if (
                !isPendingTile &&
                (!isPortal || (component.type !== 'field' && component.complete))
            ) {
                continue;
            }
            if (hoardCells.has(`${x},${y}`)) continue;

            choices.push({
                target: {
                    tileX: tile.x,
                    tileY: tile.y,
                    cellX: x,
                    cellY: y,
                    featureId: feature.id,
                },
                options,
            });
        }
    }

    return choices;
}

/** Resolves a complete placement target to one legal Meeple choice. */
export function getMeeplePlacementChoice(
    target: MeeplePlacementTarget,
    choices: MeeplePlacementChoice[],
): MeeplePlacementChoice | undefined {
    return choices.find(
        ({ target: choiceTarget }) =>
            choiceTarget.tileX === target.tileX &&
            choiceTarget.tileY === target.tileY &&
            choiceTarget.cellX === target.cellX &&
            choiceTarget.cellY === target.cellY &&
            choiceTarget.featureId === target.featureId,
    );
}
