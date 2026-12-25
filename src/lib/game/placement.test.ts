import { describe, expect, it } from 'vitest';
import { canPlaceTile } from './tilePlacement.ts';
import {
    getRotatedTileDimensions,
    getRotatedTileSegments,
    riverTileConnects,
} from './placement.ts';
import type {
    EdgeType,
    PlacedTile,
    SingleTileDefinition,
    TileDefinition,
} from '#lib/types/tiles.ts';

const fieldEdges: Record<'north' | 'east' | 'south' | 'west', EdgeType> = {
    north: 'field',
    east: 'field',
    south: 'field',
    west: 'field',
};

function createTile(
    id: string,
    edges: Partial<SingleTileDefinition['edges']> = {},
): SingleTileDefinition {
    return {
        id,
        image: '',
        category: 'regular',
        edges: { ...fieldEdges, ...edges },
        features: [],
    };
}

function place(tile: TileDefinition, x: number, y: number, rotation = 0): PlacedTile {
    return { tile, x, y, rotation, meeplePlacements: [] };
}

describe('tile placement', () => {
    it('accepts a touching tile whose shared edge matches', () => {
        const existing = createTile('existing', { east: 'road' });
        const candidate = createTile('candidate', { west: 'road' });

        expect(
            canPlaceTile({ tile: candidate, x: 1, y: 0, rotation: 0 }, [place(existing, 0, 0)]),
        ).toBe(true);
    });

    it('rejects mismatched, overlapping, and disconnected placements', () => {
        const existing = createTile('existing', { east: 'road' });
        const candidate = createTile('candidate', { west: 'city' });
        const placedTiles = [place(existing, 0, 0)];

        expect(canPlaceTile({ tile: candidate, x: 1, y: 0, rotation: 0 }, placedTiles)).toBe(false);
        expect(canPlaceTile({ tile: existing, x: 0, y: 0, rotation: 0 }, placedTiles)).toBe(false);
        expect(canPlaceTile({ tile: candidate, x: 2, y: 0, rotation: 0 }, placedTiles)).toBe(false);
    });

    it('rotates composite segments and their dimensions together', () => {
        const composite: TileDefinition = {
            id: 'composite',
            image: '',
            category: 'regular',
            width: 2,
            height: 1,
            segments: [
                {
                    x: 0,
                    y: 0,
                    edges: { ...fieldEdges, east: 'road' },
                    features: [],
                },
                {
                    x: 1,
                    y: 0,
                    edges: { ...fieldEdges, west: 'road' },
                    features: [],
                },
            ],
        };

        const segments = getRotatedTileSegments(composite, 90);

        expect(segments.map(({ x, y }) => ({ x, y }))).toEqual([
            { x: 0, y: 0 },
            { x: 0, y: 1 },
        ]);
        expect(segments[0]?.edges).toEqual({
            north: 'field',
            east: 'field',
            south: 'road',
            west: 'field',
        });
        expect(getRotatedTileDimensions(composite, 90)).toEqual({ width: 1, height: 2 });
    });

    it('requires exactly one connection to the existing river', () => {
        const start = createTile('start', { east: 'river', north: 'river' });
        const riverTile = createTile('river-tile', {
            west: 'river',
            east: 'river',
            south: 'river',
        });
        const northTile = createTile('north-tile', { south: 'river' });

        riverTile.category = 'river';

        expect(
            riverTileConnects(riverTile, 1, 0, 0, [place(start, 0, 0), place(northTile, 1, -1)]),
        ).toBe(true);

        const branch = createTile('branch', { west: 'river', north: 'river' });
        branch.category = 'river';
        expect(
            riverTileConnects(branch, 1, 0, 0, [place(start, 0, 0), place(northTile, 1, -1)]),
        ).toBe(false);
    });
});
