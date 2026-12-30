import { isMeeplePlacementEnclosed } from '#lib/game/enclosure.ts';
import type { PendingScarecrowDecision } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { MeeplePlacement, PlacedTile } from '#lib/types/tiles.ts';

export type ScarecrowResolution = 'replace' | 'lay-down' | 'return';

function getPlacedMeeples(players: readonly Player[]) {
    return new Map(
        players.flatMap((player) =>
            player.meeples.map(({ id, type }) => [id, { playerId: player.id, type }] as const),
        ),
    );
}

function findScarecrowPlacement(
    placedTiles: readonly PlacedTile[],
    scarecrowMeepleId: string,
): { tile: PlacedTile; placement: MeeplePlacement } | null {
    for (const tile of placedTiles) {
        const placement = tile.meeplePlacements.find(
            ({ meepleId }) => meepleId === scarecrowMeepleId,
        );
        if (placement) return { tile, placement };
    }
    return null;
}

/** Finds standing Scarecrows whose segment just changed from open to enclosed. */
export function getScarecrowsActivatedByTilePlacement({
    beforePlacedTiles,
    placedTiles,
    players,
}: {
    beforePlacedTiles: readonly PlacedTile[];
    placedTiles: readonly PlacedTile[];
    players: readonly Player[];
}): PendingScarecrowDecision[] {
    const ownerByMeepleId = getPlacedMeeples(players);

    return placedTiles.flatMap((tile) =>
        tile.meeplePlacements.flatMap((placement) => {
            const owner = ownerByMeepleId.get(placement.meepleId);
            if (
                owner?.type !== 'scarecrow' ||
                placement.state === 'lying' ||
                isMeeplePlacementEnclosed(beforePlacedTiles, placement.cellX, placement.cellY) ||
                !isMeeplePlacementEnclosed(placedTiles, placement.cellX, placement.cellY)
            ) {
                return [];
            }

            return [{ scarecrowMeepleId: placement.meepleId, playerId: owner.playerId }];
        }),
    );
}

/** Builds the one-time interrupt for a Scarecrow placed on an already enclosed segment. */
export function getScarecrowDecisionForPlacement({
    placedTiles,
    scarecrowMeepleId,
    players,
}: {
    placedTiles: readonly PlacedTile[];
    scarecrowMeepleId: string;
    players: readonly Player[];
}): PendingScarecrowDecision | null {
    const owner = getPlacedMeeples(players).get(scarecrowMeepleId);
    const location = findScarecrowPlacement(placedTiles, scarecrowMeepleId);
    if (
        owner?.type !== 'scarecrow' ||
        !location ||
        location.placement.state === 'lying' ||
        !isMeeplePlacementEnclosed(placedTiles, location.placement.cellX, location.placement.cellY)
    ) {
        return null;
    }

    return { scarecrowMeepleId, playerId: owner.playerId };
}

export interface ScarecrowResolutionResult {
    placedTiles: PlacedTile[];
    fairyMeepleId: string | null;
}

/** Resolves the three allowed Scarecrow choices for its owner. */
export function applyScarecrowResolution({
    placedTiles,
    players,
    decision,
    resolution,
    fairyMeepleId,
    reservedMeepleIds = [],
}: {
    placedTiles: PlacedTile[];
    players: readonly Player[];
    decision: PendingScarecrowDecision;
    resolution: ScarecrowResolution;
    fairyMeepleId: string | null;
    reservedMeepleIds?: readonly string[];
}): ScarecrowResolutionResult | null {
    if (!['replace', 'lay-down', 'return'].includes(resolution)) return null;

    const ownerByMeepleId = getPlacedMeeples(players);
    const owner = ownerByMeepleId.get(decision.scarecrowMeepleId);
    const location = findScarecrowPlacement(placedTiles, decision.scarecrowMeepleId);
    if (
        owner?.type !== 'scarecrow' ||
        owner.playerId !== decision.playerId ||
        !location ||
        location.placement.state === 'lying'
    ) {
        return null;
    }

    let nextPlacement: MeeplePlacement | null = null;
    if (resolution === 'lay-down') {
        nextPlacement = { ...location.placement, state: 'lying' };
    } else if (resolution === 'replace') {
        const usedMeepleIds = new Set(
            placedTiles.flatMap((tile) => tile.meeplePlacements.map(({ meepleId }) => meepleId)),
        );
        const reservedIds = new Set(reservedMeepleIds);
        const replacement = players
            .find(({ id }) => id === decision.playerId)
            ?.meeples.find(
                ({ type, id }) =>
                    type === 'regular' && !usedMeepleIds.has(id) && !reservedIds.has(id),
            );
        if (!replacement) return null;
        nextPlacement = {
            meepleId: replacement.id,
            featureId: location.placement.featureId,
            cellX: location.placement.cellX,
            cellY: location.placement.cellY,
            state: 'lying',
        };
    }

    const nextTiles = placedTiles.map((tile) => {
        const scarecrowIndex = tile.meeplePlacements.findIndex(
            ({ meepleId }) => meepleId === decision.scarecrowMeepleId,
        );
        if (scarecrowIndex < 0) return tile;

        const meeplePlacements = [...tile.meeplePlacements];
        if (nextPlacement) {
            meeplePlacements[scarecrowIndex] = nextPlacement;
        } else {
            meeplePlacements.splice(scarecrowIndex, 1);
        }
        return { ...tile, meeplePlacements };
    });

    return {
        placedTiles: nextTiles,
        fairyMeepleId:
            resolution !== 'lay-down' && fairyMeepleId === decision.scarecrowMeepleId
                ? null
                : fairyMeepleId,
    };
}
