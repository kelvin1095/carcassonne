import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    createExpansionDeck,
    getNextTile,
    getNextTileChoice,
    isRiverBuildingPhase,
    removePlacedDeckEntry,
    selectTileChoice,
    shuffleTiles,
} from './deck.ts';
import type { TileChoiceDefinition, TileDefinition } from '#lib/types/tiles.ts';

function tile(id: string, role?: 'riverEnd'): TileDefinition {
    return {
        id,
        image: '',
        category: 'regular',
        ...(role ? { role } : {}),
        edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
        features: [],
    };
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe('shuffleTiles', () => {
    it('returns a shuffled copy without mutating the original array', () => {
        const original = [tile('a'), tile('b'), tile('c')];
        vi.spyOn(Math, 'random').mockReturnValue(0);

        const shuffled = shuffleTiles(original);

        expect(original.map(({ id }) => id)).toEqual(['a', 'b', 'c']);
        expect(shuffled.map(({ id }) => id)).toEqual(['b', 'c', 'a']);
        expect(shuffled).not.toBe(original);
    });
});

describe('createExpansionDeck', () => {
    it('puts river tiles first, river ends next, and regular tiles last', () => {
        const opening = tile('opening');
        const riverEnd = tile('river-end', 'riverEnd');
        const start = tile('start');
        const regular = tile('regular');
        vi.spyOn(Math, 'random').mockReturnValue(0);

        const deck = createExpansionDeck([riverEnd, opening], [start, regular], start);

        expect(deck.map((entry) => entry.id)).toEqual(['opening', 'river-end', 'regular']);
    });

    it('inserts the selected river-end choice before regular tiles', () => {
        const opening = tile('opening');
        const regular = tile('regular');
        const start = tile('start');
        const choice: TileChoiceDefinition = {
            kind: 'choice',
            id: 'river-end-choice',
            label: 'River end',
            choices: [tile('choice-a'), tile('choice-b')],
        };

        const deck = createExpansionDeck([opening], [start, regular], start, choice);

        expect(deck[0]).toBe(opening);
        expect(deck[1]).toBe(choice);
        expect(deck[2]).toBe(regular);
    });
});

describe('deck state', () => {
    it('detects fixed river tiles and river-choice entries', () => {
        const river = { ...tile('river'), category: 'river' as const };
        const riverChoice: TileChoiceDefinition = {
            kind: 'choice',
            id: 'river-choice',
            label: 'River end',
            choices: [
                { ...tile('river-a'), category: 'river' },
                { ...tile('river-b'), category: 'river' },
            ],
        };

        expect(isRiverBuildingPhase([river, tile('regular')])).toBe(true);
        expect(isRiverBuildingPhase([riverChoice, tile('regular')])).toBe(true);
        expect(isRiverBuildingPhase([tile('regular')])).toBe(false);
        expect(isRiverBuildingPhase([])).toBe(false);
    });

    it('requires a choice entry to be selected before it becomes a tile', () => {
        const choice: TileChoiceDefinition = {
            kind: 'choice',
            id: 'river-choice',
            label: 'River end',
            choices: [tile('a'), tile('b')],
        };

        expect(getNextTile([choice], null)).toBeNull();
        expect(getNextTileChoice([choice], null)).toBe(choice);
        expect(selectTileChoice([choice], null, 'b')).toEqual({
            choiceId: 'river-choice',
            tile: tile('b'),
        });
        expect(selectTileChoice([choice], { choiceId: 'river-choice', tile: tile('b') }, 'a')).toBe(
            null,
        );
    });

    it('preserves repeatable decks and removes ordinary drawn entries', () => {
        const regular = tile('regular');

        expect(removePlacedDeckEntry([regular], true)).toEqual([regular]);
        expect(removePlacedDeckEntry([regular], false)).toEqual([]);
    });
});
