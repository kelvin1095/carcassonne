import type { ExpansionId } from '#lib/types/game.ts';
import type { TileChoiceDefinition, TileDefinition, FeatureType } from '#lib/types/tiles.ts';
import type { MeepleType } from '#lib/types/meeple.ts';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { riverTiles as riverTiles } from '#lib/data/riverTiles.ts';
import { innsAndCathedralsTiles } from '#lib/data/innsAndCathedralsTiles.ts';
import { tradersAndBuildersTiles } from '#lib/data/tradersAndBuildersTiles.ts';
import { dragonAndFairyTiles } from '#lib/data/dragonAndFairyTiles.ts';
import { towersAndThievesTiles } from '#lib/data/towersAndThievesTiles.ts';
import { messengersAndMayorsTiles } from '#lib/data/messengersAndMayorsTiles.ts';

export interface ExpansionTileSetup {
    startingTile: TileDefinition;
    openingTiles: TileDefinition[];
    regularTiles: TileDefinition[];
    towerTiles: TileDefinition[];
    openingEndChoice?: TileChoiceDefinition;
}

/** Returns the meeple types each player starts with for the selected expansions. */
export function getStartingMeepleTypes(selectedExpansionIds: readonly ExpansionId[]): MeepleType[] {
    const selected = new Set(selectedExpansionIds);

    const meepleTypes: MeepleType[] = Array.from({ length: 7 }, () => 'regular');

    if (selected.has('inns-and-cathedrals')) {
        meepleTypes.push('large');
    }
    if (selected.has('traders-and-builders')) {
        meepleTypes.push('builder', 'pig');
    }
    if (selected.has('messengers-and-mayors')) {
        meepleTypes.push('mayor', 'messenger', 'scarecrow');
    }
    // if (selected.has('siege-and-defense')) {
    //     meepleTypes.push('regular', 'regular');
    // }
    // if (selected.has('sheep-and-shepherds')) {
    //     meepleTypes.push('shepherd');
    // }
    // if (selected.has('circus-and-artists')) {
    //     meepleTypes.push('ringmistress', 'regular', 'regular');
    // }

    return meepleTypes;
}

/** Sorts selected expansion catalogs into starting, opening, and regular tile groups. */
export function getExpansionTileSetup(
    selectedExpansionIds: readonly ExpansionId[],
): ExpansionTileSetup {
    const selected = new Set(selectedExpansionIds);

    const baseStartingTile = baseGameTiles.find(({ role }) => role === 'start');
    if (!baseStartingTile) {
        throw new Error('The base tile catalog must contain a starting tile');
    }

    let startingTile = baseStartingTile;
    let openingTiles: TileDefinition[] = [];
    let openingEndChoice: TileChoiceDefinition | undefined;

    if (selected.has('river')) {
        const riverStartCatalog = selected.has('dragon-and-fairy')
            ? dragonAndFairyTiles
            : riverTiles;
        const riverStartingTile = riverStartCatalog.find(
            ({ category, role }) => category === 'river' && role === 'riverStart',
        );
        if (!riverStartingTile) {
            throw new Error('The selected river tile catalog must contain a river starting tile');
        }

        startingTile = riverStartingTile;
        openingTiles = riverTiles.filter(({ role }) => role !== 'riverStart');

        if (selected.has('dragon-and-fairy')) {
            const riverEndChoices = dragonAndFairyTiles.filter(
                ({ category, role }) => category === 'river' && role === 'riverEnd',
            );
            if (riverEndChoices.length !== 2) {
                throw new Error('Dragon & Fairy must contain exactly two river-end choices');
            }

            openingEndChoice = {
                kind: 'choice',
                id: 'dragonAndFairy_riverEndChoice',
                label: 'Dragon & Fairy river end',
                choices: riverEndChoices,
            };
        }
    }

    const regularTiles = [
        ...baseGameTiles,
        ...(selected.has('inns-and-cathedrals') ? innsAndCathedralsTiles : []),
        ...(selected.has('traders-and-builders') ? tradersAndBuildersTiles : []),
        ...(selected.has('dragon-and-fairy') ? dragonAndFairyTiles : []),
        ...(selected.has('towers-and-thieves') ? towersAndThievesTiles : []),
        ...(selected.has('messengers-and-mayors') ? messengersAndMayorsTiles : []),
    ].filter(({ category }) => category === 'regular');
    const towerTiles = selected.has('towers-and-thieves')
        ? towersAndThievesTiles.filter(({ category }) => category === 'tower')
        : [];

    if (selected.has('river')) {
        const selectedRiverTiles = [
            ...(selected.has('inns-and-cathedrals') ? innsAndCathedralsTiles : []),
            ...(selected.has('traders-and-builders') ? tradersAndBuildersTiles : []),
            ...(selected.has('dragon-and-fairy')
                ? dragonAndFairyTiles.filter(
                      ({ category, role }) =>
                          category === 'river' && role !== 'riverStart' && role !== 'riverEnd',
                  )
                : []),
            ...(selected.has('towers-and-thieves') ? towersAndThievesTiles : []),
            ...(selected.has('messengers-and-mayors') ? messengersAndMayorsTiles : []),
        ].filter(({ category }) => category === 'river');

        openingTiles = [...openingTiles, ...selectedRiverTiles];
    }

    return {
        startingTile,
        openingTiles,
        regularTiles,
        towerTiles,
        ...(openingEndChoice ? { openingEndChoice } : {}),
    };
}

/** Checks whether a feature may receive a meeple under the selected expansion rules. */
export function canPlaceMeepleOnFeatureType(
    selectedExpansionIds: readonly ExpansionId[],
    featureType: FeatureType,
): boolean {
    if (featureType === 'river') {
        return false;
    }

    if (featureType === 'field') {
        return selectedExpansionIds.includes('farmers');
    }

    return true;
}
