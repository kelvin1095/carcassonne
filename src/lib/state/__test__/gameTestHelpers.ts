import { GameState } from '../game.svelte.ts';
import { createTile } from '../../game/__tests__/factories.ts';
import type { SingleTileDefinition } from '#lib/types/tiles.ts';

export function scarecrowFieldTile(id: string): SingleTileDefinition {
    return createTile(id, {
        features: [
            {
                id: `field-${id}`,
                type: 'field',
                edges: [],
                anchor: { x: 0.5, y: 0.5 },
                adjacentCityIds: [],
            },
        ],
    });
}

export function getPendingMeeplePlacementTarget(game: GameState, featureId: string) {
    const pendingTile = game.pendingMeepleTile;
    const target = game
        .getMeeplePlacementTargets()
        .find(
            ({ tileX, tileY, featureId: targetFeatureId }) =>
                tileX === pendingTile?.x &&
                tileY === pendingTile?.y &&
                targetFeatureId === featureId,
        );
    if (!target) throw new Error(`No pending meeple placement target for ${featureId}`);
    return target;
}

export function pigTriggerTiles(coatOfArms: boolean): [SingleTileDefinition, SingleTileDefinition] {
    const startingTile: SingleTileDefinition = {
        id: 'pig-start',
        image: '',
        category: 'start',
        role: 'start',
        edges: { north: 'field', east: 'city', south: 'field', west: 'field' },
        features: [
            {
                id: 'city',
                type: 'city',
                edges: ['east'],
                anchor: { x: 0.75, y: 0.5 },
                ...(coatOfArms ? { attributes: [{ type: 'coatOfArms' as const }] } : {}),
            },
        ],
    };
    const finishingTile: SingleTileDefinition = {
        id: 'pig-finish',
        image: '',
        category: 'regular',
        edges: { north: 'field', east: 'field', south: 'field', west: 'city' },
        features: [
            {
                id: 'city',
                type: 'city',
                edges: ['west'],
                anchor: { x: 0.25, y: 0.5 },
            },
            {
                id: 'field',
                type: 'field',
                edges: [],
                anchor: { x: 0.5, y: 0.75 },
                adjacentCityIds: ['city'],
            },
        ],
    };

    return [startingTile, finishingTile];
}

export function roadTile(id: string, roadEdges: ('east' | 'west')[]): SingleTileDefinition {
    return {
        id,
        image: '',
        category: 'regular',
        edges: {
            north: 'field',
            east: roadEdges.includes('east') ? 'road' : 'field',
            south: 'field',
            west: roadEdges.includes('west') ? 'road' : 'field',
        },
        features: [
            {
                id: 'road',
                type: 'road',
                edges: roadEdges,
                anchor: { x: 0.5, y: 0.5 },
                junctionRoadIds: [],
                adjacentCityIds: [],
            },
        ],
    };
}

export function mayorCityTile(
    id: string,
    cityEdges: ('north' | 'east' | 'south' | 'west')[],
): SingleTileDefinition {
    return createTile(id, {
        edges: {
            north: cityEdges.includes('north') ? 'city' : 'field',
            east: cityEdges.includes('east') ? 'city' : 'field',
            south: cityEdges.includes('south') ? 'city' : 'field',
            west: cityEdges.includes('west') ? 'city' : 'field',
        },
        features: [
            {
                id: 'city',
                type: 'city',
                edges: cityEdges,
                anchor: { x: 0.5, y: 0.5 },
            },
        ],
    });
}

export function goodsCityTiles(): [SingleTileDefinition, SingleTileDefinition] {
    return [
        {
            id: 'goods-start',
            image: '',
            category: 'start',
            role: 'start',
            edges: { north: 'field', east: 'city', south: 'field', west: 'field' },
            features: [
                {
                    id: 'city',
                    type: 'city',
                    edges: ['east'],
                    anchor: { x: 0.75, y: 0.5 },
                    attributes: [{ type: 'wheat', quantity: 2 }, { type: 'cloth' }],
                },
            ],
        },
        {
            id: 'goods-finish',
            image: '',
            category: 'regular',
            edges: { north: 'field', east: 'field', south: 'field', west: 'city' },
            features: [
                {
                    id: 'city',
                    type: 'city',
                    edges: ['west'],
                    anchor: { x: 0.25, y: 0.5 },
                    attributes: [{ type: 'chicken' }],
                },
            ],
        },
    ];
}
