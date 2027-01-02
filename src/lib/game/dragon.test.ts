import { describe, expect, it } from 'vitest';
import { createPlacedTile, createTile } from './__tests__/factories.ts';
import {
    getDragonDirectionOptions,
    getDragonDirectionOptionsForCell,
    getDragonHoardCells,
    getDragonHoardLocation,
    isDragonHoardCell,
    sweepDragon,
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
                        junctionRoadIds: [],
                        adjacentCityIds: [],
                    },
                ],
            }),
            -1,
            0,
            0,
            [{ meepleId: 'meeple', featureId: 'road', cellX: -1, cellY: 0 }],
        );

        expect(getDragonDirectionOptions([hoard, east, west], hoard)).toEqual(['west']);
    });

    it('includes a Large Meeple in dragon orientation line of sight', () => {
        const hoard = hoardTile();
        const east = createPlacedTile(createTile('east'), 1, 0);
        const west = createPlacedTile(createTile('west'), -1, 0, 0, [
            { meepleId: 'large-meeple', featureId: 'city', cellX: -1, cellY: 0 },
        ]);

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
                        junctionRoadIds: [],
                        adjacentCityIds: [],
                    },
                ],
            }),
            3,
            0,
            0,
            [{ meepleId: 'meeple', featureId: 'road', cellX: 3, cellY: 0 }],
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
                            junctionRoadIds: [],
                            adjacentCityIds: [],
                        },
                    ],
                }),
                x,
                0,
            );
            tile.meeplePlacements = [
                { meepleId: `${id}-meeple`, featureId: 'road', cellX: x, cellY: 0 },
            ];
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

    it('sweeps to the last contiguous cell and eats only meeples in crossed cells', () => {
        const start = createPlacedTile(createTile('start'), 0, 0, 0, [
            { meepleId: 'safe', featureId: 'road', cellX: 0, cellY: 0 },
        ]);
        const east = createPlacedTile(createTile('east'), 1, 0, 0, [
            { meepleId: 'eaten', featureId: 'road', cellX: 1, cellY: 0 },
            {
                meepleId: 'attached',
                featureId: 'road',
                cellX: 4,
                cellY: 0,
                attachedMeepleId: 'eaten',
            },
        ]);
        const farEast = createPlacedTile(createTile('far-east'), 2, 0, 0, [
            { meepleId: 'also-eaten', featureId: 'road', cellX: 2, cellY: 0 },
        ]);
        const gapThenTile = createPlacedTile(createTile('after-gap'), 4, 0);

        const result = sweepDragon([start, east, farEast, gapThenTile], {
            cellX: 0,
            cellY: 0,
            direction: 'east',
        });

        expect(result.dragon).toEqual({ cellX: 2, cellY: 0, direction: 'east' });
        expect(result.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([
            { meepleId: 'safe', featureId: 'road', cellX: 0, cellY: 0 },
        ]);
    });

    it('removes Large Meeples and expansion followers without type filtering', () => {
        const board = [
            createPlacedTile(createTile('start'), 0, 0),
            createPlacedTile(createTile('east'), 1, 0, 0, [
                { meepleId: 'large', featureId: 'city', cellX: 1, cellY: 0 },
                { meepleId: 'messenger', featureId: 'road', cellX: 1, cellY: 0 },
                { meepleId: 'scarecrow', featureId: 'field', cellX: 1, cellY: 0 },
            ]),
        ];

        const result = sweepDragon(board, {
            cellX: 0,
            cellY: 0,
            direction: 'east',
        });

        expect(result.placedTiles[1]?.meeplePlacements).toEqual([]);
    });

    it('stops at the fairy and eats only the other meeples on its cell', () => {
        const start = createPlacedTile(createTile('start'));
        const fairyTile = createPlacedTile(createTile('fairy-tile'), 1, 0, 0, [
            { meepleId: 'fairy', featureId: 'road', cellX: 1, cellY: 0 },
            { meepleId: 'same-cell', featureId: 'city', cellX: 1, cellY: 0 },
        ]);
        const behindFairy = createPlacedTile(createTile('behind-fairy'), 2, 0, 0, [
            { meepleId: 'behind', featureId: 'road', cellX: 2, cellY: 0 },
        ]);

        const result = sweepDragon(
            [start, fairyTile, behindFairy],
            { cellX: 0, cellY: 0, direction: 'east' },
            'fairy',
        );

        expect(result.fairyInterrupted).toBe(true);
        expect(result.dragon).toEqual({ cellX: 1, cellY: 0, direction: 'east' });
        expect(result.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([
            { meepleId: 'fairy', featureId: 'road', cellX: 1, cellY: 0 },
            { meepleId: 'behind', featureId: 'road', cellX: 2, cellY: 0 },
        ]);
    });

    it('uses board cells for direction options and composite destinations', () => {
        const composite: PlacedTile = {
            tile: {
                id: 'wide',
                image: '',
                category: 'regular',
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
                        features: [],
                    },
                ],
            },
            x: 1,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        };
        const west = createPlacedTile(createTile('west'), 0, 0);
        const northEast = createPlacedTile(createTile('north-east'), 2, -1);

        expect(getDragonDirectionOptionsForCell([west, composite, northEast], 2, 0)).toEqual([
            'north',
            'west',
        ]);
    });
});
