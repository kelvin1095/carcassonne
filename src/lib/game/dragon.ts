import { getRotatedTileSegments } from '#lib/game/placement.ts';
import { getMeepleOwner } from '#lib/game/fairy.ts';
import type { DragonState, TurnAction } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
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

function getOccupiedCells(placedTiles: PlacedTile[]): Set<string> {
    return new Set(
        placedTiles.flatMap((tile) =>
            getRotatedTileSegments(tile.tile, tile.rotation).map(
                (segment) => `${tile.x + segment.x},${tile.y + segment.y}`,
            ),
        ),
    );
}

/** Returns every rotated board cell containing a dragon hoard on a tile. */
export function getDragonHoardCells(tile: PlacedTile): { x: number; y: number }[] {
    return getRotatedTileSegments(tile.tile, tile.rotation).flatMap((segment) =>
        segment.features.some(({ type }) => type === 'dragonHoard')
            ? [{ x: tile.x + segment.x, y: tile.y + segment.y }]
            : [],
    );
}

/** Returns every available dragon-hoard cell on the board. */
export function getAllDragonHoardCells(placedTiles: PlacedTile[]): { x: number; y: number }[] {
    return placedTiles.flatMap(getDragonHoardCells);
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

    return getDragonDirectionOptionsForCell(placedTiles, hoard.x, hoard.y);
}

/** Finds the valid directions from an arbitrary occupied dragon cell. */
export function getDragonDirectionOptionsForCell(
    placedTiles: PlacedTile[],
    cellX: number,
    cellY: number,
): Direction[] {
    const occupiedCells = getOccupiedCells(placedTiles);
    const meepleCells = new Set<string>();

    for (const tile of placedTiles) {
        for (const placement of tile.meeplePlacements) {
            meepleCells.add(`${placement.cellX},${placement.cellY}`);
        }
    }

    const directions = Object.keys(directionOffsets) as Direction[];
    const adjacentDirections = directions.filter((direction) => {
        const offset = directionOffsets[direction];
        return occupiedCells.has(`${cellX + offset.x},${cellY + offset.y}`);
    });

    const visibleMeepleDirections = adjacentDirections.filter((direction) => {
        const offset = directionOffsets[direction];
        let x = cellX + offset.x;
        let y = cellY + offset.y;

        while (occupiedCells.has(`${x},${y}`)) {
            if (meepleCells.has(`${x},${y}`)) return true;
            x += offset.x;
            y += offset.y;
        }

        return false;
    });

    return visibleMeepleDirections.length > 0 ? visibleMeepleDirections : adjacentDirections;
}

/** Returns direction options for the Dragon action currently awaiting player input. */
export function getDragonActionDirectionOptions({
    action,
    placedTiles,
    pendingMeepleTile,
    dragon,
    pendingHeldDragonHoard,
}: {
    action: TurnAction;
    placedTiles: PlacedTile[];
    pendingMeepleTile: PlacedTile | null;
    dragon: DragonState | null;
    pendingHeldDragonHoard: { cellX: number; cellY: number } | null;
}): Direction[] {
    if (action.type === 'place-dragon-hoard' && pendingMeepleTile) {
        return getDragonDirectionOptions(placedTiles, pendingMeepleTile);
    }
    if (dragon && action.type === 'orient-dragon') {
        return getDragonDirectionOptionsForCell(placedTiles, dragon.cellX, dragon.cellY);
    }
    if (action.type === 'redeploy-held-dragon' && pendingHeldDragonHoard) {
        return getDragonDirectionOptionsForCell(
            placedTiles,
            pendingHeldDragonHoard.cellX,
            pendingHeldDragonHoard.cellY,
        );
    }
    return [];
}

/** Moves the dragon to the end of its current line and removes meeples from crossed cells. */
export function sweepDragon(
    placedTiles: PlacedTile[],
    dragon: DragonState,
    fairyMeepleId: string | null = null,
): {
    placedTiles: PlacedTile[];
    dragon: DragonState;
    fairyInterrupted: boolean;
    fairyMeepleId: string | null;
} {
    const occupiedCells = getOccupiedCells(placedTiles);
    const offset = directionOffsets[dragon.direction];
    const sweptCells = new Set<string>();
    const sweepCellOrder: string[] = [];
    let cellX = dragon.cellX;
    let cellY = dragon.cellY;
    let fairyCell: string | null = null;
    if (fairyMeepleId) {
        for (const tile of placedTiles) {
            const fairy = tile.meeplePlacements.find(({ meepleId }) => meepleId === fairyMeepleId);
            if (fairy) {
                fairyCell = `${fairy.cellX},${fairy.cellY}`;
                break;
            }
        }
    }

    while (occupiedCells.has(`${cellX + offset.x},${cellY + offset.y}`)) {
        cellX += offset.x;
        cellY += offset.y;
        const cellKey = `${cellX},${cellY}`;
        sweptCells.add(cellKey);
        sweepCellOrder.push(cellKey);
        if (cellKey === fairyCell) break;
    }

    const eatenMeepleIds = new Set(
        placedTiles.flatMap((tile) =>
            tile.meeplePlacements
                .filter(
                    ({ meepleId, cellX, cellY }) =>
                        sweptCells.has(`${cellX},${cellY}`) &&
                        (`${cellX},${cellY}` !== fairyCell || meepleId !== fairyMeepleId),
                )
                .map(({ meepleId }) => meepleId),
        ),
    );
    let removedAttachedMeeple: boolean;

    do {
        removedAttachedMeeple = false;
        for (const tile of placedTiles) {
            for (const placement of tile.meeplePlacements) {
                if (
                    placement.attachedMeepleId &&
                    eatenMeepleIds.has(placement.attachedMeepleId) &&
                    !eatenMeepleIds.has(placement.meepleId)
                ) {
                    eatenMeepleIds.add(placement.meepleId);
                    removedAttachedMeeple = true;
                }
            }
        }
    } while (removedAttachedMeeple);

    return {
        placedTiles: placedTiles.map((tile) => {
            const meeplePlacements = tile.meeplePlacements.filter(
                ({ meepleId }) => !eatenMeepleIds.has(meepleId),
            );
            return meeplePlacements.length === tile.meeplePlacements.length
                ? tile
                : { ...tile, meeplePlacements };
        }),
        dragon: { ...dragon, cellX, cellY },
        fairyInterrupted: Boolean(fairyCell && sweepCellOrder.includes(fairyCell)),
        fairyMeepleId,
    };
}

/** Resolves one sweep and identifies the player holding an interrupted Dragon. */
export function resolveDragonSweep({
    placedTiles,
    dragon,
    fairyMeepleId,
    players,
}: {
    placedTiles: PlacedTile[];
    dragon: DragonState;
    fairyMeepleId: string | null;
    players: Player[];
}): {
    placedTiles: PlacedTile[];
    dragon: DragonState | null;
    dragonPlayerId: string | null;
    fairyInterrupted: boolean;
} {
    const result = sweepDragon(placedTiles, dragon, fairyMeepleId);
    if (!result.fairyInterrupted || !result.fairyMeepleId) {
        return {
            placedTiles: result.placedTiles,
            dragon: result.dragon,
            dragonPlayerId: null,
            fairyInterrupted: false,
        };
    }

    return {
        placedTiles: result.placedTiles,
        dragon: null,
        dragonPlayerId: getMeepleOwner(players, result.fairyMeepleId).id,
        fairyInterrupted: true,
    };
}
