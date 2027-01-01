import { describe, expect, it } from 'vitest';
import type { Player } from '#lib/types/player.ts';
import {
    getClockwisePlayerRanking,
    getClockwisePlayers,
    getNextClockwisePlayer,
    getNextClockwisePlayerMatching,
} from './players.ts';

function player(id: string, townHallAvailable = false): Player {
    return {
        id,
        name: id,
        color: '',
        townHallAvailable,
        score: 0,
        goods: { chicken: 0, wheat: 0, cloth: 0 },
        meeples: [],
    };
}

describe('clockwise player helpers', () => {
    const players = [player('one'), player('two', true), player('three', true)];

    it('orders players from an index or player ID', () => {
        expect(getClockwisePlayers(players, 1).map(({ id }) => id)).toEqual([
            'two',
            'three',
            'one',
        ]);
        expect(getClockwisePlayers(players, 'three').map(({ id }) => id)).toEqual([
            'three',
            'one',
            'two',
        ]);
        expect(getClockwisePlayers(players, 'missing')).toEqual([]);
    });

    it('creates ranks matching the clockwise order', () => {
        expect([...getClockwisePlayerRanking(players, 'two')]).toEqual([
            ['two', 0],
            ['three', 1],
            ['one', 2],
        ]);
    });

    it('returns the immediate next player and wraps after the last player', () => {
        expect(getNextClockwisePlayer(players, 'one')?.id).toBe('two');
        expect(getNextClockwisePlayer(players, 'three')?.id).toBe('one');
        expect(getNextClockwisePlayer(players, 10)).toBeNull();
    });

    it('searches one full clockwise wrap for a matching player', () => {
        expect(
            getNextClockwisePlayerMatching(
                players,
                'two',
                ({ townHallAvailable }) => townHallAvailable,
            )?.id,
        ).toBe('three');
        expect(
            getNextClockwisePlayerMatching(
                [player('only', true)],
                'only',
                ({ townHallAvailable }) => townHallAvailable,
            )?.id,
        ).toBe('only');
        expect(getNextClockwisePlayerMatching(players, 'one', () => false)).toBeNull();
    });
});
