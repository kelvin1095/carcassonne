import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import type { EdgeType, SingleTileDefinition } from '#lib/types/tiles.ts';
import { ScoringLabState } from './ScoringLabState.svelte.ts';

const fieldEdges: Record<'north' | 'east' | 'south' | 'west', EdgeType> = {
    north: 'field',
    east: 'field',
    south: 'field',
    west: 'field',
};

describe('scoring lab state', () => {
    it('repeats a selected tile until it is replaced', () => {
        const startingTile = baseGameTiles[0]!;
        const replacement = baseGameTiles[2]!;
        const game = new ScoringLabState([], startingTile);
        game.initializePlayers(1);
        game.rotation = 270;

        expect(game.selectNextTile(replacement)).toBe(true);
        expect(game.tileDeck).toEqual([replacement]);
        expect(game.rotation).toBe(0);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.tileDeck).toEqual([replacement]);

        game.skipMeeple();
        expect(game.selectNextTile(baseGameTiles[1]!)).toBe(true);
    });

    it('only selects a tile during tile placement', () => {
        const game = new ScoringLabState([], baseGameTiles[0]!);
        game.initializePlayers(1);
        game.tileDeck = [baseGameTiles[1]!];
        game.placeNextTile(1, 0);

        expect(game.selectNextTile(baseGameTiles[1]!)).toBe(false);
    });

    it('selects a valid active player', () => {
        const game = new ScoringLabState([], baseGameTiles[0]!);
        game.initializePlayers(3);

        expect(game.setCurrentPlayer(2)).toBe(true);
        expect(game.currentPlayer?.id).toBe('player_3');
        expect(game.setCurrentPlayer(3)).toBe(false);
        expect(game.currentPlayer?.id).toBe('player_3');
    });

    it('retains dragon sweeps for selected symbol tiles', () => {
        const startingTile: SingleTileDefinition = {
            id: 'dragon-start',
            image: '',
            category: 'regular',
            edges: fieldEdges,
            features: [],
        };
        const symbolTile: SingleTileDefinition = {
            ...startingTile,
            id: 'dragon-symbol',
            effect: 'dragon',
        };
        const game = new ScoringLabState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(1);
        game.placedTiles.push(
            {
                tile: { ...startingTile, id: 'east' },
                x: 1,
                y: 0,
                rotation: 0,
                meeplePlacements: [],
            },
            {
                tile: { ...startingTile, id: 'far-east' },
                x: 2,
                y: 0,
                rotation: 0,
                meeplePlacements: [],
            },
        );
        game.dragon = { cellX: 0, cellY: 0, direction: 'east' };

        expect(game.selectNextTile(symbolTile)).toBe(true);
        expect(game.turnAction.type).toBe('confirm-dragon-symbol');
        expect(game.dragon).toEqual({ cellX: 0, cellY: 0, direction: 'east' });
        expect(game.confirmDragonSymbol()).toBe(true);
        expect(game.turnAction).toEqual({ type: 'orient-dragon', sweep: 'first' });
        expect(game.dragon).toEqual({ cellX: 2, cellY: 0, direction: 'east' });
        expect(game.tileDeck).toEqual([symbolTile]);
    });
});
