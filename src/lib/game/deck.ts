import type { TileChoiceDefinition, TileDeckEntry, TileDefinition } from '#lib/types/tiles.ts';

/** Returns a shuffled copy of the supplied tile definitions. */
export function shuffleTiles(tiles: TileDefinition[]): TileDefinition[] {
    const shuffled = [...tiles];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

/** Creates the river deck, an optional selected end piece, and the regular tile deck. */
export function createExpansionDeck(
    openingTiles: TileDefinition[],
    regularTiles: TileDefinition[],
    startingTile: TileDefinition,
    openingEndChoice?: TileChoiceDefinition,
): TileDeckEntry[] {
    const shuffledRegularTiles = shuffleTiles(regularTiles.filter((tile) => tile !== startingTile));

    if (openingEndChoice) {
        return [...shuffleTiles(openingTiles), openingEndChoice, ...shuffledRegularTiles];
    }

    const openingEndTiles = openingTiles.filter(({ role }) => role === 'riverEnd');
    const shuffledOpeningTiles = shuffleTiles(
        openingTiles.filter(({ role }) => role !== 'riverEnd'),
    );

    return [...shuffledOpeningTiles, ...openingEndTiles, ...shuffledRegularTiles];
}
