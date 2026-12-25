import { describe, expect, it } from 'vitest';
import { getBoardBounds, getBoardCoordinates, getBoardSize } from './board.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

function placedTile(x: number, y: number): PlacedTile {
    const tile: TileDefinition = {
        id: `${x},${y}`,
        image: '',
        category: 'regular',
        edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
        features: [],
    };

    return { tile, x, y, rotation: 0, meeplePlacements: [] };
}

describe('board bounds', () => {
    it('adds one empty cell around all occupied coordinates', () => {
        const placedTiles = [placedTile(2, -1), placedTile(-3, 4)];

        expect(getBoardBounds(placedTiles)).toEqual({
            minX: -4,
            maxX: 3,
            minY: -2,
            maxY: 5,
        });
    });

    it('keeps the empty board centered around the origin', () => {
        expect(getBoardBounds([])).toEqual({
            minX: -1,
            maxX: 1,
            minY: -1,
            maxY: 1,
        });
    });
});

describe('board size', () => {
    it('converts inclusive bounds into grid and pixel dimensions', () => {
        expect(
            getBoardSize({
                minX: -2,
                maxX: 1,
                minY: 3,
                maxY: 5,
            }),
        ).toEqual({
            columns: 4,
            rows: 3,
            width: 800,
            height: 600,
        });
    });
});

describe('board coordinates', () => {
    const bounds = { minX: -1, maxX: 1, minY: -1, maxY: 1 };
    const boardRect = {
        left: 100,
        top: 50,
    } as DOMRect;

    it('converts a zoomed pointer into a board cell', () => {
        expect(getBoardCoordinates(350, 100, boardRect, 0.5, bounds)).toEqual({
            x: 1,
            y: -1,
        });
    });

    it('rejects pointers outside the board including the right and bottom edges', () => {
        expect(getBoardCoordinates(99, 100, boardRect, 1, bounds)).toBeNull();
        expect(getBoardCoordinates(700, 100, boardRect, 1, bounds)).toBeNull();
        expect(getBoardCoordinates(200, 650, boardRect, 1, bounds)).toBeNull();
    });
});
