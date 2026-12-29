import { describe, expect, it } from 'vitest';
import {
    getNextTile,
    getNextTileChoice,
    removePlacedDeckEntry,
    selectTileChoice,
} from './deckState.ts';
import type { TileChoiceDefinition, TileDefinition } from '#lib/types/tiles.ts';

function tile(id: string): TileDefinition {
    return {
        id,
        image: '',
        category: 'regular',
        edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
        features: [],
    };
}

describe('deck state', () => {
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
