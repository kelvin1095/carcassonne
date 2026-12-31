import { describe, expect, it } from 'vitest';
import {
    getNextTile,
    getNextTileChoice,
    isRiverBuildingPhase,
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
