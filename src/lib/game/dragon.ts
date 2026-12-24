import { getRotatedTileSegments } from '#lib/game/placement.ts';
import type { Direction, PlacedTile, TileFeature } from '#lib/types/tiles.ts';

interface DragonHoardLocation {
    x: number;
    y: number;
    feature: TileFeature;
}

const directionOffsets: Record<Direction, { x: number; y: number }> = {
    north: { x: 0, y: -1 },
    east: { x: 1, y: 0 },
    south: { x: 0, y: 1 },
    west: { x: -1, y: 0 },
};

/** Returns every rotated board cell containing a dragon hoard on a tile. */
export function getDragonHoardCells(tile: PlacedTile): { x: number; y: number }[] {
    return getRotatedTileSegments(tile.tile, tile.rotation).flatMap((segment) =>
        segment.features.some(({ type }) => type === 'dragonHoard')
            ? [{ x: tile.x + segment.x, y: tile.y + segment.y }]
            : [],
    );
}

/** Checks whether a target board cell belongs to a dragon hoard segment. */
export function isDragonHoardCell(
    placedTiles: PlacedTile[],
    cellX: number,
    cellY: number,
): boolean {
    return placedTiles.some((tile) =>
        getDragonHoardCells(tile).some(({ x, y }) => x === cellX && y === cellY),
    );
}

/** Locates the rotated board cell containing a placed tile's dragon hoard. */
export function getDragonHoardLocation(tile: PlacedTile): DragonHoardLocation | null {
    for (const segment of getRotatedTileSegments(tile.tile, tile.rotation)) {
        const feature = segment.features.find(({ type }) => type === 'dragonHoard');
        if (feature) {
            return { x: tile.x + segment.x, y: tile.y + segment.y, feature };
        }
    }

    return null;
}

/** Finds the directions the dragon may face, prioritizing meeples in continuous sight lines. */
export function getDragonDirectionOptions(
    placedTiles: PlacedTile[],
    hoardTile: PlacedTile,
): Direction[] {
    const hoard = getDragonHoardLocation(hoardTile);
    if (!hoard) return [];

    const occupiedCells = new Set<string>();
    const meepleCells = new Set<string>();

    for (const tile of placedTiles) {
        const segments = getRotatedTileSegments(tile.tile, tile.rotation);
        for (const segment of segments) {
            occupiedCells.add(`${tile.x + segment.x},${tile.y + segment.y}`);
        }

        for (const { featureId } of tile.meeples) {
            const segment = segments.find((candidate) =>
                candidate.features.some(({ id }) => id === featureId),
            );
            if (segment) meepleCells.add(`${tile.x + segment.x},${tile.y + segment.y}`);
        }
    }

    const directions = Object.keys(directionOffsets) as Direction[];
    const adjacentDirections = directions.filter((direction) => {
        const offset = directionOffsets[direction];
        return occupiedCells.has(`${hoard.x + offset.x},${hoard.y + offset.y}`);
    });

    const visibleMeepleDirections = adjacentDirections.filter((direction) => {
        const offset = directionOffsets[direction];
        let x = hoard.x + offset.x;
        let y = hoard.y + offset.y;

        while (occupiedCells.has(`${x},${y}`)) {
            if (meepleCells.has(`${x},${y}`)) return true;
            x += offset.x;
            y += offset.y;
        }

        return false;
    });

    return visibleMeepleDirections.length > 0 ? visibleMeepleDirections : adjacentDirections;
}
