import { describe, expect, it } from 'vitest';
import { placeTile } from './game.ts';
import { createPlacedTile, createTile } from './__tests__/factories.ts';

describe('placeTile', () => {
    it('creates an empty meeple record only for a valid placement', () => {
        const existing = createPlacedTile(createTile('existing', { edges: { east: 'road' } }));
        const candidate = createTile('candidate', { edges: { west: 'road' } });
        const request = { tile: candidate, x: 1, y: 0, rotation: 0 };

        const result = placeTile(request, [existing]);

        expect(result).toEqual({
            placed: true,
            placedTile: {
                tile: candidate,
                x: 1,
                y: 0,
                rotation: 0,
                meeples: [],
            },
        });
        expect(existing.meeples).toEqual([]);
    });

    it('does not build a tile record for an overlap, edge mismatch, or disconnected request', () => {
        const existing = createPlacedTile(createTile('existing', { edges: { east: 'road' } }));
        const candidate = createTile('candidate', { edges: { west: 'city' } });

        expect(placeTile({ tile: existing.tile, x: 0, y: 0, rotation: 0 }, [existing])).toEqual({
            placed: false,
        });
        expect(placeTile({ tile: candidate, x: 1, y: 0, rotation: 0 }, [existing])).toEqual({
            placed: false,
        });
        expect(placeTile({ tile: candidate, x: 2, y: 0, rotation: 0 }, [existing])).toEqual({
            placed: false,
        });
    });
});
