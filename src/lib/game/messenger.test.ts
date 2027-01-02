import { describe, expect, it } from 'vitest';
import { getFeatureComponent } from './feature.ts';
import {
    applyMessengerResolution,
    getMessengerDecisionsForRoad,
    getMessengerMoveTargets,
} from './messenger.ts';
import { initializePlayers } from './players.ts';
import { getFeatureScoringPlayerIds } from './majorityScoring.ts';
import { calculateCompletedFeatureScore } from './featureScoring.ts';
import type { EdgeType, PlacedTile, SingleTileDefinition } from '#lib/types/tiles.ts';

const fieldEdges: Record<'north' | 'east' | 'south' | 'west', EdgeType> = {
    north: 'field',
    east: 'field',
    south: 'field',
    west: 'field',
};

function placedTile(
    id: string,
    x: number,
    y: number,
    tile: Pick<SingleTileDefinition, 'edges' | 'features'>,
): PlacedTile {
    return {
        tile: { id, image: '', category: 'regular', ...tile },
        x,
        y,
        rotation: 0,
        meeplePlacements: [],
    };
}

function createRoadWithDestinations(): PlacedTile[] {
    const start = placedTile('start', 0, 0, {
        edges: { ...fieldEdges, east: 'road' },
        features: [
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: { x: 0.5, y: 0.5 },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    });
    const junction = placedTile('junction', 1, 0, {
        edges: { ...fieldEdges, north: 'city', east: 'road', west: 'road' },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north'],
                anchor: { x: 0.5, y: 0.2 },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west'],
                anchor: { x: 0.2, y: 0.5 },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: ['road_2'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east'],
                anchor: { x: 0.8, y: 0.5 },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: ['road_1'],
            },
        ],
    });
    return [start, junction];
}

describe('Messenger routing', () => {
    it('finds incomplete roads and cities connected to a completed road ending', () => {
        const placedTiles = createRoadWithDestinations();
        const completedRoad = getFeatureComponent(placedTiles, 0, 0, 'road_1')!;

        expect(getMessengerMoveTargets(placedTiles, completedRoad)).toEqual([
            {
                key: '1,0:1,0:road_2',
                type: 'road',
                tileX: 1,
                tileY: 0,
                cellX: 1,
                cellY: 0,
                featureId: 'road_2',
            },
            {
                key: '1,0:1,0:city_1',
                type: 'city',
                tileX: 1,
                tileY: 0,
                cellX: 1,
                cellY: 0,
                featureId: 'city_1',
            },
        ]);
    });

    it('offers every segment of an incomplete destination component', () => {
        const placedTiles = createRoadWithDestinations();
        placedTiles.push(
            placedTile('road-extension', 2, 0, {
                edges: { ...fieldEdges, east: 'road', west: 'road' },
                features: [
                    {
                        id: 'road_1',
                        type: 'road',
                        edges: ['east', 'west'],
                        anchor: { x: 0.5, y: 0.5 },
                        adjacentCityIds: [],
                        junctionRoadIds: [],
                    },
                ],
            }),
        );
        const targets = getMessengerMoveTargets(
            placedTiles,
            getFeatureComponent(placedTiles, 0, 0, 'road_1')!,
        );

        expect(targets.filter(({ type }) => type === 'road')).toEqual([
            expect.objectContaining({ tileX: 1, featureId: 'road_2' }),
            expect.objectContaining({ tileX: 2, featureId: 'road_1' }),
        ]);
    });

    it('excludes completed destinations regardless of occupancy', () => {
        const placedTiles = createRoadWithDestinations();
        const players = initializePlayers(1, ['messengers-and-mayors']);
        const regular = players[0]!.meeples.find(({ type }) => type === 'regular')!;
        placedTiles[1]!.meeplePlacements.push({
            meepleId: regular.id,
            featureId: 'city_1',
            cellX: 1,
            cellY: 0,
        });
        placedTiles.push(
            placedTile('road-end', 2, 0, {
                edges: { ...fieldEdges, west: 'road' },
                features: [
                    {
                        id: 'road_1',
                        type: 'road',
                        edges: ['west'],
                        anchor: { x: 0.5, y: 0.5 },
                        adjacentCityIds: [],
                        junctionRoadIds: [],
                    },
                ],
            }),
        );
        const completedRoad = getFeatureComponent(placedTiles, 0, 0, 'road_1')!;
        const targets = getMessengerMoveTargets(placedTiles, completedRoad);

        expect(targets.map(({ type }) => type)).toEqual(['city']);
    });

    it('creates one decision for each Messenger on the completed road', () => {
        const placedTiles = createRoadWithDestinations();
        const players = initializePlayers(2, ['messengers-and-mayors']);
        const firstMessenger = players[0]!.meeples.find(({ type }) => type === 'messenger')!;
        const secondMessenger = players[1]!.meeples.find(({ type }) => type === 'messenger')!;
        placedTiles[0]!.meeplePlacements.push(
            {
                meepleId: firstMessenger.id,
                featureId: 'road_1',
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: secondMessenger.id,
                featureId: 'road_1',
                cellX: 0,
                cellY: 0,
            },
        );

        const decisions = getMessengerDecisionsForRoad(
            players,
            placedTiles,
            getFeatureComponent(placedTiles, 0, 0, 'road_1')!,
        );

        expect(decisions.map(({ messengerMeepleId }) => messengerMeepleId)).toEqual([
            firstMessenger.id,
            secondMessenger.id,
        ]);
    });

    it('counts a Messenger as strength one for city and road majorities', () => {
        const players = initializePlayers(1, ['messengers-and-mayors']);
        const messenger = players[0]!.meeples.find(({ type }) => type === 'messenger')!;
        const tile = createRoadWithDestinations()[1]!;
        tile.meeplePlacements.push({
            meepleId: messenger.id,
            featureId: 'city_1',
            cellX: 1,
            cellY: 0,
        });
        const city = getFeatureComponent([tile], 1, 0, 'city_1')!;

        expect(getFeatureScoringPlayerIds(players, city)).toEqual(new Set(['player_1']));
        tile.meeplePlacements[0]!.featureId = 'road_2';
        const road = getFeatureComponent([tile], 1, 0, 'road_2')!;

        expect(getFeatureScoringPlayerIds(players, road)).toEqual(new Set(['player_1']));
    });

    it('keeps Inn and Cathedral multipliers when a Messenger is present', () => {
        const players = initializePlayers(1, ['inns-and-cathedrals', 'messengers-and-mayors']);
        const messenger = players[0]!.meeples.find(({ type }) => type === 'messenger')!;
        const roadTile = placedTile('inn-road', 0, 0, {
            edges: { ...fieldEdges, east: 'road' },
            features: [
                {
                    id: 'inn-road',
                    type: 'road',
                    edges: ['east'],
                    attributes: [{ type: 'inn' }],
                    anchor: { x: 0.5, y: 0.5 },
                    junctionRoadIds: [],
                    adjacentCityIds: [],
                },
            ],
        });
        roadTile.meeplePlacements.push({
            meepleId: messenger.id,
            featureId: 'inn-road',
            cellX: 0,
            cellY: 0,
        });
        const road = getFeatureComponent([roadTile], 0, 0, 'inn-road')!;

        expect(getFeatureScoringPlayerIds(players, road)).toEqual(new Set(['player_1']));
        expect(calculateCompletedFeatureScore([roadTile], road)).toBe(2);

        const cityTile = placedTile('cathedral-city', 0, 0, {
            edges: { ...fieldEdges, east: 'city' },
            features: [
                {
                    id: 'cathedral-city',
                    type: 'city',
                    edges: ['east'],
                    attributes: [{ type: 'cathedral' }],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        cityTile.meeplePlacements.push({
            meepleId: messenger.id,
            featureId: 'cathedral-city',
            cellX: 0,
            cellY: 0,
        });
        const city = getFeatureComponent([cityTile], 0, 0, 'cathedral-city')!;

        expect(calculateCompletedFeatureScore([cityTile], city)).toBe(3);
    });

    it('returns or moves only the resolving Messenger and rejects stale targets', () => {
        const placedTiles = createRoadWithDestinations();
        const [player] = initializePlayers(1, ['messengers-and-mayors']);
        const messenger = player!.meeples.find(({ type }) => type === 'messenger')!;
        placedTiles[0]!.meeplePlacements.push({
            meepleId: messenger.id,
            featureId: 'road_1',
            cellX: 0,
            cellY: 0,
        });
        const decision = getMessengerDecisionsForRoad(
            [player!],
            placedTiles,
            getFeatureComponent(placedTiles, 0, 0, 'road_1')!,
        )[0]!;

        const moved = applyMessengerResolution({
            placedTiles,
            decision,
            targetKey: decision.targets[1]!.key,
        });
        expect(moved?.[0]?.meeplePlacements).toEqual([]);
        expect(moved?.[1]?.meeplePlacements[0]).toMatchObject({
            meepleId: messenger.id,
            featureId: 'city_1',
        });
        expect(applyMessengerResolution({ placedTiles, decision, targetKey: 'stale' })).toBeNull();

        const fractionalDecision = {
            ...decision,
            targets: [
                {
                    ...decision.targets[0]!,
                    tileX: 1.5,
                    key: 'fractional',
                },
            ],
        };
        expect(
            applyMessengerResolution({
                placedTiles,
                decision: fractionalDecision,
                targetKey: 'fractional',
            }),
        ).toBeNull();

        const returned = applyMessengerResolution({
            placedTiles,
            decision,
            targetKey: null,
        });
        expect(returned?.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
    });
});
