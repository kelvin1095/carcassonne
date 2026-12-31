import { isTileChoiceDefinition } from '#lib/types/tiles.ts';
import type { TileChoiceDefinition, TileDeckEntry, TileDefinition } from '#lib/types/tiles.ts';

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

export function getNextTile(
    deck: readonly TileDeckEntry[],
    selectedChoice: SelectedTileChoice | null,
): TileDefinition | null {
    const entry = deck[0];
    if (!entry) return null;
    if (!isTileChoiceDefinition(entry)) return entry;

    return selectedChoice?.choiceId === entry.id ? selectedChoice.tile : null;
}

export function getNextTileChoice(
    deck: readonly TileDeckEntry[],
    selectedChoice: SelectedTileChoice | null,
): TileChoiceDefinition | null {
    const entry = deck[0];
    return entry && isTileChoiceDefinition(entry) && selectedChoice?.choiceId !== entry.id
        ? entry
        : null;
}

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

export function removePlacedDeckEntry(
    deck: readonly TileDeckEntry[],
    repeatDrawDeck: boolean,
): TileDeckEntry[] {
    return repeatDrawDeck ? [...deck] : [...deck.slice(1)];
}
