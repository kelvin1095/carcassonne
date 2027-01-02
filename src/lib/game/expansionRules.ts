import type { ExpansionId } from '#lib/types/game.ts';
import type { TileChoiceDefinition, TileDefinition, FeatureType } from '#lib/types/tiles.ts';
import type { MeepleType } from '#lib/types/meeple.ts';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { riverTiles as riverTiles } from '#lib/data/riverTiles.ts';
import { innsAndCathedralsTiles } from '#lib/data/innsAndCathedralsTiles.ts';
import { tradersAndBuildersTiles } from '#lib/data/tradersAndBuildersTiles.ts';
import { dragonAndFairyTiles } from '#lib/data/dragonAndFairyTiles.ts';
import { towersAndThievesTiles } from '#lib/data/towersAndThievesTiles.ts';
import { messengersAndMayorsTiles, townHallTile } from '#lib/data/messengersAndMayorsTiles.ts';
import { meepleDefinitions } from '#lib/data/meeples.ts';
import { shuffleTiles } from '#lib/game/deck.ts';

export const IMPLEMENTED_EXPANSION_IDS: readonly ExpansionId[] = [
    'river',
    'farmers',
    'inns-and-cathedrals',
    'traders-and-builders',
    'dragon-and-fairy',
    'towers-and-thieves',
    'messengers-and-mayors',
];

export interface ExpansionTileSetup {
    startingTile: TileDefinition;
    openingTiles: TileDefinition[];
    regularTiles: TileDefinition[];
    towerTiles: TileDefinition[];
    openingEndChoice?: TileChoiceDefinition;
    townHallTile?: TileDefinition;
}

/** Returns the meeple types each player starts with for the selected expansions. */
export function getStartingMeepleTypes(selectedExpansionIds: readonly ExpansionId[]): MeepleType[] {
    const implemented = new Set(IMPLEMENTED_EXPANSION_IDS);
    const selected = new Set(selectedExpansionIds.filter((id) => implemented.has(id)));

    const meepleTypes: MeepleType[] = Array.from(
        { length: meepleDefinitions.regular.startingCount },
        () => 'regular',
    );

    const startingTypes = Object.entries(meepleDefinitions).sort(
        ([, first], [, second]) => first.startingOrder - second.startingOrder,
    ) as [MeepleType, (typeof meepleDefinitions)[MeepleType]][];
    for (const [type, definition] of startingTypes) {
        if (type === 'regular') {
            for (const [expansionId, count] of Object.entries(
                definition.startingCountByExpansion ?? {},
            ) as [ExpansionId, number][]) {
                if (selected.has(expansionId)) {
                    meepleTypes.push(...Array.from({ length: count }, () => type));
                }
            }
        } else if (definition.expansionId && selected.has(definition.expansionId)) {
            meepleTypes.push(...Array.from({ length: definition.startingCount }, () => type));
        }
    }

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

    let regularTiles = [
        ...baseGameTiles,
        ...(selected.has('dragon-and-fairy') ? dragonAndFairyTiles : []),
    ].filter(({ category }) => category === 'regular');
    if (selected.has('dragon-and-fairy')) {
        regularTiles = shuffleTiles(regularTiles).slice(5);
    }
    regularTiles = [
        ...regularTiles,
        ...(selected.has('inns-and-cathedrals')
            ? innsAndCathedralsTiles.filter(({ category }) => category === 'regular')
            : []),
        ...(selected.has('traders-and-builders')
            ? tradersAndBuildersTiles.filter(({ category }) => category === 'regular')
            : []),
        ...(selected.has('towers-and-thieves')
            ? towersAndThievesTiles.filter(({ category }) => category === 'regular')
            : []),
        ...(selected.has('messengers-and-mayors')
            ? messengersAndMayorsTiles.filter(({ category }) => category === 'regular')
            : []),
    ];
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
        ...(selected.has('messengers-and-mayors') ? { townHallTile } : {}),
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
