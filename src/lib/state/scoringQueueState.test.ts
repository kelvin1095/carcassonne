import { describe, expect, it } from 'vitest';
import { getScoringQueueContinuation, resolvePigDecisionQueue } from './scoringQueueState.ts';
import type { PendingPigDecision } from '#lib/types/meeple.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

const placedTile: PlacedTile = {
    tile: {
        id: 'field',
        image: '',
        category: 'regular',
        edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
        features: [],
    },
    x: 0,
    y: 0,
    rotation: 0,
    meeplePlacements: [
        { meepleId: 'farmer-1', featureId: 'field', cellX: 0, cellY: 0 },
        {
            meepleId: 'pig-1',
            featureId: 'field',
            cellX: 0,
            cellY: 0,
            attachedMeepleId: 'farmer-1',
        },
    ],
};

describe('scoring queue state', () => {
    it('returns the next score event before advancing or drawing', () => {
        expect(
            getScoringQueueContinuation([{ id: 'score-1' } as never], placedTile, false),
        ).toEqual({ type: 'resolve-score', eventId: 'score-1' });
        expect(getScoringQueueContinuation([], placedTile, false)).toEqual({ type: 'advance' });
        expect(getScoringQueueContinuation([], null, false)).toEqual({ type: 'draw' });
    });

    it('rejects stale Pig decisions and removes a returned farmer safely', () => {
        const decision: PendingPigDecision = {
            pigMeepleId: 'pig-1',
            farmerMeepleId: 'farmer-1',
            playerId: 'player-1',
            points: 3,
        };

        expect(
            resolvePigDecisionQueue({
                pendingPigDecisions: [decision],
                decisionId: 'stale',
                returnFarmer: true,
                placedTiles: [placedTile],
            }),
        ).toBeNull();
        expect(
            resolvePigDecisionQueue({
                pendingPigDecisions: [decision],
                decisionId: 'pig-1',
                returnFarmer: true,
                placedTiles: [placedTile],
            }),
        ).toMatchObject({
            valid: true,
            pendingPigDecisions: [],
            placedTiles: [
                {
                    meeplePlacements: [
                        {
                            meepleId: 'pig-1',
                            featureId: 'field',
                            cellX: 0,
                            cellY: 0,
                            attachedMeepleId: 'farmer-1',
                        },
                    ],
                },
            ],
        });
    });
});
