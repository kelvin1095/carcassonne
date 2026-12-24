import { describe, expect, it } from 'vitest';
import { createPlacedTile, createTile } from './__tests__/factories.ts';
import {
    getDragonDirectionOptions,
    getDragonHoardCells,
    getDragonHoardLocation,
    isDragonHoardCell,
} from './dragon.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

function hoardTile(): PlacedTile {
    return createPlacedTile(
        createTile('hoard', {
            features: [
                {
                    id: 'hoard',
                    type: 'dragonHoard',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        }),
    );
}

describe('dragon direction rules', () => {
    it('faces any valid adjacent direction when no meeple is visible', () => {
        const hoard = hoardTile();
        const east = createPlacedTile(createTile('east'), 1, 0);
        const west = createPlacedTile(createTile('west'), -1, 0);

        expect(getDragonDirectionOptions([hoard, east, west], hoard)).toEqual(['east', 'west']);
    });

    it('only permits directions with a meeple in continuous line of sight', () => {
        const hoard = hoardTile();
        const east = createPlacedTile(createTile('east'), 1, 0);
        const west = createPlacedTile(
            createTile('west', {
                features: [
                    {
                        id: 'road',
                        type: 'road',
                        edges: [],
                        anchor: { x: 0.5, y: 0.5 },
                    },
                ],
            }),
            -1,
            0,
            0,
            [{ meepleId: 'meeple', featureId: 'road' }],
        );

        expect(getDragonDirectionOptions([hoard, east, west], hoard)).toEqual(['west']);
    });

    it('stops line of sight at a missing board cell', () => {
        const hoard = hoardTile();
        const east = createPlacedTile(createTile('east'), 1, 0);
        const far = createPlacedTile(
            createTile('far', {
                features: [
                    {
                        id: 'road',
                        type: 'road',
                        edges: [],
                        anchor: { x: 0.5, y: 0.5 },
                    },
                ],
            }),
            3,
            0,
            0,
            [{ meepleId: 'meeple', featureId: 'road' }],
        );

        expect(getDragonDirectionOptions([hoard, east, far], hoard)).toEqual(['east']);
    });

    it('allows choosing between multiple visible meeple directions', () => {
        const hoard = hoardTile();
        const withMeeple = (id: string, x: number): PlacedTile => {
            const tile = createPlacedTile(
                createTile(id, {
                    features: [
                        {
                            id: 'road',
                            type: 'road',
                            edges: [],
                            anchor: { x: 0.5, y: 0.5 },
                        },
                    ],
                }),
                x,
                0,
            );
            tile.meeples = [{ meepleId: `${id}-meeple`, featureId: 'road' }];
            return tile;
        };

        expect(
            getDragonDirectionOptions(
                [hoard, withMeeple('east', 1), withMeeple('west', -1)],
                hoard,
            ),
        ).toEqual(['east', 'west']);
    });

    it('locates the hoard cell after rotating a composite tile', () => {
        const tile: TileDefinition = {
            id: 'composite',
            image: '',
            category: 'river',
            width: 2,
            height: 1,
            segments: [
                {
                    x: 0,
                    y: 0,
                    edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
                    features: [],
                },
                {
                    x: 1,
                    y: 0,
                    edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
                    features: [
                        {
                            id: 'hoard',
                            type: 'dragonHoard',
                            edges: [],
                            anchor: { x: 0.5, y: 0.5 },
                        },
                    ],
                },
            ],
        };
        const placed = createPlacedTile(tile, 5, 4, 90);

        expect(getDragonHoardCells(placed)).toEqual([{ x: 5, y: 5 }]);
        expect(isDragonHoardCell([placed], 5, 5)).toBe(true);
        expect(isDragonHoardCell([placed], 5, 4)).toBe(false);
        expect(getDragonHoardLocation(placed)).toMatchObject({ x: 5, y: 5 });
        expect(getDragonDirectionOptions([placed], placed)).toEqual(['north']);
    });
});
