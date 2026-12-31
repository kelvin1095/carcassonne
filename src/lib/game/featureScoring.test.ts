import { describe, expect, it } from 'vitest';
import type { FeatureComponent } from './feature.ts';
import {
    calculateCompletedFeatureScore,
    calculateIncompleteFeatureScore,
} from './featureScoring.ts';

import type { PlacedTile, TileFeature } from '#lib/types/tiles.ts';

function placedTile(id: string, x: number, features: TileFeature[] = []): PlacedTile {
    return {
        tile: {
            id,
            image: '',
            category: 'regular',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features,
        },
        x,
        y: 0,
        rotation: 0,
        meeplePlacements: [],
    };
}

function component(
    type: FeatureComponent['type'],
    tiles: { tile: PlacedTile; feature: TileFeature }[],
): FeatureComponent {
    return {
        type,
        complete: false,
        features: tiles.map(({ tile, feature }) => ({
            tile,
            feature,
            key: `${tile.x},${tile.y}:${feature.id}`,
            x: tile.x,
            y: tile.y,
        })),
    };
}

describe('feature scoring', () => {
    it('scores distinct city tiles once and adds every coat of arms', () => {
        const firstTile = placedTile('first', 0);
        const firstFeature: TileFeature = {
            id: 'city',
            type: 'city',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            attributes: [{ type: 'coatOfArms', quantity: 2 }],
        };
        const secondTile = placedTile('second', 1);
        const splitFeature: TileFeature = {
            id: 'city',
            type: 'city',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const city = component('city', [
            { tile: firstTile, feature: firstFeature },
            {
                tile: firstTile,
                feature: { ...firstFeature, id: 'city-second-segment', attributes: undefined },
            },
            { tile: secondTile, feature: splitFeature },
        ]);

        expect(calculateCompletedFeatureScore([firstTile, secondTile], city)).toBe(8);
        expect(calculateIncompleteFeatureScore([firstTile, secondTile], city)).toBe(4);
    });

    it('counts a road tile once when two of its segments belong to the same road', () => {
        const sharedTile = placedTile('shared', 0);
        const otherTile = placedTile('other', 1);
        const firstSegment: TileFeature = {
            id: 'road_1',
            type: 'road',
            edges: ['east'],
            anchor: { x: 0.25, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };
        const secondSegment: TileFeature = {
            id: 'road_2',
            type: 'road',
            edges: ['west'],
            anchor: { x: 0.75, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };
        const connectingSegment: TileFeature = {
            id: 'road',
            type: 'road',
            edges: ['west'],
            anchor: { x: 0.5, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };
        const road = component('road', [
            { tile: sharedTile, feature: firstSegment },
            { tile: sharedTile, feature: secondSegment },
            { tile: otherTile, feature: connectingSegment },
        ]);

        expect(
            calculateCompletedFeatureScore(
                road.features.map(({ tile }) => tile),
                road,
            ),
        ).toBe(2);
        expect(calculateIncompleteFeatureScore([sharedTile, otherTile], road)).toBe(2);
    });

    it('applies cathedral and inn multipliers to completed features', () => {
        const tile = placedTile('special', 0);
        const city = component('city', [
            {
                tile,
                feature: {
                    id: 'city',
                    type: 'city',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    attributes: [{ type: 'cathedral' }],
                },
            },
        ]);
        const road = component('road', [
            {
                tile,
                feature: {
                    id: 'road',
                    type: 'road',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    attributes: [{ type: 'inn' }],
                    junctionRoadIds: [],
                    adjacentCityIds: [],
                },
            },
        ]);

        expect(
            calculateCompletedFeatureScore(
                city.features.map(({ tile }) => tile),
                city,
            ),
        ).toBe(3);
        expect(
            calculateCompletedFeatureScore(
                road.features.map(({ tile }) => tile),
                road,
            ),
        ).toBe(2);
    });

    it('scores an unfinished inn road by its tiles', () => {
        const firstTile = placedTile('inn-first', 0);
        const secondTile = placedTile('inn-second', 1);
        const road = component('road', [
            {
                tile: firstTile,
                feature: {
                    id: 'road',
                    type: 'road',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    attributes: [{ type: 'inn' }],
                    junctionRoadIds: [],
                    adjacentCityIds: [],
                },
            },
            {
                tile: secondTile,
                feature: {
                    id: 'road',
                    type: 'road',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    junctionRoadIds: [],
                    adjacentCityIds: [],
                },
            },
        ]);

        expect(calculateIncompleteFeatureScore([firstTile, secondTile], road)).toBe(2);
    });

    it('scores an incomplete cathedral city by tiles and coats of arms only', () => {
        const firstTile = placedTile('cathedral-first', 0);
        const secondTile = placedTile('cathedral-second', 1);
        const city = component('city', [
            {
                tile: firstTile,
                feature: {
                    id: 'city',
                    type: 'city',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    attributes: [{ type: 'cathedral' }, { type: 'coatOfArms', quantity: 2 }],
                },
            },
            {
                tile: secondTile,
                feature: {
                    id: 'city',
                    type: 'city',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            },
        ]);

        expect(calculateIncompleteFeatureScore([firstTile, secondTile], city)).toBe(4);
    });

    it('returns no completed or incomplete score for unsupported feature types', () => {
        const tile = placedTile('field', 0);
        const field = component('field', [
            {
                tile,
                feature: {
                    id: 'field',
                    type: 'field',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    adjacentCityIds: [],
                },
            },
        ]);

        expect(
            calculateCompletedFeatureScore(
                field.features.map(({ tile }) => tile),
                field,
            ),
        ).toBeNull();
        expect(calculateIncompleteFeatureScore([tile], field)).toBeNull();
    });

    it('scores an unfinished monastery for itself and each occupied surrounding cell', () => {
        const monasteryTile = placedTile('monastery', 0);
        const neighbors = [
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 1, y: 1 },
        ].map(({ x, y }, index) => ({ ...placedTile(`neighbor-${index}`, x), y }));
        const monastery = component('monastery', [
            {
                tile: monasteryTile,
                feature: {
                    id: 'monastery',
                    type: 'monastery',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            },
        ]);

        expect(calculateIncompleteFeatureScore([monasteryTile, ...neighbors], monastery)).toBe(4);
        neighbors[0]!.tile.category = 'townHall';
        expect(calculateIncompleteFeatureScore([monasteryTile, ...neighbors], monastery)).toBe(3);
        const board = Array.from({ length: 9 }, (_, index) =>
            placedTile(`monastery-${index}`, index),
        );
        board.forEach((tile, index) => {
            tile.x = (index % 3) - 1;
            tile.y = Math.floor(index / 3) - 1;
        });
        board[4]!.tile.features = [monastery.features[0]!.feature];
        const completeMonastery = {
            ...monastery,
            complete: true,
            features: [{ ...monastery.features[0]!, tile: board[4]!, x: 0, y: 0 }],
        };
        expect(calculateCompletedFeatureScore(board, completeMonastery)).toBe(9);
        board[0]!.tile.category = 'townHall';
        expect(calculateCompletedFeatureScore(board, completeMonastery)).toBe(8);
    });
});
