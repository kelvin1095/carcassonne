import type { TileChoiceDefinition, TileDeckEntry, TileDefinition } from '#lib/types/tiles.ts';
import { isTileChoiceDefinition } from '#lib/types/tiles.ts';

export interface SelectedTileChoice {
    choiceId: string;
    tile: TileDefinition;
}

/** Reports whether the first remaining deck entry belongs to the River building phase. */
export function isRiverBuildingPhase(deck: readonly TileDeckEntry[]): boolean {
    const entry = deck[0];
    if (!entry) return false;
    if (isTileChoiceDefinition(entry)) {
        return entry.choices.some(({ category }) => category === 'river');
    }
    return entry.category === 'river';
}

/** Returns the next drawn tile, or null until a choice entry is selected. */
export function getNextTile(
    deck: readonly TileDeckEntry[],
    selectedChoice: SelectedTileChoice | null,
): TileDefinition | null {
    const entry = deck[0];
    if (!entry) return null;
    if (!isTileChoiceDefinition(entry)) return entry;

    return selectedChoice?.choiceId === entry.id ? selectedChoice.tile : null;
}

/** Returns the pending choice entry at the head of the deck. */
export function getNextTileChoice(
    deck: readonly TileDeckEntry[],
    selectedChoice: SelectedTileChoice | null,
): TileChoiceDefinition | null {
    const entry = deck[0];
    return entry && isTileChoiceDefinition(entry) && selectedChoice?.choiceId !== entry.id
        ? entry
        : null;
}

/** Selects a variant for the next choice entry. */
export function selectTileChoice(
    deck: readonly TileDeckEntry[],
    selectedChoice: SelectedTileChoice | null,
    tileId: string,
): SelectedTileChoice | null {
    if (selectedChoice) return null;

    const choice = getNextTileChoice(deck, selectedChoice);
    const tile = choice?.choices.find(({ id }) => id === tileId);
    return choice && tile ? { choiceId: choice.id, tile } : null;
}

/** Removes the drawn entry unless repeat draws keep the deck unchanged. */
export function removePlacedDeckEntry(
    deck: readonly TileDeckEntry[],
    repeatDrawDeck: boolean,
): TileDeckEntry[] {
    return repeatDrawDeck ? [...deck] : [...deck.slice(1)];
}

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
