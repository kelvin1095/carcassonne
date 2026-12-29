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
});
