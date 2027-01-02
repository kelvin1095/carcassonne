import { resolveFinalScoring } from '#lib/game/endGameScoring.ts';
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
import { isRiverBuildingPhase } from '#lib/game/deck.ts';
import { getNextClockwisePlayer, getNextClockwisePlayerMatching } from '#lib/game/players.ts';

export interface TurnLifecycleHost {
    gameOver: boolean;
    readonly turnAction: TurnAction;
    endGameScoringResolved: boolean;
    endGameTownHallPlacementActive: boolean;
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
    /** Initializes turn completion and advancement coordination. */
    constructor(private readonly host: TurnLifecycleHost) {}

    /** Confirms builder double turn. */
    confirmBuilderDoubleTurn(): boolean {
        if (this.host.gameOver || this.host.turnAction.type !== 'confirm-builder-double-turn') {
            return false;
        }
        const action = this.host.turnAction;
        if (
            action.playerId !== this.host.pendingBuilderDoubleTurn?.playerId ||
            this.host.pendingBuilderDoubleTurn?.playerId !== this.host.currentPlayer?.id
        ) {
            return false;
        }
        this.host.pendingBuilderDoubleTurn = null;
        this.host.builderDoubleTurnActive = true;
        this.beginCurrentPlayerTurn();
        return true;
    }

    /** Begins next end game town hall placement. */
    private beginNextEndGameTownHallPlacement(finalPlayerIndex?: number): boolean {
        if (!this.host.endGameTownHallPlacementActive) {
            if (
                this.host.players.length > 0 &&
                this.host.selectedExpansionIds.includes('messengers-and-mayors') &&
                this.host.townHallTile !== null
            ) {
                const startIndex =
                    finalPlayerIndex === undefined
                        ? this.host.currentPlayerIndex
                        : finalPlayerIndex;
                const nextPlayer = getNextClockwisePlayerMatching(
                    this.host.players,
                    startIndex,
                    ({ townHallAvailable }) => townHallAvailable,
                );
                if (!nextPlayer) return false;
                this.host.endGameTownHallPlacementActive = true;
                this.host.currentPlayerIndex = this.host.players.findIndex(
                    ({ id }) => id === nextPlayer.id,
                );
            } else {
                return false;
            }
        } else {
            const nextPlayer = getNextClockwisePlayerMatching(
                this.host.players,
                this.host.currentPlayerIndex,
                ({ townHallAvailable }) => townHallAvailable,
            );
            if (!nextPlayer) {
                this.host.endGameTownHallPlacementActive = false;
                return false;
            }
            this.host.currentPlayerIndex = this.host.players.findIndex(
                ({ id }) => id === nextPlayer.id,
            );
        }

        this.host.transitionTo({
            type: 'choose-tile-source',
            playerId: this.host.currentPlayer!.id,
        });
        return true;
    }

    /** Completes turn. */
    completeTurn(): void {
        const completedTileTurn = this.host.pendingMeepleTile !== null;
        this.host.pendingMeepleTile = null;
        this.host.clearTileSource();
        if (this.host.players.length === 0) return;

        const finalPlayerIndex = this.host.currentPlayerIndex;
        const completion = resolveTurnCompletion({
            completedTileTurn,
            tileDeckIsEmpty: this.host.tileDeck.length === 0,
            currentPlayerId: this.host.currentPlayer?.id ?? null,
            pendingBuilderPlayerId: this.host.pendingBuilderDoubleTurn?.playerId ?? null,
        });
        if (completion.type === 'end-game') {
            this.host.pendingBuilderDoubleTurn = null;
            this.host.builderDoubleTurnActive = false;
            if (this.beginNextEndGameTownHallPlacement(finalPlayerIndex)) return;
            this.resolveEndGameScoring();
        } else if (completion.type === 'builder-bonus') {
            this.host.transitionTo({
                type: 'confirm-builder-double-turn',
                playerId: completion.playerId,
            });
        } else {
            this.host.builderDoubleTurnActive = false;
            const nextPlayer = getNextClockwisePlayer(
                this.host.players,
                this.host.currentPlayerIndex,
            );
            this.host.currentPlayerIndex = nextPlayer
                ? this.host.players.findIndex(({ id }) => id === nextPlayer.id)
                : 0;
            this.beginCurrentPlayerTurn();
        }
    }

    /** Advances turn. */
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

    /** Resolves end game scoring. */
    resolveEndGameScoring(): void {
        if (this.host.gameOver || this.host.endGameScoringResolved) return;
        if (this.host.endGameTownHallPlacementActive) return;
        if (this.beginNextEndGameTownHallPlacement()) return;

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

    /** Begins current player turn. */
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
