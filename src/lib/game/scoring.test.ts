import { describe, expect, it } from 'vitest';
import type { FeatureComponent } from './feature.ts';
import {
    calculateCompletedFeatureScore,
    calculateIncompleteFeatureScore,
} from './featureScoring.ts';
import {
    awardFeaturePoints,
    getFeatureScoringPlayerIds,
    returnCompletedFeatureMeeples,
} from './majorityScoring.ts';
import { initializePlayers } from './players.ts';
import type { Player } from '#lib/types/player.ts';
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
    it('counts standing and lying Scarecrows at zero and one strength', () => {
        const players = initializePlayers(2, ['messengers-and-mayors']);
        const scarecrow = players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const farmer = players[1]!.meeples.find(({ type }) => type === 'regular')!;
        const feature: TileFeature = {
            id: 'field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            adjacentCityIds: [],
        };
        const tile = placedTile('field', 0, [feature]);
        tile.meeplePlacements = [
            {
                meepleId: scarecrow.id,
                featureId: feature.id,
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: farmer.id,
                featureId: feature.id,
                cellX: 0,
                cellY: 0,
            },
        ];
        const field = component('field', [{ tile, feature }]);

        expect(getFeatureScoringPlayerIds(players, field)).toEqual(new Set([players[1]!.id]));

        tile.meeplePlacements[0]!.state = 'lying';
        expect(getFeatureScoringPlayerIds(players, field)).toEqual(
            new Set([players[0]!.id, players[1]!.id]),
        );
    });

    it('awards no points when a standing Scarecrow is the only field follower', () => {
        const players = initializePlayers(1, ['messengers-and-mayors']);
        const scarecrow = players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const feature: TileFeature = {
            id: 'field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            adjacentCityIds: [],
        };
        const tile = placedTile('field', 0, [feature]);
        tile.meeplePlacements = [
            {
                meepleId: scarecrow.id,
                featureId: feature.id,
                cellX: 0,
                cellY: 0,
            },
        ];

        const result = awardFeaturePoints(players, component('field', [{ tile, feature }]), 3);

        expect(result[0]?.score).toBe(0);
    });

    it('scores a city occupied only by zero-strength Mayors', () => {
        const players = initializePlayers(2, ['messengers-and-mayors']);
        const city: TileFeature = {
            id: 'city',
            type: 'city',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const firstTile = placedTile('first-city', 0, [city]);
        const secondTile = placedTile('second-city', 1, [city]);
        firstTile.meeplePlacements = [
            {
                meepleId: players[0]!.meeples.find(({ type }) => type === 'mayor')!.id,
                featureId: city.id,
                cellX: 0,
                cellY: 0,
            },
        ];
        secondTile.meeplePlacements = [
            {
                meepleId: players[1]!.meeples.find(({ type }) => type === 'mayor')!.id,
                featureId: city.id,
                cellX: 1,
                cellY: 0,
            },
        ];
        const componentWithMayors = component('city', [
            { tile: firstTile, feature: city },
            { tile: secondTile, feature: city },
        ]);

        const result = awardFeaturePoints(players, componentWithMayors, 4);

        expect(getFeatureScoringPlayerIds(players, componentWithMayors)).toEqual(
            new Set(players.map(({ id }) => id)),
        );
        expect(result.map(({ score }) => score)).toEqual([4, 4]);
    });

    it('prefers a positive-strength follower over Mayors in the same city', () => {
        const players = initializePlayers(2, ['messengers-and-mayors']);
        const city: TileFeature = {
            id: 'city',
            type: 'city',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const tile = placedTile('city', 0, [city]);
        tile.meeplePlacements = [
            {
                meepleId: players[0]!.meeples.find(({ type }) => type === 'mayor')!.id,
                featureId: city.id,
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: players[1]!.meeples.find(({ type }) => type === 'regular')!.id,
                featureId: city.id,
                cellX: 0,
                cellY: 0,
            },
        ];

        expect(
            getFeatureScoringPlayerIds(players, component('city', [{ tile, feature: city }])),
        ).toEqual(new Set([players[1]!.id]));
    });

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

    it('awards tied majorities while ignoring builder and pig meeples', () => {
        const feature: TileFeature = {
            id: 'road',
            type: 'road',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };
        const firstTile = placedTile('first', 0, [feature]);
        const secondTile = placedTile('second', 1, [feature]);
        firstTile.meeplePlacements = [
            { meepleId: 'regular-1', featureId: 'road', cellX: 0, cellY: 0 },
        ];
        secondTile.meeplePlacements = [
            { meepleId: 'regular-2', featureId: 'road', cellX: 1, cellY: 0 },
            { meepleId: 'builder-1', featureId: 'road', cellX: 1, cellY: 0 },
        ];
        const players: Player[] = [
            {
                id: 'one',
                name: 'One',
                color: '',
                townHallAvailable: false,
                score: 1,
                goods: { chicken: 0, wheat: 0, cloth: 0 },
                meeples: [{ id: 'regular-1', playerId: 'one', type: 'regular' }],
            },
            {
                id: 'two',
                name: 'Two',
                color: '',
                townHallAvailable: false,
                score: 2,
                goods: { chicken: 0, wheat: 0, cloth: 0 },
                meeples: [
                    { id: 'regular-2', playerId: 'two', type: 'regular' },
                    { id: 'builder-1', playerId: 'two', type: 'builder' },
                ],
            },
        ];

        const scored = awardFeaturePoints(
            players,
            component('road', [
                { tile: firstTile, feature },
                { tile: secondTile, feature },
            ]),
            5,
        );

        expect(scored.map(({ score }) => score)).toEqual([6, 7]);
    });

    it('counts a large meeple as two when determining the majority', () => {
        const feature: TileFeature = {
            id: 'road',
            type: 'road',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };

        const scoresAgainst = (regularMeepleCount: number) => {
            const largeTile = placedTile('large', 0, [feature]);
            largeTile.meeplePlacements = [
                { meepleId: 'large-1', featureId: 'road', cellX: 0, cellY: 0 },
            ];
            const regularTiles = Array.from({ length: regularMeepleCount }, (_, index) => {
                const tile = placedTile(`regular-${index}`, index + 1, [feature]);
                tile.meeplePlacements = [
                    {
                        meepleId: `regular-${index}`,
                        featureId: 'road',
                        cellX: index + 1,
                        cellY: 0,
                    },
                ];
                return tile;
            });
            const players: Player[] = [
                {
                    id: 'large-owner',
                    name: 'Large owner',
                    color: '',
                    townHallAvailable: false,
                    score: 0,
                    goods: { chicken: 0, wheat: 0, cloth: 0 },
                    meeples: [{ id: 'large-1', playerId: 'large-owner', type: 'large' }],
                },
                {
                    id: 'regular-owner',
                    name: 'Regular owner',
                    color: '',
                    townHallAvailable: false,
                    score: 0,
                    goods: { chicken: 0, wheat: 0, cloth: 0 },
                    meeples: regularTiles.map((_, index) => ({
                        id: `regular-${index}`,
                        playerId: 'regular-owner',
                        type: 'regular',
                    })),
                },
            ];

            return awardFeaturePoints(
                players,
                component('road', [
                    { tile: largeTile, feature },
                    ...regularTiles.map((tile) => ({ tile, feature })),
                ]),
                5,
            ).map(({ score }) => score);
        };

        expect(scoresAgainst(1)).toEqual([5, 0]);
        expect(scoresAgainst(2)).toEqual([5, 5]);
    });

    it('returns meeples only from completed feature IDs', () => {
        const feature: TileFeature = {
            id: 'city',
            type: 'city',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const tile = placedTile('mixed', 0, [feature]);
        tile.meeplePlacements = [
            { meepleId: 'city-meeple', featureId: 'city', cellX: 0, cellY: 0 },
            { meepleId: 'field-meeple', featureId: 'field', cellX: 0, cellY: 0 },
        ];

        const result = returnCompletedFeatureMeeples(
            [tile],
            component('city', [{ tile, feature }]),
        );

        expect(result[0]?.meeplePlacements).toEqual([
            { meepleId: 'field-meeple', featureId: 'field', cellX: 0, cellY: 0 },
        ]);
        expect(tile.meeplePlacements).toHaveLength(2);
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

    it('leaves scores unchanged when a feature has no eligible meeple', () => {
        const feature: TileFeature = {
            id: 'road',
            type: 'road',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };
        const tile = placedTile('road', 0, [feature]);
        tile.meeplePlacements = [{ meepleId: 'builder', featureId: 'road', cellX: 0, cellY: 0 }];
        const players: Player[] = [
            {
                id: 'owner',
                name: 'Owner',
                color: '',
                townHallAvailable: false,
                score: 4,
                goods: { chicken: 0, wheat: 0, cloth: 0 },
                meeples: [{ id: 'builder', playerId: 'owner', type: 'builder' }],
            },
        ];

        expect(awardFeaturePoints(players, component('road', [{ tile, feature }]), 10)).toBe(
            players,
        );
    });

    it('rejects a placed meeple with no player owner', () => {
        const feature: TileFeature = {
            id: 'road',
            type: 'road',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };
        const tile = placedTile('road', 0, [feature]);
        tile.meeplePlacements = [{ meepleId: 'missing', featureId: 'road', cellX: 0, cellY: 0 }];

        expect(() => awardFeaturePoints([], component('road', [{ tile, feature }]), 1)).toThrow(
            'No player owns meeple missing',
        );
    });
});
