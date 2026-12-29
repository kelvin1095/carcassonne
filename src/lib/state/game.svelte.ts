import type {
    DragonState,
    ExpansionId,
    FairyPlacementTarget,
    PlacementResult,
    ScoreEvent,
    TowerState,
    TurnAction,
    GameStateOptions,
} from '#lib/types/game.ts';
import {
    type PlacedTile,
    type TileChoiceDefinition,
    type TileDeckEntry,
    type TileDefinition,
    type FeatureType,
    type Direction,
    type MeeplePlacementTarget,
} from '#lib/types/tiles.ts';
import {
    getDragonActionDirectionOptions,
    getDragonHoardLocation,
    getAllDragonHoardCells,
    resolveDragonSweep,
} from '#lib/game/dragon.ts';
import { createExpansionDeck, shuffleTiles } from '#lib/game/deck.ts';
import { placeTile } from '#lib/game/tilePlacement.ts';
import { getTileFeatures } from '#lib/game/placement.ts';
import { getFairyPlacementTargets } from '#lib/game/fairy.ts';
import type { Player } from '#lib/types/player.ts';
import type { MeeplePlacementOptions, MeepleType, PendingPigDecision } from '#lib/types/meeple.ts';
import { canPlaceMeepleOnFeatureType } from '#lib/game/expansionRules.ts';
import { getAvailableMeepleCounts, initializePlayers } from '#lib/game/players.ts';
import {
    calculateMeeplePlacementChoices,
    getMeeplePlacementState,
    getAvailableMeeplesForPlacement,
    getMeeplePlacementChoice,
    resolveMeeplePlacement,
} from '#lib/game/meeplePlacement.ts';
import {
    createScoreEvent,
    getDisplayPlacedTiles,
    getMeeplePlacementSnapshots,
} from '#lib/game/scorePresentation.ts';
import { resolvePostPlacementScoring } from '#lib/game/postPlacementScoring.ts';
import { resolveTriggeredBuilderDoubleTurn } from '#lib/game/builder.ts';
import {
    isValidTurnTransition,
    isValidTurnActionPayload,
    resolveTurnCompletion,
} from '#lib/state/turnProgression.ts';
import { resolveTurnInterrupt } from '#lib/state/turnInterruptCoordinator.ts';
import {
    getNextTile,
    getNextTileChoice,
    removePlacedDeckEntry,
    selectTileChoice,
} from '#lib/state/deckState.ts';
import {
    getScoringQueueContinuation,
    resolvePigDecisionQueue,
} from '#lib/state/scoringQueueState.ts';
import { resolveFinalScoring } from '#lib/state/finalScoring.ts';
import {
    calculateEndGameWatchmanPoints,
    getThiefTowerFloorTargets,
    getTowerKey,
    hasTowerWatchmen,
    resolveThiefTowerFloors,
    resolveThiefWatchmen,
    resolveTowerFloorAddition,
    resolveTowerPlacement,
} from '#lib/game/tower.ts';
import { TOWER_FLOOR_LIMIT } from '#lib/game/config.ts';
import { meepleDefinitions } from '#lib/data/meeples.ts';

export class GameState {
    tileDeck = $state<TileDeckEntry[]>([]);
    towerTileDeck = $state<TileDefinition[]>([]);
    scorecardTile = $state<TileDefinition | null>(null);
    deckReady = $state(false);
    placedTiles = $state<PlacedTile[]>([]);
    towerFloorTokensRemaining = $state(TOWER_FLOOR_LIMIT);
    towers = $state<TowerState[]>([]);
    rotation = $state(0);
    players = $state<Player[]>([]);
    currentPlayerIndex = $state(0);
    private currentTurnAction = $state<TurnAction>({ type: 'draw-or-place-tile' });
    pendingMeepleTile = $state<PlacedTile | null>(null);
    dragon = $state<DragonState | null>(null);
    dragonPlayerId = $state<string | null>(null);
    fairyMeepleId = $state<string | null>(null);
    pendingFairyDecision = $state(false);
    pendingHeldDragonHoard = $state<{ cellX: number; cellY: number } | null>(null);
    pendingPigDecisions = $state<PendingPigDecision[]>([]);
    pendingBuilderDoubleTurn = $state<{ playerId: string; meepleIds: string[] } | null>(null);
    builderDoubleTurnActive = $state(false);
    scoreEvents = $state<ScoreEvent[]>([]);
    gameOver = $state(false);
    private endGameScoringResolved = false;
    private selectedNextTileChoice = $state<{ choiceId: string; tile: TileDefinition } | null>(
        null,
    );

    /** Returns the exact blocking action that the UI may currently resolve. */
    get turnAction(): TurnAction {
        return this.currentTurnAction;
    }

    /** Returns the end-game points awarded for each remaining Watchman. */
    get endGameWatchmanPoints(): number {
        return calculateEndGameWatchmanPoints(this.scorecardTile);
    }

    /** Returns the player whose turn is active, or null before players are initialized. */
    get currentPlayer(): Player | null {
        return this.players[this.currentPlayerIndex] ?? null;
    }

    /** Returns the score event currently waiting to be presented. */
    get activeScoreEvent(): ScoreEvent | null {
        return this.scoreEvents[0] ?? null;
    }

    /** Places the starting tile and retains the tile catalog for deck setup. */
    constructor(
        private readonly baseTiles: TileDefinition[],
        readonly startingTile: TileDefinition,
        readonly selectedExpansionIds: ExpansionId[] = [],
        private readonly openingTiles: TileDefinition[] = [],
        private readonly openingEndChoice?: TileChoiceDefinition,
        private readonly towerTiles: TileDefinition[] = [],
        private readonly options: GameStateOptions = {},
    ) {
        this.placedTiles = [
            {
                tile: startingTile,
                x: 0,
                y: 0,
                rotation: 0,
                meeplePlacements: [],
            },
        ];
        const towerResult = resolveTowerPlacement({
            floorTokensRemaining: this.towerFloorTokensRemaining,
            towers: [],
            placedTile: this.placedTiles[0]!,
            selectedExpansionIds,
        });
        this.towerFloorTokensRemaining = towerResult.floorTokensRemaining;
        this.towers = towerResult.towers;
    }

    /** Returns the next undrawn tile, or null when the deck is empty. */
    get nextTile(): TileDefinition | null {
        return getNextTile(this.tileDeck, this.selectedNextTileChoice);
    }

    /** Returns the pending tile choice when the Dragon & Fairy river end is next. */
    get nextTileChoice(): TileChoiceDefinition | null {
        return getNextTileChoice(this.tileDeck, this.selectedNextTileChoice);
    }

    /** Selects a variant for the pending river-end piece. */
    chooseNextTileChoice(tileId: string): boolean {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') return false;

        const selectedChoice = selectTileChoice(this.tileDeck, this.selectedNextTileChoice, tileId);
        if (!selectedChoice) return false;

        this.selectedNextTileChoice = selectedChoice;
        this.rotation = 0;
        this.resolveDrawEffects();
        return true;
    }

    /** Reports whether the selected expansion rules permit a base feature type. */
    canPlaceMeepleOnFeatureType(featureType: FeatureType): boolean {
        return canPlaceMeepleOnFeatureType(this.selectedExpansionIds, featureType);
    }

    /** Checks whether at least one meeple type can be placed on a pending feature. */
    hasMeeplePlacementChoice(reference: MeeplePlacementTarget): boolean {
        const context = this.getMeeplePlacementContext(reference);
        return context !== null && context.options.primary.length > 0;
    }

    /** Returns every legal board target for the current Meeple placement action. */
    getMeeplePlacementTargets(): MeeplePlacementTarget[] {
        return this.getMeeplePlacementChoices().map(({ target }) => target);
    }

    /** Calculates all legal targets and their meeple options in one board traversal. */
    getMeeplePlacementChoices(): {
        target: MeeplePlacementTarget;
        options: MeeplePlacementOptions;
    }[] {
        const pendingTile = this.pendingMeepleTile;
        const currentPlayer = this.currentPlayer;
        if (
            this.gameOver ||
            this.turnAction.type !== 'place-meeple' ||
            this.turnAction.tileId !== pendingTile?.tile.id ||
            !pendingTile ||
            !currentPlayer
        ) {
            return [];
        }

        return calculateMeeplePlacementChoices({
            placedTiles: this.placedTiles,
            pendingTile,
            currentPlayer,
            selectedExpansionIds: this.selectedExpansionIds,
            reservedMeepleIds: this.pendingBuilderDoubleTurn?.meepleIds,
            towers: this.towers,
        });
    }

    /** Returns the valid absolute board directions for the pending dragon placement. */
    getDragonDirectionOptions(): Direction[] {
        return getDragonActionDirectionOptions({
            action: this.turnAction,
            placedTiles: this.placedTiles,
            pendingMeepleTile: this.pendingMeepleTile,
            dragon: this.dragon,
            pendingHeldDragonHoard: this.pendingHeldDragonHoard,
        });
    }

    /** Returns all board cells where the held dragon may be redeployed. */
    getHeldDragonHoardChoices(): { x: number; y: number }[] {
        if (this.turnAction.type !== 'redeploy-held-dragon') return [];
        return getAllDragonHoardCells(this.placedTiles);
    }

    /** Selects the hoard for a dragon currently held by a player. */
    chooseHeldDragonHoard(cellX: number, cellY: number): boolean {
        if (
            this.gameOver ||
            this.turnAction.type !== 'redeploy-held-dragon' ||
            this.turnAction.playerId !== this.currentPlayer?.id ||
            this.dragonPlayerId !== this.currentPlayer?.id ||
            !this.getHeldDragonHoardChoices().some(({ x, y }) => x === cellX && y === cellY)
        ) {
            return false;
        }

        this.pendingHeldDragonHoard = { cellX, cellY };
        return true;
    }

    /** Orients a hoard or sweep destination, triggering the next dragon action when needed. */
    placeDragon(direction: Direction): boolean {
        const pendingTile = this.pendingMeepleTile;
        if (this.gameOver) return false;
        if (!this.getDragonDirectionOptions().includes(direction)) return false;

        if (
            this.turnAction.type === 'place-dragon-hoard' &&
            this.turnAction.tileId === pendingTile?.tile.id &&
            pendingTile
        ) {
            const hoard = getDragonHoardLocation(pendingTile);
            if (!hoard) return false;

            this.dragon = { cellX: hoard.x, cellY: hoard.y, direction };
            this.dragonPlayerId = null;
            this.completeTurn();
            return true;
        }

        if (
            this.turnAction.type === 'redeploy-held-dragon' &&
            this.turnAction.playerId === this.currentPlayer?.id &&
            this.pendingHeldDragonHoard &&
            this.dragonPlayerId === this.currentPlayer?.id
        ) {
            this.dragon = { ...this.pendingHeldDragonHoard, direction };
            this.dragonPlayerId = null;
            this.pendingHeldDragonHoard = null;
            this.transitionTo({ type: 'draw-or-place-tile' });
            this.resolveDrawInterrupt(false);
            return true;
        }

        if (!this.dragon) return false;
        this.dragon = { ...this.dragon, direction };

        if (this.turnAction.type === 'orient-dragon' && this.turnAction.sweep === 'first') {
            if (!this.applyDragonSweep()) {
                this.transitionTo({ type: 'orient-dragon', sweep: 'second' });
            }
        } else if (this.turnAction.type === 'orient-dragon' && this.turnAction.sweep === 'second') {
            this.transitionTo({ type: 'draw-or-place-tile' });
            this.resolveDrawEffects();
        } else {
            return false;
        }

        return true;
    }

    /** Confirms a dragon-symbol draw and starts its first sweep. */
    confirmDragonSymbol(): boolean {
        if (
            this.gameOver ||
            this.turnAction.type !== 'confirm-dragon-symbol' ||
            this.turnAction.tileId !== this.nextTile?.id ||
            this.nextTile?.effect !== 'dragon' ||
            !this.dragon
        ) {
            return false;
        }

        if (!this.applyDragonSweep()) {
            this.transitionTo({ type: 'orient-dragon', sweep: 'first' });
        }
        return true;
    }

    /** Creates and shuffles the draw deck, then marks it ready. */
    initializeDeck(): void {
        this.tileDeck = createExpansionDeck(
            this.openingTiles,
            this.baseTiles,
            this.startingTile,
            this.openingEndChoice,
        );
        this.towerTileDeck = shuffleTiles(this.towerTiles);
        this.selectedNextTileChoice = null;
        this.deckReady = true;
        this.resolveDrawEffects();
    }

    /** Initializes numbered players and their starting sets of meeples. */
    initializePlayers(playerCount: number): void {
        this.players = initializePlayers(playerCount, this.selectedExpansionIds);
        this.currentPlayerIndex = 0;
    }

    /** Advances to the next player, wrapping to the first player after the last. */
    completeTurn(): void {
        const completedTileTurn = this.pendingMeepleTile !== null;
        this.pendingMeepleTile = null;
        if (this.players.length === 0) return;

        const completion = resolveTurnCompletion({
            completedTileTurn,
            tileDeckIsEmpty: this.tileDeck.length === 0,
            currentPlayerId: this.currentPlayer?.id ?? null,
            pendingBuilderPlayerId: this.pendingBuilderDoubleTurn?.playerId ?? null,
        });
        if (completion.type === 'end-game') {
            this.pendingBuilderDoubleTurn = null;
            this.builderDoubleTurnActive = false;
            this.resolveEndGameScoring();
        } else if (completion.type === 'builder-bonus') {
            this.transitionTo({
                type: 'confirm-builder-double-turn',
                playerId: completion.playerId,
            });
        } else {
            this.builderDoubleTurnActive = false;
            this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
            this.beginCurrentPlayerTurn();
        }
    }

    /** Confirms the builder double turn and starts its second tile placement. */
    confirmBuilderDoubleTurn(): boolean {
        if (
            this.gameOver ||
            this.turnAction.type !== 'confirm-builder-double-turn' ||
            this.turnAction.playerId !== this.pendingBuilderDoubleTurn?.playerId ||
            this.pendingBuilderDoubleTurn?.playerId !== this.currentPlayer?.id
        ) {
            return false;
        }

        this.pendingBuilderDoubleTurn = null;
        this.builderDoubleTurnActive = true;
        this.beginCurrentPlayerTurn();
        return true;
    }

    /** Acknowledges an automatic tower effect and continues to its next turn phase. */
    confirmTowerEffect(): boolean {
        const action = this.turnAction;
        if (
            this.gameOver ||
            action.type !== 'confirm-tower-effect' ||
            (action.kind === 'foundation'
                ? action.tileId !== this.pendingMeepleTile?.tile.id
                : action.tileId !== this.nextTile?.id)
        ) {
            return false;
        }

        if (action.kind === 'thief' && action.replaceDraw) {
            const tile = this.nextTile;
            if (!tile || typeof tile.effect !== 'object' || tile.effect.type !== 'thief') {
                return false;
            }

            this.scorecardTile = tile;
            this.tileDeck = this.tileDeck.slice(1);
            this.selectedNextTileChoice = null;
            this.rotation = 0;

            const towerTile = this.towerTileDeck[0];
            if (towerTile) {
                this.towerTileDeck = this.towerTileDeck.slice(1);
                this.tileDeck = [towerTile, ...this.tileDeck];
            }

            if (!this.nextTile) {
                this.resolveEndGameScoring();
                return true;
            }

            this.transitionTo({ type: 'draw-or-place-tile' });
            this.resolveDrawEffects();
        } else if (action.kind === 'foundation' && this.pendingMeepleTile) {
            this.transitionTo({ type: 'place-meeple', tileId: this.pendingMeepleTile.tile.id });
        } else if (this.scoreEvents[0]) {
            this.transitionTo({ type: 'resolve-score', eventId: this.scoreEvents[0].id });
        } else {
            this.transitionTo({ type: 'draw-or-place-tile' });
        }
        return true;
    }

    /** Returns the valid tower choices for the active thief floor selection. */
    getThiefTowerFloorTargets(): TowerState[] {
        if (this.turnAction.type !== 'select-thief-tower-floors') return [];
        const towerKeys = new Set(this.turnAction.towerKeys);
        return getThiefTowerFloorTargets({
            towers: this.towers,
            placedTiles: this.placedTiles,
        }).filter((tower) => towerKeys.has(getTowerKey(tower)));
    }

    /** Applies a validated thief floor selection and proceeds to Watchman resolution. */
    confirmThiefTowerFloorSelection(selectedTowerKeys: readonly string[]): boolean {
        const action = this.turnAction;
        const tile = this.nextTile;
        if (
            this.gameOver ||
            action.type !== 'select-thief-tower-floors' ||
            !tile ||
            action.tileId !== tile.id ||
            typeof tile.effect !== 'object' ||
            tile.effect.type !== 'thief' ||
            new Set(selectedTowerKeys).size !== selectedTowerKeys.length ||
            selectedTowerKeys.length !== action.floorsToAdd ||
            selectedTowerKeys.some((key) => !action.towerKeys.includes(key))
        ) {
            return false;
        }

        const floorResult = resolveThiefTowerFloors({
            floorTokensRemaining: this.towerFloorTokensRemaining,
            towers: this.towers,
            placedTiles: this.placedTiles,
            selectedTowerKeys,
        });
        this.towerFloorTokensRemaining = floorResult.floorTokensRemaining;
        this.towers = floorResult.towers;
        this.resolveThiefEffect(tile, tile.effect.watchmanPoints, floorResult.floorsAdded ?? 0);
        return true;
    }

    /** Places a meeple on a feature of the tile just placed. */
    placeMeeple(target: MeeplePlacementTarget, meepleTypes: MeepleType[]): boolean {
        const pendingTile = this.pendingMeepleTile;
        const context = this.getMeeplePlacement(target, meepleTypes);
        if (!pendingTile || !context) return false;
        const { selectedMeeples, target: validatedTarget } = context;
        const farmer = selectedMeeples.find(({ type }) => meepleDefinitions[type].canBePigFarmer);
        if (selectedMeeples.some(({ type }) => type === 'pig') && !farmer) return false;
        const feature = getTileFeatures(pendingTile.tile).find(
            ({ id }) => id === validatedTarget.featureId,
        );
        const placementStates = new Map(
            selectedMeeples.map(({ id, type }) => [
                id,
                getMeeplePlacementState(type, feature?.type ?? null),
            ]),
        );

        this.placedTiles = this.placedTiles.map((tile) =>
            tile.x === validatedTarget.tileX && tile.y === validatedTarget.tileY
                ? {
                      ...tile,
                      meeplePlacements: [
                          ...tile.meeplePlacements,
                          ...selectedMeeples.map(({ id, type }) => ({
                              meepleId: id,
                              featureId: validatedTarget.featureId,
                              cellX: validatedTarget.cellX,
                              cellY: validatedTarget.cellY,
                              ...(type === 'pig' ? { attachedMeepleId: farmer?.id } : {}),
                              ...(placementStates.get(id)?.state === 'lying'
                                  ? { state: 'lying' as const }
                                  : {}),
                          })),
                      ],
                  }
                : tile,
        );
        this.syncTowerMeepleOccupancy();

        this.resolveCompletedFeatureComponents(pendingTile);
        this.advanceTurn();
        return true;
    }

    /** Synchronizes tower watchman references with the authoritative board placements. */
    private syncTowerMeepleOccupancy(): void {
        this.towers = this.towers.map((tower) => {
            const placement = this.placedTiles
                .find((tile) => tile.x === tower.tileX && tile.y === tower.tileY)
                ?.meeplePlacements.find(
                    ({ featureId, cellX, cellY }) =>
                        featureId === tower.featureId &&
                        cellX === tower.cellX &&
                        cellY === tower.cellY,
                );
            return placement
                ? { ...tower, meepleId: placement.meepleId }
                : { ...tower, meepleId: undefined };
        });
    }

    /** Adds one shared floor token to an existing tower, up to a height of five. */
    addTowerFloor(tileX: number, tileY: number, featureId: string): boolean {
        if (this.gameOver || !this.selectedExpansionIds.includes('towers-and-thieves'))
            return false;

        const result = resolveTowerFloorAddition({
            floorTokensRemaining: this.towerFloorTokensRemaining,
            towers: this.towers,
            tileX,
            tileY,
            featureId,
        });
        const changed =
            result.floorTokensRemaining !== this.towerFloorTokensRemaining ||
            result.towers.some((tower, index) => tower.height !== this.towers[index]?.height);
        if (!changed) return false;

        this.towerFloorTokensRemaining = result.floorTokensRemaining;
        this.towers = result.towers;
        return true;
    }

    /** Returns available primary and additional meeple choices for a feature. */
    getMeeplePlacementOptions(target: MeeplePlacementTarget): MeeplePlacementOptions {
        const context = this.getMeeplePlacementContext(target);
        return context?.options ?? { primary: [], additional: [] };
    }

    /** Validates a requested meeple combination and resolves the meeples to place. */
    private getMeeplePlacement(target: MeeplePlacementTarget, meepleTypes: MeepleType[]) {
        const context = this.getMeeplePlacementContext(target);
        if (!context) return null;
        const selectedMeeples = resolveMeeplePlacement(
            meepleTypes,
            context.options,
            context.availableMeeples,
        );
        return selectedMeeples ? { selectedMeeples, target: context.target } : null;
    }

    /** Builds placement context after checking turn, feature, occupancy, and player state. */
    private getMeeplePlacementContext(target: MeeplePlacementTarget) {
        const pendingTile = this.pendingMeepleTile;
        const currentPlayer = this.currentPlayer;
        if (
            this.gameOver ||
            this.turnAction.type !== 'place-meeple' ||
            this.turnAction.tileId !== pendingTile?.tile.id ||
            !pendingTile ||
            !currentPlayer
        ) {
            return null;
        }

        const choices = this.getMeeplePlacementChoices();
        const choice = getMeeplePlacementChoice(target, choices);
        if (!choice) return null;

        const availableMeeples = getAvailableMeeplesForPlacement(
            currentPlayer,
            this.placedTiles,
            this.pendingBuilderDoubleTurn?.meepleIds,
        );

        return {
            availableMeeples,
            target: choice.target,
            options: choice.options,
        };
    }

    /** Ends the current turn without placing a meeple. */
    skipMeeple(): void {
        const pendingTile = this.pendingMeepleTile;
        if (this.gameOver || this.turnAction.type !== 'place-meeple' || !pendingTile) {
            return;
        }
        this.resolveCompletedFeatureComponents(pendingTile);
        this.advanceTurn();
    }

    /** Returns surviving scoring followers owned by the active player. */
    getFairyPlacementTargets(): FairyPlacementTarget[] {
        return this.pendingFairyDecision
            ? getFairyPlacementTargets(this.currentPlayer, this.placedTiles)
            : [];
    }

    /** Assigns the fairy to a surviving follower owned by the active player. */
    placeFairy(meepleId: string): boolean {
        if (
            this.gameOver ||
            this.turnAction.type !== 'place-fairy' ||
            !this.turnAction.meepleIds.includes(meepleId) ||
            !this.getFairyPlacementTargets().some((target) => target.meepleId === meepleId)
        ) {
            return false;
        }

        this.fairyMeepleId = meepleId;
        this.pendingFairyDecision = false;
        this.advanceTurn();
        return true;
    }

    /** Continues the turn without assigning the available fairy. */
    skipFairy(): void {
        if (this.gameOver || this.turnAction.type !== 'place-fairy') return;
        this.pendingFairyDecision = false;
        this.advanceTurn();
    }

    /** Resolves one pig's optional farmer return, then advances when the queue is empty. */
    resolvePigDecision(returnFarmer: boolean): boolean {
        if (this.gameOver || this.turnAction.type !== 'resolve-pig') return false;
        const result = resolvePigDecisionQueue({
            pendingPigDecisions: this.pendingPigDecisions,
            decisionId: this.turnAction.decisionId,
            returnFarmer,
            placedTiles: this.placedTiles,
        });
        if (!result?.valid) return false;

        this.placedTiles = result.placedTiles;
        this.pendingPigDecisions = result.pendingPigDecisions;

        if (this.pendingPigDecisions.length > 0) {
            this.transitionTo({
                type: 'resolve-pig',
                decisionId: this.pendingPigDecisions[0]!.pigMeepleId,
            });
        } else {
            this.advanceTurn();
        }
        return true;
    }

    /** Presents the next score event, or advances once the queue is exhausted. */
    continueScoring(): boolean {
        if (this.gameOver || this.turnAction.type !== 'resolve-score') return false;
        if (this.scoreEvents[0]?.id !== this.turnAction.eventId) return false;

        this.scoreEvents = this.scoreEvents.slice(1);
        this.continueAfterScoring();
        return true;
    }

    /** Finishes score presentation without changing the already-applied game result. */
    finishScoring(): boolean {
        if (this.gameOver || this.turnAction.type !== 'resolve-score') return false;
        if (this.scoreEvents[0]?.id !== this.turnAction.eventId) return false;

        this.scoreEvents = [];
        this.continueAfterScoring();
        return true;
    }

    /** Continues either an ordinary post-placement score or a pre-placement thief interrupt. */
    private continueAfterScoring(): void {
        const continuation = getScoringQueueContinuation(
            this.scoreEvents,
            this.pendingMeepleTile,
            this.endGameScoringResolved,
        );
        if (continuation.type === 'resolve-score') {
            this.transitionTo({
                type: 'resolve-score',
                eventId: continuation.eventId,
            });
        } else if (continuation.type === 'advance') {
            this.advanceTurn();
        } else {
            this.transitionTo({ type: 'draw-or-place-tile' });
        }
    }

    /** Counts available meeples by type for the supplied player. */
    getAvailableMeepleCounts(player: Player): { type: MeepleType; count: number }[] {
        const counts = getAvailableMeepleCounts(player, this.getDisplayPlacedTiles());
        const reservedMeepleIds = new Set(this.pendingBuilderDoubleTurn?.meepleIds ?? []);
        const reservedBuilders = player.meeples.filter(
            ({ id, type }) => type === 'builder' && reservedMeepleIds.has(id),
        ).length;

        return counts.map((count) =>
            count.type === 'builder'
                ? { ...count, count: Math.max(0, count.count - reservedBuilders) }
                : count,
        );
    }

    /** Rotates the next tile by 90 degrees. */
    rotateTile(direction: 'clockwise' | 'anticlockwise' = 'clockwise'): void {
        this.rotation = this.rotation + (direction === 'clockwise' ? 90 : -90);
    }

    /** Places the next tile, advances the deck, and begins meeple placement. */
    placeNextTile(x: number, y: number): PlacementResult {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') {
            return { placed: false };
        }

        const nextTile = this.nextTile;
        if (!nextTile) return { placed: false };

        const result = placeTile(
            {
                tile: nextTile,
                x,
                y,
                rotation: this.rotation,
            },
            this.placedTiles,
        );

        if (!result.placed || !result.placedTile) return result;

        this.placedTiles = [...this.placedTiles, result.placedTile];
        const towerResult = resolveTowerPlacement({
            floorTokensRemaining: this.towerFloorTokensRemaining,
            towers: this.towers,
            placedTile: result.placedTile,
            selectedExpansionIds: this.selectedExpansionIds,
        });
        this.towerFloorTokensRemaining = towerResult.floorTokensRemaining;
        this.towers = towerResult.towers;
        let towerEffect: { kind: 'foundation' | 'thief'; floorsAdded: number } | undefined;
        if (
            this.selectedExpansionIds.includes('towers-and-thieves') &&
            getTileFeatures(result.placedTile.tile).some(({ type }) => type === 'tower')
        ) {
            towerEffect = {
                kind: 'foundation',
                floorsAdded: towerResult.floorsAdded ?? 0,
            };
        }
        this.queueTriggeredBuilderDoubleTurn(result.placedTile);
        this.removePlacedTileFromDeck();
        this.selectedNextTileChoice = null;
        this.rotation = 0;
        this.pendingMeepleTile = result.placedTile;
        this.transitionTo(
            towerEffect
                ? {
                      type: 'confirm-tower-effect',
                      tileId: result.placedTile.tile.id,
                      ...towerEffect,
                  }
                : { type: 'place-meeple', tileId: result.placedTile.tile.id },
        );

        return result;
    }

    /** Queues a double turn when a builder's connected feature is extended. */
    private queueTriggeredBuilderDoubleTurn(placedTile: PlacedTile): void {
        const result = resolveTriggeredBuilderDoubleTurn(
            this.currentPlayer,
            this.placedTiles,
            placedTile,
        );
        if (!result) return;

        this.placedTiles = result.placedTiles;
        this.pendingBuilderDoubleTurn = result.pending;
    }

    /** Resolves the single highest-priority draw interrupt. */
    private resolveDrawInterrupt(includeDragonSymbols = true): void {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') {
            return;
        }

        const interrupt = resolveTurnInterrupt({
            phase: 'draw',
            nextTile: this.nextTile,
            dragonIsPlaced: this.dragon !== null,
            heldDragonPlayerId: this.dragonPlayerId,
            currentPlayerId: this.currentPlayer?.id ?? null,
            includeDragonSymbols,
        });
        if (!interrupt) return;

        if (interrupt.kind === 'turn-action') {
            this.transitionTo(interrupt.action);
            return;
        }

        const floorResult = resolveThiefTowerFloors({
            floorTokensRemaining: this.towerFloorTokensRemaining,
            towers: this.towers,
            placedTiles: this.placedTiles,
        });
        if (floorResult.requiresSelection) {
            const towerTargets = getThiefTowerFloorTargets({
                towers: this.towers,
                placedTiles: this.placedTiles,
            });
            this.transitionTo({
                type: 'select-thief-tower-floors',
                tileId: interrupt.tile.id,
                floorsToAdd: this.towerFloorTokensRemaining,
                towerKeys: towerTargets.map(getTowerKey),
            });
            return;
        }
        this.towerFloorTokensRemaining = floorResult.floorTokensRemaining;
        this.towers = floorResult.towers;
        this.resolveThiefEffect(
            interrupt.tile,
            interrupt.watchmanPoints,
            floorResult.floorsAdded ?? 0,
        );
    }

    /** Resolves draw-time effects explicitly; primarily used by specialized game modes. */
    resolveDrawEffects(): void {
        this.resolveDrawInterrupt();
    }

    /** Completes Watchman scoring and queues the thief effect acknowledgement. */
    private resolveThiefEffect(
        tile: TileDefinition,
        watchmanPoints: number,
        floorsAdded: number,
    ): void {
        if (!hasTowerWatchmen({ towers: this.towers, placedTiles: this.placedTiles })) {
            this.transitionTo({
                type: 'confirm-tower-effect',
                tileId: tile.id,
                kind: 'thief',
                floorsAdded,
                replaceDraw: true,
            });
            return;
        }

        const beforeScores = new Map(
            this.players.map(({ id, score: playerScore }) => [id, playerScore]),
        );
        const beforeMeepleIds = new Set(
            this.placedTiles.flatMap(({ meeplePlacements }) =>
                meeplePlacements.map(({ meepleId }) => meepleId),
            ),
        );
        const beforeMeeplePlacements = getMeeplePlacementSnapshots(this.placedTiles);
        const scorecardWatchmanPoints =
            this.scorecardTile && typeof this.scorecardTile.effect === 'object'
                ? this.scorecardTile.effect.watchmanPoints
                : 0;
        const watchmanResult = resolveThiefWatchmen({
            players: this.players,
            placedTiles: this.placedTiles,
            towers: this.towers,
            watchmanPoints: watchmanPoints + scorecardWatchmanPoints,
            fairyMeepleId: this.fairyMeepleId,
        });
        const scoreEvent = createScoreEvent({
            id: `thief-${this.scoreEvents.length}`,
            kind: 'thief',
            label: 'Watchtower scoring',
            componentCells: watchmanResult.scoredTowerCells,
            players: watchmanResult.players,
            placedTiles: watchmanResult.placedTiles,
            beforeScores,
            beforeMeepleIds,
            beforeMeeplePlacements,
        });

        this.players = watchmanResult.players;
        this.placedTiles = watchmanResult.placedTiles;
        this.towers = watchmanResult.towers;
        this.fairyMeepleId = watchmanResult.fairyMeepleId;
        this.scorecardTile = null;
        if (scoreEvent) this.scoreEvents = [...this.scoreEvents, scoreEvent];
        this.transitionTo({
            type: 'confirm-tower-effect',
            tileId: tile.id,
            kind: 'thief',
            floorsAdded,
            replaceDraw: false,
        });
    }

    /** Scores and returns meeples from features completed by the pending tile. */
    private resolveCompletedFeatureComponents(placedTile: PlacedTile): void {
        const result = resolvePostPlacementScoring({
            players: this.players,
            placedTiles: this.placedTiles,
            placedTile,
            currentPlayerId: this.currentPlayer?.id ?? null,
            selectedExpansionIds: this.selectedExpansionIds,
            fairyMeepleId: this.fairyMeepleId,
            scoreEventCount: this.scoreEvents.length,
        });
        this.players = result.players;
        this.placedTiles = result.placedTiles;
        this.syncTowerMeepleOccupancy();
        this.scoreEvents = [...this.scoreEvents, ...result.scoreEvents];
        this.pendingPigDecisions = result.pendingPigDecisions;
        this.fairyMeepleId = result.fairyMeepleId;
        this.pendingFairyDecision = result.pendingFairyDecision;
    }

    /** Advances to the next blocking action or completes the current turn. */
    private advanceTurn(): void {
        const fairyTargetMeepleIds = this.getFairyPlacementTargets().map(
            ({ meepleId }) => meepleId,
        );
        const interrupt = resolveTurnInterrupt({
            phase: 'post-placement',
            scoreEvents: this.scoreEvents,
            endGameScoringResolved: this.endGameScoringResolved,
            pendingPigDecisions: this.pendingPigDecisions,
            pendingFairyDecision: this.pendingFairyDecision,
            fairyTargetMeepleIds,
            pendingMeepleTile: this.pendingMeepleTile,
        });
        if (interrupt?.kind === 'turn-action' && interrupt.action.type === 'game-over') {
            this.pendingMeepleTile = null;
            this.gameOver = true;
            this.transitionTo(interrupt.action);
        } else if (interrupt?.kind === 'turn-action') {
            this.transitionTo(interrupt.action);
        } else {
            this.pendingFairyDecision = false;
            this.completeTurn();
        }
    }

    /** Calculates final scores once and queues the result for presentation. */
    private resolveEndGameScoring(): void {
        if (this.gameOver || this.endGameScoringResolved) return;

        if (!this.endGameScoringEnabled()) {
            this.endGameScoringResolved = true;
            this.advanceTurn();
            return;
        }

        const result = resolveFinalScoring({
            players: this.players,
            placedTiles: this.placedTiles,
            selectedExpansionIds: this.selectedExpansionIds,
            fairyMeepleId: this.fairyMeepleId,
            towers: this.towers,
            scorecardTile: this.scorecardTile,
            scoreEventCount: this.scoreEvents.length,
        });
        this.players = result.players;
        this.fairyMeepleId = null;
        this.placedTiles = result.placedTiles;
        this.towers = result.towers;
        this.pendingMeepleTile = null;
        this.pendingHeldDragonHoard = null;
        this.pendingBuilderDoubleTurn = null;
        this.builderDoubleTurnActive = false;
        this.endGameScoringResolved = true;
        if (result.scoreEvent) this.scoreEvents = [...this.scoreEvents, result.scoreEvent];
        this.advanceTurn();
    }

    private removePlacedTileFromDeck(): void {
        this.tileDeck = removePlacedDeckEntry(this.tileDeck, this.options.repeatDrawDeck ?? false);
    }

    private endGameScoringEnabled(): boolean {
        return this.options.enableEndGameScoring !== false;
    }

    /** Applies shared turn-start interrupts for ordinary and builder turns. */
    private beginCurrentPlayerTurn(): void {
        const interrupt = resolveTurnInterrupt({
            phase: 'turn-start',
            currentPlayerId: this.currentPlayer?.id ?? null,
            dragonPlayerId: this.dragonPlayerId,
            nextTile: this.nextTile,
            dragonIsPlaced: this.dragon !== null,
        });
        if (interrupt?.kind !== 'turn-action') return;
        const action = interrupt.action;
        if (action.type === 'redeploy-held-dragon') {
            this.pendingHeldDragonHoard = null;
        }
        this.transitionTo(action);
        if (action.type === 'draw-or-place-tile') {
            this.resolveDrawInterrupt();
        }
    }

    /** Sweeps once and transfers an off-board dragon to the fairy owner when interrupted. */
    private applyDragonSweep(): boolean {
        if (!this.dragon) return false;
        const result = resolveDragonSweep({
            placedTiles: this.placedTiles,
            dragon: this.dragon,
            fairyMeepleId: this.fairyMeepleId,
            players: this.players,
        });
        this.placedTiles = result.placedTiles;
        this.syncTowerMeepleOccupancy();
        this.dragon = result.dragon;
        if (!result.fairyInterrupted || !result.dragonPlayerId) return false;

        this.dragonPlayerId = result.dragonPlayerId;
        this.pendingHeldDragonHoard = null;
        this.transitionTo({ type: 'draw-or-place-tile' });
        this.resolveDrawInterrupt();
        return true;
    }

    /** Centralizes all blocking-action transitions made by the turn state. */
    protected transitionTo(action: TurnAction): void {
        const context = {
            currentPlayerId: this.currentPlayer?.id ?? null,
            nextTileId: this.nextTile?.id ?? null,
            pendingMeepleTileId: this.pendingMeepleTile?.tile.id ?? null,
            pendingBuilderPlayerId: this.pendingBuilderDoubleTurn?.playerId ?? null,
            scoreEventIds: this.scoreEvents.map(({ id }) => id),
            pigDecisionIds: this.pendingPigDecisions.map(({ pigMeepleId }) => pigMeepleId),
            fairyTargetMeepleIds: this.getFairyPlacementTargets().map(({ meepleId }) => meepleId),
        };
        if (
            !isValidTurnTransition(this.currentTurnAction, action) ||
            !isValidTurnActionPayload(action, context)
        ) {
            throw new Error(
                `Invalid turn transition: ${this.currentTurnAction.type} -> ${action.type}`,
            );
        }
        this.currentTurnAction = action;
    }

    /** Shows score-event meeples until their removal is confirmed by the player. */
    getDisplayPlacedTiles(): PlacedTile[] {
        return getDisplayPlacedTiles(this.placedTiles, this.scoreEvents);
    }
}
