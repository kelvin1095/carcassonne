import { getScoringQueueContinuation } from './scoringQueueState.ts';
import type { PendingPigDecision, PendingMessengerDecision } from '#lib/types/meeple.ts';
import type { ScoreEvent, TurnAction } from '#lib/types/game.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

export interface ScoringPresentationManagerHost {
    gameOver: boolean;
    turnAction: TurnAction;
    scoreEvents: ScoreEvent[];
    pendingMeepleTile: PlacedTile | null;
    endGameScoringResolved: boolean;
    pendingPigDecisions: PendingPigDecision[];
    pendingMessengerDecisions: PendingMessengerDecision[];
    advanceTurn(): void;
    resolveUnplaceableDraw(): void;
    transitionTo(action: TurnAction): void;
}

export class ScoringPresentationManager {
    /** Initializes score presentation handling. */
    constructor(private readonly host: ScoringPresentationManagerHost) {}

    /** Continues continue. */
    continue(): boolean {
        if (this.host.gameOver || this.host.turnAction.type !== 'resolve-score') return false;
        if (this.host.scoreEvents[0]?.id !== this.host.turnAction.eventId) return false;
        this.host.scoreEvents = this.host.scoreEvents.slice(1);
        this.continueAfterScoring();
        return true;
    }

    /** Finishes finish. */
    finish(): boolean {
        if (this.host.gameOver || this.host.turnAction.type !== 'resolve-score') return false;
        if (this.host.scoreEvents[0]?.id !== this.host.turnAction.eventId) return false;
        this.host.scoreEvents = [];
        this.continueAfterScoring();
        return true;
    }

    /** Continues after scoring. */
    private continueAfterScoring(): void {
        const continuation = getScoringQueueContinuation(
            this.host.scoreEvents,
            this.host.pendingMeepleTile,
            this.host.endGameScoringResolved,
        );
        if (continuation.type === 'resolve-score') {
            this.host.transitionTo({
                type: 'resolve-score',
                eventId: continuation.eventId,
            });
        } else if (continuation.type === 'advance') {
            this.host.advanceTurn();
        } else {
            this.host.transitionTo({ type: 'draw-or-place-tile' });
            this.host.resolveUnplaceableDraw();
        }
    }
}
