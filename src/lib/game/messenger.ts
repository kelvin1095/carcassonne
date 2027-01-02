import {
    getAllFeatureComponents,
    getPlacedFeatures,
    type FeatureComponent,
} from '#lib/game/feature.ts';
import type { MessengerMoveTarget, PendingMessengerDecision } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { MeeplePlacementTarget, PlacedTile } from '#lib/types/tiles.ts';
import { getMeeplePlacementTargetKey } from '#lib/types/tiles.ts';

function getTargets(
    components: FeatureComponent[],
    tileX: number,
    tileY: number,
    cellX: number,
    cellY: number,
    featureId: string,
): MessengerMoveTarget[] {
    const component = components.find(
        ({ features, complete }) =>
            !complete &&
            features.some(
                ({ tile, x, y, feature }) =>
                    tile.x === tileX &&
                    tile.y === tileY &&
                    x === cellX &&
                    y === cellY &&
                    feature.id === featureId,
            ),
    );
    if (!component || (component.type !== 'road' && component.type !== 'city')) return [];
    const type = component.type;

    return component.features.map((targetFeature) => {
        const target: MeeplePlacementTarget = {
            tileX: targetFeature.tile.x,
            tileY: targetFeature.tile.y,
            cellX: targetFeature.x,
            cellY: targetFeature.y,
            featureId: targetFeature.feature.id,
        };
        return {
            ...target,
            key: getMeeplePlacementTargetKey(target),
            type,
        };
    });
}

/** Finds incomplete roads and cities reachable from a completed road's endpoints. */
export function getMessengerMoveTargets(
    placedTiles: PlacedTile[],
    completedRoad: FeatureComponent,
): MessengerMoveTarget[] {
    if (completedRoad.type !== 'road' || !completedRoad.complete) return [];

    const components = getAllFeatureComponents(placedTiles);
    const targets = new Map<string, MessengerMoveTarget>();
    const endpointFeatures = completedRoad.features.flatMap(({ tile, x, y, feature }) =>
        feature.type === 'road' ? [{ tile, x, y, feature }] : [],
    );
    const placedFeatures = components.flatMap(({ features }) => features);

    for (const { tile, x, y, feature } of endpointFeatures) {
        for (const roadId of feature.junctionRoadIds) {
            const road = placedFeatures.find(
                (candidate) =>
                    candidate.tile === tile &&
                    candidate.x === x &&
                    candidate.y === y &&
                    candidate.feature.id === roadId &&
                    candidate.feature.type === 'road',
            );
            if (!road) {
                throw new Error(
                    `Road ${feature.id} on tile ${tile.tile.id} references unknown ${roadId}`,
                );
            }
            const componentTargets = getTargets(
                components,
                road.tile.x,
                road.tile.y,
                road.x,
                road.y,
                road.feature.id,
            );
            for (const target of componentTargets) targets.set(target.key, target);
        }

        for (const cityId of feature.adjacentCityIds) {
            const city = placedFeatures.find(
                (candidate) =>
                    candidate.tile === tile &&
                    candidate.feature.id === cityId &&
                    candidate.feature.type === 'city',
            );
            if (!city) {
                throw new Error(
                    `Road ${feature.id} on tile ${tile.tile.id} references unknown ${cityId}`,
                );
            }
            const componentTargets = getTargets(
                components,
                city.tile.x,
                city.tile.y,
                city.x,
                city.y,
                city.feature.id,
            );
            for (const target of componentTargets) targets.set(target.key, target);
        }
    }

    return [...targets.values()];
}

/** Builds pending decisions for Messengers on one completed road. */
export function getMessengerDecisionsForRoad(
    players: readonly Player[],
    placedTiles: PlacedTile[],
    completedRoad: FeatureComponent,
): PendingMessengerDecision[] {
    if (completedRoad.type !== 'road' || !completedRoad.complete) return [];

    const ownerByMeepleId = new Map(
        players.flatMap((player) =>
            player.meeples.map(({ id, type }) => [id, { playerId: player.id, type }] as const),
        ),
    );
    const targets = getMessengerMoveTargets(placedTiles, completedRoad);
    const messengerIds = new Set<string>();

    for (const { tile, feature } of completedRoad.features) {
        for (const placement of tile.meeplePlacements) {
            if (
                placement.featureId === feature.id &&
                ownerByMeepleId.get(placement.meepleId)?.type === 'messenger'
            ) {
                messengerIds.add(placement.meepleId);
            }
        }
    }

    return [...messengerIds].flatMap((messengerMeepleId) => {
        const owner = ownerByMeepleId.get(messengerMeepleId);
        if (!owner) return [];
        return [{ messengerMeepleId, playerId: owner.playerId, targets }];
    });
}

/** Moves a Messenger to a legal destination or returns it to its owner's supply. */
export function applyMessengerResolution({
    placedTiles,
    decision,
    targetKey,
}: {
    placedTiles: PlacedTile[];
    decision: PendingMessengerDecision;
    targetKey: string | null;
}): PlacedTile[] | null {
    const target =
        targetKey === null ? null : decision.targets.find(({ key }) => key === targetKey);
    if (targetKey !== null && !target) return null;
    if (
        target &&
        (!Number.isInteger(target.tileX) ||
            !Number.isInteger(target.tileY) ||
            !Number.isInteger(target.cellX) ||
            !Number.isInteger(target.cellY))
    ) {
        return null;
    }
    if (
        target &&
        !placedTiles.some((tile) =>
            getPlacedFeatures(tile).some(
                ({ tile: placedTile, x, y, feature }) =>
                    placedTile.x === target.tileX &&
                    placedTile.y === target.tileY &&
                    x === target.cellX &&
                    y === target.cellY &&
                    feature.id === target.featureId,
            ),
        )
    ) {
        return null;
    }
    let foundMessenger = false;

    const nextTiles = placedTiles.map((tile) => {
        const remainingPlacements = tile.meeplePlacements.filter(
            ({ meepleId }) => meepleId !== decision.messengerMeepleId,
        );
        if (remainingPlacements.length !== tile.meeplePlacements.length) foundMessenger = true;
        if (target && tile.x === target.tileX && tile.y === target.tileY) {
            remainingPlacements.push({
                meepleId: decision.messengerMeepleId,
                featureId: target.featureId,
                cellX: target.cellX,
                cellY: target.cellY,
            });
        }
        return { ...tile, meeplePlacements: remainingPlacements };
    });
    return foundMessenger ? nextTiles : null;
}
