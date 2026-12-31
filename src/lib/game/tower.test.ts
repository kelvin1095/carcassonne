import { describe, expect, it } from 'vitest';
import { createPlacedTile, createTile, fieldEdges } from './__tests__/factories.ts';
import {
    calculateEndGameWatchmanPoints,
    resolveTowerFloorAddition,
    resolveTowerPlacement,
    resolveThiefTowerFloors,
    resolveThiefWatchmen,
    isCellInTowerRange,
} from './tower.ts';
import { TOWER_FLOOR_LIMIT, TOWER_HEIGHT_LIMIT } from '#lib/game/config.ts';
import type { TileFeature } from '#lib/types/tiles.ts';
import type { TowerPlacementResult } from './tower.ts';

function towerTile(id: string, featureId: string = 'tower_1') {
    const towerFeature: TileFeature = {
        id: featureId,
        type: 'tower',
        edges: [],
        anchor: { x: 0.5, y: 0.5 },
    };
    return createTile(id, { features: [towerFeature] });
}

describe('end-game watchman points', () => {
    it('adds the scorecard value to the five-point base score', () => {
        const thiefTile = {
            ...createTile('thief'),
            effect: { type: 'thief' as const, watchmanPoints: 4 },
        };

        expect(calculateEndGameWatchmanPoints(thiefTile)).toBe(9);
        expect(calculateEndGameWatchmanPoints(null)).toBe(5);
    });
});

describe('tower floor placement', () => {
    it('rejects invalid tower floor inventory', () => {
        const placedTile = createPlacedTile(towerTile('tower-foundation'));

        expect(() =>
            resolveTowerPlacement({
                floorTokensRemaining: -1,
                towers: [],
                placedTile,
                selectedExpansionIds: ['towers-and-thieves'],
            }),
        ).toThrow(/floorTokensRemaining/);
        expect(() =>
            resolveThiefTowerFloors({
                floorTokensRemaining: 21,
                towers: [],
                placedTiles: [],
            }),
        ).toThrow(/floorTokensRemaining/);
        expect(() =>
            resolveTowerFloorAddition({
                floorTokensRemaining: 1.5,
                towers: [],
                tileX: 0,
                tileY: 0,
                featureId: 'tower_1',
            }),
        ).toThrow(/floorTokensRemaining/);
    });

    it('measures range through cardinal cells up to tower height and allows gaps', () => {
        const tower = {
            tileX: 0,
            tileY: 0,
            cellX: 2,
            cellY: 3,
            featureId: 'tower_1',
            height: 2,
        };

        expect(isCellInTowerRange(tower, { x: 4, y: 3 })).toBe(true);
        expect(isCellInTowerRange(tower, { x: 2, y: 1 })).toBe(true);
        expect(isCellInTowerRange(tower, { x: 2, y: 0 })).toBe(false);
        expect(isCellInTowerRange(tower, { x: 3, y: 4 })).toBe(false);
    });

    it('starts with 20 floors and places one floor on a foundation', () => {
        const result = resolveTowerPlacement({
            floorTokensRemaining: TOWER_FLOOR_LIMIT,
            towers: [],
            placedTile: createPlacedTile(towerTile('tower-foundation'), 1, 0),
            selectedExpansionIds: ['towers-and-thieves'],
        });

        expect(result.floorTokensRemaining).toBe(19);
        expect(result.towers).toEqual([
            {
                tileX: 1,
                tileY: 0,
                cellX: 1,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
            },
        ]);
    });

    it('does not build a tower when floor tokens are empty', () => {
        const result = resolveTowerPlacement({
            floorTokensRemaining: 0,
            towers: [],
            placedTile: createPlacedTile(towerTile('tower-foundation')),
            selectedExpansionIds: ['towers-and-thieves'],
        });

        expect(result).toEqual({ floorTokensRemaining: 0, towers: [], floorsAdded: 0 });
    });

    it('does not build towers unless the expansion is selected', () => {
        const result = resolveTowerPlacement({
            floorTokensRemaining: 20,
            towers: [],
            placedTile: createPlacedTile(towerTile('tower-foundation')),
            selectedExpansionIds: [],
        });

        expect(result).toEqual({ floorTokensRemaining: 20, towers: [] });
    });

    it('counts one floor for a foundation with repeated feature segments', () => {
        const towerFeature: TileFeature = {
            id: 'tower_1',
            type: 'tower',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const placedTile = createPlacedTile(
            {
                id: 'composite-tower',
                image: '',
                category: 'tower',
                width: 2,
                height: 1,
                segments: [
                    { x: 0, y: 0, edges: fieldEdges, features: [towerFeature] },
                    { x: 1, y: 0, edges: fieldEdges, features: [towerFeature] },
                ],
            },
            3,
            4,
        );
        const result = resolveTowerPlacement({
            floorTokensRemaining: 20,
            towers: [],
            placedTile,
            selectedExpansionIds: ['towers-and-thieves'],
        });

        expect(result.floorTokensRemaining).toBe(19);
        expect(result.towers).toHaveLength(1);
    });

    it('allows exactly 20 foundations to consume the floor inventory', () => {
        let result: TowerPlacementResult = {
            floorTokensRemaining: TOWER_FLOOR_LIMIT,
            towers: [],
        };

        for (let index = 0; index < 21; index++) {
            result = resolveTowerPlacement({
                floorTokensRemaining: result.floorTokensRemaining,
                towers: result.towers,
                placedTile: createPlacedTile(towerTile(`tower-${index}`)),
                selectedExpansionIds: ['towers-and-thieves'],
            });
        }

        expect(result.floorTokensRemaining).toBe(0);
        expect(result.towers).toHaveLength(20);
    });

    it('adds floors to an existing tower up to height five', () => {
        let result: TowerPlacementResult = {
            floorTokensRemaining: 20,
            towers: [
                {
                    tileX: 1,
                    tileY: 0,
                    cellX: 1,
                    cellY: 0,
                    featureId: 'tower_1',
                    height: 1,
                },
            ],
        };

        for (let index = 0; index < 6; index++) {
            result = resolveTowerFloorAddition({
                floorTokensRemaining: result.floorTokensRemaining,
                towers: result.towers,
                tileX: 1,
                tileY: 0,
                featureId: 'tower_1',
            });
        }

        expect(result.floorTokensRemaining).toBe(16);
        expect(result.towers[0]?.height).toBe(TOWER_HEIGHT_LIMIT);
    });

    it('adds a thief floor only to unoccupied towers below height five', () => {
        const tower = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
            height: 1,
        };
        const occupiedTower = { ...tower, tileX: 1, meepleId: 'meeple-1' };
        const cappedTower = { ...tower, tileX: 2, height: 5 };
        const result = resolveThiefTowerFloors({
            floorTokensRemaining: 1,
            towers: [tower, occupiedTower, cappedTower],
            placedTiles: [],
        });

        expect(result.floorTokensRemaining).toBe(0);
        expect(result.floorsAdded).toBe(1);
        expect(result.towers.map(({ height }) => height)).toEqual([2, 1, 5]);
    });

    it('requires a choice instead of assigning scarce floors by tower order', () => {
        const first = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
            height: 1,
        };
        const second = { ...first, tileX: 1, cellX: 1 };
        const result = resolveThiefTowerFloors({
            floorTokensRemaining: 1,
            towers: [first, second],
            placedTiles: [],
        });

        expect(result.requiresSelection).toBe(true);
        expect(result.floorTokensRemaining).toBe(1);
        expect(result.floorsAdded).toBe(0);
        expect(result.towers).toEqual([first, second]);
    });

    it('adds thief floors only to the explicitly selected towers', () => {
        const first = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
            height: 1,
        };
        const second = { ...first, tileX: 1, cellX: 1 };
        const result = resolveThiefTowerFloors({
            floorTokensRemaining: 1,
            towers: [first, second],
            placedTiles: [],
            selectedTowerKeys: ['1,0:tower_1'],
        });

        expect(result.floorTokensRemaining).toBe(0);
        expect(result.floorsAdded).toBe(1);
        expect(result.towers.map(({ height }) => height)).toEqual([1, 2]);
    });

    it.each([
        { selection: [], label: 'too few towers' },
        { selection: ['0,0:tower_1', '0,0:tower_1'], label: 'duplicate towers' },
        { selection: ['2,0:tower_1'], label: 'an ineligible tower' },
    ])('rejects $label during thief floor selection', ({ selection }) => {
        const first = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
            height: 1,
        };
        const second = { ...first, tileX: 1, cellX: 1 };

        expect(() =>
            resolveThiefTowerFloors({
                floorTokensRemaining: 1,
                towers: [first, second],
                placedTiles: [],
                selectedTowerKeys: selection,
            }),
        ).toThrow(/exactly 1 distinct eligible towers/);
    });

    it('does not grow towers when the shared thief floor supply is empty', () => {
        const tower = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
            height: 1,
        };
        const result = resolveThiefTowerFloors({
            floorTokensRemaining: 0,
            towers: [tower],
            placedTiles: [],
        });

        expect(result.requiresSelection).toBeUndefined();
        expect(result.floorTokensRemaining).toBe(0);
        expect(result.floorsAdded).toBe(0);
        expect(result.towers).toEqual([tower]);
    });

    it('treats a meeple placement record as tower occupancy', () => {
        const result = resolveThiefTowerFloors({
            floorTokensRemaining: 20,
            towers: [
                {
                    tileX: 0,
                    tileY: 0,
                    cellX: 0,
                    cellY: 0,
                    featureId: 'tower_1',
                    height: 1,
                },
            ],
            placedTiles: [
                createPlacedTile(towerTile('tower'), 0, 0, 0, [
                    { meepleId: 'meeple-1', featureId: 'tower_1', cellX: 0, cellY: 0 },
                ]),
            ],
        });

        expect(result.floorsAdded).toBe(0);
        expect(result.towers[0]?.height).toBe(1);
    });

    it('scores and returns every watchman while leaving other meeples in place', () => {
        const firstWatchmanId = 'player-1-watchman';
        const secondWatchmanId = 'player-2-watchman';
        const otherMeepleId = 'player-2-follower';
        const players = [
            {
                id: 'player-1',
                name: 'Player 1',
                color: '',
                townHallAvailable: false,
                score: 1,
                meeples: [{ id: firstWatchmanId, playerId: 'player-1', type: 'regular' as const }],
                goods: { chicken: 0, wheat: 0, cloth: 0 },
            },
            {
                id: 'player-2',
                name: 'Player 2',
                color: '',
                townHallAvailable: false,
                score: 2,
                meeples: [
                    { id: secondWatchmanId, playerId: 'player-2', type: 'regular' as const },
                    { id: otherMeepleId, playerId: 'player-2', type: 'regular' as const },
                ],
                goods: { chicken: 0, wheat: 0, cloth: 0 },
            },
        ];
        const placedTiles = [
            createPlacedTile(towerTile('tower'), 0, 0, 0, [
                { meepleId: firstWatchmanId, featureId: 'tower_1', cellX: 0, cellY: 0 },
                { meepleId: otherMeepleId, featureId: 'road_1', cellX: 0, cellY: 0 },
            ]),
            createPlacedTile(towerTile('other-tower'), 1, 0, 0, [
                { meepleId: secondWatchmanId, featureId: 'tower_1', cellX: 1, cellY: 0 },
            ]),
        ];

        const result = resolveThiefWatchmen({
            players,
            placedTiles,
            towers: [
                {
                    tileX: 0,
                    tileY: 0,
                    cellX: 0,
                    cellY: 0,
                    featureId: 'tower_1',
                    height: 2,
                    meepleId: firstWatchmanId,
                },
                {
                    tileX: 1,
                    tileY: 0,
                    cellX: 1,
                    cellY: 0,
                    featureId: 'tower_1',
                    height: 3,
                    meepleId: secondWatchmanId,
                },
            ],
            watchmanPoints: 5,
            fairyMeepleId: firstWatchmanId,
        });

        expect(result.players.map(({ score }) => score)).toEqual([6, 7]);
        expect(result.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: otherMeepleId, featureId: 'road_1', cellX: 0, cellY: 0 },
        ]);
        expect(result.placedTiles[1]?.meeplePlacements).toEqual([]);
        expect(result.towers.every(({ meepleId }) => meepleId === undefined)).toBe(true);
        expect(result.fairyMeepleId).toBeNull();
    });
});
