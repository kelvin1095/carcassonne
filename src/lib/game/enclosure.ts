import { getOccupiedTileCells } from '#lib/game/placement.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

/** Checks whether every orthogonal board cell around a Meeple segment is occupied. */
export function isMeeplePlacementEnclosed(
    placedTiles: readonly PlacedTile[],
    cellX: number,
    cellY: number,
): boolean {
    const neighbours = [
        [cellX, cellY - 1],
        [cellX + 1, cellY],
        [cellX, cellY + 1],
        [cellX - 1, cellY],
    ] as const;
    const occupiedCells = new Set(
        placedTiles.flatMap((tile) =>
            getOccupiedTileCells(tile).map((cell) => `${cell.x},${cell.y}`),
        ),
    );

    return neighbours.every(([x, y]) => occupiedCells.has(`${x},${y}`));
}
