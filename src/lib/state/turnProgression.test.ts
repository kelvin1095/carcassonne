import { describe, expect, it } from 'vitest';
import { isValidTurnActionPayload, isValidTurnTransition } from './turnProgression.ts';

describe('turn transitions', () => {
    it('allows normal post-placement scoring transitions', () => {
        expect(
            isValidTurnTransition(
                { type: 'place-meeple', tileId: 'tile' },
                { type: 'resolve-score', eventId: 'score' },
            ),
        ).toBe(true);
        expect(
            isValidTurnTransition(
                { type: 'resolve-score', eventId: 'score' },
                { type: 'draw-or-place-tile' },
            ),
        ).toBe(true);
    });

    it('validates and exits the Town Hall source interrupt', () => {
        const action = { type: 'choose-tile-source' as const, playerId: 'player-1' };
        const context = {
            currentPlayerId: 'player-1',
            townHallAvailable: true,
            nextTileId: 'next',
            pendingMeepleTileId: null,
            pendingBuilderPlayerId: null,
            scoreEventIds: [],
            pigDecisionIds: [],
            fairyTargetMeepleIds: [],
        };

        expect(isValidTurnActionPayload(action, context)).toBe(true);
        expect(isValidTurnActionPayload({ ...action, playerId: 'player-2' }, context)).toBe(false);
        expect(isValidTurnTransition(action, { type: 'draw-or-place-tile' })).toBe(true);
    });

    it('rejects transitions that bypass blocking actions', () => {
        expect(
            isValidTurnTransition(
                { type: 'draw-or-place-tile' },
                { type: 'resolve-pig', decisionId: 'pig' },
            ),
        ).toBe(false);
        expect(isValidTurnTransition({ type: 'game-over' }, { type: 'draw-or-place-tile' })).toBe(
            false,
        );
    });

    it('validates the unplaceable tile acknowledgement and discard continuation', () => {
        const action = { type: 'confirm-unplaceable-tile' as const, tileId: 'tile' };
        const context = {
            currentPlayerId: 'player-1',
            nextTileId: 'tile',
            pendingMeepleTileId: null,
            pendingBuilderPlayerId: null,
            scoreEventIds: [],
            pigDecisionIds: [],
            fairyTargetMeepleIds: [],
        };

        expect(isValidTurnActionPayload(action, context)).toBe(true);
        expect(isValidTurnActionPayload({ ...action, tileId: 'stale' }, context)).toBe(false);
        expect(isValidTurnTransition({ type: 'draw-or-place-tile' }, action)).toBe(true);
        expect(isValidTurnTransition(action, { type: 'draw-or-place-tile' })).toBe(true);
    });

    it('allows a Fairy-blocked dragon sweep to return to tile placement', () => {
        expect(
            isValidTurnTransition(
                { type: 'confirm-dragon-symbol', tileId: 'dragon' },
                { type: 'draw-or-place-tile' },
            ),
        ).toBe(true);
    });

    it('allows Pig and Fairy decisions to continue to Dragon-hoard placement', () => {
        expect(
            isValidTurnTransition(
                { type: 'resolve-pig', decisionId: 'pig' },
                { type: 'place-dragon-hoard', tileId: 'hoard-tile' },
            ),
        ).toBe(true);
        expect(
            isValidTurnTransition(
                { type: 'place-fairy', meepleIds: ['fairy-target'] },
                { type: 'place-dragon-hoard', tileId: 'hoard-tile' },
            ),
        ).toBe(true);
    });

    it('rejects stale blocking-action payload IDs', () => {
        const context = {
            currentPlayerId: 'player-1',
            nextTileId: 'next',
            pendingMeepleTileId: 'pending',
            pendingBuilderPlayerId: 'player-1',
            scoreEventIds: ['score-1'],
            pigDecisionIds: ['pig-1'],
            fairyTargetMeepleIds: ['fairy-1'],
        };

        expect(
            isValidTurnActionPayload({ type: 'resolve-pig', decisionId: 'stale' }, context),
        ).toBe(false);
        expect(
            isValidTurnActionPayload({ type: 'resolve-score', eventId: 'score-1' }, context),
        ).toBe(true);
        expect(
            isValidTurnActionPayload({ type: 'place-meeple', tileId: 'wrong-tile' }, context),
        ).toBe(false);
    });

    it('validates Thief tower keys and floor counts against the draw interrupt', () => {
        const action = {
            type: 'select-thief-tower-floors' as const,
            tileId: 'next',
            floorsToAdd: 2,
            towerKeys: ['0,0:0,0:tower-a', '1,0:1,0:tower-b'],
        };
        const context = {
            currentPlayerId: 'player-1',
            nextTileId: 'next',
            pendingMeepleTileId: null,
            pendingBuilderPlayerId: null,
            scoreEventIds: [],
            pigDecisionIds: [],
            fairyTargetMeepleIds: [],
            thiefTowerKeys: [...action.towerKeys],
            thiefFloorsToAdd: 2,
        };

        expect(isValidTurnActionPayload(action, context)).toBe(true);
        expect(
            isValidTurnActionPayload({ ...action, towerKeys: [action.towerKeys[0]] }, context),
        ).toBe(false);
        expect(isValidTurnActionPayload({ ...action, floorsToAdd: 1 }, context)).toBe(false);
    });

    it('validates Mayor ownership and replacement candidates', () => {
        const action = {
            type: 'resolve-mayor' as const,
            mayorMeepleId: 'mayor-1',
            playerId: 'player-1',
            candidateMeepleIds: ['regular-2'],
        };
        const context = {
            currentPlayerId: 'player-1',
            nextTileId: 'next',
            pendingMeepleTileId: 'pending',
            pendingBuilderPlayerId: null,
            scoreEventIds: [],
            pigDecisionIds: [],
            fairyTargetMeepleIds: [],
            mayorDecision: { mayorMeepleId: 'mayor-1', playerId: 'player-1' },
            mayorCandidateMeepleIds: ['regular-2'],
        };

        expect(isValidTurnActionPayload(action, context)).toBe(true);
        expect(
            isValidTurnActionPayload({ ...action, candidateMeepleIds: ['other-regular'] }, context),
        ).toBe(false);
        expect(isValidTurnTransition({ type: 'draw-or-place-tile' }, action)).toBe(true);
        expect(isValidTurnTransition(action, { type: 'place-meeple', tileId: 'tile' })).toBe(true);
    });

    it('validates Scarecrow ownership and replacement availability', () => {
        const action = {
            type: 'resolve-scarecrow' as const,
            scarecrowMeepleId: 'scarecrow-1',
            playerId: 'player-1',
            canReplace: false,
        };
        const context = {
            currentPlayerId: 'player-1',
            nextTileId: 'next',
            pendingMeepleTileId: 'pending',
            pendingBuilderPlayerId: null,
            scoreEventIds: [],
            pigDecisionIds: [],
            fairyTargetMeepleIds: [],
            scarecrowDecision: {
                scarecrowMeepleId: 'scarecrow-1',
                playerId: 'player-1',
            },
            scarecrowCanReplace: false,
        };

        expect(isValidTurnActionPayload(action, context)).toBe(true);
        expect(isValidTurnActionPayload({ ...action, canReplace: true }, context)).toBe(false);
        expect(
            isValidTurnTransition(
                {
                    type: 'resolve-mayor',
                    mayorMeepleId: 'm',
                    playerId: 'p',
                    candidateMeepleIds: ['r'],
                },
                action,
            ),
        ).toBe(true);
        expect(isValidTurnTransition(action, { type: 'place-meeple', tileId: 'tile' })).toBe(true);
    });

    it('validates Messenger decisions and prioritizes them after score presentation', () => {
        const decision = {
            messengerMeepleId: 'messenger-1',
            playerId: 'player-1',
            targets: [
                {
                    key: '1,0:1,0:road_2',
                    type: 'road' as const,
                    tileX: 1,
                    tileY: 0,
                    cellX: 1,
                    cellY: 0,
                    featureId: 'road_2',
                },
            ],
        };
        const action = {
            type: 'resolve-messenger' as const,
            messengerMeepleId: decision.messengerMeepleId,
            playerId: decision.playerId,
            targetKeys: ['1,0:1,0:road_2'],
        };
        const context = {
            currentPlayerId: 'player-1',
            nextTileId: 'next',
            pendingMeepleTileId: 'pending',
            pendingBuilderPlayerId: null,
            scoreEventIds: [],
            pigDecisionIds: [],
            fairyTargetMeepleIds: [],
            messengerDecision: decision,
        };

        expect(isValidTurnActionPayload(action, context)).toBe(true);
        expect(
            isValidTurnActionPayload({ ...action, targetKeys: ['different-target'] }, context),
        ).toBe(false);
        expect(isValidTurnTransition({ type: 'resolve-score', eventId: 'score' }, action)).toBe(
            true,
        );
        expect(isValidTurnTransition(action, { type: 'resolve-pig', decisionId: 'pig' })).toBe(
            true,
        );
    });
});
