import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';
import type { TileChoiceDefinition, TileDefinition } from '#lib/types/tiles.ts';

describe('tile rotation', () => {
    it('rotates in both directions and wraps around', () => {
        const game = new GameState([], baseGameTiles[0]);

        game.rotateTile('anticlockwise');
        expect(game.rotation).toBe(270);

        game.rotateTile();
        expect(game.rotation).toBe(0);

        game.rotateTile();
        expect(game.rotation).toBe(90);

        game.rotateTile('anticlockwise');
        expect(game.rotation).toBe(0);
    });
});

describe('game turns', () => {
    it('places the next tile, advances the deck, and moves to meeple placement', () => {
        const startTile = baseGameTiles[0]!;
        const nextTile = baseGameTiles[1]!;
        const spareTile = baseGameTiles[2]!;
        const game = new GameState([], startTile);
        game.tileDeck = [nextTile, spareTile];

        const result = game.placeNextTile(1, 0);

        expect(result.placed).toBe(true);
        expect(game.placedTiles).toHaveLength(2);
        expect(game.tileDeck).toEqual([spareTile]);
        expect(game.turnPhase).toBe('placing-meeple');
        expect(game.pendingMeepleTile).toEqual(result.placedTile);
    });

    it('places an available meeple on an unoccupied connected feature', () => {
        const startTile = baseGameTiles[0]!;
        const nextTile = baseGameTiles[1]!;
        const game = new GameState([], startTile);
        game.tileDeck = [nextTile, baseGameTiles[2]!];
        game.initializePlayers(1);
        game.placeNextTile(1, 0);

        expect(game.placeMeeple('road_1', ['normal'])).toBe(true);
        expect(game.placedTiles[1]?.meeples).toEqual([
            { meepleId: 'player_1_meeple_1', featureId: 'road_1' },
        ]);
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.turnPhase).toBe('placing-tile');
    });

    it('requires a choice before drawing a choice deck entry', () => {
        const startTile = baseGameTiles[0]!;
        const firstChoice = baseGameTiles[1]!;
        const secondChoice = baseGameTiles[2]!;
        const choice: TileChoiceDefinition = {
            kind: 'choice',
            id: 'choice',
            label: 'Choose a tile',
            choices: [firstChoice, secondChoice],
        };
        const game = new GameState([], startTile);
        game.tileDeck = [choice];

        expect(game.nextTile).toBeNull();
        expect(game.chooseNextTileChoice('missing')).toBe(false);
        expect(game.chooseNextTileChoice(firstChoice.id)).toBe(true);
        expect(game.nextTile).toBe(firstChoice);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
    });

    it('scores and ends the game after the final meeple phase is skipped', () => {
        const startTile = baseGameTiles[0]!;
        const game = new GameState([], startTile);
        game.initializePlayers(1);
        game.tileDeck = [baseGameTiles[1]!];
        game.placeNextTile(1, 0);

        game.skipMeeple();

        expect(game.gameOver).toBe(true);
        expect(game.turnPhase).toBe('placing-tile');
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
});
