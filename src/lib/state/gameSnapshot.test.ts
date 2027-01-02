import { describe, expect, it } from 'vitest';
import type { TileDefinition } from '#lib/types/tiles.ts';
import { createTile } from '../game/__tests__/factories.ts';
import { townHallTile } from '#lib/data/messengersAndMayorsTiles.ts';
import { GameState } from './game.svelte.ts';
import {
    InvalidGameSnapshotError,
    SnapshotTurnActionConsistencyError,
    parseGameSnapshot,
} from './gameSnapshot.ts';

describe('game snapshot codec', () => {
    it('round-trips the active game state as plain data', () => {
        const game = new GameState([createTile('next')], createTile('start'));
        game.initializeSetup(2);
        game.rotateTile();

        const snapshot = game.createSnapshot();
        const restored = new GameState([createTile('next')], createTile('start'));

        restored.restoreSnapshot(JSON.parse(JSON.stringify(snapshot)));

        expect(restored.createSnapshot()).toEqual(snapshot);
        expect(restored.rotation).toBe(90);
        expect(restored.players).toHaveLength(2);
    });

    it('returns a parsed snapshot for unknown plain data', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);

        const parsed = parseGameSnapshot(JSON.parse(JSON.stringify(game.createSnapshot())));

        expect(parsed.players).toHaveLength(2);
    });

    it('rejects a snapshot that changes the player count of an initialized game', () => {
        const source = new GameState([], createTile('start'));
        source.initializeSetup(2);
        const snapshot = source.createSnapshot();
        const restored = new GameState([], createTile('start'));
        restored.initializeSetup(1);
        const before = restored.createSnapshot();

        expect(() => restored.restoreSnapshot(snapshot)).toThrow(
            'Snapshot players do not match this GameState',
        );
        expect(restored.createSnapshot()).toEqual(before);
    });

    it('rejects snapshots for a different expansion setup', () => {
        const game = new GameState([], createTile('start'), ['dragon-and-fairy']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        const restored = new GameState([], createTile('start'));

        expect(() => restored.restoreSnapshot(snapshot)).toThrow(
            /Snapshot expansion IDs do not match/,
        );
    });

    it('rejects malformed playArea state', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const malformed = {
            ...game.createSnapshot(),
            playArea: { towerFloorTokensRemaining: 20, stolenTile: null },
        };

        expect(() => parseGameSnapshot(malformed)).toThrow(InvalidGameSnapshotError);
    });

    it.each([-1, 1.5, 100])(
        'rejects impossible tower floor supply %s',
        (towerFloorTokensRemaining) => {
            const game = new GameState([], createTile('start'), ['towers-and-thieves']);
            game.initializeSetup(2);
            const snapshot = game.createSnapshot();
            snapshot.playArea.towerFloorTokensRemaining = towerFloorTokensRemaining;

            expect(() => parseGameSnapshot(snapshot)).toThrow(InvalidGameSnapshotError);
        },
    );

    it('rejects tower heights above the tower limit', () => {
        const startingTile = createTile('start', {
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
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.towers = [
            { tileX: 0, tileY: 0, cellX: 0, cellY: 0, featureId: 'tower_1', height: 100 },
        ];

        expect(() => parseGameSnapshot(snapshot)).toThrow(InvalidGameSnapshotError);
    });

    it('rejects a Fairy carried by an unplaced Meeple', () => {
        const game = new GameState([], createTile('start'), ['dragon-and-fairy']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        const meeple = snapshot.players[0]!.meeples[0]!;
        snapshot.playArea.fairy = { type: 'carried-by-meeple', meepleId: meeple.id };

        expect(() => parseGameSnapshot(snapshot)).toThrow(/Invalid game snapshot reference state/);
    });

    it('rejects malformed nested Meeples', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.players[0]!.meeples = [null] as never;

        expect(() => parseGameSnapshot(snapshot)).toThrow(/Invalid game snapshot player state/);
    });

    it('rejects a tile with a null feature', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.placedTiles[0]!.tile.features = [null] as never;

        expect(() => parseGameSnapshot(snapshot)).toThrow(InvalidGameSnapshotError);
    });

    it('rejects duplicate Meeple placements and missing Meeple references', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        const meeple = snapshot.players[0]!.meeples[0]!;
        snapshot.placedTiles[0]!.meeplePlacements = [
            { meepleId: meeple.id, featureId: 'missing', cellX: 0, cellY: 0 },
        ];

        expect(() => parseGameSnapshot(snapshot)).toThrow(/Invalid game snapshot reference state/);

        snapshot.placedTiles[0]!.meeplePlacements = [
            { meepleId: 'missing-meeple', featureId: 'missing', cellX: 0, cellY: 0 },
        ];
        expect(() => parseGameSnapshot(snapshot)).toThrow(/Invalid game snapshot reference state/);
    });

    it('accepts a pending Meeple tile that matches the authoritative board tile', () => {
        const start = createTile('start', {
            features: [
                {
                    id: 'field_1',
                    type: 'field',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    adjacentCityIds: [],
                },
            ],
        });
        const game = new GameState([], start);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        const meeple = snapshot.players[0]!.meeples[0]!;
        snapshot.placedTiles[0]!.tile = start;
        snapshot.placedTiles[0]!.meeplePlacements = [
            { meepleId: meeple.id, featureId: 'field_1', cellX: 0, cellY: 0 },
        ];
        snapshot.pendingMeepleTile = JSON.parse(JSON.stringify(snapshot.placedTiles[0]));
        snapshot.turnAction = { type: 'place-meeple', tileId: 'start' };

        expect(() => parseGameSnapshot(snapshot)).not.toThrow();
    });

    it('rejects fractional Messenger target coordinates', () => {
        const game = new GameState([], createTile('start'), ['messengers-and-mayors']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.pendingMessengerDecisions = [
            {
                messengerMeepleId: snapshot.players[0]!.meeples.find(
                    ({ type }) => type === 'messenger',
                )!.id,
                playerId: 'player_1',
                targets: [
                    {
                        tileX: 1.5,
                        tileY: 0,
                        cellX: 1,
                        cellY: 0,
                        featureId: 'road_1',
                        key: '1.5,0:1,0:road_1',
                        type: 'road',
                    },
                ],
            },
        ];

        expect(() => parseGameSnapshot(snapshot)).toThrow(InvalidGameSnapshotError);
    });

    it('rejects Messenger targets that do not match the restored board', () => {
        const start = createTile('start', {
            features: [
                {
                    id: 'road_1',
                    type: 'road',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    adjacentCityIds: [],
                    junctionRoadIds: [],
                },
            ],
        });
        const game = new GameState([], start, ['messengers-and-mayors']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        const messenger = snapshot.players[0]!.meeples.find(({ type }) => type === 'messenger')!;
        snapshot.placedTiles[0]!.tile = start;
        snapshot.placedTiles[0]!.meeplePlacements = [
            { meepleId: messenger.id, featureId: 'road_1', cellX: 0, cellY: 0 },
        ];
        snapshot.pendingMessengerDecisions = [
            {
                messengerMeepleId: messenger.id,
                playerId: 'player_1',
                targets: [
                    {
                        tileX: 9,
                        tileY: 9,
                        cellX: 9,
                        cellY: 9,
                        featureId: 'road_1',
                        key: 'stale',
                        type: 'road',
                    },
                ],
            },
        ];
        snapshot.turnAction = {
            type: 'resolve-messenger',
            messengerMeepleId: messenger.id,
            playerId: 'player_1',
            targetKeys: ['stale'],
        };

        expect(() => parseGameSnapshot(snapshot)).toThrow(/Invalid game snapshot reference state/);
    });

    it('rejects Tower occupancy that disagrees with its board placement', () => {
        const startingTile = createTile('start', {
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
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        const watchman = snapshot.players[0]!.meeples[0]!;
        const otherWatchman = snapshot.players[1]!.meeples[0]!;
        snapshot.placedTiles[0]!.meeplePlacements = [
            { meepleId: watchman.id, featureId: 'tower_1', cellX: 0, cellY: 0 },
        ];
        snapshot.towers = [
            {
                tileX: 0,
                tileY: 0,
                cellX: 0,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
                meepleId: otherWatchman.id,
            },
        ];

        expect(() => parseGameSnapshot(snapshot)).toThrow(/Invalid game snapshot reference state/);
    });

    it('rejects malformed pending decisions', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.pendingPigDecisions = [{ pigMeepleId: 'missing-fields' }] as never;

        expect(() => parseGameSnapshot(snapshot)).toThrow(InvalidGameSnapshotError);
    });

    it('rejects a string tower replaceDraw value', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.turnAction = {
            type: 'confirm-tower-effect',
            tileId: 'start',
            kind: 'thief',
            floorsAdded: 1,
            replaceDraw: 'yes',
        } as never;

        expect(() => parseGameSnapshot(snapshot)).toThrow(InvalidGameSnapshotError);
    });

    it('rejects a stale Pig decision action', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.pendingPigDecisions = [];
        snapshot.turnAction = { type: 'resolve-pig', decisionId: 'deleted-pig' };

        expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
    });

    it('rejects a live turn action after game over', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.gameOver = true;
        snapshot.turnAction = { type: 'draw-or-place-tile' };

        expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
    });

    it('restores an unplaceable tile action and rejects a stale tile ID', () => {
        const headTile = createTile('unplaceable');
        const game = new GameState([headTile], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.turnAction = { type: 'confirm-unplaceable-tile', tileId: headTile.id };

        expect(() => parseGameSnapshot(snapshot)).not.toThrow();

        snapshot.turnAction = { type: 'confirm-unplaceable-tile', tileId: 'deleted-tile' };
        expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
    });

    it('restores the game-over turn action after game over', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.gameOver = true;
        snapshot.turnAction = { type: 'game-over' };

        expect(() => parseGameSnapshot(snapshot)).not.toThrow();
    });

    it('rejects a game-over turn action while the game is active', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.gameOver = false;
        snapshot.turnAction = { type: 'game-over' };

        expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
    });

    it('rejects stale Fairy placement payloads', () => {
        const game = new GameState([], createTile('start'), ['dragon-and-fairy']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.pendingFairyDecision = true;
        snapshot.turnAction = { type: 'place-fairy', meepleIds: ['deleted-meeple'] };

        expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
    });

    it('rejects Mayor actions with stale candidate lists', () => {
        const game = new GameState([], createTile('start'), ['messengers-and-mayors']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.pendingEnclosureDecisions = [
            { type: 'mayor', mayorMeepleId: 'deleted-mayor', playerId: 'player_1' },
        ];
        snapshot.turnAction = {
            type: 'resolve-mayor',
            mayorMeepleId: 'deleted-mayor',
            playerId: 'player_1',
            candidateMeepleIds: ['deleted-regular'],
        };

        expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
    });

    it('rejects Scarecrow replacement availability that does not match live meeples', () => {
        const game = new GameState([], createTile('start'), ['messengers-and-mayors']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.pendingEnclosureDecisions = [
            { type: 'scarecrow', scarecrowMeepleId: 'deleted-scarecrow', playerId: 'player_1' },
        ];
        snapshot.turnAction = {
            type: 'resolve-scarecrow',
            scarecrowMeepleId: 'deleted-scarecrow',
            playerId: 'player_1',
            canReplace: false,
        };

        expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
    });

    it.each(['play-area', 'held-by-player'] as const)(
        'rejects Dragon orientation when the Dragon is %s',
        (dragonLocation) => {
            const game = new GameState([], createTile('start'), ['dragon-and-fairy']);
            game.initializeSetup(2);
            const snapshot = game.createSnapshot();
            snapshot.playArea.dragon =
                dragonLocation === 'held-by-player'
                    ? { type: 'held-by-player', playerId: 'player_1' }
                    : { type: 'play-area' };
            snapshot.turnAction = { type: 'orient-dragon', sweep: 'first' };

            expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
        },
    );

    it('restores Dragon orientation while the Dragon is on the board', () => {
        const game = new GameState([], createTile('start'), ['dragon-and-fairy']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.playArea.dragon = {
            type: 'board',
            state: { cellX: 1, cellY: 0, direction: 'east' },
        };
        snapshot.turnAction = { type: 'orient-dragon', sweep: 'second' };

        expect(() => parseGameSnapshot(snapshot)).not.toThrow();
    });

    it.each(['play-area', 'board'] as const)(
        'rejects held-Dragon redeployment when the Dragon is %s',
        (dragonLocation) => {
            const game = new GameState([], createTile('start'), ['dragon-and-fairy']);
            game.initializeSetup(2);
            const snapshot = game.createSnapshot();
            snapshot.playArea.dragon =
                dragonLocation === 'board'
                    ? {
                          type: 'board',
                          state: { cellX: 1, cellY: 0, direction: 'east' },
                      }
                    : { type: 'play-area' };
            snapshot.turnAction = {
                type: 'redeploy-held-dragon',
                playerId: 'player_1',
            };

            expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
        },
    );

    it('rejects held-Dragon redeployment for a different holder', () => {
        const game = new GameState([], createTile('start'), ['dragon-and-fairy']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.playArea.dragon = {
            type: 'held-by-player',
            playerId: 'player_2',
        };
        snapshot.turnAction = {
            type: 'redeploy-held-dragon',
            playerId: 'player_1',
        };

        expect(() => parseGameSnapshot(snapshot)).toThrow(SnapshotTurnActionConsistencyError);
    });

    it('restores held-Dragon redeployment while the matching Dragon is held', () => {
        const game = new GameState([], createTile('start'), ['dragon-and-fairy']);
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.playArea.dragon = {
            type: 'held-by-player',
            playerId: 'player_1',
        };
        snapshot.pendingHeldDragonHoard = { cellX: 1, cellY: 0 };
        snapshot.turnAction = {
            type: 'redeploy-held-dragon',
            playerId: 'player_1',
        };

        expect(() => parseGameSnapshot(snapshot)).not.toThrow();
    });

    it('restores a choose-tile-source action before a Town Hall source is selected', () => {
        const game = new GameState(
            [createTile('next')],
            createTile('start'),
            ['messengers-and-mayors'],
            [],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(1);
        game.initializeDeck();
        game.turnAction;
        game.currentPlayer!.townHallAvailable = true;
        const restoredSnapshot = game.createSnapshot();
        restoredSnapshot.turnAction = {
            type: 'choose-tile-source',
            playerId: game.currentPlayer!.id,
        };
        game.restoreSnapshot(restoredSnapshot);

        const snapshot = game.createSnapshot();
        expect(snapshot.selectedTileSource).toBeNull();

        expect(() => parseGameSnapshot(snapshot)).not.toThrow();
    });

    it('restores Dragon actions after a choice tile is selected', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        const selectedTile: TileDefinition = {
            ...createTile('dragon-river-end'),
            role: 'riverEnd',
            effect: 'dragon',
        };
        snapshot.tileDeck = [
            {
                kind: 'choice',
                id: 'river-end-choice',
                label: 'Choose river end',
                choices: [selectedTile],
            },
        ];
        snapshot.selectedNextTileChoice = {
            choiceId: 'river-end-choice',
            tile: selectedTile,
        };
        snapshot.turnAction = {
            type: 'confirm-dragon-symbol',
            tileId: selectedTile.id,
        };

        const restored = new GameState([], createTile('start'), [], [], {
            kind: 'choice',
            id: 'river-end-choice',
            label: 'Choose river end',
            choices: [selectedTile],
        });
        restored.restoreSnapshot(snapshot);

        expect(restored.nextTile?.id).toBe(selectedTile.id);
        expect(restored.turnAction.type).toBe('confirm-dragon-symbol');
    });
});
