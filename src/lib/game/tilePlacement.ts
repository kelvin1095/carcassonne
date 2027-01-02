import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';
import type { PlacementRequest, PlacementResult } from '#lib/types/game.ts';
import {
    edgesMatch,
    getPlacedTileSegmentIndex,
    getRotatedTileSegments,
    getRotatedTileOriginOffset,
    riverTileConnects,
    tileTouchesExisting,
} from '#lib/game/placement.ts';
import { getBoardViewCells } from '#lib/game/boardView.ts';

/** Reports whether a tile is valid for the requested placement. */
export function canPlaceTile(request: PlacementRequest, placedTiles: PlacedTile[]): boolean {
    if (
        !Number.isFinite(request.x) ||
        !Number.isInteger(request.x) ||
        !Number.isFinite(request.y) ||
        !Number.isInteger(request.y) ||
        !Number.isFinite(request.rotation) ||
        request.rotation % 90 !== 0
    ) {
        return false;
    }

    const newSegments = getRotatedTileSegments(request.tile, request.rotation);
    const index = getPlacedTileSegmentIndex(placedTiles);

    if (
        newSegments.some((segment) =>
            index.segmentsByCell.has(`${request.x + segment.x},${request.y + segment.y}`),
        )
    ) {
        return false;
    }

    if (
        !tileTouchesExisting(
            request.tile,
            request.x,
            request.y,
            request.rotation,
            placedTiles,
            index,
        )
    ) {
        return false;
    }

    if (!edgesMatch(request.tile, request.x, request.y, request.rotation, placedTiles, index)) {
        return false;
    }

    return riverTileConnects(
        request.tile,
        request.x,
        request.y,
        request.rotation,
        placedTiles,
        index,
    );
}

/** Places tile. */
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
            meeplePlacements: [],
        },
    };
}

/** Reports whether the tile has at least one valid board placement. */
export function hasValidTilePlacement(
    tile: TileDefinition,
    placedTiles: readonly PlacedTile[],
): boolean {
    const candidates = getBoardViewCells([...placedTiles]).candidates;
    for (const rotation of [0, 90, 180, 270]) {
        const originOffset = getRotatedTileOriginOffset(tile, rotation);
        for (const candidate of candidates) {
            if (
                canPlaceTile(
                    {
                        tile,
                        x: candidate.x - originOffset.x,
                        y: candidate.y - originOffset.y,
                        rotation,
                    },
                    [...placedTiles],
                )
            ) {
                return true;
            }
        }
    }
    return false;
}
