import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';
import {
    getPendingMeeplePlacementTarget,
    goodsCityTiles,
    roadTile,
} from './__tests__/gameTestHelpers.ts';
import { townHallTile } from '#lib/data/messengersAndMayorsTiles.ts';
import { createTile } from '../game/__tests__/factories.ts';

describe('builder and goods game turns', () => {
    it('places a Meeple using a complete placement target', () => {
        const startingTile = baseGameTiles[0]!;
        const game = new GameState([], startingTile);
        game.tileDeck = [baseGameTiles[1]!, baseGameTiles[2]!];
        game.initializePlayers(1);
        game.placeNextTile(1, 0);

        const target = getPendingMeeplePlacementTarget(game, 'road_1');
        expect(game.getMeeplePlacementOptions(target).primary).toHaveLength(1);
        expect(game.placeMeeple(target, ['regular'])).toBe(true);
    });

    it('reserves a builder when its owner extends the feature, then grants another turn', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        const regular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [roadTile('extension', ['west', 'east']), roadTile('spare', [])];

        expect(game.placeNextTile(1, 0).placed).toBe(true);

        expect(game.pendingBuilderDoubleTurn).toEqual({
            playerId: 'player_1',
            meepleIds: [builder.id],
        });
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
        ]);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'builder',
            count: 0,
        });

        game.skipMeeple();

        expect(game.currentPlayerIndex).toBe(0);
        expect(game.turnAction).toEqual({
            type: 'confirm-builder-double-turn',
            playerId: 'player_1',
        });
        expect(game.getTurnOwner()).toBe(game.players[0]);
        expect(game.getInterruptOwner()).toBe(game.players[0]);
        expect(game.pendingBuilderDoubleTurn).not.toBeNull();
        expect(game.builderDoubleTurnActive).toBe(false);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'builder',
            count: 0,
        });

        expect(game.confirmBuilderDoubleTurn()).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.builderDoubleTurnActive).toBe(true);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'builder',
            count: 1,
        });
    });

    it('grants the bonus when the builder owner completes the feature', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        const regular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [roadTile('finish', ['west']), roadTile('spare', [])];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.currentPlayerIndex).toBe(0);
        expect(game.players[0]?.score).toBe(2);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'regular',
            count: 6,
        });
        expect(game.finishScoring()).toBe(true);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'regular',
            count: 7,
        });
        expect(game.turnAction.type).toBe('confirm-builder-double-turn');
        expect(game.builderDoubleTurnActive).toBe(false);

        expect(game.confirmBuilderDoubleTurn()).toBe(true);
        expect(game.builderDoubleTurnActive).toBe(true);
    });

    it('does not start a builder double turn without the matching pending phase', () => {
        const game = new GameState([], baseGameTiles[0]!);
        game.initializePlayers(1);

        expect(game.confirmBuilderDoubleTurn()).toBe(false);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.builderDoubleTurnActive).toBe(false);
    });

    it('returns a completed builder without granting another turn to a different player', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        const regular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.currentPlayerIndex = 1;
        game.tileDeck = [roadTile('finish', ['west']), roadTile('spare', [])];

        game.placeNextTile(1, 0);

        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.placedTiles[0]?.meeplePlacements).toHaveLength(2);

        game.skipMeeple();

        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.finishScoring()).toBe(true);
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.builderDoubleTurnActive).toBe(false);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
    });

    it('awards completed-city goods to the tile placer instead of the city scorer', () => {
        const [startingTile, finishingTile] = goodsCityTiles();
        const game = new GameState([], startingTile, ['traders-and-builders']);
        game.initializePlayers(2);
        const cityMeeple = game.players[1]!.meeples.find(({ type }) => type === 'regular')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: cityMeeple.id, featureId: 'city', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [finishingTile, baseGameTiles[1]!];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.players[0]?.goods).toEqual({ chicken: 1, wheat: 2, cloth: 1 });
        expect(game.players[1]?.goods).toEqual({ chicken: 0, wheat: 0, cloth: 0 });
        expect(game.players[1]?.score).toBe(4);
    });

    it('awards normal goods when a Town Hall completes a city', () => {
        const [startingTile] = goodsCityTiles();
        const game = new GameState(
            [createTile('next')],
            startingTile,
            ['traders-and-builders', 'messengers-and-mayors'],
            [],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(2);
        game.initializeDeck();
        const cityMeeple = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: cityMeeple.id, featureId: 'city', cellX: 0, cellY: 0 },
        ];

        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.players[0]?.goods).toEqual({ chicken: 0, wheat: 2, cloth: 1 });
        expect(game.players[1]?.goods).toEqual({ chicken: 0, wheat: 0, cloth: 0 });
        expect(game.players[0]?.score).toBe(2);
    });

    it('keeps another player builder in place when the feature is extended', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        const regular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.currentPlayerIndex = 1;
        game.tileDeck = [roadTile('extension', ['west', 'east']), roadTile('spare', [])];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ]);
    });

    it('does not trigger from a builder placed during the current meeple phase', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        game.tileDeck = [roadTile('extension', ['west', 'east']), roadTile('spare', [])];
        game.placeNextTile(1, 0);

        expect(
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'road'), ['regular', 'builder']),
        ).toBe(true);

        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.currentPlayerIndex).toBe(1);
        expect(game.placedTiles[1]?.meeplePlacements).toHaveLength(2);
    });
});
