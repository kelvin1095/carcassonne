import { describe, expect, it } from 'vitest';
import { hasValidTilePlacement, placeTile } from './tilePlacement.ts';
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
                meeplePlacements: [],
            },
        });
        expect(existing.meeplePlacements).toEqual([]);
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

    it.each([
        [-90, 270],
        [360, 0],
        [450, 90],
    ])('normalizes a %s degree rotation to %s degrees', (rotation, expected) => {
        const existing = createPlacedTile(createTile('existing'));
        const candidate = createTile('candidate');

        const result = placeTile({ tile: candidate, x: 1, y: 0, rotation }, [existing]);

        expect(result.placedTile?.rotation).toBe(expected);
    });

    it.each([45, Number.NaN, Number.POSITIVE_INFINITY])(
        'rejects an invalid %s degree rotation',
        (rotation) => {
            const existing = createPlacedTile(createTile('existing'));
            const candidate = createTile('candidate');

            expect(placeTile({ tile: candidate, x: 1, y: 0, rotation }, [existing])).toEqual({
                placed: false,
            });
        },
    );

    it.each([
        [0.5, 0],
        [0, 0.5],
        [Number.NaN, 0],
        [0, Number.POSITIVE_INFINITY],
    ])('rejects invalid board coordinates (%s, %s)', (x, y) => {
        const existing = createPlacedTile(createTile('existing'));
        const candidate = createTile('candidate');

        expect(placeTile({ tile: candidate, x, y, rotation: 0 }, [existing])).toEqual({
            placed: false,
        });
    });
});

describe('hasValidTilePlacement', () => {
    it('finds a valid candidate rotation', () => {
        const existing = createPlacedTile(createTile('existing', { edges: { east: 'road' } }));
        const candidate = createTile('candidate', { edges: { west: 'road' } });

        expect(hasValidTilePlacement(candidate, [existing])).toBe(true);
    });

    it('rejects a tile with no matching placement at any rotation', () => {
        const existing = createPlacedTile(
            createTile('existing', {
                edges: {
                    north: 'field',
                    east: 'field',
                    south: 'field',
                    west: 'field',
                },
            }),
        );
        const candidate = createTile('candidate', {
            edges: {
                north: 'city',
                east: 'city',
                south: 'city',
                west: 'city',
            },
        });

        expect(hasValidTilePlacement(candidate, [existing])).toBe(false);
    });
});
