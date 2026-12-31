import type { ScoreEvent, TurnAction } from '#lib/types/game.ts';
import type { PendingMessengerDecision, PendingPigDecision } from '#lib/types/meeple.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';
import { resolvePostPlacementAction, resolveTurnStartAction } from './turnProgression.ts';

export type TurnInterrupt =
    | { kind: 'turn-action'; action: TurnAction }
    | {
          kind: 'thief';
          tile: TileDefinition;
          watchmanPoints: number;
      }
    | null;

export type TurnInterruptContext =
    | {
          phase: 'turn-start';
          currentPlayerId: string | null;
          dragonPlayerId: string | null;
          nextTile: TileDefinition | null;
          dragonIsPlaced: boolean;
          townHallAvailable: boolean;
      }
    | {
          phase: 'post-placement';
          scoreEvents: readonly ScoreEvent[];
          endGameScoringResolved: boolean;
          pendingMessengerDecisions?: readonly PendingMessengerDecision[];
          pendingPigDecisions: readonly PendingPigDecision[];
          pendingFairyDecision: boolean;
          fairyTargetMeepleIds: readonly string[];
          pendingMeepleTile: PlacedTile | null;
      }
    | {
          phase: 'draw';
          nextTile: TileDefinition | null;
          dragonIsPlaced: boolean;
          heldDragonPlayerId: string | null;
          currentPlayerId: string | null;
          includeDragonSymbols?: boolean;
      };

/** Coordinates turn-start, draw, and post-placement interrupt priority. */
export function resolveTurnInterrupt(context: TurnInterruptContext): TurnInterrupt {
    if (context.phase === 'turn-start') {
        return {
            kind: 'turn-action',
            action: resolveTurnStartAction({
                currentPlayerId: context.currentPlayerId,
                dragonPlayerId: context.dragonPlayerId,
                nextTile: context.nextTile,
                dragonIsPlaced: context.dragonIsPlaced,
                townHallAvailable: context.townHallAvailable,
            }),
        };
    }

    if (context.phase === 'post-placement') {
        const action = resolvePostPlacementAction({
            scoreEvents: [...context.scoreEvents],
            endGameScoringResolved: context.endGameScoringResolved,
            pendingMessengerDecisions: [...(context.pendingMessengerDecisions ?? [])],
            pendingPigDecisions: [...context.pendingPigDecisions],
            pendingFairyDecision: context.pendingFairyDecision,
            fairyTargetMeepleIds: [...context.fairyTargetMeepleIds],
            pendingMeepleTile: context.pendingMeepleTile,
        });
        return action ? { kind: 'turn-action', action } : null;
    }

    const tile = context.nextTile;
    if (!tile) return null;
    if (context.heldDragonPlayerId && context.heldDragonPlayerId === context.currentPlayerId) {
        return null;
    }

    if (typeof tile.effect === 'object' && tile.effect.type === 'thief') {
        return {
            kind: 'thief',
            tile,
            watchmanPoints: tile.effect.watchmanPoints,
        };
    }

    if (
        context.includeDragonSymbols !== false &&
        tile.effect === 'dragon' &&
        context.dragonIsPlaced
    ) {
        return {
            kind: 'turn-action',
            action: { type: 'confirm-dragon-symbol', tileId: tile.id },
        };
    }

    return null;
}
