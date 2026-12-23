import { describe, expect, it } from 'vitest';
import { getBoardViewCells, getRotatedAnchor, getTileBorderSegments } from './boardView.ts';
import { createPlacedTile, createTile } from './__tests__/factories.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';

describe('board view geometry', () => {
    it.each([
        { rotation: 0, expected: { x: 0.25, y: 0.75 } },
        { rotation: 90, expected: { x: 0.25, y: 0.25 } },
        { rotation: 180, expected: { x: 0.75, y: 0.25 } },
        { rotation: 270, expected: { x: 0.75, y: 0.75 } },
        { rotation: -90, expected: { x: 0.75, y: 0.75 } },
        { rotation: 450, expected: { x: 0.25, y: 0.25 } },
    ])('rotates feature anchors for $rotation degrees', ({ rotation, expected }) => {
        expect(getRotatedAnchor({ x: 0.25, y: 0.75 }, rotation)).toEqual(expected);
    });

    it('returns no anchor or view cells when no source exists', () => {
        expect(getRotatedAnchor(undefined, 90)).toBeNull();
        expect(getBoardViewCells([])).toEqual({ occupied: [], candidates: [], all: [] });
    });

    it('deduplicates candidate cells around every occupied cell', () => {
        const first = createPlacedTile(createTile('first'), 0, 0);
        const second = createPlacedTile(createTile('second'), 1, 0);

        const view = getBoardViewCells([first, second]);
        const key = ({ x, y }: { x: number; y: number }) => `${x},${y}`;

        expect(view.occupied.map(key)).toEqual(['0,0', '1,0']);
        expect(new Set(view.candidates.map(key))).toEqual(
            new Set(['-1,0', '0,-1', '0,1', '1,-1', '1,1', '2,0']),
        );
        expect(view.all.map(key)).toHaveLength(8);
    });

    it('uses every composite segment when building candidate cells', () => {
        const composite: TileDefinition = {
            id: 'composite',
            image: '',
            category: 'regular',
            width: 2,
            height: 1,
            segments: [
                { x: 0, y: 0, edges: { ...createTile('first').edges }, features: [] },
                { x: 1, y: 0, edges: { ...createTile('second').edges }, features: [] },
            ],
        };

        const view = getBoardViewCells([createPlacedTile(composite)]);

        expect(view.occupied).toEqual([
            { x: 0, y: 0 },
            { x: 1, y: 0 },
        ]);
        expect(view.all).toHaveLength(8);
    });
});

describe('tile borders', () => {
    it('draws one deduplicated border for every cell edge at the selected zoom', () => {
        const placed = createPlacedTile(createTile('placed'));

        const borders = getTileBorderSegments(
            [placed],
            null,
            { minX: -1, maxX: 1, minY: -1, maxY: 1 },
            2,
        );

        expect(borders).toHaveLength(4);
        expect(borders.every(({ width, height }) => width === 200 || height === 200)).toBe(true);
        expect(
            borders
                .filter(({ key }) => key.startsWith('vertical'))
                .every(({ width }) => width === 0.5),
        ).toBe(true);
        expect(
            borders
                .filter(({ key }) => key.startsWith('horizontal'))
                .every(({ height }) => height === 0.5),
        ).toBe(true);
    });

    it('marks the complete preview outline, including the shared edge, as preview', () => {
        const placed = createPlacedTile(createTile('placed'), 0, 0);
        const preview = createPlacedTile(createTile('preview'), 1, 0);

        const borders = getTileBorderSegments(
            [placed],
            preview,
            { minX: 0, maxX: 1, minY: 0, maxY: 1 },
            1,
        );

        expect(borders).toHaveLength(7);
        expect(borders.filter(({ preview: isPreview }) => isPreview)).toHaveLength(4);
        expect(borders.find(({ key }) => key === 'vertical-1-0')?.preview).toBe(true);
    });
});
