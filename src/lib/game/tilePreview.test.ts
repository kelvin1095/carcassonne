import { describe, expect, it } from 'vitest';
import { getTilePlacementPreview, isTilePreviewValid } from './tilePreview.ts';
import {
    createBoardRect,
    createPlacedTile,
    createTile,
    fieldEdges,
} from './__tests__/factories.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';

const bounds = { minX: 0, maxX: 2, minY: 0, maxY: 2 };

describe('tile placement preview', () => {
    it('requires a pointer, board rectangle, and tile', () => {
        const tile = createTile('tile');

        expect(
            getTilePlacementPreview(null, createBoardRect(), bounds, 1, tile, 0, new Set(['0,0'])),
        ).toBeNull();
        expect(
            getTilePlacementPreview({ x: 50, y: 50 }, null, bounds, 1, tile, 0, new Set(['0,0'])),
        ).toBeNull();
        expect(
            getTilePlacementPreview(
                { x: 50, y: 50 },
                createBoardRect(),
                bounds,
                1,
                null,
                0,
                new Set(['0,0']),
            ),
        ).toBeNull();
    });

    it('returns no preview outside the board or outside the candidate cells', () => {
        const tile = createTile('tile');

        expect(
            getTilePlacementPreview(
                { x: 600, y: 50 },
                createBoardRect(),
                bounds,
                1,
                tile,
                0,
                new Set(['2,0']),
            ),
        ).toBeNull();
        expect(
            getTilePlacementPreview(
                { x: 250, y: 50 },
                createBoardRect(),
                bounds,
                1,
                tile,
                0,
                new Set(['0,0']),
            ),
        ).toBeNull();
    });

    it('places a rotated composite tile relative to its rotated drag anchor', () => {
        const composite: TileDefinition = {
            id: 'composite',
            image: '',
            category: 'regular',
            width: 2,
            height: 1,
            segments: [
                { x: 0, y: 0, edges: { ...fieldEdges }, features: [] },
                { x: 1, y: 0, edges: { ...fieldEdges }, features: [] },
            ],
        };

        const preview = getTilePlacementPreview(
            { x: 250, y: 50 },
            createBoardRect(),
            bounds,
            1,
            composite,
            180,
            new Set(['1,0']),
        );

        expect(preview).toEqual({
            tile: composite,
            x: 0,
            y: 0,
            rotation: 180,
            meeplePlacements: [],
        });
    });

    it('validates a preview with the same rules as committed placement', () => {
        const existing = createPlacedTile(createTile('existing', { edges: { east: 'road' } }));
        const matching = createPlacedTile(
            createTile('matching', { edges: { west: 'road' } }),
            1,
            0,
        );
        const mismatching = createPlacedTile(
            createTile('mismatching', { edges: { west: 'city' } }),
            1,
            0,
        );

        expect(isTilePreviewValid(null, [existing])).toBe(false);
        expect(isTilePreviewValid(matching, [existing])).toBe(true);
        expect(isTilePreviewValid(mismatching, [existing])).toBe(false);
    });
});
