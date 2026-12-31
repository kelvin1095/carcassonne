import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';

describe('tile rotation', () => {
    it('rotates continuously in both directions', () => {
        const game = new GameState([], baseGameTiles[0]);

        game.rotateTile('anticlockwise');
        expect(game.rotation).toBe(-90);

        game.rotateTile();
        expect(game.rotation).toBe(0);

        game.rotateTile();
        expect(game.rotation).toBe(90);

        game.rotateTile('anticlockwise');
        expect(game.rotation).toBe(0);
    });
});
