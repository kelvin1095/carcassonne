import type {
    DragonState,
    ExpansionId,
    FairyPlacementTarget,
    PlacementResult,
    ScoreEvent,
    TurnAction,
} from '#lib/types/game.ts';
import {
    isTileChoiceDefinition,
    type PlacedTile,
    type TileChoiceDefinition,
    type TileDeckEntry,
    type TileDefinition,
    type FeatureType,
    type Direction,
    type MeeplePlacementTarget,
} from '#lib/types/tiles.ts';
import {
    getDragonDirectionOptions,
    getDragonDirectionOptionsForCell,
    getDragonHoardLocation,
    getAllDragonHoardCells,
    sweepDragon,
} from '#lib/game/dragon.ts';
import { createExpansionDeck } from '#lib/game/deck.ts';
import { placeTile } from '#lib/game/tilePlacement.ts';
import {
    getAllFeatureComponents,
    getCompletedFeatureComponentsForTile,
    getFeatureComponentsForTile,
    getPlacedFeatures,
} from '#lib/game/feature.ts';
import {
    awardFeaturePoints,
    awardFairyBonus,
    canCarryFairy,
    calculateCompletedFeatureScore,
    getFeatureScoringPlayerIds,
    getMeepleOwner,
    returnCompletedFeatureMeeples,
    scoreTriggeredPigs,
    scoreEndGame,
    awardCompletedCityGoods,
} from '#lib/game/scoring.ts';
import type { Player } from '#lib/types/player.ts';
import type { MeeplePlacementOptions, MeepleType, PendingPigDecision } from '#lib/types/meeple.ts';
import { canPlaceMeepleOnFeatureType } from '#lib/game/expansionRules.ts';
import { getAvailableMeepleCounts, initializePlayers } from '#lib/game/players.ts';
import { getMeeplePlacementOptions, resolveMeeplePlacement } from '#lib/game/meeplePlacement.ts';

type MeeplePlacementReference = MeeplePlacementTarget | string;

export class GameState {
    tileDeck = $state<TileDeckEntry[]>([]);
    deckReady = $state(false);
    placedTiles = $state<PlacedTile[]>([]);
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
    }

    /** Returns the next undrawn tile, or null when the deck is empty. */
    get nextTile(): TileDefinition | null {
        const entry = this.tileDeck[0];
        if (!entry) return null;
        if (!isTileChoiceDefinition(entry)) return entry;

        return this.selectedNextTileChoice?.choiceId === entry.id
            ? this.selectedNextTileChoice.tile
            : null;
    }

    /** Returns the pending tile choice when the Dragon & Fairy river end is next. */
    get nextTileChoice(): TileChoiceDefinition | null {
        const entry = this.tileDeck[0];
        return entry &&
            isTileChoiceDefinition(entry) &&
            this.selectedNextTileChoice?.choiceId !== entry.id
            ? entry
            : null;
    }

    /** Selects a variant for the pending river-end piece. */
    chooseNextTileChoice(tileId: string): boolean {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') return false;

        const choice = this.nextTileChoice;
        const tile = choice?.choices.find(({ id }) => id === tileId);
        if (!choice || !tile) return false;

        this.selectedNextTileChoice = { choiceId: choice.id, tile };
        this.rotation = 0;
        this.triggerDragonSymbolIfNeeded();
        return true;
    }

    /** Reports whether the selected expansion rules permit a base feature type. */
    canPlaceMeepleOnFeatureType(featureType: FeatureType): boolean {
        return canPlaceMeepleOnFeatureType(this.selectedExpansionIds, featureType);
    }

    /** Checks whether at least one meeple type can be placed on a pending feature. */
    hasMeeplePlacementChoice(reference: MeeplePlacementReference): boolean {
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

        const usedMeepleIds = new Set(
            this.placedTiles.flatMap((tile) =>
                tile.meeplePlacements.map(({ meepleId }) => meepleId),
            ),
        );
        const reservedMeepleIds = new Set(this.pendingBuilderDoubleTurn?.meepleIds ?? []);
        const availableMeeples = currentPlayer.meeples.filter(
            ({ id }) => !usedMeepleIds.has(id) && !reservedMeepleIds.has(id),
        );
        const hoardCells = new Set(
            this.placedTiles
                .flatMap(getPlacedFeatures)
                .flatMap(({ feature, x, y }) =>
                    feature.type === 'dragonHoard' ? [`${x},${y}`] : [],
                ),
        );
        const isPortal = pendingTile.tile.effect === 'magicPortal';
        const choices: {
            target: MeeplePlacementTarget;
            options: MeeplePlacementOptions;
        }[] = [];

        for (const component of getAllFeatureComponents(this.placedTiles)) {
            if (!['city', 'road', 'field', 'monastery'].includes(component.type)) continue;
            if (!canPlaceMeepleOnFeatureType(this.selectedExpansionIds, component.type)) continue;

            const featureIsOccupied = component.features.some(({ tile, feature }) =>
                tile.meeplePlacements.some((placement) => placement.featureId === feature.id),
            );
            if (featureIsOccupied) continue;

            const options = getMeeplePlacementOptions(
                availableMeeples,
                component.type,
                this.selectedExpansionIds,
            );
            if (options.primary.length === 0) continue;

            for (const { tile, feature, x, y } of component.features) {
                const isPendingTile = tile.x === pendingTile.x && tile.y === pendingTile.y;
                if (
                    !isPendingTile &&
                    (!isPortal || (component.type !== 'field' && component.complete))
                ) {
                    continue;
                }
                if (hoardCells.has(`${x},${y}`)) continue;

                choices.push({
                    target: {
                        tileX: tile.x,
                        tileY: tile.y,
                        cellX: x,
                        cellY: y,
                        featureId: feature.id,
                    },
                    options,
                });
            }
        }

        return choices;
    }

    /** Returns the valid absolute board directions for the pending dragon placement. */
    getDragonDirectionOptions(): Direction[] {
        if (this.turnAction.type === 'place-dragon-hoard' && this.pendingMeepleTile) {
            return getDragonDirectionOptions(this.placedTiles, this.pendingMeepleTile);
        }
        if (this.dragon && this.turnAction.type === 'orient-dragon') {
            return getDragonDirectionOptionsForCell(
                this.placedTiles,
                this.dragon.cellX,
                this.dragon.cellY,
            );
        }
        if (this.turnAction.type === 'redeploy-held-dragon' && this.pendingHeldDragonHoard) {
            return getDragonDirectionOptionsForCell(
                this.placedTiles,
                this.pendingHeldDragonHoard.cellX,
                this.pendingHeldDragonHoard.cellY,
            );
        }
        return [];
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
        this.selectedNextTileChoice = null;
        this.deckReady = true;
        this.triggerDragonSymbolIfNeeded();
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

        if (completedTileTurn && this.tileDeck.length === 0) {
            this.pendingBuilderDoubleTurn = null;
            this.builderDoubleTurnActive = false;
            this.resolveEndGameScoring();
            return;
        }

        const pendingBuilderDoubleTurn = this.pendingBuilderDoubleTurn;
        if (
            pendingBuilderDoubleTurn &&
            pendingBuilderDoubleTurn.playerId === this.currentPlayer?.id
        ) {
            this.transitionTo({
                type: 'confirm-builder-double-turn',
                playerId: pendingBuilderDoubleTurn.playerId,
            });
            return;
        }

        this.builderDoubleTurnActive = false;
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        this.beginCurrentPlayerTurn();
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

    /** Places a meeple on a feature of the tile just placed. */
    placeMeeple(target: MeeplePlacementTarget, meepleTypes: MeepleType[]): boolean;
    /** @deprecated Pass a complete MeeplePlacementTarget instead. */
    placeMeeple(featureId: string, meepleTypes: MeepleType[]): boolean;
    placeMeeple(reference: MeeplePlacementReference, meepleTypes: MeepleType[]): boolean {
        const pendingTile = this.pendingMeepleTile;
        const context = this.getMeeplePlacement(reference, meepleTypes);
        if (!pendingTile || !context) return false;
        const { selectedMeeples, target: validatedTarget } = context;
        const farmer = selectedMeeples.find(({ type }) => type === 'normal' || type === 'big');
        if (selectedMeeples.some(({ type }) => type === 'pig') && !farmer) return false;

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
                          })),
                      ],
                  }
                : tile,
        );

        this.resolveCompletedFeatureComponents(pendingTile);
        this.advanceTurn();
        return true;
    }

    /** Returns available primary and additional meeple choices for a feature. */
    getMeeplePlacementOptions(target: MeeplePlacementTarget): MeeplePlacementOptions;
    /** @deprecated Pass a complete MeeplePlacementTarget instead. */
    getMeeplePlacementOptions(featureId: string): MeeplePlacementOptions;
    getMeeplePlacementOptions(reference: MeeplePlacementReference): MeeplePlacementOptions {
        const context = this.getMeeplePlacementContext(reference);
        return context?.options ?? { primary: [], additional: [] };
    }

    /** Validates a requested meeple combination and resolves the meeples to place. */
    private getMeeplePlacement(reference: MeeplePlacementReference, meepleTypes: MeepleType[]) {
        const context = this.getMeeplePlacementContext(reference);
        if (!context) return null;
        const selectedMeeples = resolveMeeplePlacement(
            meepleTypes,
            context.options,
            context.availableMeeples,
        );
        return selectedMeeples ? { selectedMeeples, target: context.target } : null;
    }

    /** Builds placement context after checking turn, feature, occupancy, and player state. */
    private getMeeplePlacementContext(reference: MeeplePlacementReference) {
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
        const choice =
            typeof reference === 'string'
                ? choices.find(
                      ({ target }) =>
                          target.tileX === pendingTile.x &&
                          target.tileY === pendingTile.y &&
                          target.featureId === reference,
                  )
                : choices.find(
                      ({ target }) =>
                          target.tileX === reference.tileX &&
                          target.tileY === reference.tileY &&
                          target.cellX === reference.cellX &&
                          target.cellY === reference.cellY &&
                          target.featureId === reference.featureId,
                  );
        if (!choice) return null;

        const usedMeepleIds = new Set(
            this.placedTiles.flatMap((tile) =>
                tile.meeplePlacements.map(({ meepleId }) => meepleId),
            ),
        );
        const reservedMeepleIds = new Set(this.pendingBuilderDoubleTurn?.meepleIds ?? []);
        const availableMeeples = currentPlayer.meeples.filter(
            ({ id }) => !usedMeepleIds.has(id) && !reservedMeepleIds.has(id),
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
        const player = this.currentPlayer;
        if (!player || !this.pendingFairyDecision) return [];

        const owned = new Map(
            player.meeples.filter(canCarryFairy).map((meeple) => [meeple.id, meeple] as const),
        );
        return this.placedTiles.flatMap((tile) =>
            tile.meeplePlacements.flatMap((placement) => {
                const meeple = owned.get(placement.meepleId);
                return meeple
                    ? [
                          {
                              meepleId: meeple.id,
                              type: meeple.type,
                              tileX: tile.x,
                              tileY: tile.y,
                              cellX: placement.cellX,
                              cellY: placement.cellY,
                              featureId: placement.featureId,
                          },
                      ]
                    : [];
            }),
        );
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
        if (!decision || decision.pigMeepleId !== this.turnAction.decisionId) return false;

        if (returnFarmer) {
            this.placedTiles = this.placedTiles.map((tile) => ({
                ...tile,
                meeplePlacements: tile.meeplePlacements.filter(
                    ({ meepleId }) => meepleId !== decision.farmerMeepleId,
                ),
            }));
        }
        this.pendingPigDecisions = this.pendingPigDecisions.slice(1);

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
        this.advanceTurn();
        return true;
    }

    /** Finishes score presentation without changing the already-applied game result. */
    finishScoring(): boolean {
        if (this.gameOver || this.turnAction.type !== 'resolve-score') return false;
        if (this.scoreEvents[0]?.id !== this.turnAction.eventId) return false;

        this.scoreEvents = [];
        this.advanceTurn();
        return true;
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
        this.queueTriggeredBuilderDoubleTurn(result.placedTile);
        this.removePlacedTileFromDeck();
        this.selectedNextTileChoice = null;
        this.rotation = 0;
        this.pendingMeepleTile = result.placedTile;
        this.transitionTo({ type: 'place-meeple', tileId: result.placedTile.tile.id });

        return result;
    }

    /** Queues a double turn when a builder's connected feature is extended. */
    private queueTriggeredBuilderDoubleTurn(placedTile: PlacedTile): void {
        const currentPlayer = this.currentPlayer;
        if (!currentPlayer) return;

        const builderIds = new Set(
            currentPlayer.meeples.filter(({ type }) => type === 'builder').map(({ id }) => id),
        );
        const triggeredIds = new Set<string>();

        for (const component of getFeatureComponentsForTile(this.placedTiles, placedTile)) {
            if (component.type !== 'road' && component.type !== 'city') continue;

            for (const { tile, feature } of component.features) {
                for (const placement of tile.meeplePlacements) {
                    if (placement.featureId === feature.id && builderIds.has(placement.meepleId)) {
                        triggeredIds.add(placement.meepleId);
                    }
                }
            }
        }

        if (triggeredIds.size === 0) return;

        this.placedTiles = this.placedTiles.map((tile) => ({
            ...tile,
            meeplePlacements: tile.meeplePlacements.filter(
                ({ meepleId }) => !triggeredIds.has(meepleId),
            ),
        }));
        this.pendingBuilderDoubleTurn = {
            playerId: currentPlayer.id,
            meepleIds: [...triggeredIds],
        };
    }

    /** Starts the dragon interrupt when the next tile bears a dragon symbol. */
    protected triggerDragonSymbolIfNeeded(): void {
        if (
            this.gameOver ||
            this.turnAction.type !== 'draw-or-place-tile' ||
            this.nextTile?.effect !== 'dragon' ||
            !this.dragon
        ) {
            return;
        }

        this.transitionTo({
            type: 'confirm-dragon-symbol',
            tileId: this.nextTile.id,
        });
    }

    /** Scores and returns meeples from features completed by the pending tile. */
    private resolveCompletedFeatureComponents(placedTile: PlacedTile): void {
        const completedFeatureComponents = getCompletedFeatureComponentsForTile(
            this.placedTiles,
            placedTile,
        );
        const includeGoods = this.selectedExpansionIds.includes('traders-and-builders');
        let mayPlaceFairy = false;

        for (const component of completedFeatureComponents) {
            const score = calculateCompletedFeatureScore(component);
            if (score !== null) {
                const beforeScores = new Map(
                    this.players.map(({ id, score: playerScore }) => [id, playerScore]),
                );
                const beforeMeepleIds = new Set(
                    this.placedTiles.flatMap(({ meeplePlacements }) =>
                        meeplePlacements.map(({ meepleId }) => meepleId),
                    ),
                );
                const beforeMeeplePlacements = this.getMeeplePlacementSnapshots();
                const scoringPlayerIds = getFeatureScoringPlayerIds(this.players, component);
                if (
                    this.currentPlayer &&
                    (component.type === 'road' || component.type === 'city') &&
                    !scoringPlayerIds.has(this.currentPlayer.id)
                ) {
                    mayPlaceFairy = true;
                }
                if (
                    this.fairyMeepleId &&
                    component.features.some(({ tile, feature }) =>
                        tile.meeplePlacements.some(
                            ({ meepleId, featureId }) =>
                                meepleId === this.fairyMeepleId && featureId === feature.id,
                        ),
                    )
                ) {
                    this.players = awardFairyBonus(this.players, this.fairyMeepleId);
                    this.fairyMeepleId = null;
                }
                this.players = awardFeaturePoints(this.players, component, score);
                this.placedTiles = returnCompletedFeatureMeeples(this.placedTiles, component);
                this.addScoreEvent({
                    kind: 'completed-feature',
                    label: `Completed ${component.type}`,
                    componentCells: component.features.map(({ x, y }) => ({ x, y })),
                    beforeScores,
                    beforeMeepleIds,
                    beforeMeeplePlacements,
                });
            }

            if (includeGoods && this.currentPlayer) {
                this.players = awardCompletedCityGoods(
                    this.players,
                    component,
                    this.currentPlayer.id,
                );
            }
        }

        if (mayPlaceFairy && this.selectedExpansionIds.includes('dragon-and-fairy')) {
            this.pendingFairyDecision = true;
        }

        const coatOfArmsCityCompleted =
            includeGoods &&
            completedFeatureComponents.some(
                (component) =>
                    component.type === 'city' &&
                    component.features.some(({ feature }) =>
                        feature.attributes?.some(({ type }) => type === 'coatOfArms'),
                    ),
            );
        if (!coatOfArmsCityCompleted) return;

        const beforePigScores = new Map(
            this.players.map(({ id, score: playerScore }) => [id, playerScore]),
        );
        const beforePigMeeplePlacements = this.getMeeplePlacementSnapshots();
        const result = scoreTriggeredPigs(this.players, this.placedTiles);
        this.players = result.players;
        this.placedTiles = result.placedTiles;
        this.pendingPigDecisions = result.decisions;
        for (const decision of result.decisions) {
            const beforeScore = beforePigScores.get(decision.playerId) ?? 0;
            const points =
                (this.players.find(({ id }) => id === decision.playerId)?.score ?? beforeScore) -
                beforeScore;
            if (points <= 0) continue;
            this.scoreEvents = [
                ...this.scoreEvents,
                {
                    id: `pig-${this.scoreEvents.length}-${decision.pigMeepleId}`,
                    kind: 'pig',
                    label: 'Pig scoring',
                    points: [{ playerId: decision.playerId, points: decision.points }],
                    returnedMeepleIds: [decision.pigMeepleId],
                    returnedMeeplePlacements: beforePigMeeplePlacements.filter(
                        ({ placement }) => placement.meepleId === decision.pigMeepleId,
                    ),
                    cells: [],
                },
            ];
        }
    }

    /** Advances to the next blocking action or completes the current turn. */
    private advanceTurn(): void {
        if (this.scoreEvents.length > 0) {
            this.transitionTo({
                type: 'resolve-score',
                eventId: this.scoreEvents[0]!.id,
            });
            return;
        }

        if (this.endGameScoringResolved) {
            this.pendingMeepleTile = null;
            this.gameOver = true;
            this.transitionTo({ type: 'game-over' });
            return;
        }

        if (this.pendingPigDecisions.length > 0) {
            this.transitionTo({
                type: 'resolve-pig',
                decisionId: this.pendingPigDecisions[0]!.pigMeepleId,
            });
            return;
        }

        if (this.pendingFairyDecision && this.getFairyPlacementTargets().length > 0) {
            this.transitionTo({
                type: 'place-fairy',
                meepleIds: this.getFairyPlacementTargets().map(({ meepleId }) => meepleId),
            });
            return;
        }
        this.pendingFairyDecision = false;

        if (this.pendingMeepleTile && getDragonHoardLocation(this.pendingMeepleTile)) {
            this.transitionTo({
                type: 'place-dragon-hoard',
                tileId: this.pendingMeepleTile.tile.id,
            });
            return;
        }

        this.completeTurn();
    }

    /** Calculates final scores once and queues the result for presentation. */
    private resolveEndGameScoring(): void {
        if (this.gameOver || this.endGameScoringResolved) return;

        if (!this.endGameScoringEnabled()) {
            this.endGameScoringResolved = true;
            this.advanceTurn();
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
        const beforeMeeplePlacements = this.getMeeplePlacementSnapshots();
        const result = scoreEndGame(
            this.players,
            this.placedTiles,
            this.selectedExpansionIds.includes('farmers'),
            this.selectedExpansionIds.includes('traders-and-builders'),
            this.fairyMeepleId,
        );
        this.players = result.players;
        this.fairyMeepleId = null;
        this.placedTiles = result.placedTiles;
        this.pendingMeepleTile = null;
        this.pendingHeldDragonHoard = null;
        this.pendingBuilderDoubleTurn = null;
        this.builderDoubleTurnActive = false;
        this.endGameScoringResolved = true;
        this.addScoreEvent({
            kind: 'end-game',
            label: 'Final scoring',
            componentCells: [],
            beforeScores,
            beforeMeepleIds,
            beforeMeeplePlacements,
        });
        this.advanceTurn();
    }

    protected removePlacedTileFromDeck(): void {
        this.tileDeck = this.tileDeck.slice(1);
    }

    protected endGameScoringEnabled(): boolean {
        return true;
    }

    /** Applies shared turn-start interrupts for ordinary and builder turns. */
    private beginCurrentPlayerTurn(): void {
        this.transitionTo({ type: 'draw-or-place-tile' });
        if (this.dragonPlayerId === this.currentPlayer?.id) {
            this.pendingHeldDragonHoard = null;
            this.transitionTo({
                type: 'redeploy-held-dragon',
                playerId: this.dragonPlayerId,
            });
            return;
        }
        this.triggerDragonSymbolIfNeeded();
    }

    /** Sweeps once and transfers an off-board dragon to the fairy owner when interrupted. */
    private applyDragonSweep(): boolean {
        if (!this.dragon) return false;
        const result = sweepDragon(this.placedTiles, this.dragon, this.fairyMeepleId);
        this.placedTiles = result.placedTiles;
        this.dragon = result.dragon;
        if (!result.fairyInterrupted || !result.fairyMeepleId) return false;

        this.dragonPlayerId = getMeepleOwner(this.players, result.fairyMeepleId).id;
        this.dragon = null;
        this.pendingHeldDragonHoard = null;
        this.transitionTo({ type: 'draw-or-place-tile' });
        return true;
    }

    /** Centralizes all blocking-action transitions made by the turn state. */
    protected transitionTo(action: TurnAction): void {
        this.currentTurnAction = action;
    }

    private addScoreEvent({
        kind,
        label,
        componentCells,
        beforeScores,
        beforeMeepleIds,
        beforeMeeplePlacements,
    }: {
        kind: ScoreEvent['kind'];
        label: string;
        componentCells: { x: number; y: number }[];
        beforeScores: Map<string, number>;
        beforeMeepleIds: Set<string>;
        beforeMeeplePlacements: ScoreEvent['returnedMeeplePlacements'];
    }): void {
        const remainingMeepleIds = new Set(
            this.placedTiles.flatMap(({ meeplePlacements }) =>
                meeplePlacements.map(({ meepleId }) => meepleId),
            ),
        );
        const points = this.getScoreDeltas(beforeScores);
        const returnedMeepleIds = [...beforeMeepleIds].filter((id) => !remainingMeepleIds.has(id));
        if (points.length === 0 && returnedMeepleIds.length === 0) return;

        this.scoreEvents = [
            ...this.scoreEvents,
            {
                id: `${kind}-${this.scoreEvents.length}`,
                kind,
                label,
                points,
                returnedMeepleIds,
                returnedMeeplePlacements: beforeMeeplePlacements.filter(({ placement }) =>
                    returnedMeepleIds.includes(placement.meepleId),
                ),
                cells: [
                    ...new Map(
                        componentCells.map((cell) => [`${cell.x},${cell.y}`, cell]),
                    ).values(),
                ],
            },
        ];
    }

    /** Shows score-event meeples until their removal is confirmed by the player. */
    getDisplayPlacedTiles(): PlacedTile[] {
        if (this.scoreEvents.length === 0) return this.placedTiles;

        const pendingPlacementsByTile = new Map<string, PlacedTile['meeplePlacements']>();
        for (const event of this.scoreEvents) {
            for (const { tileX, tileY, placement } of event.returnedMeeplePlacements) {
                const key = `${tileX},${tileY}`;
                pendingPlacementsByTile.set(key, [
                    ...(pendingPlacementsByTile.get(key) ?? []),
                    placement,
                ]);
            }
        }

        return this.placedTiles.map((tile) => {
            const pending = pendingPlacementsByTile.get(`${tile.x},${tile.y}`);
            return pending
                ? { ...tile, meeplePlacements: [...tile.meeplePlacements, ...pending] }
                : tile;
        });
    }

    private getMeeplePlacementSnapshots(): ScoreEvent['returnedMeeplePlacements'] {
        return this.placedTiles.flatMap((tile) =>
            tile.meeplePlacements.map((placement) => ({
                tileX: tile.x,
                tileY: tile.y,
                placement: { ...placement },
            })),
        );
    }

    private getScoreDeltas(beforeScores: Map<string, number>) {
        return this.players.flatMap(({ id, score }) => {
            const points = score - (beforeScores.get(id) ?? 0);
            return points === 0 ? [] : [{ playerId: id, points }];
        });
    }
}
