import type { ExpansionId, TowerState } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { getPlacedFeatures } from '#lib/game/feature.ts';
import { getMeepleOwner } from '#lib/game/fairy.ts';
import { TOWER_FLOOR_LIMIT, TOWER_HEIGHT_LIMIT, WATCHMAN_BASE_POINTS } from '#lib/game/config.ts';

export interface TowerPlacementResult {
    floorTokensRemaining: number;
    towers: TowerState[];
    floorsAdded?: number;
    requiresSelection?: boolean;
}

export interface ThiefWatchmanResult {
    players: Player[];
    placedTiles: PlacedTile[];
    towers: TowerState[];
    fairyMeepleId: string | null;
    scoredTowerCells: { x: number; y: number }[];
}

/** Returns the stable board identity for a tower feature. */
export function getTowerKey(tower: TowerState): string {
    return `${tower.tileX},${tower.tileY}:${tower.featureId}`;
}

/** Synchronizes tower Watchman IDs with the authoritative board placements. */
export function syncTowerMeepleOccupancy(
    towers: readonly TowerState[],
    placedTiles: readonly PlacedTile[],
): TowerState[] {
    return towers.map((tower) => {
        const placement = placedTiles
            .find((tile) => tile.x === tower.tileX && tile.y === tower.tileY)
            ?.meeplePlacements.find(
                ({ featureId, cellX, cellY }) =>
                    featureId === tower.featureId && cellX === tower.cellX && cellY === tower.cellY,
            );
        return placement
            ? { ...tower, meepleId: placement.meepleId }
            : { ...tower, meepleId: undefined };
    });
}

/** Calculates the end-game points awarded for each remaining Watchman. */
export function calculateEndGameWatchmanPoints(scorecardTile: PlacedTile['tile'] | null): number {
    const effect = scorecardTile?.effect;
    return WATCHMAN_BASE_POINTS + (typeof effect === 'object' ? effect.watchmanPoints : 0);
}

/** Checks whether any placed tower feature currently contains a Watchman. */
export function hasTowerWatchmen({
    towers,
    placedTiles,
}: {
    towers: readonly TowerState[];
    placedTiles: readonly PlacedTile[];
}): boolean {
    const towerKeys = new Set(
        towers.map(({ tileX, tileY, featureId }) => `${tileX},${tileY}:${featureId}`),
    );
    return placedTiles.some((tile) =>
        tile.meeplePlacements.some((placement) =>
            towerKeys.has(`${tile.x},${tile.y}:${placement.featureId}`),
        ),
    );
}

function validateFloorTokensRemaining(floorTokensRemaining: number): void {
    if (
        !Number.isInteger(floorTokensRemaining) ||
        floorTokensRemaining < 0 ||
        floorTokensRemaining > TOWER_FLOOR_LIMIT
    ) {
        throw new Error(
            `floorTokensRemaining must be an integer between 0 and ${TOWER_FLOOR_LIMIT}`,
        );
    }
}

/** Checks whether a board cell is in a tower's cardinal range, including its own cell. */
export function isCellInTowerRange(tower: TowerState, cell: { x: number; y: number }): boolean {
    const dx = Math.abs(cell.x - tower.cellX);
    const dy = Math.abs(cell.y - tower.cellY);
    return (dx === 0 && dy <= tower.height) || (dy === 0 && dx <= tower.height);
}

/** Adds one floor to each distinct tower foundation on a placed tile when inventory remains. */
export function resolveTowerPlacement({
    floorTokensRemaining,
    towers,
    placedTile,
    selectedExpansionIds,
}: {
    floorTokensRemaining: number;
    towers: readonly TowerState[];
    placedTile: PlacedTile;
    selectedExpansionIds: readonly ExpansionId[];
}): TowerPlacementResult {
    validateFloorTokensRemaining(floorTokensRemaining);
    if (!selectedExpansionIds.includes('towers-and-thieves')) {
        return { floorTokensRemaining, towers: [...towers] };
    }

    let remaining = floorTokensRemaining;
    const nextTowers = [...towers];
    const seen = new Set<string>();

    for (const placedFeature of getPlacedFeatures(placedTile)) {
        if (placedFeature.feature.type !== 'tower') continue;

        const key = placedFeature.feature.id;
        if (seen.has(key)) continue;
        seen.add(key);
        if (remaining === 0) continue;

        remaining--;
        nextTowers.push({
            tileX: placedTile.x,
            tileY: placedTile.y,
            cellX: placedFeature.x,
            cellY: placedFeature.y,
            featureId: placedFeature.feature.id,
            height: 1,
        });
    }

    return {
        floorTokensRemaining: remaining,
        towers: nextTowers,
        floorsAdded: floorTokensRemaining - remaining,
    };
}

/** Returns the towers eligible for a floor when a thief tile is drawn. */
export function getThiefTowerFloorTargets({
    towers,
    placedTiles,
}: {
    towers: readonly TowerState[];
    placedTiles: readonly PlacedTile[];
}): TowerState[] {
    const occupiedFeatureKeys = new Set(
        placedTiles.flatMap((tile) =>
            tile.meeplePlacements.map((placement) => `${tile.x},${tile.y}:${placement.featureId}`),
        ),
    );
    return towers.filter(
        (tower) =>
            tower.height < TOWER_HEIGHT_LIMIT &&
            tower.meepleId === undefined &&
            !occupiedFeatureKeys.has(getTowerKey(tower)),
    );
}

/** Adds one floor to every eligible tower, or to an explicitly selected set. */
export function resolveThiefTowerFloors({
    floorTokensRemaining,
    towers,
    placedTiles,
    selectedTowerKeys,
}: {
    floorTokensRemaining: number;
    towers: readonly TowerState[];
    placedTiles: readonly PlacedTile[];
    selectedTowerKeys?: readonly string[];
}): TowerPlacementResult {
    validateFloorTokensRemaining(floorTokensRemaining);
    const eligibleTowers = getThiefTowerFloorTargets({ towers, placedTiles });
    const eligibleKeys = new Set(eligibleTowers.map(getTowerKey));
    const requiredCount = Math.min(floorTokensRemaining, eligibleTowers.length);
    let towerKeysToGrow: Set<string>;

    if (selectedTowerKeys === undefined) {
        if (floorTokensRemaining > 0 && floorTokensRemaining < eligibleTowers.length) {
            return {
                floorTokensRemaining,
                towers: [...towers],
                floorsAdded: 0,
                requiresSelection: true,
            };
        }
        towerKeysToGrow = new Set(
            eligibleTowers.slice(0, requiredCount).map((tower) => getTowerKey(tower)),
        );
    } else {
        const selectedKeys = new Set(selectedTowerKeys);
        if (
            selectedKeys.size !== selectedTowerKeys.length ||
            selectedKeys.size !== requiredCount ||
            selectedTowerKeys.some((key) => !eligibleKeys.has(key))
        ) {
            throw new Error(`Select exactly ${requiredCount} distinct eligible towers`);
        }
        towerKeysToGrow = selectedKeys;
    }

    const nextTowers = towers.map((tower) =>
        towerKeysToGrow.has(getTowerKey(tower)) ? { ...tower, height: tower.height + 1 } : tower,
    );
    const floorsAdded = towerKeysToGrow.size;

    return {
        floorTokensRemaining: floorTokensRemaining - floorsAdded,
        towers: nextTowers,
        floorsAdded,
    };
}

/** Scores and returns every watchman while leaving the corresponding towers standing. */
export function resolveThiefWatchmen({
    players,
    placedTiles,
    towers,
    watchmanPoints,
    fairyMeepleId,
}: {
    players: Player[];
    placedTiles: PlacedTile[];
    towers: readonly TowerState[];
    watchmanPoints: number;
    fairyMeepleId: string | null;
}): ThiefWatchmanResult {
    const towerKeys = new Set(
        towers.map(({ tileX, tileY, featureId }) => `${tileX},${tileY}:${featureId}`),
    );
    const watchmanPlacements = placedTiles.flatMap((tile) =>
        tile.meeplePlacements.flatMap((placement) =>
            towerKeys.has(`${tile.x},${tile.y}:${placement.featureId}`)
                ? [{ tile, placement }]
                : [],
        ),
    );
    const watchmanIds = new Set(watchmanPlacements.map(({ placement }) => placement.meepleId));
    const scoredPlayers = players.map((player) => {
        const points =
            player.meeples.filter(({ id }) => watchmanIds.has(id)).length * watchmanPoints;
        return points === 0 ? player : { ...player, score: player.score + points };
    });

    for (const { placement } of watchmanPlacements) getMeepleOwner(players, placement.meepleId);

    return {
        players: scoredPlayers,
        placedTiles: placedTiles.map((tile) => ({
            ...tile,
            meeplePlacements: tile.meeplePlacements.filter(
                ({ featureId, meepleId }) =>
                    !towerKeys.has(`${tile.x},${tile.y}:${featureId}`) ||
                    !watchmanIds.has(meepleId),
            ),
        })),
        towers: towers.map((tower) =>
            tower.meepleId && watchmanIds.has(tower.meepleId)
                ? { ...tower, meepleId: undefined }
                : tower,
        ),
        fairyMeepleId: fairyMeepleId && watchmanIds.has(fairyMeepleId) ? null : fairyMeepleId,
        scoredTowerCells: [
            ...new Map(
                watchmanPlacements.map(
                    ({ tile }) => [`${tile.x},${tile.y}`, { x: tile.x, y: tile.y }] as const,
                ),
            ).values(),
        ],
    };
}

/** Adds one floor to an existing tower without exceeding its height limit or shared inventory. */
export function resolveTowerFloorAddition({
    floorTokensRemaining,
    towers,
    tileX,
    tileY,
    featureId,
}: {
    floorTokensRemaining: number;
    towers: readonly TowerState[];
    tileX: number;
    tileY: number;
    featureId: string;
}): TowerPlacementResult {
    validateFloorTokensRemaining(floorTokensRemaining);
    if (floorTokensRemaining <= 0) {
        return { floorTokensRemaining: 0, towers: [...towers] };
    }

    let changed = false;
    const nextTowers = towers.map((tower) => {
        if (
            tower.tileX !== tileX ||
            tower.tileY !== tileY ||
            tower.featureId !== featureId ||
            tower.height >= TOWER_HEIGHT_LIMIT
        ) {
            return tower;
        }
        changed = true;
        return { ...tower, height: tower.height + 1 };
    });

    return {
        floorTokensRemaining: changed ? floorTokensRemaining - 1 : floorTokensRemaining,
        towers: nextTowers,
    };
}
