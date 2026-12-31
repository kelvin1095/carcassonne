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

    it('rejects malformed nested Meeples', () => {
        const game = new GameState([], createTile('start'));
        game.initializeSetup(2);
        const snapshot = game.createSnapshot();
        snapshot.players[0]!.meeples = [null] as never;

        expect(() => parseGameSnapshot(snapshot)).toThrow(/Invalid game snapshot player state/);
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
        game.transitionTo({
            type: 'choose-tile-source',
            playerId: game.currentPlayer!.id,
        });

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

        const restored = new GameState([], createTile('start'));
        restored.restoreSnapshot(snapshot);

        expect(restored.nextTile?.id).toBe(selectedTile.id);
        expect(restored.turnAction.type).toBe('confirm-dragon-symbol');
    });
});
