import { describe, expect, it } from 'vitest';
import { getBoardViewCells, getRotatedAnchor } from './boardView.ts';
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
