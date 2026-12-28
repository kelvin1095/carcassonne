import { getBoardSize, type BoardBounds } from '#lib/game/board.ts';
import { GRID_GAP, TILE_SIZE } from '#lib/game/config.ts';
import { getOccupiedTileCells, getRotatedTileDimensions } from '#lib/game/placement.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

export type TileBorderSegment = {
    key: string;
    left: number;
    top: number;
    width: number;
    height: number;
    preview: boolean;
};

/** Applies a feature anchor rotation to a tile's normalized anchor coordinates. */
export function getRotatedAnchor(
    anchor: { x: number; y: number } | undefined,
    rotation: number,
): { x: number; y: number } | null {
    if (!anchor) return null;

    let { x, y } = anchor;
    const turns = ((Math.trunc(rotation / 90) % 4) + 4) % 4;
    for (let turn = 0; turn < turns; turn++) [x, y] = [1 - y, x];
    return { x, y };
}

export function getBoardViewCells(placedTiles: PlacedTile[]): {
    occupied: { x: number; y: number }[];
    candidates: { x: number; y: number }[];
    all: { x: number; y: number }[];
} {
    const occupied = placedTiles.flatMap(getOccupiedTileCells);
    const occupiedKeys = new Set(occupied.map(({ x, y }) => `${x},${y}`));
    const candidates = new Map<string, { x: number; y: number }>();

    for (const cell of occupied) {
        for (const neighbor of [
            { x: cell.x, y: cell.y - 1 },
            { x: cell.x, y: cell.y + 1 },
            { x: cell.x + 1, y: cell.y },
            { x: cell.x - 1, y: cell.y },
        ]) {
            const key = `${neighbor.x},${neighbor.y}`;
            if (!occupiedKeys.has(key)) candidates.set(key, neighbor);
        }
    }

    const candidateList = [...candidates.values()];
    const all = new Map<string, { x: number; y: number }>();
    for (const cell of [...occupied, ...candidateList]) all.set(`${cell.x},${cell.y}`, cell);
    return { occupied, candidates: candidateList, all: [...all.values()] };
}

export function getTileBorderSegments(
    placedTiles: PlacedTile[],
    previewPlacement: PlacedTile | null,
    bounds: BoardBounds,
    zoom: number,
): TileBorderSegment[] {
    const tiles = previewPlacement ? [...placedTiles, previewPlacement] : placedTiles;
    const owners = new Map<string, PlacedTile>();

    for (const tile of tiles) {
        const dimensions = getRotatedTileDimensions(tile.tile, tile.rotation);
        for (let row = 0; row < dimensions.height; row++) {
            for (let column = 0; column < dimensions.width; column++) {
                owners.set(`${tile.x + column},${tile.y + row}`, tile);
            }
        }
    }

    const segments = new Map<string, TileBorderSegment>();
    const borderWidth = 1 / zoom;
    const pitch = TILE_SIZE + GRID_GAP;
    const addSegment = (
        orientation: 'horizontal' | 'vertical',
        x: number,
        y: number,
        preview: boolean,
    ) => {
        const horizontal = orientation === 'horizontal';
        const key = `${orientation}-${x}-${y}`;
        const existing = segments.get(key);
        segments.set(key, {
            key,
            left: (x - bounds.minX) * pitch,
            top: (y - bounds.minY) * pitch,
            width: horizontal ? TILE_SIZE : borderWidth,
            height: horizontal ? borderWidth : TILE_SIZE,
            preview: preview || (existing?.preview ?? false),
        });
    };

    for (const tile of tiles) {
        const dimensions = getRotatedTileDimensions(tile.tile, tile.rotation);
        const isPreview = tile === previewPlacement;
        for (let row = 0; row < dimensions.height; row++) {
            for (let column = 0; column < dimensions.width; column++) {
                const x = tile.x + column;
                const y = tile.y + row;
                const topOwner = owners.get(`${x},${y - 1}`);
                const leftOwner = owners.get(`${x - 1},${y}`);
                const rightOwner = owners.get(`${x + 1},${y}`);
                const bottomOwner = owners.get(`${x},${y + 1}`);

                if (!topOwner) addSegment('horizontal', x, y, isPreview);
                if (!leftOwner) addSegment('vertical', x, y, isPreview);
                if (rightOwner !== tile) {
                    addSegment('vertical', x + 1, y, isPreview || rightOwner === previewPlacement);
                }
                if (bottomOwner !== tile) {
                    addSegment(
                        'horizontal',
                        x,
                        y + 1,
                        isPreview || bottomOwner === previewPlacement,
                    );
                }
            }
        }
    }
    return [...segments.values()];
}
