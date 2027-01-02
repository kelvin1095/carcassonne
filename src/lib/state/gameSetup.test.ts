import { describe, expect, it } from 'vitest';
import { townHallTile } from '#lib/data/messengersAndMayorsTiles.ts';
import type { ExpansionId } from '#lib/types/game.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';
import { GameState } from './game.svelte.ts';
import { createTile } from '../game/__tests__/factories.ts';

describe('setup validation', () => {
    it('rejects player counts outside the supported range', () => {
        const game = new GameState([], createTile('start'));
        expect(() => game.initializePlayers(0)).toThrow(RangeError);
        expect(() => game.initializePlayers(7)).toThrow(RangeError);
        expect(() => game.initializePlayers(3)).not.toThrow();
    });

    it('rejects duplicate expansion IDs', () => {
        expect(
            () => new GameState([], createTile('start'), ['dragon-and-fairy', 'dragon-and-fairy']),
        ).toThrow(/Duplicate expansion IDs/);
    });

    it('initializes players and deck through one setup command', () => {
        const game = new GameState([createTile('next')], createTile('start'));

        game.initializeSetup(3);

        expect(game.players).toHaveLength(3);
        expect(game.deckReady).toBe(true);
        expect(game.currentPlayer?.id).toBe('player_1');
    });

    it('uses constructor expansion state as the only expansion setup source', () => {
        const expansionIds: ExpansionId[] = ['dragon-and-fairy'];
        const game = new GameState([], createTile('start'), expansionIds);
        expansionIds.push('towers-and-thieves');

        game.initializeSetup(2);

        expect(game.selectedExpansionIds).toEqual(['dragon-and-fairy']);
        expect(
            game.players.every((player) => player.meeples.some(({ type }) => type === 'regular')),
        ).toBe(true);
    });

    it('rejects unsupported expansion IDs at runtime', () => {
        const invalidExpansionIds = ['unknown-expansion'] as never[];
        expect(
            () => new GameState([], createTile('start'), invalidExpansionIds as never[]),
        ).toThrow(/Unsupported expansion ID/);
    });

    it('rejects catalog-only expansion IDs at runtime', () => {
        for (const id of [
            'jousts-and-crests',
            'siege-and-defense',
            'castles-and-bridges',
            'sheep-and-shepherds',
            'circus-and-artists',
        ] as never[]) {
            expect(() => new GameState([], createTile('start'), [id])).toThrow(
                /Unsupported expansion ID/,
            );
        }
    });
});

describe('Town Hall turn source', () => {
    function townHallGame(startingTile = createTile('start')) {
        const game = new GameState(
            [createTile('next')],
            startingTile,
            ['messengers-and-mayors', 'traders-and-builders'],
            [],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(1);
        game.initializeDeck();
        return game;
    }

    it('forces remaining Town Halls before ending the game', () => {
        const game = new GameState(
            [createTile('next')],
            createTile('start'),
            ['messengers-and-mayors'],
            [],
            undefined,
            [],
            { townHallTile, enableEndGameScoring: false },
        );
        game.initializePlayers(2);
        game.initializeDeck();
        game.tileDeck = [];
        const pendingTile = {
            tile: createTile('start'),
            x: 0,
            y: 1,
            rotation: 0,
            meeplePlacements: [],
        };
        game.placedTiles = [...game.placedTiles, pendingTile];
        game.pendingMeepleTile = pendingTile;
        const snapshot = game.createSnapshot();
        snapshot.turnAction = { type: 'place-meeple', tileId: pendingTile.tile.id };
        game.restoreSnapshot(snapshot);
        game.skipMeeple();

        expect(game.endGameTownHallPlacementActive).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'choose-tile-source',
            playerId: game.players[1]!.id,
        });
        expect(game.getTurnOwner()).toBe(game.players[1]);
        expect(game.getInterruptOwner()).toBe(game.players[1]);
        expect(game.chooseTileSource('draw')).toBe(false);
        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.turnAction).toEqual({
            type: 'choose-tile-source',
            playerId: game.players[0]!.id,
        });
        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.placeNextTile(2, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.gameOver).toBe(true);
        expect(game.endGameTownHallPlacementActive).toBe(false);
        expect(game.players.every((player) => !player.townHallAvailable)).toBe(true);
    });

    it('starts end-game Town Halls after the player who placed the final tile', () => {
        const game = new GameState(
            [createTile('next')],
            createTile('start'),
            ['messengers-and-mayors'],
            [],
            undefined,
            [],
            { townHallTile, enableEndGameScoring: false },
        );
        game.initializePlayers(2);
        game.currentPlayerIndex = 1;
        game.initializeDeck();

        expect(game.chooseTileSource('draw')).toBe(true);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.endGameTownHallPlacementActive).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'choose-tile-source',
            playerId: game.players[0]!.id,
        });
        expect(game.getTurnOwner()).toBe(game.players[0]);

        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.placeNextTile(2, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.turnAction).toEqual({
            type: 'choose-tile-source',
            playerId: game.players[1]!.id,
        });
        expect(game.getTurnOwner()).toBe(game.players[1]);
    });

    it('places a Town Hall without consuming the deck or triggering a Builder', () => {
        const start = createTile('road-start', {
            edges: { east: 'road' },
            features: [
                {
                    id: 'road_1',
                    type: 'road',
                    edges: ['east'],
                    anchor: { x: 0.5, y: 0.5 },
                    adjacentCityIds: [],
                    junctionRoadIds: [],
                },
            ],
        });
        const game = townHallGame(start);
        const player = game.currentPlayer!;
        const builder = player.meeples.find(({ type }) => type === 'builder')!;
        const mayor = player.meeples.find(({ type }) => type === 'mayor')!;
        game.placedTiles[0]!.meeplePlacements.push(
            { meepleId: builder.id, featureId: 'road_1', cellX: 0, cellY: 0 },
            { meepleId: mayor.id, featureId: 'road_1', cellX: 0, cellY: 0 },
        );
        const deck = [...game.tileDeck];

        expect(game.turnAction).toEqual({
            type: 'choose-tile-source',
            playerId: player.id,
        });
        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.nextTile).toBe(townHallTile);
        expect(game.placeNextTile(0, 0).placed).toBe(false);
        expect(game.currentPlayer?.townHallAvailable).toBe(true);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.tileDeck).toEqual(deck);
        expect(game.currentPlayer?.townHallAvailable).toBe(false);
        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.placedTiles[0]!.meeplePlacements).not.toEqual(
            expect.arrayContaining([expect.objectContaining({ meepleId: mayor.id })]),
        );
        expect(game.placedTiles[0]!.meeplePlacements).toEqual(
            expect.arrayContaining([expect.objectContaining({ meepleId: builder.id })]),
        );
    });

    it('bypasses draw effects only when the Town Hall is selected', () => {
        const symbol = { ...createTile('dragon-symbol'), effect: 'dragon' as const };
        const game = townHallGame();
        game.tileDeck = [symbol];
        game.dragon = { cellX: 0, cellY: 0, direction: 'north' };

        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.nextTile).toBe(townHallTile);

        const drawGame = townHallGame();
        drawGame.tileDeck = [symbol];
        drawGame.dragon = { cellX: 0, cellY: 0, direction: 'north' };
        expect(drawGame.chooseTileSource('draw')).toBe(true);
        expect(drawGame.turnAction.type).toBe('confirm-dragon-symbol');
    });

    it('disables the Town Hall source during River building', () => {
        const riverStart = createTile('river-start', {
            edges: { west: 'river', east: 'river' },
        });
        riverStart.category = 'river';
        riverStart.role = 'riverStart';
        const riverOpening = createTile('river-opening', {
            edges: { north: 'river', south: 'river' },
        });
        riverOpening.category = 'river';
        const regular = createTile('regular');

        const game = new GameState(
            [regular],
            riverStart,
            ['river', 'messengers-and-mayors'],
            [riverOpening],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(1);
        game.initializeDeck();

        expect(game.tileDeck[0]).toEqual(riverOpening);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.chooseTileSource('townHall')).toBe(false);
        expect(game.nextTile).toEqual(riverOpening);
    });

    it('allows a Watchman target but no target on the Town Hall itself', () => {
        const start = createTile('tower-start', {
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState(
            [createTile('next')],
            start,
            ['messengers-and-mayors', 'towers-and-thieves'],
            [],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(1);
        game.initializeDeck();

        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        const targets = game.getMeeplePlacementTargets();

        expect(targets).toContainEqual({
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
        });
        expect(targets.every(({ tileX }) => tileX !== 1)).toBe(true);
    });
});
