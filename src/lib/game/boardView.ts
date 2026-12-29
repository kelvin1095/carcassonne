import { getOccupiedTileCells } from '#lib/game/placement.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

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
