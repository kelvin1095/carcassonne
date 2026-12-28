import { describe, expect, it } from 'vitest';
import {
    canPlaceMeepleOnFeatureType,
    getExpansionTileSetup,
    getStartingMeepleTypes,
} from './expansionRules.ts';

describe('expansion meeple rules', () => {
    it('adds expansion-specific regular meeples', () => {
        expect(
            getStartingMeepleTypes(['siege-and-defense']).filter((type) => type === 'regular'),
        ).toHaveLength(9);
        expect(getStartingMeepleTypes(['circus-and-artists'])).toContain('ringmistress');
        expect(
            getStartingMeepleTypes(['circus-and-artists']).filter((type) => type === 'regular'),
        ).toHaveLength(9);
    });

    it('adds each selected expansion type once', () => {
        const types = getStartingMeepleTypes([
            'inns-and-cathedrals',
            'inns-and-cathedrals',
            'traders-and-builders',
            'messengers-and-mayors',
        ]);

        expect(types.filter((type) => type === 'regular')).toHaveLength(7);
        expect(types.filter((type) => type === 'large')).toHaveLength(1);
        expect(types.slice(-6)).toEqual([
            'large',
            'builder',
            'pig',
            'mayor',
            'messenger',
            'scarecrow',
        ]);
    });

    it('only permits fields with farmers and never permits rivers', () => {
        expect(canPlaceMeepleOnFeatureType([], 'field')).toBe(false);
        expect(canPlaceMeepleOnFeatureType(['farmers'], 'field')).toBe(true);
        expect(canPlaceMeepleOnFeatureType(['farmers'], 'river')).toBe(false);
        expect(canPlaceMeepleOnFeatureType([], 'city')).toBe(true);
        expect(canPlaceMeepleOnFeatureType([], 'road')).toBe(true);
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
        expect(setup.towerTiles).toEqual([]);
    });

    it('creates a river opening and two Dragon & Fairy end choices', () => {
        const setup = getExpansionTileSetup(['river', 'dragon-and-fairy']);

        expect(setup.startingTile.role).toBe('riverStart');
        expect(setup.openingTiles.every(({ role }) => role !== 'riverStart')).toBe(true);
        expect(setup.openingEndChoice?.choices).toHaveLength(2);
        expect(setup.openingEndChoice?.choices.every(({ role }) => role === 'riverEnd')).toBe(true);
    });

    it('includes the Towers & Thieves river foundation in river opening tiles', () => {
        const setup = getExpansionTileSetup(['river', 'towers-and-thieves']);

        expect(setup.openingTiles.some(({ id }) => id === 'towersAndThieves_018')).toBe(true);
        expect(setup.towerTiles).toHaveLength(5);
        expect(setup.towerTiles.every(({ category }) => category === 'tower')).toBe(true);
    });
});
