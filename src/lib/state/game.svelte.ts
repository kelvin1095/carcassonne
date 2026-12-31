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
import {
    getDragonActionDirectionOptions,
    getDragonHoardLocation,
    getAllDragonHoardCells,
    resolveDragonSweep,
} from '#lib/game/dragon.ts';
import { createExpansionDeck, shuffleTiles } from '#lib/game/deck.ts';
import { hasValidTilePlacement } from '#lib/game/tilePlacement.ts';
import { resolveTilePlacementWorkflow } from '#lib/game/tilePlacementWorkflow.ts';
import { getFairyPlacementTargets } from '#lib/game/fairy.ts';
import type { Player } from '#lib/types/player.ts';
import type {
    MeeplePlacementOptions,
    MeepleType,
    PendingEnclosureDecision,
    PendingMayorDecision,
    PendingMessengerDecision,
    PendingPigDecision,
    PendingScarecrowDecision,
} from '#lib/types/meeple.ts';
import { canPlaceMeepleOnFeatureType } from '#lib/game/expansionRules.ts';
import { getAvailableMeepleCounts, initializePlayers } from '#lib/game/players.ts';
import {
    applyMeeplePlacement,
    calculateMeeplePlacementChoices,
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
import {
    applyMayorReplacement,
    getMayorDecisionForPlacement,
    getMayorReplacementTargets,
    getMayorsActivatedByTilePlacement,
    type MayorReplacementTarget,
} from '#lib/game/mayor.ts';
import {
    applyScarecrowResolution,
    getScarecrowDecisionForPlacement,
    getScarecrowsActivatedByTilePlacement,
    type ScarecrowResolution,
} from '#lib/game/scarecrow.ts';
import { isValidTurnTransition, isValidTurnActionPayload } from '#lib/state/turnProgression.ts';
import { TurnLifecycle } from '#lib/state/turnLifecycle.ts';
import { DrawPhaseCoordinator } from '#lib/state/drawPhaseCoordinator.ts';
import {
    getNextTile,
    getNextTileChoice,
    isRiverBuildingPhase,
    removePlacedDeckEntry,
    selectTileChoice,
} from '#lib/state/deckState.ts';
import {
    getScoringQueueContinuation,
    resolvePigDecisionQueue,
} from '#lib/state/scoringQueueState.ts';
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
import { applyMessengerResolution } from '#lib/game/messenger.ts';
import { resolveTownHallCrisis } from '#lib/game/townHall.ts';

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
    private pendingEnclosureContinuation: 'place-meeple' | 'scoring' = 'place-meeple';
    pendingBuilderDoubleTurn = $state<{ playerId: string; meepleIds: string[] } | null>(null);
    builderDoubleTurnActive = $state(false);
    scoreEvents = $state<ScoreEvent[]>([]);
    gameOver = $state(false);
    endGameScoringResolved = false;
    endGameTownHallPlacementActive = $state(false);
    private selectedNextTileChoice = $state<{ choiceId: string; tile: TileDefinition } | null>(
        null,
    );
    private selectedTileSource = $state<'draw' | 'townHall' | null>(null);
    private includeDragonSymbolsOnNextDraw = true;
    private readonly turnLifecycle = new TurnLifecycle(this);
    private readonly drawPhaseCoordinator = new DrawPhaseCoordinator(this);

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
        return calculateEndGameWatchmanPoints(this.scorecardTile);
    }

    /** Returns the expansion's player-owned town hall tile, if configured. */
    get townHallTile(): TileDefinition | null {
        return this.options.townHallTile ?? null;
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
        if (this.selectedTileSource === 'townHall') return this.townHallTile;
        return getNextTile(this.tileDeck, this.selectedNextTileChoice);
    }

    /** Returns the pending tile choice when the Dragon & Fairy river end is next. */
    get nextTileChoice(): TileChoiceDefinition | null {
        if (this.selectedTileSource === 'townHall') return null;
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

    /** Selects the ordinary draw or the active player's Town Hall for this turn. */
    chooseTileSource(source: 'draw' | 'townHall'): boolean {
        const action = this.turnAction;
        const player = this.currentPlayer;
        if (
            this.gameOver ||
            action.type !== 'choose-tile-source' ||
            action.playerId !== player?.id ||
            (this.endGameTownHallPlacementActive && source !== 'townHall') ||
            (source === 'townHall' && isRiverBuildingPhase(this.tileDeck)) ||
            (source === 'townHall' && (!player?.townHallAvailable || !this.townHallTile))
        ) {
            return false;
        }

        this.selectedTileSource = source;
        this.selectedNextTileChoice = null;
        this.rotation = 0;
        this.transitionTo({ type: 'draw-or-place-tile' });
        if (source === 'draw') {
            this.resolveDrawInterrupt(this.includeDragonSymbolsOnNextDraw);
            this.includeDragonSymbolsOnNextDraw = true;
        }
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
            this.beginTilePlacement(false);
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
            this.resolveDrawInterrupt(false);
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
        this.selectedTileSource = null;
        this.deckReady = true;
        this.beginCurrentPlayerTurn();
    }

    /** Initializes numbered players and their starting sets of meeples. */
    initializePlayers(playerCount: number): void {
        this.players = initializePlayers(playerCount, this.selectedExpansionIds);
        this.currentPlayerIndex = 0;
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
            if (!this.continueEnclosureInterrupt()) {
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
        this.placedTiles = applyMeeplePlacement({
            placedTiles: this.placedTiles,
            pendingTile,
            target: validatedTarget,
            selectedMeeples,
            farmer,
        });
        this.syncTowerMeepleOccupancy();

        if (this.selectedExpansionIds.includes('messengers-and-mayors')) {
            const mayorDecisions = selectedMeeples.flatMap((meeple) =>
                meeple.type === 'mayor'
                    ? [
                          getMayorDecisionForPlacement({
                              placedTiles: this.placedTiles,
                              mayorMeepleId: meeple.id,
                              players: this.players,
                          }),
                      ].filter((decision): decision is PendingMayorDecision => decision !== null)
                    : [],
            );
            const scarecrowDecisions = selectedMeeples.flatMap((meeple) =>
                meeple.type === 'scarecrow'
                    ? [
                          getScarecrowDecisionForPlacement({
                              placedTiles: this.placedTiles,
                              scarecrowMeepleId: meeple.id,
                              players: this.players,
                          }),
                      ].filter(
                          (decision): decision is PendingScarecrowDecision => decision !== null,
                      )
                    : [],
            );
            this.queueEnclosureDecisions(mayorDecisions, scarecrowDecisions, 'scoring');
            if (this.continueEnclosureInterrupt()) return true;
        }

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

    /** Lists the legal regular Meeples for the active Mayor interrupt. */
    getMayorReplacementTargets(): MayorReplacementTarget[] {
        const enclosureDecision = this.pendingEnclosureDecisions[0];
        if (enclosureDecision?.type !== 'mayor' || this.turnAction.type !== 'resolve-mayor') {
            return [];
        }
        const decision = enclosureDecision;
        if (!this.hasAvailableRegularMeeple(decision.playerId)) return [];

        return getMayorReplacementTargets({
            placedTiles: this.placedTiles,
            players: this.players,
            decision,
            fairyMeepleId: this.fairyMeepleId,
        });
    }

    /** Replaces one opponent regular Meeple and continues through the Mayor queue. */
    resolveMayorReplacement(targetMeepleId: string): boolean {
        const action = this.turnAction;
        const enclosureDecision = this.pendingEnclosureDecisions[0];
        const decision = enclosureDecision?.type === 'mayor' ? enclosureDecision : null;
        if (
            this.gameOver ||
            action.type !== 'resolve-mayor' ||
            !decision ||
            action.mayorMeepleId !== decision.mayorMeepleId ||
            action.playerId !== decision.playerId ||
            !action.candidateMeepleIds.includes(targetMeepleId)
        ) {
            return false;
        }

        const result = applyMayorReplacement({
            placedTiles: this.placedTiles,
            players: this.players,
            decision,
            targetMeepleId,
            fairyMeepleId: this.fairyMeepleId,
            reservedMeepleIds: this.pendingBuilderDoubleTurn?.meepleIds,
        });
        if (!result) return false;

        this.placedTiles = result.placedTiles;
        this.fairyMeepleId = result.fairyMeepleId;
        this.syncTowerMeepleOccupancy();
        this.pendingEnclosureDecisions = this.pendingEnclosureDecisions.slice(1);
        this.continueEnclosureInterrupt();
        return true;
    }

    /** Declines the current Mayor replacement and continues through the queue. */
    skipMayorReplacement(): boolean {
        const enclosureDecision = this.pendingEnclosureDecisions[0];
        const decision = enclosureDecision?.type === 'mayor' ? enclosureDecision : null;
        if (
            this.gameOver ||
            this.turnAction.type !== 'resolve-mayor' ||
            !decision ||
            this.turnAction.mayorMeepleId !== decision.mayorMeepleId
        ) {
            return false;
        }

        this.pendingEnclosureDecisions = this.pendingEnclosureDecisions.slice(1);
        this.continueEnclosureInterrupt();
        return true;
    }

    /** Resolves the active Scarecrow choice and continues the shared enclosure queue. */
    resolveScarecrow(resolution: ScarecrowResolution): boolean {
        const action = this.turnAction;
        const enclosureDecision = this.pendingEnclosureDecisions[0];
        const decision = enclosureDecision?.type === 'scarecrow' ? enclosureDecision : null;
        if (
            this.gameOver ||
            action.type !== 'resolve-scarecrow' ||
            !decision ||
            action.scarecrowMeepleId !== decision.scarecrowMeepleId ||
            action.playerId !== decision.playerId ||
            (resolution === 'replace' && !action.canReplace)
        ) {
            return false;
        }

        const result = applyScarecrowResolution({
            placedTiles: this.placedTiles,
            players: this.players,
            decision,
            resolution,
            fairyMeepleId: this.fairyMeepleId,
            reservedMeepleIds: this.pendingBuilderDoubleTurn?.meepleIds,
        });
        if (!result) return false;

        this.placedTiles = result.placedTiles;
        this.fairyMeepleId = result.fairyMeepleId;
        this.syncTowerMeepleOccupancy();
        this.pendingEnclosureDecisions = this.pendingEnclosureDecisions.slice(1);
        this.continueEnclosureInterrupt();
        return true;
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
        const decision = this.pendingPigDecisions[0];
        const result = resolvePigDecisionQueue({
            pendingPigDecisions: this.pendingPigDecisions,
            decisionId: this.turnAction.decisionId,
            returnFarmer,
            placedTiles: this.placedTiles,
        });
        if (!result?.valid) return false;

        this.placedTiles = result.placedTiles;
        this.pendingPigDecisions = result.pendingPigDecisions;
        if (returnFarmer && this.fairyMeepleId === decision?.farmerMeepleId) {
            this.fairyMeepleId = null;
        }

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

    /** Resolves the active Messenger decision by returning it or moving it to a target. */
    resolveMessenger(targetKey: string | null): boolean {
        if (this.gameOver || this.turnAction.type !== 'resolve-messenger') return false;
        const decision = this.pendingMessengerDecisions[0];
        if (
            !decision ||
            decision.messengerMeepleId !== this.turnAction.messengerMeepleId ||
            decision.playerId !== this.turnAction.playerId
        ) {
            return false;
        }

        const placedTiles = applyMessengerResolution({
            placedTiles: this.placedTiles,
            decision,
            targetKey,
        });
        if (!placedTiles) return false;

        this.placedTiles = placedTiles;
        this.pendingMessengerDecisions = this.pendingMessengerDecisions.slice(1);
        this.syncTowerMeepleOccupancy();
        this.advanceTurn();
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
        const isTownHall = nextTile.category === 'townHall';
        if (isTownHall && !this.currentPlayer?.townHallAvailable) return { placed: false };

        const beforePlacedTiles = this.placedTiles;
        const workflow = resolveTilePlacementWorkflow({
            request: {
                tile: nextTile,
                x,
                y,
                rotation: this.rotation,
            },
            placedTiles: this.placedTiles,
            towerFloorTokensRemaining: this.towerFloorTokensRemaining,
            towers: this.towers,
            selectedExpansionIds: this.selectedExpansionIds,
            currentPlayer: this.currentPlayer,
        });
        if (!workflow.result.placed || !workflow.result.placedTile) return workflow.result;

        this.placedTiles = workflow.placedTiles;
        this.towerFloorTokensRemaining = workflow.towerFloorTokensRemaining;
        this.towers = workflow.towers;
        this.pendingBuilderDoubleTurn = workflow.pendingBuilderDoubleTurn;
        if (isTownHall) {
            const crisis = resolveTownHallCrisis({
                placedTiles: this.placedTiles,
                placedTile: workflow.result.placedTile,
                players: this.players,
                fairyMeepleId: this.fairyMeepleId,
            });
            this.placedTiles = crisis.placedTiles;
            this.fairyMeepleId = crisis.fairyMeepleId;
            this.players = this.players.map((player) =>
                player.id === this.currentPlayer?.id
                    ? { ...player, townHallAvailable: false }
                    : player,
            );
        } else {
            this.removePlacedTileFromDeck();
        }
        this.selectedNextTileChoice = null;
        this.rotation = 0;
        this.pendingMeepleTile = workflow.result.placedTile;
        if (this.selectedExpansionIds.includes('messengers-and-mayors')) {
            this.queueEnclosureDecisions(
                getMayorsActivatedByTilePlacement({
                    beforePlacedTiles,
                    placedTiles: this.placedTiles,
                    players: this.players,
                }),
                getScarecrowsActivatedByTilePlacement({
                    beforePlacedTiles,
                    placedTiles: this.placedTiles,
                    players: this.players,
                }),
                'place-meeple',
            );
        } else {
            this.pendingEnclosureDecisions = [];
        }

        if (workflow.towerEffect) {
            this.transitionTo({
                type: 'confirm-tower-effect',
                tileId: workflow.result.placedTile.tile.id,
                ...workflow.towerEffect,
            });
        } else if (!this.continueEnclosureInterrupt()) {
            this.transitionTo({ type: 'place-meeple', tileId: workflow.result.placedTile.tile.id });
        }

        return workflow.result;
    }

    /** Resolves the single highest-priority draw interrupt. */
    resolveDrawInterrupt(includeDragonSymbols = true): void {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') {
            return;
        }

        const nextTile = this.nextTile;
        if (
            nextTile &&
            !this.options.repeatDrawDeck &&
            !hasValidTilePlacement(nextTile, this.placedTiles)
        ) {
            this.tileDeck = removePlacedDeckEntry(this.tileDeck, false);
            this.selectedNextTileChoice = null;
            this.rotation = 0;

            if (!this.nextTile && this.pendingMeepleTile === null) {
                this.resolveEndGameScoring();
                return;
            }

            this.resolveDrawInterrupt(includeDragonSymbols);
            return;
        }

        this.drawPhaseCoordinator.resolve(includeDragonSymbols);
    }

    /** Resolves draw-time effects explicitly; primarily used by specialized game modes. */
    resolveDrawEffects(): void {
        this.resolveDrawInterrupt();
    }

    /** Completes Watchman scoring and queues the thief effect acknowledgement. */
    resolveThiefEffect(tile: TileDefinition, watchmanPoints: number, floorsAdded: number): void {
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
        const playerOrder = new Map(
            [
                ...this.players.slice(this.currentPlayerIndex),
                ...this.players.slice(0, this.currentPlayerIndex),
            ].map(({ id }, index) => [id, index] as const),
        );
        this.pendingMessengerDecisions = result.pendingMessengerDecisions.sort(
            (first, second) =>
                (playerOrder.get(first.playerId) ?? Number.MAX_SAFE_INTEGER) -
                (playerOrder.get(second.playerId) ?? Number.MAX_SAFE_INTEGER),
        );
        this.pendingPigDecisions = result.pendingPigDecisions;
        this.fairyMeepleId = result.fairyMeepleId;
        this.pendingFairyDecision = result.pendingFairyDecision;
    }

    private hasAvailableRegularMeeple(playerId: string): boolean {
        const player = this.players.find(({ id }) => id === playerId);
        if (!player) return false;
        const available = getAvailableMeeplesForPlacement(
            player,
            this.placedTiles,
            this.pendingBuilderDoubleTurn?.meepleIds,
        );
        return available.some(({ type }) => type === 'regular');
    }

    private queueEnclosureDecisions(
        mayorDecisions: readonly PendingMayorDecision[],
        scarecrowDecisions: readonly PendingScarecrowDecision[],
        continuation: 'place-meeple' | 'scoring',
    ): void {
        const decisions: PendingEnclosureDecision[] = [
            ...new Map(
                mayorDecisions.map(
                    (decision) =>
                        [decision.mayorMeepleId, { type: 'mayor', ...decision } as const] as const,
                ),
            ).values(),
            ...new Map(
                scarecrowDecisions.map(
                    (decision) =>
                        [
                            decision.scarecrowMeepleId,
                            { type: 'scarecrow', ...decision } as const,
                        ] as const,
                ),
            ).values(),
        ];
        const playerOrder = new Map(
            [
                ...this.players.slice(this.currentPlayerIndex),
                ...this.players.slice(0, this.currentPlayerIndex),
            ].map(({ id }, index) => [id, index] as const),
        );
        this.pendingEnclosureDecisions = decisions.sort((first, second) => {
            const playerDifference =
                (playerOrder.get(first.playerId) ?? Number.MAX_SAFE_INTEGER) -
                (playerOrder.get(second.playerId) ?? Number.MAX_SAFE_INTEGER);
            if (playerDifference !== 0) return playerDifference;
            return first.type === second.type ? 0 : first.type === 'mayor' ? -1 : 1;
        });
        this.pendingEnclosureContinuation = continuation;
    }

    private continueEnclosureInterrupt(): boolean {
        while (this.pendingEnclosureDecisions.length > 0) {
            const decision = this.pendingEnclosureDecisions[0]!;
            if (decision.type === 'mayor') {
                const targets = this.hasAvailableRegularMeeple(decision.playerId)
                    ? getMayorReplacementTargets({
                          placedTiles: this.placedTiles,
                          players: this.players,
                          decision,
                          fairyMeepleId: this.fairyMeepleId,
                      })
                    : [];
                if (targets.length === 0) {
                    this.pendingEnclosureDecisions = this.pendingEnclosureDecisions.slice(1);
                    continue;
                }

                this.transitionTo({
                    type: 'resolve-mayor',
                    mayorMeepleId: decision.mayorMeepleId,
                    playerId: decision.playerId,
                    candidateMeepleIds: targets.map(({ meepleId }) => meepleId),
                });
                return true;
            }

            this.transitionTo({
                type: 'resolve-scarecrow',
                scarecrowMeepleId: decision.scarecrowMeepleId,
                playerId: decision.playerId,
                canReplace: this.hasAvailableRegularMeeple(decision.playerId),
            });
            return true;
        }

        const pendingTile = this.pendingMeepleTile;
        if (!pendingTile) return false;
        if (this.pendingEnclosureContinuation === 'scoring') {
            this.resolveCompletedFeatureComponents(pendingTile);
            this.advanceTurn();
            return true;
        }
        this.transitionTo({ type: 'place-meeple', tileId: pendingTile.tile.id });
        return true;
    }

    /** Advances to the next blocking action or completes the current turn. */
    private advanceTurn(): void {
        this.turnLifecycle.advanceTurn();
    }

    /** Calculates final scores once and queues the result for presentation. */
    private resolveEndGameScoring(): void {
        this.turnLifecycle.resolveEndGameScoring();
    }

    private removePlacedTileFromDeck(): void {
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
        this.selectedTileSource = null;
        this.includeDragonSymbolsOnNextDraw = true;
        this.rotation = 0;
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
                ? this.getMayorReplacementTargetsWithoutAction(mayorDecision).map(
                      ({ meepleId }) => meepleId,
                  )
                : [],
            scarecrowDecision,
            scarecrowCanReplace: scarecrowDecision
                ? this.hasAvailableRegularMeeple(scarecrowDecision.playerId)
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
    private beginTilePlacement(includeDragonSymbols = true): void {
        this.includeDragonSymbolsOnNextDraw = includeDragonSymbols;
        if (
            this.selectedTileSource === null &&
            this.currentPlayer?.townHallAvailable &&
            this.townHallTile &&
            !isRiverBuildingPhase(this.tileDeck)
        ) {
            this.transitionTo({
                type: 'choose-tile-source',
                playerId: this.currentPlayer.id,
            });
            return;
        }

        this.transitionTo({ type: 'draw-or-place-tile' });
        if (this.selectedTileSource !== 'townHall') {
            this.resolveDrawInterrupt(includeDragonSymbols);
        }
    }

    private getMayorReplacementTargetsWithoutAction(
        decision: PendingMayorDecision,
    ): MayorReplacementTarget[] {
        if (!this.hasAvailableRegularMeeple(decision.playerId)) return [];
        return getMayorReplacementTargets({
            placedTiles: this.placedTiles,
            players: this.players,
            decision,
            fairyMeepleId: this.fairyMeepleId,
        });
    }

    /** Shows score-event meeples until their removal is confirmed by the player. */
    getDisplayPlacedTiles(): PlacedTile[] {
        return getDisplayPlacedTiles(this.placedTiles, this.scoreEvents);
    }
}
