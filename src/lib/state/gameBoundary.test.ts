import { describe, expect, it } from 'vitest';
import { GameState } from './game.svelte.ts';
import { roadTile } from './__tests__/gameTestHelpers.ts';

describe('game command boundaries', () => {
    it('rejects a forged Meeple target without changing state', () => {
        const game = new GameState(
            [roadTile('next', ['east', 'west'])],
            roadTile('start', ['east']),
        );
        game.initializePlayers(1);
        game.initializeDeck();
        game.placeNextTile(1, 0);
        const target = game.getMeeplePlacementTargets()[0]!;
        const before = game.createSnapshot();

        expect(game.placeMeeple({ ...target, featureId: 'fabricated-feature' }, ['regular'])).toBe(
            false,
        );
        expect(game.createSnapshot()).toEqual(before);
    });

    it('rejects a detached player object', () => {
        const game = new GameState([], roadTile('start', ['east']));
        game.initializePlayers(1);

        expect(() => game.getAvailableMeepleCounts({ ...game.players[0]! })).toThrow(TypeError);
    });

    it('rejects a detached pending Meeple tile without changing state', () => {
        const game = new GameState(
            [roadTile('next', ['east', 'west'])],
            roadTile('start', ['east']),
        );
        game.initializePlayers(1);
        game.initializeDeck();
        game.placeNextTile(1, 0);
        const target = game.getMeeplePlacementTargets()[0]!;
        game.pendingMeepleTile = structuredClone(game.pendingMeepleTile!);
        const before = game.createSnapshot();

        expect(game.placeMeeple(target, ['regular'])).toBe(false);
        expect(game.createSnapshot()).toEqual(before);
    });

    it('rejects a stale score command without consuming any state', () => {
        const game = new GameState(
            [roadTile('next', ['east', 'west'])],
            roadTile('start', ['east']),
        );
        game.initializePlayers(1);
        game.initializeDeck();
        game.placeNextTile(1, 0);
        const scoreEvent = {
            id: 'score-1',
            kind: 'completed-feature' as const,
            label: 'Completed feature',
            points: [],
            returnedMeepleIds: [],
            returnedMeeplePlacements: [],
            cells: [],
        };
        game.scoreEvents = [scoreEvent];
        const snapshot = game.createSnapshot();
        snapshot.turnAction = { type: 'resolve-score', eventId: scoreEvent.id };
        snapshot.scoreEvents = [scoreEvent];
        game.restoreSnapshot(snapshot);
        game.scoreEvents = [];
        const before = game.createSnapshot();

        expect(game.continueScoring()).toBe(false);
        expect(game.createSnapshot()).toEqual(before);
    });

    it('rejects placement commands outside the draw phase', () => {
        const game = new GameState(
            [roadTile('next', ['east', 'west'])],
            roadTile('start', ['east']),
        );
        game.initializePlayers(1);
        game.initializeDeck();
        game.placeNextTile(1, 0);
        const before = game.createSnapshot();

        expect(game.rotateTile.bind(game)).not.toThrow();
        game.rotateTile();
        expect(game.createSnapshot()).toEqual(before);
        expect(game.placeNextTile(2, 0)).toEqual({ placed: false });
        expect(game.createSnapshot()).toEqual(before);
    });

    it('rejects snapshot restoration with foreign tiles and Meeple inventory', () => {
        const knownTile = roadTile('known', ['east']);
        const game = new GameState([knownTile], roadTile('start', ['east']));
        game.initializeSetup(1);
        const snapshot = game.createSnapshot();

        const foreignTileGame = new GameState([], roadTile('foreign-start', ['east']));
        expect(() => foreignTileGame.restoreSnapshot(snapshot)).toThrow(
            'Snapshot contains a tile that does not belong to this GameState',
        );

        snapshot.players[0]!.meeples[0]!.id = 'fabricated-meeple';
        expect(() => game.restoreSnapshot(snapshot)).toThrow(
            'Snapshot players do not match this GameState',
        );
    });
});
