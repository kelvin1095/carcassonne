import { getOccupiedTileCells } from '#lib/game/placement.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

export interface TownHallCrisisResult {
    placedTiles: PlacedTile[];
    fairyMeepleId: string | null;
}

/** Checks whether two cells are orthogonally adjacent. */
function areOrthogonallyAdjacent(
    first: { x: number; y: number },
    second: { x: number; y: number },
): boolean {
    return Math.abs(first.x - second.x) + Math.abs(first.y - second.y) === 1;
}

/** Resolves town hall crisis. */
export function resolveTownHallCrisis({
    placedTiles,
    placedTile,
    players,
    fairyMeepleId,
}: {
    placedTiles: readonly PlacedTile[];
    placedTile: PlacedTile;
    players: readonly Player[];
    fairyMeepleId: string | null;
}): TownHallCrisisResult {
    const hallCells = getOccupiedTileCells(placedTile);
    const mayorIds = new Set(
        players.flatMap(({ meeples }) =>
            meeples.filter(({ type }) => type === 'mayor').map(({ id }) => id),
        ),
    );
    const returnedMayorIds = new Set<string>();

    for (const tile of placedTiles) {
        for (const placement of tile.meeplePlacements) {
            if (
                mayorIds.has(placement.meepleId) &&
                hallCells.some((cell) =>
                    areOrthogonallyAdjacent(cell, {
                        x: placement.cellX,
                        y: placement.cellY,
                    }),
                )
            ) {
                returnedMayorIds.add(placement.meepleId);
            }
        }
    }

    if (returnedMayorIds.size === 0) {
        return {
            placedTiles: [...placedTiles],
            fairyMeepleId,
        };
    }

    return {
        placedTiles: placedTiles.map((tile) => ({
            ...tile,
            meeplePlacements: tile.meeplePlacements.filter(
                ({ meepleId }) => !returnedMayorIds.has(meepleId),
            ),
        })),
        fairyMeepleId: fairyMeepleId && returnedMayorIds.has(fairyMeepleId) ? null : fairyMeepleId,
    };
}
