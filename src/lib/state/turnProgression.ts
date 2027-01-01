import { getDragonHoardLocation } from '#lib/game/dragon.ts';
import type { ScoreEvent, TurnAction } from '#lib/types/game.ts';
import type {
    PendingMayorDecision,
    PendingMessengerDecision,
    PendingPigDecision,
    PendingScarecrowDecision,
} from '#lib/types/meeple.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

/** Selects the next blocking action after the Meeple phase and scoring. */
export function resolvePostPlacementAction({
    scoreEvents,
    endGameScoringResolved,
    pendingMessengerDecisions = [],
    pendingPigDecisions,
    pendingFairyDecision,
    fairyTargetMeepleIds,
    pendingMeepleTile,
}: {
    scoreEvents: ScoreEvent[];
    endGameScoringResolved: boolean;
    pendingMessengerDecisions?: readonly PendingMessengerDecision[];
    pendingPigDecisions: PendingPigDecision[];
    pendingFairyDecision: boolean;
    fairyTargetMeepleIds: string[];
    pendingMeepleTile: PlacedTile | null;
}): TurnAction | null {
    const scoreEvent = scoreEvents[0];
    if (scoreEvent) return { type: 'resolve-score', eventId: scoreEvent.id };
    if (endGameScoringResolved) return { type: 'game-over' };

    const messengerDecision = pendingMessengerDecisions[0];
    if (messengerDecision) {
        return {
            type: 'resolve-messenger',
            messengerMeepleId: messengerDecision.messengerMeepleId,
            playerId: messengerDecision.playerId,
            targetKeys: messengerDecision.targets.map(({ key }) => key),
        };
    }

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

export interface TurnTransitionContext {
    currentPlayerId: string | null;
    nextTileId: string | null;
    gameOver?: boolean;
    dragonOnBoard?: boolean;
    heldDragonPlayerId?: string | null;
    pendingMeepleTileId: string | null;
    pendingBuilderPlayerId: string | null;
    scoreEventIds: readonly string[];
    pigDecisionIds: readonly string[];
    messengerDecision?: PendingMessengerDecision | null;
    fairyTargetMeepleIds: readonly string[];
    mayorDecision?: PendingMayorDecision | null;
    mayorCandidateMeepleIds?: readonly string[];
    scarecrowDecision?: PendingScarecrowDecision | null;
    scarecrowCanReplace?: boolean;
    townHallAvailable?: boolean;
    thiefTowerKeys?: readonly string[];
    thiefFloorsToAdd?: number;
}

/** Validates IDs and references carried by a blocking turn action. */
export function isValidTurnActionPayload(
    action: TurnAction,
    context: TurnTransitionContext,
): boolean {
    const gameOver = context.gameOver === true;
    if (gameOver) {
        return action.type === 'game-over';
    }
    switch (action.type) {
        case 'game-over':
            return gameOver;
        case 'place-meeple':
        case 'place-dragon-hoard':
            return action.tileId === context.pendingMeepleTileId;
        case 'confirm-unplaceable-tile':
            return action.tileId === context.nextTileId;
        case 'resolve-score':
            return action.eventId === context.scoreEventIds[0];
        case 'resolve-pig':
            return action.decisionId === context.pigDecisionIds[0];
        case 'resolve-messenger':
            return (
                action.messengerMeepleId === context.messengerDecision?.messengerMeepleId &&
                action.playerId === context.messengerDecision?.playerId &&
                action.targetKeys.length === context.messengerDecision?.targets.length &&
                action.targetKeys.every(
                    (targetKey, index) =>
                        targetKey === context.messengerDecision?.targets[index]?.key,
                )
            );
        case 'resolve-mayor':
            return (
                action.mayorMeepleId === context.mayorDecision?.mayorMeepleId &&
                action.playerId === context.mayorDecision?.playerId &&
                action.candidateMeepleIds.length ===
                    (context.mayorCandidateMeepleIds?.length ?? 0) &&
                new Set(action.candidateMeepleIds).size === action.candidateMeepleIds.length &&
                action.candidateMeepleIds.every((meepleId) =>
                    context.mayorCandidateMeepleIds?.includes(meepleId),
                )
            );
        case 'resolve-scarecrow':
            return (
                action.scarecrowMeepleId === context.scarecrowDecision?.scarecrowMeepleId &&
                action.playerId === context.scarecrowDecision?.playerId &&
                action.canReplace === context.scarecrowCanReplace
            );
        case 'place-fairy':
            return (
                action.meepleIds.length > 0 &&
                action.meepleIds.length === context.fairyTargetMeepleIds.length &&
                new Set(action.meepleIds).size === action.meepleIds.length &&
                action.meepleIds.every((meepleId) =>
                    context.fairyTargetMeepleIds.includes(meepleId),
                )
            );
        case 'redeploy-held-dragon':
            return (
                action.playerId === context.currentPlayerId &&
                action.playerId === context.heldDragonPlayerId
            );
        case 'orient-dragon':
            return context.dragonOnBoard === true;
        case 'choose-tile-source':
            return (
                action.playerId === context.currentPlayerId && context.townHallAvailable === true
            );
        case 'confirm-dragon-symbol':
            return action.tileId === context.nextTileId;
        case 'confirm-tower-effect':
            return action.kind === 'foundation'
                ? action.tileId === context.pendingMeepleTileId
                : action.tileId === context.nextTileId;
        case 'select-thief-tower-floors':
            return (
                action.tileId === context.nextTileId &&
                (context.thiefFloorsToAdd === undefined ||
                    action.floorsToAdd === context.thiefFloorsToAdd) &&
                (context.thiefTowerKeys === undefined ||
                    (new Set(action.towerKeys).size === action.towerKeys.length &&
                        action.towerKeys.length === context.thiefTowerKeys.length &&
                        action.towerKeys.every((key) => context.thiefTowerKeys?.includes(key))))
            );
        case 'confirm-builder-double-turn':
            return (
                action.playerId === context.pendingBuilderPlayerId &&
                action.playerId === context.currentPlayerId
            );
        default:
            return true;
    }
}

/** Reports whether a turn can move directly between two blocking actions. */
export function isValidTurnTransition(from: TurnAction, to: TurnAction): boolean {
    if (from.type === to.type) {
        return (
            from.type === 'draw-or-place-tile' ||
            from.type === 'choose-tile-source' ||
            from.type === 'resolve-score' ||
            from.type === 'resolve-pig' ||
            from.type === 'resolve-messenger' ||
            from.type === 'orient-dragon' ||
            from.type === 'resolve-mayor' ||
            from.type === 'resolve-scarecrow'
        );
    }

    switch (from.type) {
        case 'draw-or-place-tile':
            return [
                'choose-tile-source',
                'place-meeple',
                'resolve-mayor',
                'resolve-scarecrow',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'confirm-tower-effect',
                'select-thief-tower-floors',
                'confirm-unplaceable-tile',
                'game-over',
            ].includes(to.type);
        case 'confirm-unplaceable-tile':
            return ['draw-or-place-tile', 'resolve-score', 'game-over'].includes(to.type);
        case 'choose-tile-source':
            return to.type === 'draw-or-place-tile';
        case 'place-meeple':
            return [
                'choose-tile-source',
                'draw-or-place-tile',
                'resolve-mayor',
                'resolve-scarecrow',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'place-dragon-hoard',
                'confirm-tower-effect',
                'resolve-score',
                'resolve-messenger',
                'resolve-pig',
                'place-fairy',
                'confirm-builder-double-turn',
                'game-over',
            ].includes(to.type);
        case 'resolve-score':
            return [
                'choose-tile-source',
                'resolve-score',
                'resolve-messenger',
                'draw-or-place-tile',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'resolve-pig',
                'place-fairy',
                'place-dragon-hoard',
                'confirm-builder-double-turn',
                'game-over',
            ].includes(to.type);
        case 'resolve-mayor':
            return [
                'choose-tile-source',
                'resolve-mayor',
                'resolve-scarecrow',
                'place-meeple',
                'resolve-score',
                'resolve-messenger',
                'resolve-pig',
                'place-fairy',
                'place-dragon-hoard',
                'confirm-builder-double-turn',
                'draw-or-place-tile',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'game-over',
            ].includes(to.type);
        case 'resolve-scarecrow':
            return [
                'choose-tile-source',
                'resolve-mayor',
                'resolve-scarecrow',
                'place-meeple',
                'resolve-score',
                'resolve-messenger',
                'resolve-pig',
                'place-fairy',
                'place-dragon-hoard',
                'confirm-builder-double-turn',
                'draw-or-place-tile',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'game-over',
            ].includes(to.type);
        case 'resolve-pig':
            return [
                'choose-tile-source',
                'resolve-pig',
                'resolve-score',
                'draw-or-place-tile',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'place-fairy',
                'place-dragon-hoard',
                'confirm-builder-double-turn',
                'game-over',
            ].includes(to.type);
        case 'resolve-messenger':
            return [
                'choose-tile-source',
                'resolve-messenger',
                'resolve-score',
                'resolve-pig',
                'draw-or-place-tile',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'place-fairy',
                'place-dragon-hoard',
                'confirm-builder-double-turn',
                'game-over',
            ].includes(to.type);
        case 'place-fairy':
            return [
                'choose-tile-source',
                'draw-or-place-tile',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'place-dragon-hoard',
                'confirm-builder-double-turn',
                'game-over',
            ].includes(to.type);
        case 'redeploy-held-dragon':
            return [
                'choose-tile-source',
                'draw-or-place-tile',
                'confirm-tower-effect',
                'game-over',
            ].includes(to.type);
        case 'confirm-dragon-symbol':
            return ['orient-dragon', 'confirm-dragon-symbol', 'draw-or-place-tile'].includes(
                to.type,
            );
        case 'confirm-tower-effect':
            return [
                'choose-tile-source',
                'resolve-mayor',
                'resolve-scarecrow',
                'place-meeple',
                'resolve-score',
                'draw-or-place-tile',
                'game-over',
            ].includes(to.type);
        case 'select-thief-tower-floors':
            return ['confirm-tower-effect', 'game-over'].includes(to.type);
        case 'orient-dragon':
            return ['orient-dragon', 'draw-or-place-tile', 'game-over'].includes(to.type);
        case 'place-dragon-hoard':
            return [
                'choose-tile-source',
                'draw-or-place-tile',
                'redeploy-held-dragon',
                'confirm-dragon-symbol',
                'confirm-builder-double-turn',
                'game-over',
            ].includes(to.type);
        case 'confirm-builder-double-turn':
            return [
                'choose-tile-source',
                'draw-or-place-tile',
                'redeploy-held-dragon',
                'game-over',
            ].includes(to.type);
        case 'game-over':
            return false;
    }
}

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
    townHallAvailable,
}: {
    currentPlayerId: string | null;
    dragonPlayerId: string | null;
    nextTile: TileDefinition | null;
    dragonIsPlaced: boolean;
    townHallAvailable: boolean;
}): TurnAction {
    if (dragonPlayerId && dragonPlayerId === currentPlayerId) {
        return { type: 'redeploy-held-dragon', playerId: dragonPlayerId };
    }
    if (townHallAvailable && currentPlayerId && nextTile) {
        return { type: 'choose-tile-source', playerId: currentPlayerId };
    }
    if (nextTile?.effect === 'dragon' && dragonIsPlaced) {
        return { type: 'confirm-dragon-symbol', tileId: nextTile.id };
    }
    return { type: 'draw-or-place-tile' };
}
