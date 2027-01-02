import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';
import type { SingleTileDefinition } from '#lib/types/tiles.ts';
import { createTile } from '../game/__tests__/factories.ts';
import { getPendingMeeplePlacementTarget, roadTile } from './__tests__/gameTestHelpers.ts';

describe('messenger and meeple game turns', () => {
    it('places an available meeple on an unoccupied connected feature', () => {
        const startingTile = baseGameTiles[0]!;
        const nextTile = baseGameTiles[1]!;
        const game = new GameState([], startingTile);
        game.tileDeck = [nextTile, baseGameTiles[2]!];
        game.initializePlayers(1);
        game.placeNextTile(1, 0);

        expect(game.placeMeeple(getPendingMeeplePlacementTarget(game, 'road_1'), ['regular'])).toBe(
            true,
        );
        expect(game.placedTiles[1]?.meeplePlacements).toEqual([
            {
                meepleId: 'player_1_meeple_1',
                featureId: 'road_1',
                cellX: 1,
                cellY: 0,
            },
        ]);
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
    });

    it('queues completed-feature scoring once before advancing the turn', () => {
        const game = new GameState([], roadTile('start', ['east']));
        game.initializePlayers(2);
        const follower = game.players[0]!.meeples[0]!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: follower.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [roadTile('finish', ['west']), roadTile('spare', [])];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.scoreEvents).toHaveLength(1);
        expect(game.scoreEvents[0]?.points).toEqual([{ playerId: 'player_1', points: 2 }]);
        expect(game.scoreEvents[0]?.returnedMeeplePlacements).toEqual([
            {
                tileX: 0,
                tileY: 0,
                placement: {
                    meepleId: follower.id,
                    featureId: 'road',
                    cellX: 0,
                    cellY: 0,
                },
            },
        ]);
        expect(game.players[0]?.score).toBe(2);
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
        expect(
            game.getDisplayPlacedTiles().flatMap(({ meeplePlacements }) => meeplePlacements),
        ).toEqual([
            {
                meepleId: follower.id,
                featureId: 'road',
                cellX: 0,
                cellY: 0,
            },
        ]);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'regular',
            count: 6,
        });
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.currentPlayerIndex).toBe(1);
        expect(
            game.getDisplayPlacedTiles().flatMap(({ meeplePlacements }) => meeplePlacements),
        ).toEqual([]);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'regular',
            count: 7,
        });
        expect(game.continueScoring()).toBe(false);
        expect(game.players[0]?.score).toBe(2);
    });

    it('resolves completed-road Messengers clockwise after scoring', () => {
        const start: SingleTileDefinition = {
            id: 'messenger-start',
            image: '',
            category: 'start',
            edges: { north: 'field', east: 'road', south: 'field', west: 'field' },
            features: [
                {
                    id: 'road_1',
                    type: 'road',
                    edges: ['east'],
                    anchor: { x: 0.75, y: 0.5 },
                    adjacentCityIds: [],
                    junctionRoadIds: [],
                },
            ],
        };
        const finish: SingleTileDefinition = {
            id: 'messenger-finish',
            image: '',
            category: 'regular',
            edges: { north: 'city', east: 'road', south: 'field', west: 'road' },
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
        };
        const game = new GameState([], start, ['messengers-and-mayors']);
        game.tileDeck = [finish, createTile('spare')];
        game.initializePlayers(2);
        game.currentPlayerIndex = 1;
        const firstMessenger = game.players[0]!.meeples.find(({ type }) => type === 'messenger')!;
        const secondMessenger = game.players[1]!.meeples.find(({ type }) => type === 'messenger')!;
        game.placedTiles[0]!.meeplePlacements.push(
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

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-messenger',
            messengerMeepleId: secondMessenger.id,
            playerId: 'player_2',
        });

        const cityTarget = game.pendingMessengerDecisions[0]!.targets.find(
            ({ type }) => type === 'city',
        )!;
        expect(game.resolveMessenger(cityTarget.key)).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-messenger',
            messengerMeepleId: firstMessenger.id,
            playerId: 'player_1',
        });
        expect(game.resolveMessenger(null)).toBe(true);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([
            {
                meepleId: secondMessenger.id,
                featureId: 'city_1',
                cellX: 1,
                cellY: 0,
            },
        ]);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.currentPlayerIndex).toBe(0);
    });

    it('returns a completed-road Messenger automatically when it has no legal move', () => {
        const game = new GameState([], roadTile('start', ['east']), ['messengers-and-mayors']);
        game.tileDeck = [roadTile('finish', ['west']), roadTile('spare', [])];
        game.initializePlayers(1);
        const messenger = game.players[0]!.meeples.find(({ type }) => type === 'messenger')!;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: messenger.id,
            featureId: 'road',
            cellX: 0,
            cellY: 0,
        });

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.scoreEvents[0]?.returnedMeepleIds).toEqual([messenger.id]);
        expect(game.pendingMessengerDecisions).toEqual([]);
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
    });
});
