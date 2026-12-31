import type {
    DragonState,
    ExpansionId,
    FairyPlacementTarget,
    PlacementResult,
    PlayAreaState,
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
import { shuffleTiles } from '#lib/game/deck.ts';
import type { Player } from '#lib/types/player.ts';
import type {
    MeeplePlacementOptions,
    MeepleType,
    PendingEnclosureDecision,
    PendingMessengerDecision,
    PendingPigDecision,
} from '#lib/types/meeple.ts';
import { getDisplayPlacedTiles } from '#lib/game/scorePresentation.ts';
import { type MayorReplacementTarget } from '#lib/game/mayor.ts';
import { type ScarecrowResolution } from '#lib/game/scarecrow.ts';
import { isValidTurnTransition, isValidTurnActionPayload } from '#lib/state/turnProgression.ts';
import { TurnLifecycle } from '#lib/state/turnLifecycle.ts';
import { DrawPhaseCoordinator } from '#lib/state/drawPhaseCoordinator.ts';
import { isRiverBuildingPhase, removePlacedDeckEntry } from '#lib/state/deckState.ts';
import { resolveTowerPlacement } from '#lib/game/tower.ts';
import { TOWER_FLOOR_LIMIT } from '#lib/game/config.ts';
import { DeckManager } from '#lib/state/deckManager.svelte.ts';
import { TowerThiefManager } from '#lib/state/towerThiefManager.svelte.ts';
import { DragonFairyManager } from '#lib/state/dragonFairyManager.svelte.ts';
import { EnclosureManager } from '#lib/state/enclosureManager.svelte.ts';
import { MeepleManager } from '#lib/state/meepleManager.svelte.ts';
import { PostPlacementManager } from '#lib/state/postPlacementManager.svelte.ts';
import { ScoringPresentationManager } from '#lib/state/scoringPresentationManager.svelte.ts';
import { TilePlacementManager } from '#lib/state/tilePlacementManager.svelte.ts';
import { SetupService } from '#lib/state/setupService.ts';
import { PlayerManager } from '#lib/state/playerManager.ts';

export class GameState {
    tileDeck = $state<TileDeckEntry[]>([]);
    towerTileDeck = $state<TileDefinition[]>([]);
    playArea = $state<PlayAreaState>({
        dragon: { type: 'play-area' },
        fairy: { type: 'play-area' },
        towerFloorTokensRemaining: TOWER_FLOOR_LIMIT,
        stolenTile: null,
    });
    deckReady = $state(false);
    placedTiles = $state<PlacedTile[]>([]);
    towers = $state<TowerState[]>([]);
    rotation = $state(0);
    players = $state<Player[]>([]);
    currentPlayerIndex = $state(0);
    private currentTurnAction = $state<TurnAction>({ type: 'draw-or-place-tile' });
    pendingMeepleTile = $state<PlacedTile | null>(null);
    pendingFairyDecision = $state(false);
    pendingHeldDragonHoard = $state<{ cellX: number; cellY: number } | null>(null);
    pendingMessengerDecisions = $state<PendingMessengerDecision[]>([]);
    pendingPigDecisions = $state<PendingPigDecision[]>([]);
    pendingEnclosureDecisions = $state<PendingEnclosureDecision[]>([]);
    pendingBuilderDoubleTurn = $state<{ playerId: string; meepleIds: string[] } | null>(null);
    builderDoubleTurnActive = $state(false);
    scoreEvents = $state<ScoreEvent[]>([]);
    gameOver = $state(false);
    endGameScoringResolved = false;
    endGameTownHallPlacementActive = $state(false);
    private readonly turnLifecycle = new TurnLifecycle(this);
    private readonly drawPhaseCoordinator = new DrawPhaseCoordinator(this);
    private readonly deckManager = new DeckManager(this);
    private readonly towerThiefManager = new TowerThiefManager(this);
    private readonly dragonFairyManager = new DragonFairyManager(this);
    private readonly enclosureManager = new EnclosureManager(this);
    private readonly meepleManager = new MeepleManager(this, this.enclosureManager);
    private readonly postPlacementManager = new PostPlacementManager(this);
    private readonly scoringPresentationManager = new ScoringPresentationManager(this);
    private readonly setupService = new SetupService();
    private readonly playerManager = new PlayerManager(this);
    private readonly tilePlacementManager = new TilePlacementManager(this, this.enclosureManager);

    /** Returns the exact blocking action that the UI may currently resolve. */
    get turnAction(): TurnAction {
        return this.currentTurnAction;
    }

    /** Returns the Dragon's board position, or null while it is in the play area or held. */
    get dragon(): DragonState | null {
        return this.playArea.dragon.type === 'board' ? this.playArea.dragon.state : null;
    }

    set dragon(state: DragonState | null) {
        this.playArea.dragon = state === null ? { type: 'play-area' } : { type: 'board', state };
    }

    /** Returns the player holding the Dragon, or null when it is elsewhere. */
    get dragonPlayerId(): string | null {
        return this.playArea.dragon.type === 'held-by-player'
            ? this.playArea.dragon.playerId
            : null;
    }

    set dragonPlayerId(playerId: string | null) {
        if (playerId) {
            this.playArea.dragon = { type: 'held-by-player', playerId };
        } else if (this.playArea.dragon.type === 'held-by-player') {
            this.playArea.dragon = { type: 'play-area' };
        }
    }

    /** Returns the Meeple carrying the Fairy, or null when the Fairy is available. */
    get fairyMeepleId(): string | null {
        return this.playArea.fairy.type === 'carried-by-meeple'
            ? this.playArea.fairy.meepleId
            : null;
    }

    set fairyMeepleId(meepleId: string | null) {
        this.playArea.fairy =
            meepleId === null ? { type: 'play-area' } : { type: 'carried-by-meeple', meepleId };
    }

    get towerFloorTokensRemaining(): number {
        return this.playArea.towerFloorTokensRemaining;
    }

    set towerFloorTokensRemaining(count: number) {
        this.playArea.towerFloorTokensRemaining = count;
    }

    get scorecardTile(): TileDefinition | null {
        return this.playArea.stolenTile;
    }

    set scorecardTile(tile: TileDefinition | null) {
        this.playArea.stolenTile = tile;
    }

    /** Returns the end-game points awarded for each remaining Watchman. */
    get endGameWatchmanPoints(): number {
        return this.towerThiefManager.endGameWatchmanPoints;
    }

    /** Returns the expansion's player-owned town hall tile, if configured. */
    get townHallTile(): TileDefinition | null {
        return this.options.townHallTile ?? null;
    }

    get repeatDrawDeck(): boolean {
        return this.options.repeatDrawDeck ?? false;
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
        this.setupService.validateExpansionIds(selectedExpansionIds);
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
        return this.deckManager.nextTile;
    }

    /** Returns the pending tile choice when the Dragon & Fairy river end is next. */
    get nextTileChoice(): TileChoiceDefinition | null {
        return this.deckManager.nextTileChoice;
    }

    /** Selects a variant for the pending river-end piece. */
    chooseNextTileChoice(tileId: string): boolean {
        return this.deckManager.chooseNextTileChoice(tileId);
    }

    /** Selects the ordinary draw or the active player's Town Hall for this turn. */
    chooseTileSource(source: 'draw' | 'townHall'): boolean {
        return this.deckManager.chooseSource(source);
    }

    /** Reports whether the selected expansion rules permit a base feature type. */
    canPlaceMeepleOnFeatureType(featureType: FeatureType): boolean {
        return this.meepleManager.canPlaceFeature(featureType);
    }

    /** Checks whether at least one meeple type can be placed on a pending feature. */
    hasMeeplePlacementChoice(reference: MeeplePlacementTarget): boolean {
        return this.meepleManager.hasChoice(reference);
    }

    /** Returns every legal board target for the current Meeple placement action. */
    getMeeplePlacementTargets(): MeeplePlacementTarget[] {
        return this.meepleManager.getTargets();
    }

    /** Calculates all legal targets and their meeple options in one board traversal. */
    getMeeplePlacementChoices(): {
        target: MeeplePlacementTarget;
        options: MeeplePlacementOptions;
    }[] {
        return this.meepleManager.getChoices();
    }

    /** Returns the valid absolute board directions for the pending dragon placement. */
    getDragonDirectionOptions(): Direction[] {
        return this.dragonFairyManager.getDragonDirectionOptions();
    }

    /** Returns all board cells where the held dragon may be redeployed. */
    getHeldDragonHoardChoices(): { x: number; y: number }[] {
        return this.dragonFairyManager.getHeldHoardChoices();
    }

    /** Selects the hoard for a dragon currently held by a player. */
    chooseHeldDragonHoard(cellX: number, cellY: number): boolean {
        return this.dragonFairyManager.chooseHeldHoard(cellX, cellY);
    }

    /** Orients a hoard or sweep destination, triggering the next dragon action when needed. */
    placeDragon(direction: Direction): boolean {
        return this.dragonFairyManager.placeDragon(direction);
    }

    /** Confirms a dragon-symbol draw and starts its first sweep. */
    confirmDragonSymbol(): boolean {
        return this.dragonFairyManager.confirmSymbol();
    }

    /** Creates and shuffles the draw deck, then marks it ready. */
    initializeDeck(): void {
        this.deckManager.initialize(
            this.openingTiles,
            this.baseTiles,
            this.startingTile,
            this.openingEndChoice,
        );
        this.towerTileDeck = shuffleTiles(this.towerTiles);
        this.deckReady = true;
        this.beginCurrentPlayerTurn();
    }

    /** Initializes numbered players and their starting sets of meeples. */
    initializePlayers(playerCount: number): void {
        this.setupService.validatePlayerCount(playerCount);
        this.playerManager.initialize(playerCount, this.selectedExpansionIds);
    }

    /** Advances to the next player, wrapping to the first player after the last. */
    completeTurn(): void {
        this.turnLifecycle.completeTurn();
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
            this.deckManager.selectedChoice = null;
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
            if (!this.enclosureManager.continue()) {
                this.transitionTo({ type: 'place-meeple', tileId: this.pendingMeepleTile.tile.id });
            }
        } else if (this.scoreEvents[0]) {
            this.transitionTo({ type: 'resolve-score', eventId: this.scoreEvents[0].id });
        } else {
            this.transitionTo({ type: 'draw-or-place-tile' });
        }
        return true;
    }

    /** Returns the valid tower choices for the active thief floor selection. */
    getThiefTowerFloorTargets(): TowerState[] {
        return this.towerThiefManager.getThiefTargets();
    }

    /** Applies a validated thief floor selection and proceeds to Watchman resolution. */
    confirmThiefTowerFloorSelection(selectedTowerKeys: readonly string[]): boolean {
        return this.towerThiefManager.confirmThiefSelection(selectedTowerKeys);
    }

    /** Places a meeple on a feature of the tile just placed. */
    placeMeeple(target: MeeplePlacementTarget, meepleTypes: MeepleType[]): boolean {
        return this.meepleManager.place(target, meepleTypes);
    }

    /** Synchronizes tower watchman references with the authoritative board placements. */
    syncTowerMeepleOccupancy(): void {
        this.towerThiefManager.syncMeepleOccupancy();
    }

    /** Adds one shared floor token to an existing tower, up to a height of five. */
    addTowerFloor(tileX: number, tileY: number, featureId: string): boolean {
        if (this.gameOver || !this.selectedExpansionIds.includes('towers-and-thieves'))
            return false;
        return this.towerThiefManager.addFloor(tileX, tileY, featureId);
    }

    /** Returns available primary and additional meeple choices for a feature. */
    getMeeplePlacementOptions(target: MeeplePlacementTarget): MeeplePlacementOptions {
        return this.meepleManager.getOptions(target);
    }

    /** Validates a requested meeple combination and resolves the meeples to place. */
    /** Ends the current turn without placing a meeple. */
    skipMeeple(): void {
        this.meepleManager.skip();
    }

    /** Lists the legal regular Meeples for the active Mayor interrupt. */
    getMayorReplacementTargets(): MayorReplacementTarget[] {
        return this.enclosureManager.getMayorTargets();
    }

    /** Replaces one opponent regular Meeple and continues through the Mayor queue. */
    resolveMayorReplacement(targetMeepleId: string): boolean {
        return this.enclosureManager.resolveMayor(targetMeepleId);
    }

    /** Declines the current Mayor replacement and continues through the queue. */
    skipMayorReplacement(): boolean {
        return this.enclosureManager.skipMayor();
    }

    /** Resolves the active Scarecrow choice and continues the shared enclosure queue. */
    resolveScarecrow(resolution: ScarecrowResolution): boolean {
        return this.enclosureManager.resolveScarecrow(resolution);
    }

    /** Returns surviving scoring followers owned by the active player. */
    getFairyPlacementTargets(): FairyPlacementTarget[] {
        return this.dragonFairyManager.getFairyTargets();
    }

    /** Assigns the fairy to a surviving follower owned by the active player. */
    placeFairy(meepleId: string): boolean {
        return this.dragonFairyManager.placeFairy(meepleId);
    }

    /** Continues the turn without assigning the available fairy. */
    skipFairy(): void {
        this.dragonFairyManager.skipFairy();
    }

    /** Resolves one pig's optional farmer return, then advances when the queue is empty. */
    resolvePigDecision(returnFarmer: boolean): boolean {
        return this.postPlacementManager.resolvePig(returnFarmer);
    }

    /** Resolves the active Messenger decision by returning it or moving it to a target. */
    resolveMessenger(targetKey: string | null): boolean {
        return this.postPlacementManager.resolveMessenger(targetKey);
    }

    /** Presents the next score event, or advances once the queue is exhausted. */
    continueScoring(): boolean {
        return this.scoringPresentationManager.continue();
    }

    /** Finishes score presentation without changing the already-applied game result. */
    finishScoring(): boolean {
        return this.scoringPresentationManager.finish();
    }

    /** Counts available meeples by type for the supplied player. */
    getAvailableMeepleCounts(player: Player): { type: MeepleType; count: number }[] {
        return this.playerManager.getAvailableCounts(
            player,
            this.getDisplayPlacedTiles(),
            this.pendingBuilderDoubleTurn?.meepleIds,
        );
    }

    /** Rotates the next tile by 90 degrees. */
    rotateTile(direction: 'clockwise' | 'anticlockwise' = 'clockwise'): void {
        this.rotation = this.rotation + (direction === 'clockwise' ? 90 : -90);
    }

    /** Places the next tile, advances the deck, and begins meeple placement. */
    placeNextTile(x: number, y: number): PlacementResult {
        const result = this.tilePlacementManager.place(x, y);
        if (result.placed) this.deckManager.selectedChoice = null;
        return result;
    }

    /** Resolves the single highest-priority draw interrupt. */
    resolveDrawInterrupt(includeDragonSymbols = true): void {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') {
            return;
        }
        if (this.deckManager.skipInvalidPlacement(includeDragonSymbols)) return;
        this.drawPhaseCoordinator.resolve(includeDragonSymbols);
    }

    /** Resolves draw-time effects explicitly; primarily used by specialized game modes. */
    resolveDrawEffects(): void {
        this.resolveDrawInterrupt();
    }

    /** Completes Watchman scoring and queues the thief effect acknowledgement. */
    resolveThiefEffect(tile: TileDefinition, watchmanPoints: number, floorsAdded: number): void {
        this.towerThiefManager.resolveThiefEffect(tile, watchmanPoints, floorsAdded);
    }

    /** Scores and returns meeples from features completed by the pending tile. */
    resolveCompletedFeatureComponents(placedTile: PlacedTile): void {
        this.postPlacementManager.resolveCompletedFeatures(placedTile);
    }

    /** Advances to the next blocking action or completes the current turn. */
    advanceTurn(): void {
        this.turnLifecycle.advanceTurn();
    }

    /** Calculates final scores once and queues the result for presentation. */
    resolveEndGameScoring(): void {
        this.turnLifecycle.resolveEndGameScoring();
    }

    removePlacedTileFromDeck(): void {
        this.tileDeck = removePlacedDeckEntry(this.tileDeck, this.options.repeatDrawDeck ?? false);
    }

    isEndGameScoringEnabled(): boolean {
        return this.options.enableEndGameScoring !== false;
    }

    /** Applies shared turn-start interrupts for ordinary and builder turns. */
    private beginCurrentPlayerTurn(): void {
        this.turnLifecycle.beginCurrentPlayerTurn();
    }

    /** Clears a completed turn's source selection before the next turn starts. */
    clearTileSource(): void {
        this.deckManager.clearSource();
        this.rotation = 0;
    }

    /** Sweeps once and transfers an off-board dragon to the fairy owner when interrupted. */
    private applyDragonSweep(): boolean {
        return this.dragonFairyManager.applySweep();
    }

    /** Centralizes all blocking-action transitions made by the turn state. */
    transitionTo(action: TurnAction): void {
        const enclosureDecision = this.pendingEnclosureDecisions[0] ?? null;
        const mayorDecision = enclosureDecision?.type === 'mayor' ? enclosureDecision : null;
        const scarecrowDecision =
            enclosureDecision?.type === 'scarecrow' ? enclosureDecision : null;
        const messengerDecision = this.pendingMessengerDecisions[0] ?? null;
        const context = {
            currentPlayerId: this.currentPlayer?.id ?? null,
            nextTileId: this.nextTile?.id ?? null,
            pendingMeepleTileId: this.pendingMeepleTile?.tile.id ?? null,
            pendingBuilderPlayerId: this.pendingBuilderDoubleTurn?.playerId ?? null,
            townHallAvailable:
                this.currentPlayer?.townHallAvailable === true &&
                this.selectedExpansionIds.includes('messengers-and-mayors') &&
                this.townHallTile !== null &&
                !isRiverBuildingPhase(this.tileDeck),
            scoreEventIds: this.scoreEvents.map(({ id }) => id),
            messengerDecision,
            pigDecisionIds: this.pendingPigDecisions.map(({ pigMeepleId }) => pigMeepleId),
            fairyTargetMeepleIds: this.getFairyPlacementTargets().map(({ meepleId }) => meepleId),
            mayorDecision,
            mayorCandidateMeepleIds: mayorDecision
                ? this.enclosureManager
                      .getMayorTargetsWithoutAction(mayorDecision)
                      .map(({ meepleId }) => meepleId)
                : [],
            scarecrowDecision,
            scarecrowCanReplace: scarecrowDecision
                ? this.enclosureManager.hasAvailableRegular(scarecrowDecision.playerId)
                : false,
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

    /** Starts tile source selection, or resumes a draw that was already selected. */
    beginTilePlacement(includeDragonSymbols = true): void {
        this.deckManager.beginTilePlacement(includeDragonSymbols);
    }

    /** Shows score-event meeples until their removal is confirmed by the player. */
    getDisplayPlacedTiles(): PlacedTile[] {
        return getDisplayPlacedTiles(this.placedTiles, this.scoreEvents);
    }
}
