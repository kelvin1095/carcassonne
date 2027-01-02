import { applyMessengerResolution } from '#lib/game/messenger.ts';
import { resolvePostPlacementScoring } from '#lib/game/postPlacementScoring.ts';
import { resolvePigDecisionQueue } from './scoringQueueState.ts';
import type { ExpansionId, ScoreEvent, TowerState, TurnAction } from '#lib/types/game.ts';
import type { PendingMessengerDecision, PendingPigDecision } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { getClockwisePlayerRanking } from '#lib/game/players.ts';

export interface PostPlacementManagerHost {
    gameOver: boolean;
    turnAction: TurnAction;
    players: Player[];
    placedTiles: PlacedTile[];
    currentPlayer: Player | null;
    currentPlayerIndex: number;
    selectedExpansionIds: ExpansionId[];
    fairyMeepleId: string | null;
    pendingFairyDecision: boolean;
    pendingMessengerDecisions: PendingMessengerDecision[];
    pendingPigDecisions: PendingPigDecision[];
    scoreEvents: ScoreEvent[];
    towers: TowerState[];
    syncTowerMeepleOccupancy(): void;
    advanceTurn(): void;
    transitionTo(action: TurnAction): void;
}

export class PostPlacementManager {
    /** Initializes post-placement interruption handling. */
    constructor(private readonly host: PostPlacementManagerHost) {}

    /** Resolves post placement scoring. */
    resolvePostPlacementScoring(placedTile: PlacedTile): void {
        const result = resolvePostPlacementScoring({
            players: this.host.players,
            placedTiles: this.host.placedTiles,
            placedTile,
            currentPlayerId: this.host.currentPlayer?.id ?? null,
            selectedExpansionIds: this.host.selectedExpansionIds,
            fairyMeepleId: this.host.fairyMeepleId,
            scoreEventCount: this.host.scoreEvents.length,
        });
        this.host.players = result.players;
        this.host.placedTiles = result.placedTiles;
        this.host.syncTowerMeepleOccupancy();
        this.host.scoreEvents = [...this.host.scoreEvents, ...result.scoreEvents];
        const playerOrder = getClockwisePlayerRanking(
            this.host.players,
            this.host.currentPlayerIndex,
        );
        this.host.pendingMessengerDecisions = result.pendingMessengerDecisions.sort(
            (first, second) =>
                (playerOrder.get(first.playerId) ?? Number.MAX_SAFE_INTEGER) -
                (playerOrder.get(second.playerId) ?? Number.MAX_SAFE_INTEGER),
        );
        this.host.pendingPigDecisions = result.pendingPigDecisions;
        this.host.fairyMeepleId = result.fairyMeepleId;
        this.host.pendingFairyDecision = result.pendingFairyDecision;
    }

    /** Resolves pig. */
    resolvePig(returnFarmer: boolean): boolean {
        if (this.host.gameOver || this.host.turnAction.type !== 'resolve-pig') return false;
        const decision = this.host.pendingPigDecisions[0];
        const result = resolvePigDecisionQueue({
            pendingPigDecisions: this.host.pendingPigDecisions,
            decisionId: this.host.turnAction.decisionId,
            returnFarmer,
            placedTiles: this.host.placedTiles,
        });
        if (!result?.valid) return false;
        this.host.placedTiles = result.placedTiles;
        this.host.pendingPigDecisions = result.pendingPigDecisions;
        if (returnFarmer && this.host.fairyMeepleId === decision?.farmerMeepleId) {
            this.host.fairyMeepleId = null;
        }
        if (this.host.pendingPigDecisions.length > 0) {
            this.host.transitionTo({
                type: 'resolve-pig',
                decisionId: this.host.pendingPigDecisions[0]!.pigMeepleId,
            });
        } else {
            this.host.advanceTurn();
        }
        return true;
    }

    /** Resolves messenger. */
    resolveMessenger(targetKey: string | null): boolean {
        if (this.host.gameOver || this.host.turnAction.type !== 'resolve-messenger') return false;
        const decision = this.host.pendingMessengerDecisions[0];
        if (
            !decision ||
            decision.messengerMeepleId !== this.host.turnAction.messengerMeepleId ||
            decision.playerId !== this.host.turnAction.playerId
        ) {
            return false;
        }
        const placedTiles = applyMessengerResolution({
            placedTiles: this.host.placedTiles,
            decision,
            targetKey,
        });
        if (!placedTiles) return false;
        this.host.placedTiles = placedTiles;
        this.host.pendingMessengerDecisions = this.host.pendingMessengerDecisions.slice(1);
        this.host.syncTowerMeepleOccupancy();
        this.host.advanceTurn();
        return true;
    }
}
