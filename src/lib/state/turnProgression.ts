import { getDragonHoardLocation } from '#lib/game/dragon.ts';
import type { ScoreEvent, TurnAction } from '#lib/types/game.ts';
import type { PendingPigDecision } from '#lib/types/meeple.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

/** Selects the next blocking action after the Meeple phase and scoring. */
export function resolvePostPlacementAction({
    scoreEvents,
    endGameScoringResolved,
    pendingPigDecisions,
    pendingFairyDecision,
    fairyTargetMeepleIds,
    pendingMeepleTile,
}: {
    scoreEvents: ScoreEvent[];
    endGameScoringResolved: boolean;
    pendingPigDecisions: PendingPigDecision[];
    pendingFairyDecision: boolean;
    fairyTargetMeepleIds: string[];
    pendingMeepleTile: PlacedTile | null;
}): TurnAction | null {
    const scoreEvent = scoreEvents[0];
    if (scoreEvent) return { type: 'resolve-score', eventId: scoreEvent.id };
    if (endGameScoringResolved) return { type: 'game-over' };

    const pigDecision = pendingPigDecisions[0];
    if (pigDecision) return { type: 'resolve-pig', decisionId: pigDecision.pigMeepleId };

    if (pendingFairyDecision && fairyTargetMeepleIds.length > 0) {
        return { type: 'place-fairy', meepleIds: fairyTargetMeepleIds };
    }

    if (pendingMeepleTile && getDragonHoardLocation(pendingMeepleTile)) {
        return { type: 'place-dragon-hoard', tileId: pendingMeepleTile.tile.id };
    }

    return null;
}

export type TurnCompletion =
    { type: 'end-game' } | { type: 'builder-bonus'; playerId: string } | { type: 'next-player' };

/** Chooses end-game scoring, a Builder bonus, or the ordinary next-player transition. */
export function resolveTurnCompletion({
    completedTileTurn,
    tileDeckIsEmpty,
    currentPlayerId,
    pendingBuilderPlayerId,
}: {
    completedTileTurn: boolean;
    tileDeckIsEmpty: boolean;
    currentPlayerId: string | null;
    pendingBuilderPlayerId: string | null;
}): TurnCompletion {
    if (completedTileTurn && tileDeckIsEmpty) return { type: 'end-game' };
    if (pendingBuilderPlayerId && pendingBuilderPlayerId === currentPlayerId) {
        return { type: 'builder-bonus', playerId: pendingBuilderPlayerId };
    }
    return { type: 'next-player' };
}

/** Selects the first blocking action for the active player's turn. */
export function resolveTurnStartAction({
    currentPlayerId,
    dragonPlayerId,
    nextTile,
    dragonIsPlaced,
}: {
    currentPlayerId: string | null;
    dragonPlayerId: string | null;
    nextTile: TileDefinition | null;
    dragonIsPlaced: boolean;
}): TurnAction {
    if (dragonPlayerId && dragonPlayerId === currentPlayerId) {
        return { type: 'redeploy-held-dragon', playerId: dragonPlayerId };
    }
    if (nextTile?.effect === 'dragon' && dragonIsPlaced) {
        return { type: 'confirm-dragon-symbol', tileId: nextTile.id };
    }
    return { type: 'draw-or-place-tile' };
}
