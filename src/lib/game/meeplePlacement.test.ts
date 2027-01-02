import { describe, expect, it } from 'vitest';
import {
    applyMeeplePlacement,
    calculateMeeplePlacementChoices,
    getMeeplePlacementState,
    getMeeplePlacementOptions,
    resolveMeeplePlacement,
} from './meeplePlacement.ts';
import { getAvailableMeepleCounts, initializePlayers } from './players.ts';
import type { Meeple } from '#lib/types/meeple.ts';
import { createPlacedTile, createTile, fieldEdges } from './__tests__/factories.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';
import type { Player } from '#lib/types/player.ts';
import { meepleDefinitions } from '#lib/data/meeples.ts';

const towerFeature = {
    id: 'tower_1',
    type: 'tower' as const,
    edges: [],
    anchor: { x: 0.5, y: 0.5 },
};

function towerPlayer(): Player {
    return initializePlayers(1, ['towers-and-thieves'])[0]!;
}

function towerChoices(
    pendingTile: ReturnType<typeof createPlacedTile>,
    towers: Parameters<typeof calculateMeeplePlacementChoices>[0]['towers'] = [],
    placedTiles = [pendingTile],
) {
    return calculateMeeplePlacementChoices({
        placedTiles,
        pendingTile,
        currentPlayer: towerPlayer(),
        selectedExpansionIds: ['towers-and-thieves'],
        towers,
    }).filter(({ target }) => target.featureId === 'tower_1');
}

describe('meeple placement', () => {
    it('defines weighted, placeable, and Fairy-eligible meeple metadata', () => {
        expect(meepleDefinitions.regular).toMatchObject({
            majorityWeight: 1,
            placeableFeatureTypes: expect.arrayContaining(['city', 'road', 'field']),
            canCarryFairy: true,
            canBeBuilderFollower: true,
        });
        expect(meepleDefinitions.large).toMatchObject({
            majorityWeight: 2,
            expansionId: 'inns-and-cathedrals',
            canBePigFarmer: true,
            canBeBuilderFollower: true,
            canShareOccupiedFeature: false,
        });
        expect(meepleDefinitions.pig).toMatchObject({
            placementCategory: 'additional',
            placeableFeatureTypes: ['field'],
            canBeBuilderFollower: false,
        });
        expect(meepleDefinitions.mayor.canShareOccupiedFeature).toBe(true);
        expect(meepleDefinitions.scarecrow).toMatchObject({
            placementCategory: 'primary',
            majorityWeight: 0,
            canCarryFairy: true,
            canShareOccupiedFeature: true,
        });
        expect(meepleDefinitions.mayor.canCarryFairy).toBe(true);
        expect(meepleDefinitions.messenger.canCarryFairy).toBe(true);
        expect(getMeeplePlacementState('regular', 'field')).toEqual({
            state: 'lying',
        });
        expect(getMeeplePlacementState('scarecrow', 'field')).toEqual({
            state: 'standing',
        });
    });

    it('gates expansion meeples by expansion and feature type', () => {
        const regular = { id: 'regular', playerId: 'player', type: 'regular' } as const;
        const large = { id: 'large', playerId: 'player', type: 'large' } as const;
        const builder = { id: 'builder', playerId: 'player', type: 'builder' } as const;
        const pig = { id: 'pig', playerId: 'player', type: 'pig' } as const;

        expect(getMeeplePlacementOptions([regular], 'river', []).primary).toEqual([]);
        expect(getMeeplePlacementOptions([large], 'city', []).primary).toEqual([]);
        expect(
            getMeeplePlacementOptions([regular, builder], 'road', ['traders-and-builders']),
        ).toEqual({
            primary: [{ type: 'regular', count: 1 }],
            additional: [{ type: 'builder', count: 1 }],
        });
        expect(
            getMeeplePlacementOptions([large, builder], 'road', [
                'inns-and-cathedrals',
                'traders-and-builders',
            ]),
        ).toEqual({
            primary: [{ type: 'large', count: 1 }],
            additional: [{ type: 'builder', count: 1 }],
        });
        expect(
            getMeeplePlacementOptions([regular, builder], 'field', ['traders-and-builders']),
        ).toEqual({
            primary: [{ type: 'regular', count: 1 }],
            additional: [],
        });
        expect(
            getMeeplePlacementOptions([regular, pig], 'field', ['traders-and-builders']),
        ).toEqual({
            primary: [{ type: 'regular', count: 1 }],
            additional: [{ type: 'pig', count: 1 }],
        });
        expect(
            getMeeplePlacementOptions([large, pig], 'field', [
                'inns-and-cathedrals',
                'traders-and-builders',
            ]),
        ).toEqual({
            primary: [{ type: 'large', count: 1 }],
            additional: [{ type: 'pig', count: 1 }],
        });
        expect(getMeeplePlacementOptions([large], 'tower', ['inns-and-cathedrals'])).toEqual({
            primary: [],
            additional: [],
        });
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

        const regular = { id: 'regular', playerId: 'player', type: 'regular' } as const;
        expect(
            getMeeplePlacementOptions([regular, available[0]!, available[1]!], 'road', [
                'traders-and-builders',
            ]),
        ).toEqual({
            primary: [{ type: 'regular', count: 1 }],
            additional: [{ type: 'builder', count: 1 }],
        });
    });

    it('allows Mayor and Scarecrow to share occupied features', () => {
        const mayor = {
            id: 'mayor',
            playerId: 'player',
            type: 'mayor',
        } as const;
        const scarecrow = {
            id: 'scarecrow',
            playerId: 'player',
            type: 'scarecrow',
        } as const;

        expect(getMeeplePlacementOptions([mayor], 'city', ['messengers-and-mayors'], true)).toEqual(
            {
                primary: [{ type: 'mayor', count: 1 }],
                additional: [],
            },
        );
        expect(
            getMeeplePlacementOptions([scarecrow], 'field', ['messengers-and-mayors'], true),
        ).toEqual({
            primary: [{ type: 'scarecrow', count: 1 }],
            additional: [],
        });
    });

    it('does not offer a Pig with a Scarecrow as the available farmer', () => {
        const scarecrow = {
            id: 'scarecrow',
            playerId: 'player',
            type: 'scarecrow',
        } as const;
        const pig = { id: 'pig', playerId: 'player', type: 'pig' } as const;

        expect(
            getMeeplePlacementOptions(
                [scarecrow, pig],
                'field',
                ['messengers-and-mayors', 'traders-and-builders'],
                true,
            ),
        ).toEqual({
            primary: [{ type: 'scarecrow', count: 1 }],
            additional: [],
        });
    });

    it('does not offer Mayor, Messenger, or Scarecrow pieces as watchmen', () => {
        const mayor = { id: 'mayor', playerId: 'player', type: 'mayor' } as const;
        const messenger = {
            id: 'messenger',
            playerId: 'player',
            type: 'messenger',
        } as const;
        const scarecrow = {
            id: 'scarecrow',
            playerId: 'player',
            type: 'scarecrow',
        } as const;

        expect(
            getMeeplePlacementOptions([mayor, messenger, scarecrow], 'tower', [
                'messengers-and-mayors',
                'towers-and-thieves',
            ]),
        ).toEqual({
            primary: [],
            additional: [],
        });
    });

    it('requires one primary meeple and rejects duplicates or unavailable types', () => {
        const regular = { id: 'regular', playerId: 'player', type: 'regular' } as const;
        const builder = { id: 'builder', playerId: 'player', type: 'builder' } as const;
        const options = {
            primary: [{ type: 'regular' as const, count: 1 }],
            additional: [{ type: 'builder' as const, count: 1 }],
        };

        expect(resolveMeeplePlacement(['regular', 'builder'], options, [regular, builder])).toEqual(
            [regular, builder],
        );
        expect(resolveMeeplePlacement([], options, [regular])).toBeNull();
        expect(resolveMeeplePlacement(['regular', 'regular'], options, [regular])).toBeNull();
        expect(resolveMeeplePlacement(['builder'], options, [builder])).toBeNull();
        expect(
            resolveMeeplePlacement(
                ['mayor', 'builder'],
                {
                    primary: [{ type: 'mayor', count: 1 }],
                    additional: [{ type: 'builder', count: 1 }],
                },
                [{ id: 'mayor', playerId: 'player', type: 'mayor' }, builder],
            ),
        ).toBeNull();
        expect(resolveMeeplePlacement(['regular'], options, [])).toBeNull();
    });

    it('replaces an existing tower Watchman placement', () => {
        const pendingTile = createPlacedTile(createTile('pending'), 1, 0);
        const target = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
        };
        const oldWatchman = { id: 'old-watchman', playerId: 'old', type: 'regular' as const };
        const newWatchman = { id: 'new-watchman', playerId: 'new', type: 'regular' as const };
        const placedTiles = [
            createPlacedTile(createTile('tower'), 0, 0, 0, [
                {
                    meepleId: oldWatchman.id,
                    featureId: 'tower_1',
                    cellX: 0,
                    cellY: 0,
                },
            ]),
            pendingTile,
        ];

        const replaced = applyMeeplePlacement({
            placedTiles,
            pendingTile,
            target,
            selectedMeeples: [newWatchman],
            farmer: undefined,
            replaceExistingPlacement: true,
        });

        expect(replaced[0]?.meeplePlacements).toEqual([
            {
                meepleId: newWatchman.id,
                featureId: 'tower_1',
                cellX: 0,
                cellY: 0,
            },
        ]);
    });

    it('offers an unoccupied tower when a newly placed cell is within range', () => {
        const pendingTile = createPlacedTile(createTile('pending'), 3, 0);
        const tower = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
            height: 3,
        };

        expect(towerChoices(pendingTile, [tower])).toEqual([
            {
                target: {
                    tileX: 0,
                    tileY: 0,
                    cellX: 0,
                    cellY: 0,
                    featureId: 'tower_1',
                },
                options: { primary: [{ type: 'regular', count: 7 }], additional: [] },
            },
        ]);
    });

    it('rejects diagonal and out-of-range towers but offers occupied towers', () => {
        const pendingTile = createPlacedTile(createTile('pending'), 2, 2);
        const tower = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
            height: 5,
        };

        expect(towerChoices(pendingTile, [tower])).toEqual([]);
        expect(
            towerChoices(createPlacedTile(createTile('pending'), 3, 0), [{ ...tower, height: 2 }]),
        ).toEqual([]);
        expect(
            towerChoices(createPlacedTile(createTile('pending'), 2, 0), [
                { ...tower, meepleId: 'watchman' },
            ]),
        ).toEqual([
            {
                target: {
                    tileX: 0,
                    tileY: 0,
                    cellX: 0,
                    cellY: 0,
                    featureId: 'tower_1',
                },
                options: { primary: [{ type: 'regular', count: 7 }], additional: [] },
            },
        ]);

        const pending = createPlacedTile(createTile('pending'), 2, 0);
        expect(
            towerChoices(
                pending,
                [tower],
                [
                    createPlacedTile(
                        createTile('tower-tile', { features: [towerFeature] }),
                        0,
                        0,
                        0,
                        [{ meepleId: 'watchman', featureId: 'tower_1', cellX: 0, cellY: 0 }],
                    ),
                    pending,
                ],
            ),
        ).toEqual([
            {
                target: {
                    tileX: 0,
                    tileY: 0,
                    cellX: 0,
                    cellY: 0,
                    featureId: 'tower_1',
                },
                options: { primary: [{ type: 'regular', count: 7 }], additional: [] },
            },
        ]);
    });

    it('uses every rotated cell of a pending composite tile and offers the tower once', () => {
        const composite: TileDefinition = {
            id: 'composite',
            image: '',
            category: 'regular',
            width: 2,
            height: 1,
            segments: [
                { x: 0, y: 0, edges: fieldEdges, features: [] },
                { x: 1, y: 0, edges: fieldEdges, features: [] },
            ],
        };
        const pendingTile = createPlacedTile(composite, 2, 2, 90);
        const tower = {
            tileX: 0,
            tileY: 2,
            cellX: 0,
            cellY: 2,
            featureId: 'tower_1',
            height: 2,
        };

        expect(towerChoices(pendingTile, [tower])).toHaveLength(1);
    });

    it('permits range placement on a magic portal tile but not out-of-range tower access', () => {
        const portal: ReturnType<typeof createTile> = {
            ...createTile('portal'),
            effect: 'magicPortal',
        };
        const tower = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
            height: 2,
        };

        expect(towerChoices(createPlacedTile(portal, 2, 0), [tower])).toHaveLength(1);
        expect(towerChoices(createPlacedTile(portal, 3, 0), [tower])).toHaveLength(0);
    });

    it('retains direct watchman placement on a newly placed tower foundation', () => {
        const pendingTile = createPlacedTile(
            createTile('tower', { features: [towerFeature] }),
            1,
            0,
        );
        const tower = {
            tileX: 1,
            tileY: 0,
            cellX: 1,
            cellY: 0,
            featureId: 'tower_1',
            height: 1,
        };

        expect(towerChoices(pendingTile, [tower])).toHaveLength(1);
    });
});

describe('players', () => {
    it('creates expansion meeples with unique IDs for every player', () => {
        const players = initializePlayers(2, ['inns-and-cathedrals', 'traders-and-builders']);

        expect(players.map(({ id }) => id)).toEqual(['player_1', 'player_2']);
        expect(players[0]?.meeples.map(({ type }) => type)).toEqual([
            'regular',
            'regular',
            'regular',
            'regular',
            'regular',
            'regular',
            'regular',
            'large',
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

        expect(counts).toContainEqual({ type: 'regular', count: 7 });
        expect(counts).toContainEqual({ type: 'builder', count: 0 });
        expect(counts).toContainEqual({ type: 'pig', count: 1 });
    });
});
