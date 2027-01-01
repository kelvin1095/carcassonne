import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';
import { roadTile } from './__test__/gameTestHelpers.ts';

describe('core game turns', () => {
    it('initializes a repeatable draw deck and exposes an empty current player before setup', () => {
        const startingTile = baseGameTiles[0]!;
        const nextTile = baseGameTiles[1]!;
        const game = new GameState([startingTile, nextTile], startingTile);

        expect(game.currentPlayer).toBeNull();
        expect(game.nextTile).toBeNull();

        game.initializeDeck();

        expect(game.deckReady).toBe(true);
        expect(game.tileDeck).toEqual([nextTile]);
        expect(game.nextTile).toBe(nextTile);
    });

    it('finishes turns in player order and wraps to the first player', () => {
        const game = new GameState([], baseGameTiles[0]!);
        game.initializePlayers(2);

        expect(game.currentPlayer?.id).toBe('player_1');
        expect(game.completeTurn()).toBe(false);
        game.advanceTurn();
        expect(game.currentPlayer?.id).toBe('player_2');
        game.advanceTurn();
        expect(game.currentPlayer?.id).toBe('player_1');
    });

    it('rejects meeple placement on a connected feature occupied by another tile', () => {
        const startingTile = roadTile('start', ['east']);
        const game = new GameState([], startingTile);
        game.initializePlayers(2);
        const occupiedMeeple = game.players[0]!.meeples[0]!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: occupiedMeeple.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.currentPlayerIndex = 1;
        game.tileDeck = [roadTile('extension', ['west', 'east']), roadTile('spare', [])];
        game.placeNextTile(1, 0);

        const occupiedTarget = {
            tileX: 1,
            tileY: 0,
            cellX: 1,
            cellY: 0,
            featureId: 'road',
        };
        expect(game.getMeeplePlacementOptions(occupiedTarget)).toEqual({
            primary: [],
            additional: [],
        });
        expect(game.placeMeeple(occupiedTarget, ['regular'])).toBe(false);
    });

    it('places the next tile, advances the deck, and moves to meeple placement', () => {
        const startingTile = baseGameTiles[0]!;
        const nextTile = baseGameTiles[1]!;
        const spareTile = baseGameTiles[2]!;
        const game = new GameState([], startingTile);
        game.tileDeck = [nextTile, spareTile];

        const result = game.placeNextTile(1, 0);

        expect(result.placed).toBe(true);
        expect(game.placedTiles).toHaveLength(2);
        expect(game.tileDeck).toEqual([spareTile]);
        expect(game.turnAction.type).toBe('place-meeple');
        expect(game.pendingMeepleTile).toEqual(result.placedTile);
    });
});
