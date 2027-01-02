import type { TileChoiceDefinition, TileDeckEntry, TileDefinition } from '#lib/types/tiles.ts';
import { isTileChoiceDefinition } from '#lib/types/tiles.ts';

export interface SelectedTileChoice {
    choiceId: string;
    tile: TileDefinition;
}

/** Checks whether the deck is still in its river-building phase. */
export function isRiverBuildingPhase(deck: readonly TileDeckEntry[]): boolean {
    const entry = deck[0];
    if (!entry) return false;
    if (isTileChoiceDefinition(entry)) {
        return entry.choices.some(({ category }) => category === 'river');
    }
    return entry.category === 'river';
}

/** Returns next tile. */
export function getNextTile(
    deck: readonly TileDeckEntry[],
    selectedChoice: SelectedTileChoice | null,
): TileDefinition | null {
    const entry = deck[0];
    if (!entry) return null;
    if (!isTileChoiceDefinition(entry)) return entry;

    return selectedChoice?.choiceId === entry.id ? selectedChoice.tile : null;
}

/** Returns next tile choice. */
export function getNextTileChoice(
    deck: readonly TileDeckEntry[],
    selectedChoice: SelectedTileChoice | null,
): TileChoiceDefinition | null {
    const entry = deck[0];
    return entry && isTileChoiceDefinition(entry) && selectedChoice?.choiceId !== entry.id
        ? entry
        : null;
}

/** Selects tile choice. */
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

/** Removes placed deck entry. */
export function removePlacedDeckEntry(
    deck: readonly TileDeckEntry[],
    repeatDrawDeck: boolean,
): TileDeckEntry[] {
    return repeatDrawDeck ? [...deck] : [...deck.slice(1)];
}

/** Randomizes the supplied tile deck. */
export function shuffleTiles(tiles: TileDefinition[]): TileDefinition[] {
    const shuffled = [...tiles];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

/** Creates expansion deck. */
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
