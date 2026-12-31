import { describe, expect, it } from 'vitest';
import {
    getAllFeatureComponents,
    getCompletedFeatureComponentsForTile,
    getFeatureComponent,
    getFeatureComponentsForTile,
} from './feature.ts';
import { dragonAndFairyTiles } from '#lib/data/dragonAndFairyTiles.ts';
import type { EdgeType, PlacedTile, SingleTileDefinition, TileFeature } from '#lib/types/tiles.ts';

const fieldEdges: Record<'north' | 'east' | 'south' | 'west', EdgeType> = {
    north: 'field',
    east: 'field',
    south: 'field',
    west: 'field',
};

function roadTile(id: string, edges: ('east' | 'west')[], x: number, y: number): PlacedTile {
    const tile: SingleTileDefinition = {
        id,
        image: '',
        category: 'regular',
        edges: {
            ...fieldEdges,
            ...Object.fromEntries(edges.map((edge) => [edge, 'road'])),
        },
        features: [
            {
                id: 'road',
                type: 'road',
                edges,
                anchor: { x: 0.5, y: 0.5 },
                junctionRoadIds: [],
                adjacentCityIds: [],
            },
        ],
    };

    return { tile, x, y, rotation: 0, meeplePlacements: [] };
}

function cityTile(
    id: string,
    edges: ('north' | 'east' | 'south' | 'west')[],
    x: number,
    y: number,
): PlacedTile {
    const tile: SingleTileDefinition = {
        id,
        image: '',
        category: 'regular',
        edges: {
            ...fieldEdges,
            ...Object.fromEntries(edges.map((edge) => [edge, 'city'])),
        },
        features: [
            {
                id: 'city',
                type: 'city',
                edges,
                anchor: { x: 0.5, y: 0.5 },
            },
        ],
    };

    return { tile, x, y, rotation: 0, meeplePlacements: [] };
}

function townHallAt(x: number, y: number): PlacedTile {
    return {
        tile: {
            id: 'town-hall',
            image: '',
            category: 'townHall',
            edges: {
                north: 'townHall',
                east: 'townHall',
                south: 'townHall',
                west: 'townHall',
            },
            features: [],
        },
        x,
        y,
        rotation: 0,
        meeplePlacements: [],
    };
}

describe('feature components', () => {
    it('returns null when the requested tile or feature is absent', () => {
        const tile = roadTile('road', ['east'], 0, 0);

        expect(getFeatureComponent([tile], 5, 5, 'road')).toBeNull();
        expect(getFeatureComponent([tile], 0, 0, 'missing')).toBeNull();
    });

    it('connects a closed road across tiles and marks it complete', () => {
        const first = roadTile('first', ['east'], 0, 0);
        const second = roadTile('second', ['west'], 1, 0);

        const component = getFeatureComponent([first, second], 0, 0, 'road');

        expect(component?.complete).toBe(true);
        expect(component?.features).toHaveLength(2);
    });

    it('closes a road at a town hall edge and includes it in affected components', () => {
        const road = roadTile('road', ['east'], 0, 0);
        const townHall: PlacedTile = {
            tile: {
                id: 'town-hall',
                image: '',
                category: 'townHall',
                edges: {
                    north: 'townHall',
                    east: 'townHall',
                    south: 'townHall',
                    west: 'townHall',
                },
                features: [],
            },
            x: 1,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        };

        const component = getFeatureComponent([road, townHall], 0, 0, 'road');

        expect(component?.complete).toBe(true);
        expect(component?.features).toHaveLength(1);
        expect(getFeatureComponentsForTile([road, townHall], townHall)).toContainEqual(component);
    });

    it('does not include an already completed city on a town hall field edge', () => {
        const city = cityTile('city-field', [], 0, 0);
        const townHall = townHallAt(1, 0);

        const component = getFeatureComponent([city, townHall], 0, 0, 'city');

        expect(component?.complete).toBe(true);
        expect(getFeatureComponentsForTile([city, townHall], townHall)).not.toContainEqual(
            component,
        );
    });

    it('completes and includes a city on the exact town hall edge', () => {
        const city = cityTile('city-edge', ['east'], 0, 0);
        const townHall = townHallAt(1, 0);

        const component = getFeatureComponent([city, townHall], 0, 0, 'city');

        expect(component?.complete).toBe(true);
        expect(getFeatureComponentsForTile([city, townHall], townHall)).toContainEqual(component);
    });

    it('returns one component for a road connected across multiple tiles', () => {
        const first = roadTile('first', ['east'], 0, 0);
        const second = roadTile('second', ['west'], 1, 0);

        const components = getAllFeatureComponents([first, second]);

        expect(components).toHaveLength(1);
        expect(components[0]?.features).toHaveLength(2);
    });

    it('finds completed components involving the newly placed tile', () => {
        const first = roadTile('first', ['east'], 0, 0);
        const second = roadTile('second', ['west'], 1, 0);

        const completed = getCompletedFeatureComponentsForTile([first, second], second);

        expect(completed).toHaveLength(1);
        expect(completed[0]?.complete).toBe(true);
    });

    it('finds incomplete components extended by a newly placed tile', () => {
        const first = roadTile('first', ['east'], 0, 0);
        const second = roadTile('second', ['west', 'east'], 1, 0);

        const affected = getFeatureComponentsForTile([first, second], second);

        expect(affected).toHaveLength(1);
        expect(affected[0]?.complete).toBe(false);
        expect(affected[0]?.features).toHaveLength(2);
    });

    it('marks a road with an unmatched boundary as incomplete', () => {
        const tile = roadTile('open-road', ['east', 'west'], 0, 0);

        const component = getFeatureComponent([tile], 0, 0, 'road');

        expect(component?.complete).toBe(false);
    });

    it('marks a road with no external boundaries as complete', () => {
        const tile = roadTile('closed-road', [], 0, 0);

        const component = getFeatureComponent([tile], 0, 0, 'road');

        expect(component?.complete).toBe(true);
        expect(component?.features).toHaveLength(1);
    });

    it('connects matching feature IDs across composite tile segments', () => {
        const tile: PlacedTile = {
            tile: {
                id: 'composite-road',
                image: '',
                category: 'regular',
                width: 2,
                height: 1,
                segments: [
                    {
                        x: 0,
                        y: 0,
                        edges: { ...fieldEdges, east: 'road' },
                        features: [
                            {
                                id: 'road',
                                type: 'road',
                                edges: ['east'],
                                anchor: { x: 0.5, y: 0.5 },
                                junctionRoadIds: [],
                                adjacentCityIds: [],
                            },
                        ],
                    },
                    {
                        x: 1,
                        y: 0,
                        edges: { ...fieldEdges, west: 'road' },
                        features: [
                            {
                                id: 'road',
                                type: 'road',
                                edges: ['west'],
                                anchor: { x: 0.5, y: 0.5 },
                                junctionRoadIds: [],
                                adjacentCityIds: [],
                            },
                        ],
                    },
                ],
            },
            x: 0,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        };

        const component = getFeatureComponent([tile], 0, 0, 'road');

        expect(component?.complete).toBe(true);
        expect(component?.features).toHaveLength(2);
    });

    it('completes a monastery only when all eight neighboring cells are occupied', () => {
        const monasteryFeature: TileFeature = {
            id: 'monastery',
            type: 'monastery',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const center: PlacedTile = {
            tile: {
                id: 'monastery',
                image: '',
                category: 'regular',
                edges: fieldEdges,
                features: [monasteryFeature],
            },
            x: 0,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        };
        const neighbors: PlacedTile[] = [];
        for (let x = -1; x <= 1; x++) {
            for (let y = -1; y <= 1; y++) {
                if (x === 0 && y === 0) continue;
                neighbors.push({
                    tile: {
                        id: `neighbor-${x}-${y}`,
                        image: '',
                        category: 'regular',
                        edges: fieldEdges,
                        features: [],
                    },
                    x,
                    y,
                    rotation: 0,
                    meeplePlacements: [],
                });
            }
        }

        expect(getFeatureComponent([center, ...neighbors], 0, 0, 'monastery')?.complete).toBe(true);
        expect(
            getFeatureComponent([center, ...neighbors.slice(1)], 0, 0, 'monastery')?.complete,
        ).toBe(false);
    });

    it('counts both cells of the Dragon & Fairy river start for monastery completion', () => {
        const riverStart = dragonAndFairyTiles.find(({ role }) => role === 'riverStart');
        if (!riverStart) throw new Error('Expected the Dragon & Fairy river start tile');

        const start: PlacedTile = {
            tile: riverStart,
            x: 0,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        };
        const surroundingCells = [
            [0, -1],
            [1, -1],
            [2, -1],
            [2, 0],
            [0, 1],
            [1, 1],
            [2, 1],
        ];
        const neighbors = surroundingCells.map(([x, y], index) => ({
            tile: {
                id: `neighbor-${index}`,
                image: '',
                category: 'regular' as const,
                edges: fieldEdges,
                features: [],
            },
            x: x ?? 0,
            y: y ?? 0,
            rotation: 0,
            meeplePlacements: [],
        }));

        expect(getFeatureComponent([start, ...neighbors], 0, 0, 'monastery_1')?.complete).toBe(
            true,
        );
        expect(
            getFeatureComponent([start, ...neighbors.slice(1)], 0, 0, 'monastery_1')?.complete,
        ).toBe(false);
    });

    it('treats a diagonally adjacent tile as part of monastery completion without requiring contact', () => {
        const monasteryFeature: TileFeature = {
            id: 'monastery',
            type: 'monastery',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const monastery: PlacedTile = {
            tile: {
                id: 'monastery',
                image: '',
                category: 'regular',
                edges: fieldEdges,
                features: [monasteryFeature],
            },
            x: 0,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        };
        const diagonal: PlacedTile = {
            tile: {
                id: 'diagonal',
                image: '',
                category: 'regular',
                edges: fieldEdges,
                features: [],
            },
            x: 1,
            y: 1,
            rotation: 0,
            meeplePlacements: [],
        };

        expect(getFeatureComponentsForTile([monastery, diagonal], diagonal)).toContainEqual(
            expect.objectContaining({ type: 'monastery', complete: false }),
        );
        expect(getFeatureComponentsForTile([monastery, diagonal], { ...diagonal, x: 2 })).toEqual(
            [],
        );
    });
});
