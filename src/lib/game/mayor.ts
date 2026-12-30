import { getFeatureComponent } from '#lib/game/feature.ts';
import { getOccupiedTileCells } from '#lib/game/placement.ts';
import type { PendingMayorDecision } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { MeeplePlacement, PlacedTile } from '#lib/types/tiles.ts';

export interface MayorReplacementTarget {
    meepleId: string;
    playerId: string;
    tileX: number;
    tileY: number;
    cellX: number;
    cellY: number;
    featureId: string;
    attachedMeepleIds: string[];
    carriesFairy: boolean;
}

function getPlacedMeeples(players: Player[]): Map<string, { playerId: string; type: string }> {
    return new Map(
        players.flatMap((player) =>
            player.meeples.map(({ id, type }) => [id, { playerId: player.id, type }] as const),
        ),
    );
}

/** Checks whether every orthogonal board cell around a Meeple segment is occupied. */
export function isMayorPlacementEnclosed(
    placedTiles: readonly PlacedTile[],
    tileX: number,
    tileY: number,
    cellX: number,
    cellY: number,
): boolean {
    const neighbours = [
        [cellX, cellY - 1],
        [cellX + 1, cellY],
        [cellX, cellY + 1],
        [cellX - 1, cellY],
    ] as const;

    return neighbours.every(([x, y]) =>
        placedTiles.some((tile) =>
            getOccupiedTileCells(tile).some((cell) => cell.x === x && cell.y === y),
        ),
    );
}

/** Finds Mayors whose own tile just changed from open to enclosed. */
export function getMayorsActivatedByTilePlacement({
    beforePlacedTiles,
    placedTiles,
    players,
}: {
    beforePlacedTiles: readonly PlacedTile[];
    placedTiles: readonly PlacedTile[];
    players: readonly Player[];
}): PendingMayorDecision[] {
    const ownerByMeepleId = getPlacedMeeples([...players]);

    return placedTiles.flatMap((tile) =>
        tile.meeplePlacements.flatMap((placement) => {
            const owner = ownerByMeepleId.get(placement.meepleId);
            if (
                owner?.type !== 'mayor' ||
                isMayorPlacementEnclosed(
                    beforePlacedTiles,
                    tile.x,
                    tile.y,
                    placement.cellX,
                    placement.cellY,
                ) ||
                !isMayorPlacementEnclosed(
                    placedTiles,
                    tile.x,
                    tile.y,
                    placement.cellX,
                    placement.cellY,
                )
            ) {
                return [];
            }

            return [{ mayorMeepleId: placement.meepleId, playerId: owner.playerId }];
        }),
    );
}

/** Builds the one-time interrupt for a Mayor placed on an already enclosed tile. */
export function getMayorDecisionForPlacement({
    placedTiles,
    mayorMeepleId,
    players,
}: {
    placedTiles: readonly PlacedTile[];
    mayorMeepleId: string;
    players: readonly Player[];
}): PendingMayorDecision | null {
    const ownerByMeepleId = getPlacedMeeples([...players]);
    const owner = ownerByMeepleId.get(mayorMeepleId);
    if (owner?.type !== 'mayor') return null;

    for (const tile of placedTiles) {
        const placement = tile.meeplePlacements.find(({ meepleId }) => meepleId === mayorMeepleId);
        if (
            placement &&
            isMayorPlacementEnclosed(placedTiles, tile.x, tile.y, placement.cellX, placement.cellY)
        ) {
            return { mayorMeepleId, playerId: owner.playerId };
        }
    }

    return null;
}

function findMayorPlacement(placedTiles: readonly PlacedTile[], mayorMeepleId: string) {
    for (const tile of placedTiles) {
        const placement = tile.meeplePlacements.find(({ meepleId }) => meepleId === mayorMeepleId);
        if (placement) return { tile, placement };
    }
    return null;
}

/** Returns opponent regular Meeples in the Mayor's complete connected city. */
export function getMayorReplacementTargets({
    placedTiles,
    players,
    decision,
    fairyMeepleId,
}: {
    placedTiles: PlacedTile[];
    players: readonly Player[];
    decision: PendingMayorDecision;
    fairyMeepleId: string | null;
}): MayorReplacementTarget[] {
    const mayorLocation = findMayorPlacement(placedTiles, decision.mayorMeepleId);
    const ownerByMeepleId = getPlacedMeeples([...players]);
    if (
        !mayorLocation ||
        ownerByMeepleId.get(decision.mayorMeepleId)?.playerId !== decision.playerId
    ) {
        return [];
    }

    const component = getFeatureComponent(
        placedTiles,
        mayorLocation.tile.x,
        mayorLocation.tile.y,
        mayorLocation.placement.featureId,
    );
    if (component?.type !== 'city') return [];

    const featureKeys = new Set(component.features.map(({ key }) => key));
    const targets: MayorReplacementTarget[] = [];

    for (const tile of placedTiles) {
        for (const placement of tile.meeplePlacements) {
            const owner = ownerByMeepleId.get(placement.meepleId);
            const featureMember = component.features.find(
                ({ tile: featureTile, feature }) =>
                    featureTile.x === tile.x &&
                    featureTile.y === tile.y &&
                    feature.id === placement.featureId &&
                    featureKeys.has(
                        `${featureTile.x},${featureTile.y}:${placement.cellX},${placement.cellY}:${feature.id}`,
                    ),
            );
            if (
                owner?.type !== 'regular' ||
                owner.playerId === decision.playerId ||
                !featureMember
            ) {
                continue;
            }

            const attachedMeepleIds = tile.meeplePlacements.flatMap((candidate) => {
                const attachedOwner = ownerByMeepleId.get(candidate.meepleId);
                return attachedOwner?.type === 'builder' &&
                    attachedOwner.playerId === owner.playerId &&
                    candidate.featureId === placement.featureId &&
                    candidate.cellX === placement.cellX &&
                    candidate.cellY === placement.cellY
                    ? [candidate.meepleId]
                    : [];
            });
            targets.push({
                meepleId: placement.meepleId,
                playerId: owner.playerId,
                tileX: tile.x,
                tileY: tile.y,
                cellX: placement.cellX,
                cellY: placement.cellY,
                featureId: placement.featureId,
                attachedMeepleIds,
                carriesFairy: fairyMeepleId === placement.meepleId,
            });
        }
    }

    return targets;
}

export interface MayorReplacementResult {
    placedTiles: PlacedTile[];
    fairyMeepleId: string | null;
}

/** Replaces one eligible opponent regular Meeple with an available regular Meeple from the Mayor owner. */
export function applyMayorReplacement({
    placedTiles,
    players,
    decision,
    targetMeepleId,
    fairyMeepleId,
    reservedMeepleIds = [],
}: {
    placedTiles: PlacedTile[];
    players: readonly Player[];
    decision: PendingMayorDecision;
    targetMeepleId: string;
    fairyMeepleId: string | null;
    reservedMeepleIds?: readonly string[];
}): MayorReplacementResult | null {
    const target = getMayorReplacementTargets({
        placedTiles,
        players,
        decision,
        fairyMeepleId,
    }).find(({ meepleId }) => meepleId === targetMeepleId);
    if (!target || !findMayorPlacement(placedTiles, decision.mayorMeepleId)) return null;

    const usedMeepleIds = new Set(
        placedTiles.flatMap((tile) => tile.meeplePlacements.map(({ meepleId }) => meepleId)),
    );
    const reservedIds = new Set(reservedMeepleIds);
    const replacement = players
        .find(({ id }) => id === decision.playerId)
        ?.meeples.find(
            ({ type, id }) => type === 'regular' && !usedMeepleIds.has(id) && !reservedIds.has(id),
        );
    if (!replacement) return null;

    const removedIds = new Set([
        decision.mayorMeepleId,
        target.meepleId,
        ...target.attachedMeepleIds,
    ]);
    const replacementPlacement: MeeplePlacement = {
        meepleId: replacement.id,
        featureId: target.featureId,
        cellX: target.cellX,
        cellY: target.cellY,
    };
    const nextTiles = placedTiles.map((tile) => ({
        ...tile,
        meeplePlacements: tile.meeplePlacements.filter(({ meepleId }) => !removedIds.has(meepleId)),
    }));
    const targetTile = nextTiles.find((tile) => tile.x === target.tileX && tile.y === target.tileY);
    if (!targetTile) return null;
    targetTile.meeplePlacements.push(replacementPlacement);

    return {
        placedTiles: nextTiles,
        fairyMeepleId:
            target.carriesFairy || fairyMeepleId === decision.mayorMeepleId ? null : fairyMeepleId,
    };
}
