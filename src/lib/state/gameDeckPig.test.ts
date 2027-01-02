import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';
import type { TileChoiceDefinition, TileDefinition } from '#lib/types/tiles.ts';
import { createTile } from '../game/__tests__/factories.ts';
import { getPendingMeeplePlacementTarget, pigTriggerTiles } from './__tests__/gameTestHelpers.ts';

describe('choice, deck, and pig game turns', () => {
    it('requires a choice before drawing a choice deck entry', () => {
        const startingTile = baseGameTiles[0]!;
        const firstChoice = baseGameTiles[1]!;
        const secondChoice = baseGameTiles[2]!;
        const choice: TileChoiceDefinition = {
            kind: 'choice',
            id: 'choice',
            label: 'Choose a tile',
            choices: [firstChoice, secondChoice],
        };
        const game = new GameState([], startingTile);
        game.tileDeck = [choice];

        expect(game.nextTile).toBeNull();
        expect(game.chooseNextTileChoice('missing')).toBe(false);
        expect(game.chooseNextTileChoice(firstChoice.id)).toBe(true);
        expect(game.nextTileChoice).toBeNull();
        expect(game.nextTile).toBe(firstChoice);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
    });

    it('scores and ends the game after the final meeple phase is skipped', () => {
        const startingTile = baseGameTiles[0]!;
        const game = new GameState([], startingTile);
        game.initializePlayers(1);
        game.tileDeck = [baseGameTiles[1]!];
        game.placeNextTile(1, 0);

        game.skipMeeple();

        expect(game.gameOver).toBe(true);
        expect(game.turnAction.type).toBe('game-over');
        expect(game.pendingMeepleTile).toBeNull();
    });

    it('does not allow tile placement during the meeple phase', () => {
        const tileDeck: TileDefinition[] = [baseGameTiles[1]!, baseGameTiles[2]!];
        const game = new GameState([], baseGameTiles[0]!);
        game.tileDeck = tileDeck;
        game.placeNextTile(1, 0);

        expect(game.placeNextTile(2, 0)).toEqual({ placed: false });
        expect(game.tileDeck).toEqual([baseGameTiles[2]!]);
    });

    it('waits for confirmation before discarding an unplaceable tile', () => {
        const startingTile = createTile('field-start', {
            edges: {
                north: 'field',
                east: 'field',
                south: 'field',
                west: 'field',
            },
        });
        const unplaceableTile = createTile('city-only', {
            edges: {
                north: 'city',
                east: 'city',
                south: 'city',
                west: 'city',
            },
        });
        const replacementTile = baseGameTiles[1]!;
        const game = new GameState([], startingTile);
        game.initializePlayers(1);
        game.tileDeck = [unplaceableTile, replacementTile];

        game.resolveDrawEffects();

        expect(game.tileDeck).toEqual([unplaceableTile, replacementTile]);
        expect(game.turnAction).toEqual({
            type: 'confirm-unplaceable-tile',
            tileId: 'city-only',
        });
        expect(game.discardUnplaceableTile()).toBe(true);
        expect(game.tileDeck).toEqual([replacementTile]);
        expect(game.nextTile).toBe(replacementTile);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
    });

    it('starts final scoring when the only unplaceable drawn tile is discarded', () => {
        const startingTile = createTile('field-start', {
            edges: {
                north: 'field',
                east: 'field',
                south: 'field',
                west: 'field',
            },
        });
        const unplaceableTile = createTile('city-only', {
            edges: {
                north: 'city',
                east: 'city',
                south: 'city',
                west: 'city',
            },
        });
        const game = new GameState([], startingTile);
        game.initializePlayers(1);
        game.tileDeck = [unplaceableTile];

        game.resolveDrawEffects();

        expect(game.tileDeck).toEqual([unplaceableTile]);
        expect(game.turnAction).toEqual({
            type: 'confirm-unplaceable-tile',
            tileId: 'city-only',
        });
        expect(game.discardUnplaceableTile()).toBe(true);
        expect(game.tileDeck).toEqual([]);
        expect(game.nextTile).toBeNull();
        expect(game.gameOver).toBe(true);
        expect(game.turnAction.type).toBe('game-over');
    });

    it('scores a pig placed on the turn that completes a coat-of-arms city', () => {
        const [startingTile, finishingTile] = pigTriggerTiles(true);
        const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
        game.initializePlayers(1);
        game.tileDeck = [finishingTile];
        game.placeNextTile(1, 0);

        expect(
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'field'), ['regular', 'pig']),
        ).toBe(true);

        expect(game.players[0]?.score).toBe(3);
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.finishScoring()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-pig');
        expect(game.placedTiles[1]?.meeplePlacements).toHaveLength(1);
        expect(game.placedTiles[1]?.meeplePlacements[0]?.meepleId).toBe('player_1_meeple_1');
        expect(game.pendingPigDecisions[0]).toMatchObject({
            farmerMeepleId: 'player_1_meeple_1',
            points: 3,
        });
        expect(game.gameOver).toBe(false);
    });

    it('scores an existing pig when a coat-of-arms city completes after skipping placement', () => {
        const [startingTile, finishingTile] = pigTriggerTiles(true);
        startingTile.features.push({
            id: 'existing-field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.75 },
            adjacentCityIds: ['city'],
        });
        const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
        game.initializePlayers(1);
        const farmer = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const pig = game.players[0]!.meeples.find(({ type }) => type === 'pig')!;
        game.placedTiles[0]!.meeplePlacements = [
            {
                meepleId: farmer.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: pig.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
                attachedMeepleId: farmer.id,
            },
        ];
        game.tileDeck = [finishingTile];
        game.placeNextTile(1, 0);

        game.skipMeeple();

        expect(game.players[0]?.score).toBe(3);
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.finishScoring()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-pig');
        expect(game.pendingPigDecisions).toHaveLength(1);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: farmer.id, featureId: 'existing-field', cellX: 0, cellY: 0 },
        ]);
    });

    it.each([
        { returnFarmer: true, finalScore: 3 },
        { returnFarmer: false, finalScore: 6 },
    ])(
        'applies the farmer return choice before final field scoring',
        ({ returnFarmer, finalScore }) => {
            const [startingTile, finishingTile] = pigTriggerTiles(true);
            const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
            game.initializePlayers(1);
            game.tileDeck = [finishingTile];
            game.placeNextTile(1, 0);
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'field'), ['regular', 'pig']);

            expect(game.finishScoring()).toBe(true);
            expect(game.resolvePigDecision(returnFarmer)).toBe(true);
            if (game.turnAction.type === 'resolve-score') {
                expect(game.finishScoring()).toBe(true);
            }
            expect(game.players[0]?.score).toBe(finalScore);
            expect(game.gameOver).toBe(true);
            expect(game.turnAction.type).toBe('game-over');
            expect(
                game.placedTiles.every(({ meeplePlacements }) => meeplePlacements.length === 0),
            ).toBe(true);
        },
    );

    it.each([
        { returnFarmer: true, expectedFairyMeepleId: null },
        { returnFarmer: false, expectedFairyMeepleId: 'farmer' },
    ])(
        'detaches the Fairy only when the Pig farmer is returned',
        ({ returnFarmer, expectedFairyMeepleId }) => {
            const [startingTile, finishingTile] = pigTriggerTiles(true);
            const game = new GameState([], startingTile, [
                'farmers',
                'traders-and-builders',
                'dragon-and-fairy',
            ]);
            game.initializePlayers(1);
            game.tileDeck = [finishingTile, baseGameTiles[1]!];
            game.placeNextTile(1, 0);
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'field'), ['regular', 'pig']);
            const farmer = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
            game.fairyMeepleId = farmer.id;
            game.finishScoring();

            expect(game.resolvePigDecision(returnFarmer)).toBe(true);
            expect(game.fairyMeepleId).toBe(expectedFairyMeepleId === 'farmer' ? farmer.id : null);
        },
    );

    it('does not trigger a pig for a city without a coat of arms', () => {
        const [startingTile, finishingTile] = pigTriggerTiles(false);
        const spareTile = baseGameTiles[1]!;
        const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
        game.initializePlayers(1);
        game.tileDeck = [finishingTile, spareTile];
        game.placeNextTile(1, 0);

        game.placeMeeple(getPendingMeeplePlacementTarget(game, 'field'), ['regular', 'pig']);

        expect(game.players[0]?.score).toBe(0);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.pendingPigDecisions).toEqual([]);
        expect(game.placedTiles[1]?.meeplePlacements).toHaveLength(2);
    });

    it('waits for every queued farmer decision before advancing the turn', () => {
        const [startingTile, finishingTile] = pigTriggerTiles(true);
        startingTile.features.push({
            id: 'existing-field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.75 },
            adjacentCityIds: ['city'],
        });
        const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
        game.initializePlayers(2);
        const firstFarmer = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const secondFarmer = game.players[1]!.meeples.find(({ type }) => type === 'regular')!;
        const firstPig = game.players[0]!.meeples.find(({ type }) => type === 'pig')!;
        const secondPig = game.players[1]!.meeples.find(({ type }) => type === 'pig')!;
        game.placedTiles[0]!.meeplePlacements = [
            {
                meepleId: firstFarmer.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: firstPig.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
                attachedMeepleId: firstFarmer.id,
            },
            {
                meepleId: secondFarmer.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: secondPig.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
                attachedMeepleId: secondFarmer.id,
            },
        ];
        game.tileDeck = [finishingTile, baseGameTiles[1]!];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.pendingPigDecisions).toHaveLength(2);
        expect(game.finishScoring()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-pig');
        expect(game.currentPlayerIndex).toBe(0);

        expect(game.resolvePigDecision(false)).toBe(true);
        expect(game.turnAction.type).toBe('resolve-pig');
        expect(game.pendingPigDecisions).toHaveLength(1);
        expect(game.placeNextTile(1, 0)).toEqual({ placed: false });

        expect(game.resolvePigDecision(true)).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.currentPlayerIndex).toBe(1);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: firstFarmer.id, featureId: 'existing-field', cellX: 0, cellY: 0 },
        ]);
    });
});
