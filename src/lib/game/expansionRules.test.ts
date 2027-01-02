import { describe, expect, it } from 'vitest';
import {
    canPlaceMeepleOnFeatureType,
    getExpansionTileSetup,
    getStartingMeepleTypes,
} from './expansionRules.ts';
import { dragonAndFairyTiles } from '#lib/data/dragonAndFairyTiles.ts';
import { tradersAndBuildersTiles } from '#lib/data/tradersAndBuildersTiles.ts';
import { towersAndThievesTiles } from '#lib/data/towersAndThievesTiles.ts';
import { messengersAndMayorsTiles } from '#lib/data/messengersAndMayorsTiles.ts';
import { initializePlayers } from './players.ts';

describe('expansion meeple rules', () => {
    it('does not add pieces for catalog-only expansions', () => {
        expect(
            getStartingMeepleTypes(['siege-and-defense']).filter((type) => type === 'regular'),
        ).toHaveLength(7);
        expect(getStartingMeepleTypes(['circus-and-artists'])).not.toContain('ringmistress');
        expect(
            getStartingMeepleTypes(['circus-and-artists']).filter((type) => type === 'regular'),
        ).toHaveLength(7);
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

    it('gives one town hall supply tile only to selected-expansion players', () => {
        expect(
            initializePlayers(2, ['messengers-and-mayors']).every(
                ({ townHallAvailable }) => townHallAvailable,
            ),
        ).toBe(true);
        expect(initializePlayers(2, []).every(({ townHallAvailable }) => !townHallAvailable)).toBe(
            true,
        );
    });
});

describe('expansion tile setup', () => {
    it('removes five random regular land tiles for Dragon & Fairy', () => {
        const normal = getExpansionTileSetup([]);
        const dragonAndFairy = getExpansionTileSetup(['dragon-and-fairy']);
        const dragonRegularCount = dragonAndFairyTiles.filter(
            ({ category }) => category === 'regular',
        ).length;

        expect(dragonAndFairy.regularTiles).toHaveLength(
            normal.regularTiles.length + dragonRegularCount - 5,
        );
        expect(dragonAndFairy.regularTiles.every(({ category }) => category === 'regular')).toBe(
            true,
        );
    });

    it('does not remove regular tiles from protected expansions', () => {
        const setup = getExpansionTileSetup([
            'dragon-and-fairy',
            'traders-and-builders',
            'towers-and-thieves',
            'messengers-and-mayors',
        ]);
        const protectedCatalogs = [
            tradersAndBuildersTiles,
            towersAndThievesTiles,
            messengersAndMayorsTiles,
        ];

        for (const catalog of protectedCatalogs) {
            for (const tile of catalog.filter(({ category }) => category === 'regular')) {
                expect(setup.regularTiles.map(({ id }) => id)).toContain(tile.id);
            }
        }
    });

    it('uses the base start and only base regular tiles without expansions', () => {
        const setup = getExpansionTileSetup([]);

        expect(setup.startingTile.role).toBe('start');
        expect(setup.openingTiles).toEqual([]);
        expect(setup.openingEndChoice).toBeUndefined();
        expect(setup.regularTiles.every(({ category }) => category === 'regular')).toBe(true);
        expect(setup.regularTiles).not.toContain(setup.startingTile);
        expect(setup.towerTiles).toEqual([]);
        expect(setup.townHallTile).toBeUndefined();
    });

    it('keeps the Messengers & Mayors town hall outside the draw deck', () => {
        const setup = getExpansionTileSetup(['messengers-and-mayors']);

        expect(setup.townHallTile?.category).toBe('townHall');
        expect(setup.townHallTile?.features).toEqual([]);
        expect(setup.regularTiles).not.toContain(setup.townHallTile);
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
