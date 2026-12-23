import { describe, expect, it } from 'vitest';
import {
    canPlaceMeepleOnFeature,
    getExpansionTileSetup,
    getStartingMeepleTypes,
} from './expansionRules.ts';

describe('expansion meeple rules', () => {
    it('adds each selected expansion type once', () => {
        const types = getStartingMeepleTypes([
            'inns-and-cathedrals',
            'inns-and-cathedrals',
            'traders-and-builders',
            'messengers-and-mayors',
        ]);

        expect(types.filter((type) => type === 'normal')).toHaveLength(7);
        expect(types.filter((type) => type === 'big')).toHaveLength(1);
        expect(types.slice(-6)).toEqual([
            'big',
            'builder',
            'pig',
            'mayor',
            'messenger',
            'scarecrow',
        ]);
    });

    it('only permits fields with farmers and never permits rivers', () => {
        expect(canPlaceMeepleOnFeature([], 'field')).toBe(false);
        expect(canPlaceMeepleOnFeature(['farmers'], 'field')).toBe(true);
        expect(canPlaceMeepleOnFeature(['farmers'], 'river')).toBe(false);
        expect(canPlaceMeepleOnFeature([], 'city')).toBe(true);
        expect(canPlaceMeepleOnFeature([], 'road')).toBe(true);
    });
});

describe('expansion tile setup', () => {
    it('uses the base start and only base regular tiles without expansions', () => {
        const setup = getExpansionTileSetup([]);

        expect(setup.startingTile.role).toBe('start');
        expect(setup.openingTiles).toEqual([]);
        expect(setup.openingEndChoice).toBeUndefined();
        expect(setup.regularTiles.every(({ category }) => category === 'regular')).toBe(true);
        expect(setup.regularTiles).not.toContain(setup.startingTile);
    });

    it('creates a river opening and two Dragon & Fairy end choices', () => {
        const setup = getExpansionTileSetup(['river', 'dragon-and-fairy']);

        expect(setup.startingTile.role).toBe('riverStart');
        expect(setup.openingTiles.every(({ role }) => role !== 'riverStart')).toBe(true);
        expect(setup.openingEndChoice?.choices).toHaveLength(2);
        expect(setup.openingEndChoice?.choices.every(({ role }) => role === 'riverEnd')).toBe(true);
    });
});
