import { describe, expect, it } from 'vitest';
import {
    canPlaceMeepleType,
    getMeeplePlacementOptions,
    resolveMeeplePlacement,
} from './meeplePlacement.ts';
import { getAvailableMeepleCounts, initializePlayers } from './players.ts';
import type { Meeple } from '#lib/types/meeple.ts';

describe('meeple placement', () => {
    it('gates expansion meeples by expansion and feature type', () => {
        expect(canPlaceMeepleType('normal', 'river', [])).toBe(true);
        expect(canPlaceMeepleType('big', 'city', [])).toBe(false);
        expect(canPlaceMeepleType('builder', 'road', ['traders-and-builders'])).toBe(true);
        expect(canPlaceMeepleType('builder', 'field', ['traders-and-builders'])).toBe(false);
        expect(canPlaceMeepleType('pig', 'field', ['traders-and-builders'])).toBe(true);
    });

    it('only offers available types and additional meeples after a primary option', () => {
        const available: Meeple[] = [
            { id: 'builder', playerId: 'player', type: 'builder' },
            { id: 'pig', playerId: 'player', type: 'pig' },
        ];

        expect(getMeeplePlacementOptions(available, 'field', ['traders-and-builders'])).toEqual({
            primary: [],
            additional: [],
        });

        const normal = { id: 'normal', playerId: 'player', type: 'normal' } as const;
        expect(
            getMeeplePlacementOptions([normal, available[0]!, available[1]!], 'road', [
                'traders-and-builders',
            ]),
        ).toEqual({
            primary: [{ type: 'normal', count: 1 }],
            additional: [{ type: 'builder', count: 1 }],
        });
    });

    it('requires one primary meeple and rejects duplicates or unavailable types', () => {
        const normal = { id: 'normal', playerId: 'player', type: 'normal' } as const;
        const builder = { id: 'builder', playerId: 'player', type: 'builder' } as const;
        const options = {
            primary: [{ type: 'normal' as const, count: 1 }],
            additional: [{ type: 'builder' as const, count: 1 }],
        };

        expect(resolveMeeplePlacement(['normal', 'builder'], options, [normal, builder])).toEqual([
            normal,
            builder,
        ]);
        expect(resolveMeeplePlacement([], options, [normal])).toBeNull();
        expect(resolveMeeplePlacement(['normal', 'normal'], options, [normal])).toBeNull();
        expect(resolveMeeplePlacement(['builder'], options, [builder])).toBeNull();
        expect(resolveMeeplePlacement(['normal'], options, [])).toBeNull();
    });
});

describe('players', () => {
    it('creates expansion meeples with unique IDs for every player', () => {
        const players = initializePlayers(2, ['inns-and-cathedrals', 'traders-and-builders']);

        expect(players.map(({ id }) => id)).toEqual(['player_1', 'player_2']);
        expect(players[0]?.meeples.map(({ type }) => type)).toEqual([
            'normal',
            'normal',
            'normal',
            'normal',
            'normal',
            'normal',
            'normal',
            'big',
            'builder',
            'pig',
        ]);
        expect(new Set(players.flatMap(({ meeples }) => meeples.map(({ id }) => id))).size).toBe(
            20,
        );
    });

    it('counts available meeples while retaining types with no remaining pieces', () => {
        const player = initializePlayers(1, ['traders-and-builders'])[0]!;
        const placedBuilder = player.meeples.find(({ type }) => type === 'builder')!;
        const placedTile = {
            tile: {
                id: 'tile',
                image: '',
                category: 'regular' as const,
                edges: {
                    north: 'field' as const,
                    east: 'field' as const,
                    south: 'field' as const,
                    west: 'field' as const,
                },
                features: [],
            },
            x: 0,
            y: 0,
            rotation: 0,
            meeplePlacements: [
                { meepleId: placedBuilder.id, featureId: 'road', cellX: 0, cellY: 0 },
            ],
        };

        const counts = getAvailableMeepleCounts(player, [placedTile]);

        expect(counts).toContainEqual({ type: 'normal', count: 7 });
        expect(counts).toContainEqual({ type: 'builder', count: 0 });
        expect(counts).toContainEqual({ type: 'pig', count: 1 });
    });
});
