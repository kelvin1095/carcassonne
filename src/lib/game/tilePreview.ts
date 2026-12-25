import { getBoardCoordinates, type BoardBounds } from '#lib/game/board.ts';
import { canPlaceTile } from '#lib/game/tilePlacement.ts';
import { getOccupiedTileCells, getRotatedTileOriginOffset } from '#lib/game/placement.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

/** Resolves a dragged tile pointer into a candidate board placement. */
export function getTilePlacementPreview(
    dragPosition: { x: number; y: number } | null,
    boardRect: DOMRect | null,
    bounds: BoardBounds,
    zoom: number,
    previewTileDefinition: TileDefinition | null,
    previewRotation: number,
    candidateCellKeys: Set<string>,
): PlacedTile | null {
    if (!dragPosition || !boardRect || !previewTileDefinition) return null;

    const pointerPosition = getBoardCoordinates(
        dragPosition.x,
        dragPosition.y,
        boardRect,
        zoom,
        bounds,
    );
    if (!pointerPosition) return null;

    const originOffset = getRotatedTileOriginOffset(previewTileDefinition, previewRotation);
    const x = pointerPosition.x - originOffset.x;
    const y = pointerPosition.y - originOffset.y;
    const candidatePlacement: PlacedTile = {
        tile: previewTileDefinition,
        x,
        y,
        rotation: previewRotation,
        meeplePlacements: [],
    };
    const touchesCandidate = getOccupiedTileCells(candidatePlacement).some(({ x, y }) =>
        candidateCellKeys.has(`${x},${y}`),
    );

    return touchesCandidate ? candidatePlacement : null;
}

/** Checks whether a previewed tile may be committed to the board. */
export function isTilePreviewValid(
    previewPlacement: PlacedTile | null,
    placedTiles: PlacedTile[],
): boolean {
    return (
        previewPlacement !== null &&
        canPlaceTile(
            {
                tile: previewPlacement.tile,
                x: previewPlacement.x,
                y: previewPlacement.y,
                rotation: previewPlacement.rotation,
            },
            placedTiles,
        )
    );
}
