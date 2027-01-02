import type { PendingPigDecision } from '#lib/types/meeple.ts';
import type { ScoreEvent } from '#lib/types/game.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

export type ScoringQueueContinuation =
    { type: 'resolve-score'; eventId: string } | { type: 'advance' } | { type: 'draw' };

/** Returns scoring queue continuation. */
export function getScoringQueueContinuation(
    scoreEvents: readonly ScoreEvent[],
    pendingMeepleTile: PlacedTile | null,
    endGameScoringResolved: boolean,
): ScoringQueueContinuation {
    const nextEvent = scoreEvents[0];
    if (nextEvent) return { type: 'resolve-score', eventId: nextEvent.id };
    if (pendingMeepleTile || endGameScoringResolved) return { type: 'advance' };
    return { type: 'draw' };
}

/** Advances through the pending Pig decisions. */
export function resolvePigDecisionQueue({
    pendingPigDecisions,
    decisionId,
    returnFarmer,
    placedTiles,
}: {
    pendingPigDecisions: readonly PendingPigDecision[];
    decisionId: string;
    returnFarmer: boolean;
    placedTiles: readonly PlacedTile[];
}): {
    valid: boolean;
    pendingPigDecisions: PendingPigDecision[];
    placedTiles: PlacedTile[];
} | null {
    const decision = pendingPigDecisions[0];
    if (!decision || decision.pigMeepleId !== decisionId) return null;

    const nextPlacedTiles = returnFarmer
        ? placedTiles.map((tile) => ({
              ...tile,
              meeplePlacements: tile.meeplePlacements.filter(
                  ({ meepleId }) => meepleId !== decision.farmerMeepleId,
              ),
          }))
        : placedTiles.map((tile) => ({ ...tile }));

    return {
        valid: true,
        pendingPigDecisions: [...pendingPigDecisions.slice(1)],
        placedTiles: nextPlacedTiles,
    };
}
