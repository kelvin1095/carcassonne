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

    /** Returns turn action. */
    get turnAction(): TurnAction {
        return this.currentTurnAction;
    }

    /** Returns dragon. */
    get dragon(): DragonState | null {
        return this.playArea.dragon.type === 'board' ? this.playArea.dragon.state : null;
    }

    /** Updates dragon. */
    set dragon(state: DragonState | null) {
        this.playArea.dragon = state === null ? { type: 'play-area' } : { type: 'board', state };
    }

    /** Returns dragon player id. */
    get dragonPlayerId(): string | null {
        return this.playArea.dragon.type === 'held-by-player'
            ? this.playArea.dragon.playerId
            : null;
    }

    /** Updates dragon player id. */
    set dragonPlayerId(playerId: string | null) {
        if (playerId) {
            this.playArea.dragon = { type: 'held-by-player', playerId };
        } else if (this.playArea.dragon.type === 'held-by-player') {
            this.playArea.dragon = { type: 'play-area' };
        }
    }

    /** Returns fairy meeple id. */
    get fairyMeepleId(): string | null {
        return this.playArea.fairy.type === 'carried-by-meeple'
            ? this.playArea.fairy.meepleId
            : null;
    }

    /** Updates fairy meeple id. */
    set fairyMeepleId(meepleId: string | null) {
        this.playArea.fairy =
            meepleId === null ? { type: 'play-area' } : { type: 'carried-by-meeple', meepleId };
    }

    /** Returns tower floor tokens remaining. */
    get towerFloorTokensRemaining(): number {
        return this.playArea.towerFloorTokensRemaining;
    }

    /** Updates tower floor tokens remaining. */
    set towerFloorTokensRemaining(count: number) {
        this.playArea.towerFloorTokensRemaining = count;
    }

    /** Returns scorecard tile. */
    get scorecardTile(): TileDefinition | null {
        return this.playArea.stolenTile;
    }

    /** Updates scorecard tile. */
    set scorecardTile(tile: TileDefinition | null) {
        this.playArea.stolenTile = tile;
    }

    /** Returns end game watchman points. */
    get endGameWatchmanPoints(): number {
        return this.towerThiefManager.endGameWatchmanPoints;
    }

    /** Returns town hall tile. */
    get townHallTile(): TileDefinition | null {
        return this.options.townHallTile ?? null;
    }

    /** Returns repeat draw deck. */
    get repeatDrawDeck(): boolean {
        return this.options.repeatDrawDeck ?? false;
    }

    /** Returns current player. */
    get currentPlayer(): Player | null {
        return this.players[this.currentPlayerIndex] ?? null;
    }

    /** Returns turn owner. */
    getTurnOwner(): Player | null {
        return this.currentPlayer;
    }

    /** Returns interrupt owner. */
    getInterruptOwner(): Player | null {
        return getInterruptOwner(
            this.players,
            this.currentPlayer,
            this.turnAction,
            this.pendingPigDecisions,
        );
    }

    /** Returns active control player. */
    getActiveControlPlayer(): Player | null {
        return getActiveControlPlayer(
            this.players,
            this.currentPlayer,
            this.turnAction,
            this.pendingPigDecisions,
        );
    }

    /** Returns active score event. */
    get activeScoreEvent(): ScoreEvent | null {
        return this.scoreEvents[0] ?? null;
    }

    /** Initializes the game state and starting tile. */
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

    /** Returns next tile. */
    get nextTile(): TileDefinition | null {
        return this.deckManager.nextTile;
    }

    /** Returns next tile choice. */
    get nextTileChoice(): TileChoiceDefinition | null {
        return this.deckManager.nextTileChoice;
    }

    /** Chooses next tile choice. */
    chooseNextTileChoice(tileId: string): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.deckManager.chooseNextTileChoice(tileId);
    }

    /** Chooses tile source. */
    chooseTileSource(source: 'draw' | 'townHall'): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.deckManager.chooseTileSource(source);
    }

    /** Checks whether the selected expansions allow Meeple placement on a feature. */
    canPlaceMeepleOnFeatureType(featureType: FeatureType): boolean {
        return this.meepleManager.canPlaceFeature(featureType);
    }

    /** Reports whether a Meeple placement choice is available. */
    hasMeeplePlacementChoice(reference: MeeplePlacementTarget): boolean {
        return this.meepleManager.hasMeeplePlacementChoice(reference);
    }

    /** Returns meeple placement targets. */
    getMeeplePlacementTargets(): MeeplePlacementTarget[] {
        return this.meepleManager.getMeeplePlacementTargets();
    }

    /** Returns meeple placement choices. */
    getMeeplePlacementChoices(): {
        target: MeeplePlacementTarget;
        options: MeeplePlacementOptions;
    }[] {
        return this.meepleManager.getMeeplePlacementChoices();
    }

    /** Returns dragon direction options. */
    getDragonDirectionOptions(): Direction[] {
        return this.dragonFairyManager.getDragonDirectionOptions();
    }

    /** Returns held dragon hoard choices. */
    getHeldDragonHoardChoices(): { x: number; y: number }[] {
        return this.dragonFairyManager.getHeldDragonHoardChoices();
    }

    /** Chooses held dragon hoard. */
    chooseHeldDragonHoard(cellX: number, cellY: number): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.dragonFairyManager.chooseHeldDragonHoard(cellX, cellY);
    }

    /** Places dragon. */
    placeDragon(direction: Direction): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.dragonFairyManager.placeDragon(direction);
    }

    /** Confirms dragon symbol. */
    confirmDragonSymbol(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.dragonFairyManager.confirmSymbol();
    }

    /** Initializes deck. */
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

    /** Initializes setup. */
    initializeSetup(playerCount: number): void {
        this.setupService.validatePlayerCount(playerCount);
        this.initializePlayers(playerCount);
        this.initializeDeck();
    }

    /** Initializes players. */
    initializePlayers(playerCount: number): void {
        this.setupService.validatePlayerCount(playerCount);
        this.playerManager.initialize(playerCount, this.selectedExpansionIds);
    }

    /** Creates snapshot. */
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

    /** Restores snapshot. */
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

    /** Completes turn. */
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

    /** Confirms builder double turn. */
    confirmBuilderDoubleTurn(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.turnLifecycle.confirmBuilderDoubleTurn();
    }

    /** Confirms tower effect. */
    confirmTowerEffect(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.towerThiefManager.confirmEffect();
    }

    /** Returns thief tower floor targets. */
    getThiefTowerFloorTargets(): TowerState[] {
        return this.towerThiefManager.getThiefTowerFloorTargets();
    }

    /** Confirms thief tower floor selection. */
    confirmThiefTowerFloorSelection(selectedTowerKeys: readonly string[]): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.towerThiefManager.confirmThiefTowerFloorSelection(selectedTowerKeys);
    }

    /** Places meeple. */
    placeMeeple(target: MeeplePlacementTarget, meepleTypes: MeepleType[]): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.meepleManager.place(target, meepleTypes);
    }

    /** Synchronizes tower meeple occupancy. */
    syncTowerMeepleOccupancy(): void {
        this.towerThiefManager.syncMeepleOccupancy();
    }

    /** Returns meeple placement options. */
    getMeeplePlacementOptions(target: MeeplePlacementTarget): MeeplePlacementOptions {
        return this.meepleManager.getMeeplePlacementOptions(target);
    }

    /** Skips meeple. */
    skipMeeple(): void {
        if (!this.isCurrentTurnActionValid()) return;
        this.meepleManager.skip();
    }

    /** Returns mayor replacement targets. */
    getMayorReplacementTargets(): MayorReplacementTarget[] {
        return this.enclosureManager.getMayorReplacementTargets();
    }

    /** Resolves mayor replacement. */
    resolveMayorReplacement(targetMeepleId: string): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.enclosureManager.resolveMayorReplacement(targetMeepleId);
    }

    /** Skips mayor replacement. */
    skipMayorReplacement(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.enclosureManager.skipMayorReplacement();
    }

    /** Resolves scarecrow. */
    resolveScarecrow(resolution: ScarecrowResolution): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.enclosureManager.resolveScarecrow(resolution);
    }

    /** Returns fairy placement targets. */
    getFairyPlacementTargets(): FairyPlacementTarget[] {
        return this.dragonFairyManager.getFairyTargets();
    }

    /** Places fairy. */
    placeFairy(meepleId: string): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.dragonFairyManager.placeFairy(meepleId);
    }

    /** Skips fairy. */
    skipFairy(): void {
        if (!this.isCurrentTurnActionValid()) return;
        this.dragonFairyManager.skipFairy();
    }

    /** Resolves pig decision. */
    resolvePigDecision(returnFarmer: boolean): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.postPlacementManager.resolvePig(returnFarmer);
    }

    /** Resolves messenger. */
    resolveMessenger(targetKey: string | null): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.postPlacementManager.resolveMessenger(targetKey);
    }

    /** Continues scoring. */
    continueScoring(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.scoringPresentationManager.continue();
    }

    /** Finishes scoring. */
    finishScoring(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.scoringPresentationManager.finish();
    }

    /** Returns available meeple counts. */
    getAvailableMeepleCounts(player: Player): { type: MeepleType; count: number }[] {
        if (!this.players.includes(player)) {
            throw new TypeError('Player does not belong to this GameState');
        }
        return this.playerManager.getAvailableMeepleCounts(
            player,
            this.getDisplayPlacedTiles(),
            this.pendingBuilderDoubleTurn?.meepleIds,
        );
    }

    /** Rotates the next tile. */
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

    /** Places next tile. */
    placeNextTile(x: number, y: number): PlacementResult {
        if (!this.isCurrentTurnActionValid()) return { placed: false };
        const result = this.tilePlacementManager.place(x, y);
        if (result.placed) this.deckManager.selectedChoice = null;
        return result;
    }

    /** Resolves draw interrupt. */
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

    /** Resolves unplaceable draw. */
    resolveUnplaceableDraw(): void {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') return;
        this.deckManager.interruptIfUnplaceable();
    }

    /** Discards unplaceable tile. */
    discardUnplaceableTile(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.deckManager.discardUnplaceableTile();
    }

    /** Resolves draw effects. */
    resolveDrawEffects(): void {
        this.resolveDrawInterrupt();
    }

    /** Clears the selected river-end tile choice. */
    #clearNextTileChoice(): void {
        this.deckManager.selectedChoice = null;
    }

    /** Replaces thief draw. */
    replaceThiefDraw(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.deckManager.replaceThiefDraw();
    }

    /** Continues enclosure interrupt. */
    continueEnclosureInterrupt(): boolean {
        if (!this.isCurrentTurnActionValid()) return false;
        return this.enclosureManager.continue();
    }

    /** Resolves thief effect. */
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

    /** Resolves post-placement scoring. */
    resolvePostPlacementScoring(): void {
        this.#resolvePostPlacementScoring();
    }

    /** Advances the active turn. */
    advanceTurn(): void {
        this.#advanceTurn();
    }

    /** Resolves end-game scoring. */
    resolveEndGameScoring(): void {
        this.#resolveEndGameScoring();
    }

    /** Removes the placed tile from the deck. */
    removePlacedTileFromDeck(): void {
        this.#removePlacedTileFromDeck();
    }

    /** Clears the selected tile source. */
    clearTileSource(): void {
        this.#clearTileSource();
    }

    /** Clears the selected next tile choice. */
    clearNextTileChoice(): void {
        this.#clearNextTileChoice();
    }

    /** Applies a turn-state transition. */
    transitionTo(action: TurnAction): void {
        this.#transitionTo(action);
    }

    /** Resolves scoring for features completed by the placed tile. */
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

    /** Advances to the next turn action or completes the turn. */
    #advanceTurn(): void {
        this.turnLifecycle.advanceTurn();
    }

    /** Resolves end-game scoring once. */
    #resolveEndGameScoring(): void {
        this.turnLifecycle.resolveEndGameScoring();
    }

    /** Removes the placed tile from the deck when reuse is disabled. */
    #removePlacedTileFromDeck(): void {
        this.tileDeck = removePlacedDeckEntry(this.tileDeck, this.options.repeatDrawDeck ?? false);
    }

    /** Reports whether end-game scoring is enabled. */
    isEndGameScoringEnabled(): boolean {
        return this.options.enableEndGameScoring !== false;
    }

    /** Begins current player turn. */
    private beginCurrentPlayerTurn(): void {
        this.turnLifecycle.beginCurrentPlayerTurn();
    }

    /** Clears the tile source and resets rotation. */
    #clearTileSource(): void {
        this.deckManager.clearTileSource();
        this.rotation = 0;
    }

    /** Applies a validated turn-state transition. */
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

    /** Checks whether the current turn action remains valid. */
    private isCurrentTurnActionValid(): boolean {
        return isValidTurnActionPayload(this.currentTurnAction, this.getTurnTransitionContext());
    }

    /** Validates snapshot ownership. */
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
        /** Reports whether a tile belongs to this game's configured catalog. */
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

    /** Compares values through their serialized representation. */
    private haveSameSerializableValue(first: unknown, second: unknown): boolean {
        return JSON.stringify(first) === JSON.stringify(second);
    }

    /** Returns turn transition context. */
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

    /** Begins tile placement. */
    beginTilePlacement(includeDragonSymbols = true): void {
        this.deckManager.beginTilePlacement(includeDragonSymbols);
    }

    /** Returns display placed tiles. */
    getDisplayPlacedTiles(): PlacedTile[] {
        return getDisplayPlacedTiles(this.placedTiles, this.scoreEvents);
    }
}
