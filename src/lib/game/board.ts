import type { PlacedTile } from '#lib/types/tiles.ts';
import { getOccupiedTileCells } from '#lib/game/placement.ts';
import { TILE_SIZE, GRID_GAP } from '#lib/game/config.ts';

export { TILE_SIZE, GRID_GAP };

export interface BoardBounds {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
}

export interface BoardSize {
    columns: number;
    rows: number;
    width: number;
    height: number;
}

/** Calculates the padded coordinate bounds needed to contain all placed tiles. */
export function getBoardBounds(placedTiles: PlacedTile[]): BoardBounds {
    const cells = placedTiles.flatMap(getOccupiedTileCells);

    return {
        minX: Math.min(0, ...cells.map(({ x }) => x)) - 1,
        maxX: Math.max(0, ...cells.map(({ x }) => x)) + 1,
        minY: Math.min(0, ...cells.map(({ y }) => y)) - 1,
        maxY: Math.max(0, ...cells.map(({ y }) => y)) + 1,
    };
}

/** Converts board bounds into grid dimensions and pixel sizes. */
export function getBoardSize(bounds: BoardBounds): BoardSize {
    const columns = bounds.maxX - bounds.minX + 1;
    const rows = bounds.maxY - bounds.minY + 1;

    return {
        columns,
        rows,
        width: columns * TILE_SIZE + Math.max(0, columns - 1) * GRID_GAP,
        height: rows * TILE_SIZE + Math.max(0, rows - 1) * GRID_GAP,
    };
}

/** Maps a pointer position within the board to its grid coordinate, if valid. */
export function getBoardCoordinates(
    clientX: number,
    clientY: number,
    boardRect: DOMRect,
    zoom: number,
    bounds: BoardBounds,
): { x: number; y: number } | null {
    const mouseX = (clientX - boardRect.left) / zoom;
    const mouseY = (clientY - boardRect.top) / zoom;
    const boardSize = getBoardSize(bounds);

    if (mouseX < 0 || mouseY < 0 || mouseX >= boardSize.width || mouseY >= boardSize.height) {
        return null;
    }

    const pitch = TILE_SIZE + GRID_GAP;
    const column = Math.floor(mouseX / pitch);
    const row = Math.floor(mouseY / pitch);
    const columnOffset = mouseX - column * pitch;
    const rowOffset = mouseY - row * pitch;

    if (columnOffset >= TILE_SIZE || rowOffset >= TILE_SIZE) return null;

    return {
        x: bounds.minX + column,
        y: bounds.minY + row,
    };
}
