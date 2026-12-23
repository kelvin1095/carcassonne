import type { PlacedTile } from '#lib/types/tiles.ts';
import type { PlacementRequest, PlacementResult } from '#lib/types/game.ts';
import {
    edgesMatch,
    getRotatedTileSegments,
    riverTileConnects,
    tileTouchesExisting,
} from '#lib/game/placement.ts';

/** Checks whether a tile can be placed at the requested position and rotation. */
export function canPlaceTile(request: PlacementRequest, placedTiles: PlacedTile[]): boolean {
    const newSegments = getRotatedTileSegments(request.tile, request.rotation);
    const occupied = new Set(
        placedTiles.flatMap((tile) =>
            getRotatedTileSegments(tile.tile, tile.rotation).map(
                (segment) => `${tile.x + segment.x},${tile.y + segment.y}`,
            ),
        ),
    );

    if (
        newSegments.some((segment) =>
            occupied.has(`${request.x + segment.x},${request.y + segment.y}`),
        )
    ) {
        return false;
    }

    if (!tileTouchesExisting(request.tile, request.x, request.y, request.rotation, placedTiles)) {
        return false;
    }

    if (!edgesMatch(request.tile, request.x, request.y, request.rotation, placedTiles)) {
        return false;
    }

    if (!Number.isFinite(request.rotation) || request.rotation % 90 !== 0) {
        return false;
    }

    return riverTileConnects(request.tile, request.x, request.y, request.rotation, placedTiles);
}

/** Validates a placement request and builds the tile record to add to the board. */
export function placeTile(request: PlacementRequest, placedTiles: PlacedTile[]): PlacementResult {
    if (!canPlaceTile(request, placedTiles)) return { placed: false };
    const rotation = ((request.rotation % 360) + 360) % 360;

    return {
        placed: true,
        placedTile: {
            tile: request.tile,
            x: request.x,
            y: request.y,
            rotation: rotation,
            meeples: [],
        },
    };
}
