import { getBoardCoordinates, type BoardBounds } from '#lib/game/board.ts';
import { canPlaceTile } from '#lib/game/game.ts';
import {
    getOccupiedTileCells,
    getRotatedTileOriginOffset,
} from '#lib/game/placement.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

/** Resolves a dragged tile pointer into a candidate board placement. */
export function getTilePlacementPreview(
    dragPosition: { x: number; y: number } | null,
    boardRect: DOMRect | null,
    bounds: BoardBounds,
    zoom: number,
    previewTile: TileDefinition | null,
    previewRotation: number,
    candidateCellKeys: Set<string>,
): PlacedTile | null {
    if (!dragPosition || !boardRect || !previewTile) return null;

    const pointerPosition = getBoardCoordinates(
        dragPosition.x,
        dragPosition.y,
        boardRect,
        zoom,
        bounds,
    );
    if (!pointerPosition) return null;

    const originOffset = getRotatedTileOriginOffset(previewTile, previewRotation);
    const x = pointerPosition.x - originOffset.x;
    const y = pointerPosition.y - originOffset.y;
    const candidateTile: PlacedTile = {
        tile: previewTile,
        x,
        y,
        rotation: previewRotation,
        meeples: [],
    };
    const touchesCandidate = getOccupiedTileCells(candidateTile).some(({ x, y }) =>
        candidateCellKeys.has(`${x},${y}`),
    );

    return touchesCandidate ? candidateTile : null;
}

/** Checks whether a previewed tile may be committed to the board. */
export function isTilePreviewValid(
    previewTile: PlacedTile | null,
    placedTiles: PlacedTile[],
): boolean {
    return (
        previewTile !== null &&
        canPlaceTile(
            {
                tile: previewTile.tile,
                x: previewTile.x,
                y: previewTile.y,
                rotation: previewTile.rotation,
            },
            placedTiles,
        )
    );
}
