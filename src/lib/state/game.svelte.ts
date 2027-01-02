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
    GameSnapshot,
} from '#lib/types/game.ts';
import {
    type PlacedTile,
    type TileChoiceDefinition,
    type TileDeckEntry,
    type TileDefinition,
    type FeatureType,
    type Direction,
    type MeeplePlacementTarget,
    type MeeplePlacement,
} from '#lib/types/tiles.ts';
import { shuffleTiles } from '#lib/game/deck.ts';
import {
    getThiefTowerFloorTargets,
    getTowerKey,
    syncTowerMeepleOccupancy,
} from '#lib/game/tower.ts';
import type { Player } from '#lib/types/player.ts';
import type {
    MeeplePlacementOptions,
    MeepleType,
    PendingEnclosureDecision,
    PendingMessengerDecision,
    PendingPigDecision,
    PendingMayorDecision,
    PendingScarecrowDecision,
    Meeple,
} from '#lib/types/meeple.ts';
import { getDisplayPlacedTiles } from '#lib/game/scorePresentation.ts';
import { type MayorReplacementTarget } from '#lib/game/mayor.ts';
import { type ScarecrowResolution } from '#lib/game/scarecrow.ts';
import { isValidTurnTransition, isValidTurnActionPayload } from '#lib/state/turnProgression.ts';
import type { TurnTransitionContext } from '#lib/state/turnProgression.ts';
import { TurnLifecycle } from '#lib/state/turnLifecycle.ts';
import { DrawPhaseCoordinator } from '#lib/state/drawPhaseCoordinator.ts';
import { isRiverBuildingPhase, removePlacedDeckEntry } from '#lib/game/deck.ts';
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
import { copyGameSnapshot, parseGameSnapshot } from '#lib/state/gameSnapshot.ts';
import { getActiveControlPlayer, getInterruptOwner, initializePlayers } from '#lib/game/players.ts';
import type { DeckManagerHost } from '#lib/state/deckManager.svelte.ts';
import type { DragonFairyManagerHost } from '#lib/state/dragonFairyManager.svelte.ts';
import type { DrawPhaseHost } from '#lib/state/drawPhaseCoordinator.ts';
import type { EnclosureManagerHost } from '#lib/state/enclosureManager.svelte.ts';
import type { MeepleManagerHost } from '#lib/state/meepleManager.svelte.ts';
import type { PostPlacementManagerHost } from '#lib/state/postPlacementManager.svelte.ts';
import type { ScoringPresentationManagerHost } from '#lib/state/scoringPresentationManager.svelte.ts';
import type { TilePlacementManagerHost } from '#lib/state/tilePlacementManager.svelte.ts';
import type { TowerThiefManagerHost } from '#lib/state/towerThiefManager.svelte.ts';
import type { TurnLifecycleHost } from '#lib/state/turnLifecycle.ts';

type GameInternalHost = DeckManagerHost &
    DragonFairyManagerHost &
    DrawPhaseHost &
    EnclosureManagerHost &
    MeepleManagerHost &
    PostPlacementManagerHost &
    ScoringPresentationManagerHost &
    TilePlacementManagerHost &
    TowerThiefManagerHost &
    TurnLifecycleHost;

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
    private readonly internalHost = new Proxy(this, {
        get: (target, property) => {
            if (property === 'advanceTurn') return () => this.#advanceTurn();
            if (property === 'resolvePostPlacementScoring')
                return () => this.#resolvePostPlacementScoring();
            if (property === 'resolveEndGameScoring') return () => this.#resolveEndGameScoring();
            if (property === 'removePlacedTileFromDeck')
                return () => this.#removePlacedTileFromDeck();
            if (property === 'clearTileSource') return () => this.#clearTileSource();
            if (property === 'clearNextTileChoice') return () => this.#clearNextTileChoice();
            if (property === 'transitionTo')
                return (action: TurnAction) => this.#transitionTo(action);
            const value = Reflect.get(target, property, target);
            return typeof value === 'function' ? value.bind(target) : value;
        },
        set: (target, property, value) => Reflect.set(target, property, value, target),
    }) as unknown as GameInternalHost;
    private readonly turnLifecycle = new TurnLifecycle(this.internalHost);
    private readonly drawPhaseCoordinator = new DrawPhaseCoordinator(this.internalHost);
    private readonly deckManager = new DeckManager(this.internalHost);
    private readonly towerThiefManager = new TowerThiefManager(this.internalHost);
    private readonly dragonFairyManager = new DragonFairyManager(this.internalHost);
    private readonly enclosureManager = new EnclosureManager(this.internalHost);
    private readonly meepleManager = new MeepleManager(this.internalHost, this.enclosureManager);
    private readonly postPlacementManager = new PostPlacementManager(this.internalHost);
    private readonly scoringPresentationManager = new ScoringPresentationManager(this.internalHost);
    private readonly setupService = new SetupService();
    private readonly playerManager = new PlayerManager(this);
    private readonly tilePlacementManager = new TilePlacementManager(
        this.internalHost,
        this.enclosureManager,
    );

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

    /** Returns the player whose tile turn is in progress. */
    getTurnOwner(): Player | null {
        return this.currentPlayer;
    }

    /** Returns the player responsible for the current blocking interrupt, if any. */
    getInterruptOwner(): Player | null {
        return getInterruptOwner(
            this.players,
            this.currentPlayer,
            this.turnAction,
            this.pendingPigDecisions,
        );
    }

    /** Returns the interrupt owner, or the turn owner when no interrupt is active. */
    getActiveControlPlayer(): Player | null {
        return getActiveControlPlayer(
            this.players,
            this.currentPlayer,
            this.turnAction,
            this.pendingPigDecisions,
        );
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
        this.selectedExpansionIds = [...selectedExpansionIds];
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
        if (!this.isCurrentTurnActionValid()) return false;
        return this.deckManager.chooseNextTileChoice(tileId);
    }

    /** Selects the ordinary draw or the active player's Town Hall for this turn. */
    chooseTileSource(source: 'draw' | 'townHall'): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.deckManager.chooseTileSource(source);
    }

    /** Reports whether the selected expansion rules permit a base feature type. */
    canPlaceMeepleOnFeatureType(featureType: FeatureType): boolean {
        return this.meepleManager.canPlaceFeature(featureType);
    }

    /** Checks whether at least one meeple type can be placed on a pending feature. */
    hasMeeplePlacementChoice(reference: MeeplePlacementTarget): boolean {
        return this.meepleManager.hasMeeplePlacementChoice(reference);
    }

    /** Returns every legal board target for the current Meeple placement action. */
    getMeeplePlacementTargets(): MeeplePlacementTarget[] {
        return this.meepleManager.getMeeplePlacementTargets();
    }

    /** Calculates all legal targets and their meeple options in one board traversal. */
    getMeeplePlacementChoices(): {
        target: MeeplePlacementTarget;
        options: MeeplePlacementOptions;
    }[] {
        return this.meepleManager.getMeeplePlacementChoices();
    }

    /** Returns the valid absolute board directions for the pending dragon placement. */
    getDragonDirectionOptions(): Direction[] {
        return this.dragonFairyManager.getDragonDirectionOptions();
    }

    /** Returns all board cells where the held dragon may be redeployed. */
    getHeldDragonHoardChoices(): { x: number; y: number }[] {
        return this.dragonFairyManager.getHeldDragonHoardChoices();
    }

    /** Selects the hoard for a dragon currently held by a player. */
    chooseHeldDragonHoard(cellX: number, cellY: number): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.dragonFairyManager.chooseHeldDragonHoard(cellX, cellY);
    }

    /** Orients a hoard or sweep destination, triggering the next dragon action when needed. */
    placeDragon(direction: Direction): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.dragonFairyManager.placeDragon(direction);
    }

    /** Confirms a dragon-symbol draw and starts its first sweep. */
    confirmDragonSymbol(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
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

    /** Initializes a setup atomically through the domain boundary. */
    initializeSetup(playerCount: number): void {
        this.setupService.validatePlayerCount(playerCount);
        this.initializePlayers(playerCount);
        this.initializeDeck();
    }

    /** Initializes numbered players and their starting sets of meeples. */
    initializePlayers(playerCount: number): void {
        this.setupService.validatePlayerCount(playerCount);
        this.playerManager.initialize(playerCount, this.selectedExpansionIds);
    }

    /** Creates a plain, serializable copy of the active game state. */
    createSnapshot(): GameSnapshot {
        const snapshot: GameSnapshot = {
            setup: {
                selectedExpansionIds: [...this.selectedExpansionIds],
                options: { ...this.options },
            },
            tileDeck: this.tileDeck,
            towerTileDeck: this.towerTileDeck,
            playArea: this.playArea,
            deckReady: this.deckReady,
            placedTiles: this.placedTiles,
            towers: this.towers,
            rotation: this.rotation,
            players: this.players,
            currentPlayerIndex: this.currentPlayerIndex,
            turnAction: this.currentTurnAction,
            pendingMeepleTile: this.pendingMeepleTile,
            pendingFairyDecision: this.pendingFairyDecision,
            pendingHeldDragonHoard: this.pendingHeldDragonHoard,
            pendingMessengerDecisions: this.pendingMessengerDecisions,
            pendingPigDecisions: this.pendingPigDecisions,
            pendingEnclosureDecisions: this.pendingEnclosureDecisions,
            pendingBuilderDoubleTurn: this.pendingBuilderDoubleTurn,
            builderDoubleTurnActive: this.builderDoubleTurnActive,
            scoreEvents: this.scoreEvents,
            gameOver: this.gameOver,
            endGameScoringResolved: this.endGameScoringResolved,
            endGameTownHallPlacementActive: this.endGameTownHallPlacementActive,
            selectedNextTileChoice: this.deckManager.selectedChoice,
            selectedTileSource: this.deckManager.selectedSource,
            includeDragonSymbolsOnNextDraw: this.deckManager.includeDragonSymbolsOnNextDraw,
            enclosureContinuation: this.enclosureManager.continuationState,
        };
        return copyGameSnapshot(snapshot);
    }

    /** Restores and validates an unknown snapshot value. */
    restoreSnapshot(snapshot: unknown): void {
        const plain = parseGameSnapshot(snapshot);

        const snapshotExpansions = plain.setup.selectedExpansionIds;
        if (
            snapshotExpansions.length !== this.selectedExpansionIds.length ||
            snapshotExpansions.some(
                (expansionId, index) => expansionId !== this.selectedExpansionIds[index],
            )
        ) {
            throw new Error('Snapshot expansion IDs do not match this GameState');
        }
        this.setupService.validateExpansionIds(snapshotExpansions);

        const snapshotOptions = plain.setup.options;
        if (
            snapshotOptions.repeatDrawDeck !== this.options.repeatDrawDeck ||
            snapshotOptions.enableEndGameScoring !== this.options.enableEndGameScoring ||
            snapshotOptions.townHallTile?.id !== this.options.townHallTile?.id ||
            !this.haveSameSerializableValue(
                snapshotOptions.townHallTile ?? null,
                this.options.townHallTile ?? null,
            )
        ) {
            throw new Error('Snapshot options do not match this GameState');
        }
        this.validateSnapshotOwnership(plain);
        this.tileDeck = plain.tileDeck;
        this.towerTileDeck = plain.towerTileDeck;
        this.playArea = plain.playArea;
        this.deckReady = plain.deckReady;
        this.placedTiles = plain.placedTiles;
        this.towers = plain.towers;
        this.towers = syncTowerMeepleOccupancy(this.towers, this.placedTiles);
        this.rotation = plain.rotation;
        this.players = plain.players;
        this.currentPlayerIndex = plain.currentPlayerIndex;
        this.currentTurnAction = plain.turnAction;
        this.pendingMeepleTile =
            plain.pendingMeepleTile === null
                ? null
                : (this.placedTiles.find(
                      ({ x, y, tile }) =>
                          x === plain.pendingMeepleTile?.x &&
                          y === plain.pendingMeepleTile?.y &&
                          tile.id === plain.pendingMeepleTile?.tile.id,
                  ) ?? null);
        this.pendingFairyDecision = plain.pendingFairyDecision;
        this.pendingHeldDragonHoard = plain.pendingHeldDragonHoard;
        this.pendingMessengerDecisions = plain.pendingMessengerDecisions;
        this.pendingPigDecisions = plain.pendingPigDecisions;
        this.pendingEnclosureDecisions = plain.pendingEnclosureDecisions;
        this.pendingBuilderDoubleTurn = plain.pendingBuilderDoubleTurn;
        this.builderDoubleTurnActive = plain.builderDoubleTurnActive;
        this.scoreEvents = plain.scoreEvents;
        this.gameOver = plain.gameOver;
        this.endGameScoringResolved = plain.endGameScoringResolved;
        this.endGameTownHallPlacementActive = plain.endGameTownHallPlacementActive;
        this.deckManager.restoreState(
            plain.selectedNextTileChoice,
            plain.selectedTileSource,
            plain.includeDragonSymbolsOnNextDraw,
        );
        this.enclosureManager.restoreContinuation(plain.enclosureContinuation);
    }

    /** Completes the Dragon-hoard blocking action and advances the turn. */
    completeTurn(): boolean {
        if (
            !this.isCurrentTurnActionValid() ||
            this.gameOver ||
            this.turnAction.type !== 'place-dragon-hoard' ||
            this.turnAction.tileId !== this.pendingMeepleTile?.tile.id
        ) {
            return false;
        }
        this.turnLifecycle.completeTurn();
        return true;
    }

    /** Confirms the builder double turn and starts its second tile placement. */
    confirmBuilderDoubleTurn(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.turnLifecycle.confirmBuilderDoubleTurn();
    }

    /** Acknowledges an automatic tower effect and continues to its next turn phase. */
    confirmTowerEffect(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.towerThiefManager.confirmEffect();
    }

    /** Returns the valid tower choices for the active thief floor selection. */
    getThiefTowerFloorTargets(): TowerState[] {
        return this.towerThiefManager.getThiefTowerFloorTargets();
    }

    /** Applies a validated thief floor selection and proceeds to Watchman resolution. */
    confirmThiefTowerFloorSelection(selectedTowerKeys: readonly string[]): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.towerThiefManager.confirmThiefTowerFloorSelection(selectedTowerKeys);
    }

    /** Places a meeple on a feature of the tile just placed. */
    placeMeeple(target: MeeplePlacementTarget, meepleTypes: MeepleType[]): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.meepleManager.place(target, meepleTypes);
    }

    /** Synchronizes tower watchman references with the authoritative board placements. */
    syncTowerMeepleOccupancy(): void {
        this.towerThiefManager.syncMeepleOccupancy();
    }

    /** Returns available primary and additional meeple choices for a feature. */
    getMeeplePlacementOptions(target: MeeplePlacementTarget): MeeplePlacementOptions {
        return this.meepleManager.getMeeplePlacementOptions(target);
    }

    /** Validates a requested meeple combination and resolves the meeples to place. */
    /** Ends the current turn without placing a meeple. */
    skipMeeple(): void {
        if (!this.isCurrentTurnActionValid()) return;
        this.meepleManager.skip();
    }

    /** Lists the legal regular Meeples for the active Mayor interrupt. */
    getMayorReplacementTargets(): MayorReplacementTarget[] {
        return this.enclosureManager.getMayorReplacementTargets();
    }

    /** Replaces one opponent regular Meeple and continues through the Mayor queue. */
    resolveMayorReplacement(targetMeepleId: string): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.enclosureManager.resolveMayorReplacement(targetMeepleId);
    }

    /** Declines the current Mayor replacement and continues through the queue. */
    skipMayorReplacement(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.enclosureManager.skipMayorReplacement();
    }

    /** Resolves the active Scarecrow choice and continues the shared enclosure queue. */
    resolveScarecrow(resolution: ScarecrowResolution): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.enclosureManager.resolveScarecrow(resolution);
    }

    /** Returns surviving scoring followers owned by the active player. */
    getFairyPlacementTargets(): FairyPlacementTarget[] {
        return this.dragonFairyManager.getFairyTargets();
    }

    /** Assigns the fairy to a surviving follower owned by the active player. */
    placeFairy(meepleId: string): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.dragonFairyManager.placeFairy(meepleId);
    }

    /** Continues the turn without assigning the available fairy. */
    skipFairy(): void {
        if (!this.isCurrentTurnActionValid()) return;
        this.dragonFairyManager.skipFairy();
    }

    /** Resolves one pig's optional farmer return, then advances when the queue is empty. */
    resolvePigDecision(returnFarmer: boolean): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.postPlacementManager.resolvePig(returnFarmer);
    }

    /** Resolves the active Messenger decision by returning it or moving it to a target. */
    resolveMessenger(targetKey: string | null): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.postPlacementManager.resolveMessenger(targetKey);
    }

    /** Presents the next score event, or advances once the queue is exhausted. */
    continueScoring(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.scoringPresentationManager.continue();
    }

    /** Finishes score presentation without changing the already-applied game result. */
    finishScoring(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.scoringPresentationManager.finish();
    }

    /** Counts available meeples by type for the supplied player. */
    getAvailableMeepleCounts(player: Player): { type: MeepleType; count: number }[] {
        if (!this.players.includes(player)) {
            throw new TypeError('Player does not belong to this GameState');
        }
        return this.playerManager.getAvailableCounts(
            player,
            this.getDisplayPlacedTiles(),
            this.pendingBuilderDoubleTurn?.meepleIds,
        );
    }

    /** Rotates the next tile by 90 degrees. */
    rotateTile(direction: 'clockwise' | 'anticlockwise' = 'clockwise'): void {
        if (
            !this.isCurrentTurnActionValid() ||
            this.gameOver ||
            this.turnAction.type !== 'draw-or-place-tile'
        ) {
            return;
        }
        this.rotation = this.rotation + (direction === 'clockwise' ? 90 : -90);
    }

    /** Places the next tile, advances the deck, and begins meeple placement. */
    placeNextTile(x: number, y: number): PlacementResult {
        if (!this.isCurrentTurnActionValid()) return { placed: false };
        const result = this.tilePlacementManager.place(x, y);
        if (result.placed) this.deckManager.selectedChoice = null;
        return result;
    }

    /** Resolves the single highest-priority draw interrupt. */
    resolveDrawInterrupt(includeDragonSymbols = true): void {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') {
            return;
        }
        this.drawPhaseCoordinator.resolve(includeDragonSymbols);
        if (
            this.turnAction.type === 'draw-or-place-tile' &&
            this.pendingMeepleTile !== null &&
            this.nextTile === null
        ) {
            this.turnLifecycle.advanceTurn();
        }
        if (this.turnAction.type === 'draw-or-place-tile') {
            this.deckManager.interruptIfUnplaceable();
        }
    }

    resolveUnplaceableDraw(): void {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') return;
        this.deckManager.interruptIfUnplaceable();
    }

    discardUnplaceableTile(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.deckManager.discardUnplaceableTile();
    }

    /** Resolves draw-time effects explicitly; primarily used by specialized game modes. */
    resolveDrawEffects(): void {
        this.resolveDrawInterrupt();
    }

    #clearNextTileChoice(): void {
        this.deckManager.selectedChoice = null;
    }

    replaceThiefDraw(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.deckManager.replaceThiefDraw();
    }

    continueEnclosureInterrupt(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.enclosureManager.continue();
    }

    /** Completes Watchman scoring and queues the thief effect acknowledgement. */
    resolveThiefEffect(watchmanPoints: number, floorsAdded: number): void {
        const tile = this.nextTile;
        if (
            !tile ||
            !this.isCurrentTurnActionValid() ||
            this.turnAction.type !== 'draw-or-place-tile'
        ) {
            return;
        }
        this.towerThiefManager.resolveThiefEffect(tile, watchmanPoints, floorsAdded);
    }

    /** Scores and returns meeples from features completed by the pending tile. */
    #resolvePostPlacementScoring(): void {
        const placedTile = this.pendingMeepleTile;
        const authoritativeTile =
            placedTile &&
            this.placedTiles.find(
                ({ x, y, tile }) =>
                    x === placedTile.x && y === placedTile.y && tile.id === placedTile.tile.id,
            );
        if (!authoritativeTile) return;
        this.pendingMeepleTile = authoritativeTile;
        this.postPlacementManager.resolvePostPlacementScoring(authoritativeTile);
    }

    /** Advances to the next blocking action or completes the current turn. */
    #advanceTurn(): void {
        this.turnLifecycle.advanceTurn();
    }

    /** Calculates final scores once and queues the result for presentation. */
    #resolveEndGameScoring(): void {
        this.turnLifecycle.resolveEndGameScoring();
    }

    #removePlacedTileFromDeck(): void {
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
    #clearTileSource(): void {
        this.deckManager.clearTileSource();
        this.rotation = 0;
    }

    /** Centralizes all blocking-action transitions made by the turn state. */
    #transitionTo(action: TurnAction): void {
        const context = this.getTurnTransitionContext();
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

    private isCurrentTurnActionValid(): boolean {
        return isValidTurnActionPayload(this.currentTurnAction, this.getTurnTransitionContext());
    }

    private validateSnapshotOwnership(snapshot: GameSnapshot): void {
        const expectedPlayers =
            this.players.length > 0
                ? this.players
                : initializePlayers(snapshot.players.length, snapshot.setup.selectedExpansionIds);
        if (snapshot.players.length !== expectedPlayers.length) {
            throw new Error('Snapshot players do not match this GameState');
        }
        for (let index = 0; index < snapshot.players.length; index += 1) {
            const player = snapshot.players[index]!;
            const expected = expectedPlayers[index]!;
            if (
                player.id !== expected.id ||
                player.meeples.length !== expected.meeples.length ||
                player.meeples.some(
                    (meeple, meepleIndex) =>
                        meeple.id !== expected.meeples[meepleIndex]?.id ||
                        meeple.type !== expected.meeples[meepleIndex]?.type ||
                        meeple.playerId !== expected.id,
                )
            ) {
                throw new Error('Snapshot players do not match this GameState');
            }
        }

        const knownTiles = [
            this.startingTile,
            ...this.baseTiles,
            ...this.openingTiles,
            ...(this.openingEndChoice?.choices ?? []),
            ...this.towerTiles,
            ...(this.options.townHallTile ? [this.options.townHallTile] : []),
        ];
        const ownsTile = (tile: TileDefinition) =>
            knownTiles.some((known) => this.haveSameSerializableValue(tile, known));
        const snapshotTiles = [
            ...snapshot.placedTiles.map(({ tile }) => tile),
            ...snapshot.towerTileDeck,
            ...snapshot.tileDeck.flatMap((entry) => ('kind' in entry ? entry.choices : [entry])),
            ...(snapshot.pendingMeepleTile ? [snapshot.pendingMeepleTile.tile] : []),
            ...(snapshot.selectedNextTileChoice ? [snapshot.selectedNextTileChoice.tile] : []),
            ...(snapshot.playArea.stolenTile ? [snapshot.playArea.stolenTile] : []),
        ];
        if (snapshotTiles.some((tile) => !ownsTile(tile))) {
            throw new Error('Snapshot contains a tile that does not belong to this GameState');
        }
    }

    private haveSameSerializableValue(first: unknown, second: unknown): boolean {
        return JSON.stringify(first) === JSON.stringify(second);
    }

    private getTurnTransitionContext(): TurnTransitionContext {
        const enclosureDecision = this.pendingEnclosureDecisions[0] ?? null;
        const mayorDecision = enclosureDecision?.type === 'mayor' ? enclosureDecision : null;
        const scarecrowDecision =
            enclosureDecision?.type === 'scarecrow' ? enclosureDecision : null;
        const messengerDecision = this.pendingMessengerDecisions[0] ?? null;
        const thiefTowerKeys = getThiefTowerFloorTargets({
            towers: this.towers,
            placedTiles: this.placedTiles,
        }).map(getTowerKey);
        return {
            currentPlayerId: this.currentPlayer?.id ?? null,
            nextTileId: this.nextTile?.id ?? null,
            gameOver: this.gameOver,
            dragonOnBoard: this.playArea.dragon.type === 'board',
            heldDragonPlayerId:
                this.playArea.dragon.type === 'held-by-player'
                    ? this.playArea.dragon.playerId
                    : null,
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
            thiefTowerKeys,
            thiefFloorsToAdd: this.towerFloorTokensRemaining,
        };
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
