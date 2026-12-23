import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';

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
