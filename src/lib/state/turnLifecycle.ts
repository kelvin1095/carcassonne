import { resolveFinalScoring } from './finalScoring.ts';
import { resolveTurnInterrupt } from './turnInterruptCoordinator.ts';
import { resolveTurnCompletion } from './turnProgression.ts';
import type {
    DragonState,
    ExpansionId,
    FairyPlacementTarget,
    ScoreEvent,
    TowerState,
    TurnAction,
} from '#lib/types/game.ts';
import type { PendingMessengerDecision, PendingPigDecision } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileDefinition, TileDeckEntry } from '#lib/types/tiles.ts';
import { isRiverBuildingPhase } from '#lib/state/deckState.ts';

export interface TurnLifecycleHost {
    gameOver: boolean;
    endGameScoringResolved: boolean;
    players: Player[];
    currentPlayerIndex: number;
    readonly currentPlayer: Player | null;
    readonly nextTile: TileDefinition | null;
    readonly townHallTile: TileDefinition | null;
    placedTiles: PlacedTile[];
    pendingMeepleTile: PlacedTile | null;
    pendingFairyDecision: boolean;
    pendingMessengerDecisions: PendingMessengerDecision[];
    pendingPigDecisions: PendingPigDecision[];
    pendingHeldDragonHoard: { cellX: number; cellY: number } | null;
    pendingBuilderDoubleTurn: { playerId: string; meepleIds: string[] } | null;
    builderDoubleTurnActive: boolean;
    dragon: DragonState | null;
    dragonPlayerId: string | null;
    scoreEvents: ScoreEvent[];
    towers: TowerState[];
    scorecardTile: TileDefinition | null;
    fairyMeepleId: string | null;
    selectedExpansionIds: ExpansionId[];
    tileDeck: TileDeckEntry[];
    getFairyPlacementTargets(): FairyPlacementTarget[];
    isEndGameScoringEnabled(): boolean;
    clearTileSource(): void;
    resolveDrawInterrupt(includeDragonSymbols?: boolean): void;
    transitionTo(action: TurnAction): void;
}

/** Coordinates turn completion and post-placement priority for one state host. */
export class TurnLifecycle {
    constructor(private readonly host: TurnLifecycleHost) {}

    completeTurn(): void {
        const completedTileTurn = this.host.pendingMeepleTile !== null;
        this.host.pendingMeepleTile = null;
        this.host.clearTileSource();
        if (this.host.players.length === 0) return;

        const completion = resolveTurnCompletion({
            completedTileTurn,
            tileDeckIsEmpty: this.host.tileDeck.length === 0,
            currentPlayerId: this.host.currentPlayer?.id ?? null,
            pendingBuilderPlayerId: this.host.pendingBuilderDoubleTurn?.playerId ?? null,
        });
        if (completion.type === 'end-game') {
            this.host.pendingBuilderDoubleTurn = null;
            this.host.builderDoubleTurnActive = false;
            this.resolveEndGameScoring();
        } else if (completion.type === 'builder-bonus') {
            this.host.transitionTo({
                type: 'confirm-builder-double-turn',
                playerId: completion.playerId,
            });
        } else {
            this.host.builderDoubleTurnActive = false;
            this.host.currentPlayerIndex =
                (this.host.currentPlayerIndex + 1) % this.host.players.length;
            this.beginCurrentPlayerTurn();
        }
    }

    advanceTurn(): void {
        const fairyTargetMeepleIds = this.host
            .getFairyPlacementTargets()
            .map(({ meepleId }) => meepleId);
        const interrupt = resolveTurnInterrupt({
            phase: 'post-placement',
            scoreEvents: this.host.scoreEvents,
            endGameScoringResolved: this.host.endGameScoringResolved,
            pendingMessengerDecisions: this.host.pendingMessengerDecisions,
            pendingPigDecisions: this.host.pendingPigDecisions,
            pendingFairyDecision: this.host.pendingFairyDecision,
            fairyTargetMeepleIds,
            pendingMeepleTile: this.host.pendingMeepleTile,
        });
        if (interrupt?.kind === 'turn-action' && interrupt.action.type === 'game-over') {
            this.host.pendingMeepleTile = null;
            this.host.gameOver = true;
            this.host.transitionTo(interrupt.action);
        } else if (interrupt?.kind === 'turn-action') {
            this.host.transitionTo(interrupt.action);
        } else {
            this.host.pendingFairyDecision = false;
            this.completeTurn();
        }
    }

    resolveEndGameScoring(): void {
        if (this.host.gameOver || this.host.endGameScoringResolved) return;

        if (!this.host.isEndGameScoringEnabled()) {
            this.host.endGameScoringResolved = true;
            this.advanceTurn();
            return;
        }

        const result = resolveFinalScoring({
            players: this.host.players,
            placedTiles: this.host.placedTiles,
            selectedExpansionIds: this.host.selectedExpansionIds,
            fairyMeepleId: this.host.fairyMeepleId,
            towers: this.host.towers,
            scorecardTile: this.host.scorecardTile,
            scoreEventCount: this.host.scoreEvents.length,
        });
        this.host.players = result.players;
        this.host.fairyMeepleId = null;
        this.host.placedTiles = result.placedTiles;
        this.host.towers = result.towers;
        this.host.pendingMeepleTile = null;
        this.host.pendingHeldDragonHoard = null;
        this.host.pendingBuilderDoubleTurn = null;
        this.host.builderDoubleTurnActive = false;
        this.host.endGameScoringResolved = true;
        if (result.scoreEvent) {
            this.host.scoreEvents = [...this.host.scoreEvents, result.scoreEvent];
        }
        this.advanceTurn();
    }

    beginCurrentPlayerTurn(): void {
        const interrupt = resolveTurnInterrupt({
            phase: 'turn-start',
            currentPlayerId: this.host.currentPlayer?.id ?? null,
            dragonPlayerId: this.host.dragonPlayerId,
            nextTile: this.host.nextTile,
            dragonIsPlaced: this.host.dragon !== null,
            townHallAvailable:
                this.host.currentPlayer?.townHallAvailable === true &&
                this.host.selectedExpansionIds.includes('messengers-and-mayors') &&
                this.host.townHallTile !== null &&
                !isRiverBuildingPhase(this.host.tileDeck),
        });
        if (interrupt?.kind !== 'turn-action') return;
        const action = interrupt.action;
        if (action.type === 'redeploy-held-dragon') {
            this.host.pendingHeldDragonHoard = null;
        }
        this.host.transitionTo(action);
        if (action.type === 'draw-or-place-tile') {
            this.host.resolveDrawInterrupt();
        }
    }
}
