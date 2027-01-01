import { describe, expect, it } from 'vitest';
import { towersAndThievesTiles } from '#lib/data/towersAndThievesTiles.ts';
import { GameState } from './game.svelte.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';
import { createPlacedTile, createTile } from '../game/__tests__/factories.ts';

describe('tower and thieves game turns', () => {
    it('rejects Thief draw replacement outside the Thief confirmation action', () => {
        const regularTile = createTile('regular');
        const towerTile = createTile('replacement-tower');
        const game = new GameState([], createTile('start'), ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [regularTile];
        game.towerTileDeck = [towerTile];

        expect(game.replaceThiefDraw()).toBe(false);
        expect(game.tileDeck).toEqual([regularTile]);
        expect(game.towerTileDeck).toEqual([towerTile]);
    });

    it('places and tracks one tower floor on a tower foundation', () => {
        const startingTile = createTile('tower-start', { edges: { east: 'field' } });
        const foundationTile = createTile('tower-foundation', {
            edges: { west: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.tileDeck = [foundationTile];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.towerFloorTokensRemaining).toBe(19);
        expect(game.towers).toEqual([
            {
                tileX: 1,
                tileY: 0,
                cellX: 1,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
            },
        ]);
        expect(game.turnAction).toEqual({
            type: 'confirm-tower-effect',
            tileId: 'tower-foundation',
            kind: 'foundation',
            floorsAdded: 1,
        });
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'place-meeple',
            tileId: 'tower-foundation',
        });
    });

    it('places a tower floor on the Towers & Thieves river foundation', () => {
        const startingTile = createTile('river-start', { edges: { west: 'river' } });
        const riverFoundation = towersAndThievesTiles.find(
            ({ id }) => id === 'towersAndThieves_018',
        );
        if (!riverFoundation) throw new Error('Missing Towers & Thieves river foundation');

        const game = new GameState([], startingTile, ['river', 'towers-and-thieves']);
        game.tileDeck = [riverFoundation];

        expect(game.placeNextTile(-1, 0).placed).toBe(true);
        expect(game.towerFloorTokensRemaining).toBe(19);
        expect(game.towers).toEqual([
            {
                tileX: -1,
                tileY: 0,
                cellX: -1,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
            },
        ]);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            kind: 'foundation',
            floorsAdded: 1,
        });
    });

    it('does not consume tower inventory for an invalid tile placement', () => {
        const startingTile = createTile('tower-start');
        const foundationTile = createTile('tower-foundation', {
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.tileDeck = [foundationTile];

        expect(game.placeNextTile(0, 0).placed).toBe(false);
        expect(game.towerFloorTokensRemaining).toBe(20);
        expect(game.towers).toEqual([]);
    });

    it('supports a height-five tower occupied by a regular meeple', () => {
        const startingTile = createTile('tower-start', { edges: { east: 'field' } });
        const foundationTile = createTile('tower-foundation', {
            edges: { west: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.tileDeck = [foundationTile, createTile('spare')];
        game.initializePlayers(1);

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.confirmTowerEffect()).toBe(true);
        game.towers = [{ tileX: 1, tileY: 0, cellX: 0, cellY: 0, featureId: 'tower_1', height: 5 }];
        game.towerFloorTokensRemaining = 16;
        expect(game.towers[0]?.height).toBe(5);

        const target = game
            .getMeeplePlacementTargets()
            .find(({ featureId }) => featureId === 'tower_1');
        expect(target).toBeDefined();
        expect(game.getMeeplePlacementOptions(target!).primary).toEqual([
            { type: 'regular', count: 7 },
        ]);
        expect(game.placeMeeple(target!, ['regular'])).toBe(true);
        expect(game.towers[0]?.meepleId).toBe('player_1_meeple_1');
    });

    it('places a watchman on an existing tower within range of the new tile', () => {
        const startingTile = createTile('tower-start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const bridgeTile = createPlacedTile(
            createTile('bridge', { edges: { east: 'field', west: 'field' } }),
            1,
            0,
        );
        const pendingTile = createTile('pending', { edges: { west: 'field' } });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.placedTiles.push(bridgeTile);
        game.tileDeck = [pendingTile, createTile('spare')];
        game.initializePlayers(1);
        game.towers = [{ tileX: 0, tileY: 0, cellX: 0, cellY: 0, featureId: 'tower_1', height: 2 }];

        expect(game.placeNextTile(2, 0).placed).toBe(true);
        const target = game
            .getMeeplePlacementTargets()
            .find(({ tileX, featureId }) => tileX === 0 && featureId === 'tower_1');
        expect(target).toEqual({
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
        });

        expect(game.placeMeeple(target!, ['regular'])).toBe(true);
        expect(game.towers[0]?.meepleId).toBe('player_1_meeple_1');
        expect(game.placedTiles[0]?.meeplePlacements).toContainEqual({
            meepleId: 'player_1_meeple_1',
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        expect(game.placedTiles[2]?.meeplePlacements).toEqual([]);
    });

    it('captures an existing Watchman on the board and updates occupancy', () => {
        const startingTile = createTile('tower-start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const pendingTile = createTile('pending', { edges: { west: 'field' } });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(2);

        const oldWatchman = game.players[0]!.meeples[0]!;
        const newWatchman = game.players[1]!.meeples[0]!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: oldWatchman.id, featureId: 'tower_1', cellX: 0, cellY: 0 },
        ];
        game.towers = [
            {
                tileX: 0,
                tileY: 0,
                cellX: 0,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
                meepleId: oldWatchman.id,
            },
        ];
        game.fairyMeepleId = oldWatchman.id;
        game.currentPlayerIndex = 1;
        game.tileDeck = [pendingTile, createTile('spare')];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.placedTiles[0]?.meeplePlacements).toHaveLength(1);
        const target = game
            .getMeeplePlacementTargets()
            .find(({ tileX, featureId }) => tileX === 0 && featureId === 'tower_1');
        expect(target).toBeDefined();
        expect(game.placeMeeple(target!, ['regular'])).toBe(true);

        expect(game.players[0]?.score).toBe(2);
        expect(game.fairyMeepleId).toBeNull();
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toContainEqual(
            {
                meepleId: newWatchman.id,
                featureId: 'tower_1',
                cellX: 0,
                cellY: 0,
            },
        );
        expect(
            game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements),
        ).not.toContainEqual(expect.objectContaining({ meepleId: oldWatchman.id }));
        expect(game.placedTiles[1]?.meeplePlacements).toEqual([]);
        expect(game.towers[0]?.meepleId).toBe(newWatchman.id);
    });

    it('grows towers and scores watchmen before placing a drawn thief tile', () => {
        const startingTile = createTile('start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const thiefTile: TileDefinition = {
            ...createTile('thief-tile', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const game = new GameState([thiefTile], startingTile, ['towers-and-thieves']);
        game.initializePlayers(2);
        const watchmanId = game.players[1]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.fairyMeepleId = watchmanId;
        game.towers.push({
            tileX: 2,
            tileY: 0,
            cellX: 2,
            cellY: 0,
            featureId: 'tower_1',
            height: 2,
        });
        game.initializeDeck();

        expect(game.towers.map(({ height }) => height)).toEqual([1, 3]);
        expect(game.towerFloorTokensRemaining).toBe(18);
        expect(game.towers[0]?.meepleId).toBeUndefined();
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([]);
        expect(game.players[1]?.score).toBe(2);
        expect(game.fairyMeepleId).toBeNull();
        expect(game.turnAction).toEqual({
            type: 'confirm-tower-effect',
            tileId: 'thief-tile',
            kind: 'thief',
            floorsAdded: 1,
            replaceDraw: false,
        });
        expect(game.placedTiles).toHaveLength(1);
        expect(game.placeNextTile(1, 0).placed).toBe(false);
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'resolve-score',
            eventId: game.activeScoreEvent?.id,
        });
        expect(game.activeScoreEvent).toMatchObject({
            kind: 'thief',
            points: [{ playerId: 'player_2', points: 2 }],
            returnedMeepleIds: [watchmanId],
        });
        expect(game.getDisplayPlacedTiles()[0]?.meeplePlacements).toHaveLength(1);
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(
            game.getAvailableMeepleCounts(game.players[1]!).find(({ type }) => type === 'regular'),
        ).toEqual({ type: 'regular', count: 7 });
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
    });

    it('checks placement only after thief scoring is acknowledged', () => {
        const startingTile = createTile('tower-start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const thiefTile: TileDefinition = {
            ...createTile('unplaceable-thief', {
                edges: {
                    north: 'city',
                    east: 'city',
                    south: 'city',
                    west: 'city',
                },
            }),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const game = new GameState([thiefTile], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.initializeDeck();

        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            tileId: thiefTile.id,
            replaceDraw: false,
        });
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'confirm-unplaceable-tile',
            tileId: thiefTile.id,
        });
    });

    it('adds the scorecard thief value and returns the scorecard tile when watchmen score', () => {
        const startingTile = createTile('tower-start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const scorecardTile: TileDefinition = {
            ...createTile('scorecard-thief'),
            effect: { type: 'thief', watchmanPoints: 4 },
        };
        const drawnThief: TileDefinition = {
            ...createTile('drawn-thief', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.scorecardTile = scorecardTile;
        game.tileDeck = [drawnThief];

        game.resolveDrawEffects();

        expect(game.players[0]?.score).toBe(6);
        expect(game.scorecardTile).toBeNull();
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([]);
        expect(game.activeScoreEvent?.points).toEqual([{ playerId: 'player_1', points: 6 }]);
    });

    it('lets the player assign scarce thief floors before watchmen score', () => {
        const towerTileDefinition = (id: string) =>
            createTile(id, {
                features: [
                    {
                        id: 'tower_1',
                        type: 'tower',
                        edges: [],
                        anchor: { x: 0.5, y: 0.5 },
                    },
                ],
            });
        const startingTile = towerTileDefinition('thief-selection-start');
        const thiefTile: TileDefinition = {
            ...createTile('thief-selection', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 3 },
        };
        const regularTile = createTile('regular-after-thief', { edges: { west: 'field' } });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        for (const tileX of [1, 2]) {
            game.placedTiles.push(
                createPlacedTile(towerTileDefinition(`empty-${tileX}`), tileX, 0),
            );
            game.towers.push({
                tileX,
                tileY: 0,
                cellX: tileX,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
            });
        }
        game.tileDeck = [thiefTile, regularTile];
        game.towerFloorTokensRemaining = 1;

        game.resolveDrawEffects();

        expect(game.turnAction).toEqual({
            type: 'select-thief-tower-floors',
            tileId: thiefTile.id,
            floorsToAdd: 1,
            towerKeys: ['1,0:tower_1', '2,0:tower_1'],
        });
        expect(game.towers.map(({ height }) => height)).toEqual([1, 1, 1]);
        expect(game.towerFloorTokensRemaining).toBe(1);
        expect(game.players[0]?.score).toBe(0);

        expect(game.confirmThiefTowerFloorSelection([])).toBe(false);
        expect(game.confirmThiefTowerFloorSelection(['2,0:tower_1'])).toBe(true);
        expect(game.towers.map(({ height }) => height)).toEqual([1, 1, 2]);
        expect(game.towerFloorTokensRemaining).toBe(0);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([]);
        expect(game.players[0]?.score).toBe(3);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            kind: 'thief',
            floorsAdded: 1,
            replaceDraw: false,
        });

        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-score');
    });

    it('sets aside a thief and replaces it with a tower tile when no watchman exists', () => {
        const startingTile = createTile('start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const thiefTile: TileDefinition = {
            ...createTile('thief', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 4 },
        };
        const towerTile = createTile('replacement-tower', {
            edges: { west: 'field' },
            category: 'tower',
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [thiefTile];
        game.towerTileDeck = [towerTile];

        game.resolveDrawEffects();

        expect(game.towers[0]?.height).toBe(2);
        expect(game.towerFloorTokensRemaining).toBe(18);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            kind: 'thief',
            floorsAdded: 1,
            replaceDraw: true,
        });
        expect(game.nextTile).toBe(thiefTile);
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.scorecardTile).toBe(thiefTile);
        expect(game.towerTileDeck).toEqual([]);
        expect(game.tileDeck).toEqual([towerTile]);
        expect(game.nextTile).toBe(towerTile);
    });

    it('uses another regular tile when the tower supply is exhausted', () => {
        const startingTile = createTile('start', { edges: { east: 'field' } });
        const thiefTile: TileDefinition = {
            ...createTile('thief', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const regularTile = createTile('regular', { edges: { west: 'field' } });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [thiefTile, regularTile];

        game.resolveDrawEffects();

        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.scorecardTile).toBe(thiefTile);
        expect(game.nextTile).toBe(regularTile);
    });

    it('replaces the scorecard tile when another thief is drawn without watchmen', () => {
        const startingTile = createTile('start');
        const firstThief: TileDefinition = {
            ...createTile('first-thief'),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const secondThief: TileDefinition = {
            ...createTile('second-thief'),
            effect: { type: 'thief', watchmanPoints: 7 },
        };
        const regularTile = createTile('regular');
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [firstThief, secondThief, regularTile];

        game.resolveDrawEffects();

        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            tileId: secondThief.id,
            replaceDraw: true,
        });
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.scorecardTile).toBe(secondThief);
        expect(game.nextTile).toBe(regularTile);
    });

    it('starts final scoring when a sidecard thief has no replacement tile', () => {
        const startingTile = createTile('start');
        const thiefTile: TileDefinition = {
            ...createTile('last-thief'),
            effect: { type: 'thief', watchmanPoints: 6 },
        };
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [thiefTile];

        game.resolveDrawEffects();

        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.scorecardTile).toBe(thiefTile);
        expect(game.tileDeck).toEqual([]);
        expect(game.gameOver).toBe(true);
    });

    it('scores 5 plus the scorecard value for each remaining watchman at game end', () => {
        const startingTile = createTile('tower-start', {
            category: 'tower',
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const finalTile = createTile('final', { edges: { west: 'field' } });
        const scorecardTile: TileDefinition = {
            ...createTile('scorecard'),
            effect: { type: 'thief', watchmanPoints: 4 },
        };
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.scorecardTile = scorecardTile;
        game.tileDeck = [finalTile];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();
        if (game.turnAction.type === 'resolve-score') game.finishScoring();

        expect(game.players[0]?.score).toBe(9);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
        expect(game.towers[0]?.meepleId).toBeUndefined();
        expect(game.gameOver).toBe(true);
    });

    it('scores the base 5 points for a remaining watchman without a scorecard tile', () => {
        const startingTile = createTile('tower-start', {
            category: 'tower',
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.tileDeck = [createTile('final', { edges: { west: 'field' } })];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();
        if (game.turnAction.type === 'resolve-score') game.finishScoring();

        expect(game.players[0]?.score).toBe(5);
        expect(game.gameOver).toBe(true);
    });

    it('does not offer tower meeple placement when its foundation cannot build', () => {
        const startingTile = createTile('tower-start', { edges: { east: 'field' } });
        const foundationTile = createTile('empty-foundation', {
            edges: { west: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.towerFloorTokensRemaining = 0;
        game.tileDeck = [foundationTile];
        game.initializePlayers(1);

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            kind: 'foundation',
            floorsAdded: 0,
        });
        expect(game.confirmTowerEffect()).toBe(true);
        expect(
            game.getMeeplePlacementTargets().some(({ featureId }) => featureId === 'tower_1'),
        ).toBe(false);
    });
});
