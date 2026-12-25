import type {
    DragonState,
    ExpansionId,
    FairyPlacementTarget,
    PlacementResult,
    TurnPhase,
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
import { placeTile } from '#lib/game/game.ts';
import {
    getAllFeatureComponents,
    getCompletedFeaturesForTile,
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
import { canPlaceMeepleOnFeature } from '#lib/game/expansionRules.ts';
import { getAvailableMeepleCounts, initializePlayers } from '#lib/game/players.ts';
import { getMeeplePlacementOptions, resolveMeeplePlacement } from '#lib/game/meeplePlacement.ts';

export class GameState {
    tileDeck = $state<TileDeckEntry[]>([]);
    deckReady = $state(false);
    placedTiles = $state<PlacedTile[]>([]);
    rotation = $state(0);
    players = $state<Player[]>([]);
    currentPlayerIndex = $state(0);
    turnPhase = $state<TurnPhase>('placing-tile');
    pendingMeepleTile = $state<PlacedTile | null>(null);
    dragon = $state<DragonState | null>(null);
    dragonPlayerId = $state<string | null>(null);
    fairyMeepleId = $state<string | null>(null);
    pendingFairyDecision = $state(false);
    pendingHeldDragonHoard = $state<{ cellX: number; cellY: number } | null>(null);
    pendingPigDecisions = $state<PendingPigDecision[]>([]);
    pendingBuilderDoubleTurn = $state<{ playerId: string; meepleIds: string[] } | null>(null);
    builderDoubleTurnActive = $state(false);
    gameOver = $state(false);
    private selectedNextTileChoice = $state<{ choiceId: string; tile: TileDefinition } | null>(
        null,
    );

    /** Returns the player whose turn is active, or null before players are initialized. */
    get currentPlayer(): Player | null {
        return this.players[this.currentPlayerIndex] ?? null;
    }

    /** Places the starting tile and retains the tile catalog for deck setup. */
    constructor(
        private readonly baseTiles: TileDefinition[],
        readonly startTile: TileDefinition,
        readonly selectedExpansions: ExpansionId[] = [],
        private readonly openingTiles: TileDefinition[] = [],
        private readonly openingEndChoice?: TileChoiceDefinition,
    ) {
        this.placedTiles = [
            {
                tile: startTile,
                x: 0,
                y: 0,
                rotation: 0,
                meeples: [],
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
        if (this.gameOver || this.turnPhase !== 'placing-tile') return false;

        const choice = this.nextTileChoice;
        const tile = choice?.choices.find(({ id }) => id === tileId);
        if (!choice || !tile) return false;

        this.selectedNextTileChoice = { choiceId: choice.id, tile };
        this.rotation = 0;
        this.activateDragonSymbol();
        return true;
    }

    /** Reports whether the selected expansion rules permit a base feature type. */
    canPlaceMeeple(featureType: FeatureType): boolean {
        return canPlaceMeepleOnFeature(this.selectedExpansions, featureType);
    }

    /** Checks whether at least one meeple type can be placed on a pending feature. */
    canPlaceMeepleOnPendingTile(target: string | MeeplePlacementTarget): boolean {
        return this.getMeeplePlacementOptions(target).primary.length > 0;
    }

    /** Returns every legal board target for the current meeple placement phase. */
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
            this.turnPhase !== 'placing-meeple' ||
            !pendingTile ||
            !currentPlayer
        ) {
            return [];
        }

        const usedMeepleIds = new Set(
            this.placedTiles.flatMap((tile) => tile.meeples.map(({ meepleId }) => meepleId)),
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
            if (!canPlaceMeepleOnFeature(this.selectedExpansions, component.type)) continue;

            const featureIsOccupied = component.features.some(({ tile, feature }) =>
                tile.meeples.some((meeple) => meeple.featureId === feature.id),
            );
            if (featureIsOccupied) continue;

            const options = getMeeplePlacementOptions(
                availableMeeples,
                component.type,
                this.selectedExpansions,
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
        if (this.turnPhase === 'placing-dragon' && this.pendingMeepleTile) {
            return getDragonDirectionOptions(this.placedTiles, this.pendingMeepleTile);
        }
        if (
            this.dragon &&
            (this.turnPhase === 'orienting-dragon-after-first-sweep' ||
                this.turnPhase === 'orienting-dragon-after-second-sweep')
        ) {
            return getDragonDirectionOptionsForCell(
                this.placedTiles,
                this.dragon.cellX,
                this.dragon.cellY,
            );
        }
        if (this.turnPhase === 'placing-held-dragon' && this.pendingHeldDragonHoard) {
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
        if (this.turnPhase !== 'placing-held-dragon') return [];
        return getAllDragonHoardCells(this.placedTiles);
    }

    /** Selects the hoard for a dragon currently held by a player. */
    chooseHeldDragonHoard(cellX: number, cellY: number): boolean {
        if (
            this.gameOver ||
            this.turnPhase !== 'placing-held-dragon' ||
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

        if (this.turnPhase === 'placing-dragon' && pendingTile) {
            const hoard = getDragonHoardLocation(pendingTile);
            if (!hoard) return false;

            this.dragon = { cellX: hoard.x, cellY: hoard.y, direction };
            this.dragonPlayerId = null;
            this.finishTurn();
            this.resolveEndGameIfDeckEmpty();
            return true;
        }

        if (
            this.turnPhase === 'placing-held-dragon' &&
            this.pendingHeldDragonHoard &&
            this.dragonPlayerId === this.currentPlayer?.id
        ) {
            this.dragon = { ...this.pendingHeldDragonHoard, direction };
            this.dragonPlayerId = null;
            this.pendingHeldDragonHoard = null;
            this.turnPhase = 'placing-tile';
            return true;
        }

        if (!this.dragon) return false;
        this.dragon = { ...this.dragon, direction };

        if (this.turnPhase === 'orienting-dragon-after-first-sweep') {
            if (!this.applyDragonSweep()) {
                this.turnPhase = 'orienting-dragon-after-second-sweep';
            }
        } else if (this.turnPhase === 'orienting-dragon-after-second-sweep') {
            this.turnPhase = 'placing-tile';
        } else {
            return false;
        }

        return true;
    }

    /** Creates and shuffles the draw deck, then marks it ready. */
    initializeDeck(): void {
        this.tileDeck = createExpansionDeck(
            this.openingTiles,
            this.baseTiles,
            this.startTile,
            this.openingEndChoice,
        );
        this.selectedNextTileChoice = null;
        this.deckReady = true;
        this.activateDragonSymbol();
    }

    /** Initializes numbered players and their starting sets of meeples. */
    initializePlayers(playerCount: number): void {
        this.players = initializePlayers(playerCount, this.selectedExpansions);
        this.currentPlayerIndex = 0;
    }

    /** Advances to the next player, wrapping to the first player after the last. */
    finishTurn(): void {
        this.pendingMeepleTile = null;
        this.turnPhase = 'placing-tile';
        if (this.players.length === 0) return;

        if (this.pendingBuilderDoubleTurn?.playerId === this.currentPlayer?.id) {
            this.turnPhase = 'builder-double-turn-ack';
            return;
        }

        this.builderDoubleTurnActive = false;
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        this.beginCurrentPlayerTurn();
    }

    /** Starts the second tile placement of a builder double turn after acknowledgment. */
    startBuilderDoubleTurn(): boolean {
        if (
            this.gameOver ||
            this.turnPhase !== 'builder-double-turn-ack' ||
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
    placeMeeple(
        targetOrFeatureId: MeeplePlacementTarget | string,
        meepleTypes: MeepleType[],
    ): boolean {
        const pendingTile = this.pendingMeepleTile;
        const placement = this.getMeeplePlacement(targetOrFeatureId, meepleTypes);
        if (!pendingTile || !placement) return false;
        const { meeples, target } = placement;
        const farmer = meeples.find(({ type }) => type === 'normal' || type === 'big');
        if (meeples.some(({ type }) => type === 'pig') && !farmer) return false;

        this.placedTiles = this.placedTiles.map((tile) =>
            tile.x === target.tileX && tile.y === target.tileY
                ? {
                      ...tile,
                      meeples: [
                          ...tile.meeples,
                          ...meeples.map(({ id, type }) => ({
                              meepleId: id,
                              featureId: target.featureId,
                              cellX: target.cellX,
                              cellY: target.cellY,
                              ...(type === 'pig' ? { attachedMeepleId: farmer?.id } : {}),
                          })),
                      ],
                  }
                : tile,
        );

        this.resolveCompletedFeatures(pendingTile);
        this.finishMeeplePhase();
        return true;
    }

    /** Returns available primary and additional meeple choices for a feature. */
    getMeeplePlacementOptions(
        targetOrFeatureId: MeeplePlacementTarget | string,
    ): MeeplePlacementOptions {
        const placement = this.getMeeplePlacementContext(targetOrFeatureId);
        return placement?.options ?? { primary: [], additional: [] };
    }

    /** Validates a requested meeple combination and resolves the meeples to place. */
    private getMeeplePlacement(
        targetOrFeatureId: MeeplePlacementTarget | string,
        meepleTypes: MeepleType[],
    ) {
        const placement = this.getMeeplePlacementContext(targetOrFeatureId);
        if (!placement) return null;
        const meeples = resolveMeeplePlacement(
            meepleTypes,
            placement.options,
            placement.availableMeeples,
        );
        return meeples ? { meeples, target: placement.target } : null;
    }

    /** Builds placement context after checking turn, feature, occupancy, and player state. */
    private getMeeplePlacementContext(targetOrFeatureId: MeeplePlacementTarget | string) {
        const pendingTile = this.pendingMeepleTile;
        const currentPlayer = this.currentPlayer;
        if (
            this.gameOver ||
            this.turnPhase !== 'placing-meeple' ||
            !pendingTile ||
            !currentPlayer
        ) {
            return null;
        }

        const choice =
            typeof targetOrFeatureId === 'string'
                ? this.getMeeplePlacementChoices().find(
                      ({ target }) =>
                          target.tileX === pendingTile.x &&
                          target.tileY === pendingTile.y &&
                          target.featureId === targetOrFeatureId,
                  )
                : this.getMeeplePlacementChoices().find(
                      ({ target }) =>
                          target.tileX === targetOrFeatureId.tileX &&
                          target.tileY === targetOrFeatureId.tileY &&
                          target.cellX === targetOrFeatureId.cellX &&
                          target.cellY === targetOrFeatureId.cellY &&
                          target.featureId === targetOrFeatureId.featureId,
                  );
        if (!choice) return null;

        const usedMeepleIds = new Set(
            this.placedTiles.flatMap((tile) => tile.meeples.map(({ meepleId }) => meepleId)),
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
        if (this.gameOver || this.turnPhase !== 'placing-meeple' || !pendingTile) return;
        this.resolveCompletedFeatures(pendingTile);
        this.finishMeeplePhase();
    }

    /** Returns surviving scoring followers owned by the active player. */
    getFairyPlacementTargets(): FairyPlacementTarget[] {
        const player = this.currentPlayer;
        if (!player || !this.pendingFairyDecision) return [];

        const owned = new Map(
            player.meeples.filter(canCarryFairy).map((meeple) => [meeple.id, meeple] as const),
        );
        return this.placedTiles.flatMap((tile) =>
            tile.meeples.flatMap((placement) => {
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
            this.turnPhase !== 'placing-fairy' ||
            !this.getFairyPlacementTargets().some((target) => target.meepleId === meepleId)
        ) {
            return false;
        }

        this.fairyMeepleId = meepleId;
        this.pendingFairyDecision = false;
        this.finishMeeplePhase();
        return true;
    }

    /** Continues the turn without assigning the available fairy. */
    skipFairy(): void {
        if (this.gameOver || this.turnPhase !== 'placing-fairy') return;
        this.pendingFairyDecision = false;
        this.finishMeeplePhase();
    }

    /** Resolves one pig's optional farmer return, then advances when the queue is empty. */
    resolvePigDecision(returnFarmer: boolean): boolean {
        if (this.gameOver || this.turnPhase !== 'resolving-pigs') return false;
        const decision = this.pendingPigDecisions[0];
        if (!decision) return false;

        if (returnFarmer) {
            this.placedTiles = this.placedTiles.map((tile) => ({
                ...tile,
                meeples: tile.meeples.filter(
                    ({ meepleId }) => meepleId !== decision.farmerMeepleId,
                ),
            }));
        }
        this.pendingPigDecisions = this.pendingPigDecisions.slice(1);

        if (this.pendingPigDecisions.length === 0) {
            this.finishMeeplePhase();
        }
        return true;
    }

    /** Counts available meeples by type for the supplied player. */
    getAvailableMeepleCounts(player: Player): { type: MeepleType; count: number }[] {
        const counts = getAvailableMeepleCounts(player, this.placedTiles);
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
        if (this.gameOver || this.turnPhase !== 'placing-tile') return { placed: false };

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
        this.reserveTriggeredBuilder(result.placedTile);
        this.advanceDeckAfterPlacement();
        this.selectedNextTileChoice = null;
        this.rotation = 0;
        this.pendingMeepleTile = result.placedTile;
        this.turnPhase = 'placing-meeple';

        return result;
    }

    /** Removes active-player builders whose connected features were extended. */
    private reserveTriggeredBuilder(placedTile: PlacedTile): void {
        const currentPlayer = this.currentPlayer;
        if (!currentPlayer) return;

        const builderIds = new Set(
            currentPlayer.meeples.filter(({ type }) => type === 'builder').map(({ id }) => id),
        );
        const triggeredIds = new Set<string>();

        for (const component of getFeatureComponentsForTile(this.placedTiles, placedTile)) {
            if (component.type !== 'road' && component.type !== 'city') continue;

            for (const { tile, feature } of component.features) {
                for (const placement of tile.meeples) {
                    if (placement.featureId === feature.id && builderIds.has(placement.meepleId)) {
                        triggeredIds.add(placement.meepleId);
                    }
                }
            }
        }

        if (triggeredIds.size === 0) return;

        this.placedTiles = this.placedTiles.map((tile) => ({
            ...tile,
            meeples: tile.meeples.filter(({ meepleId }) => !triggeredIds.has(meepleId)),
        }));
        this.pendingBuilderDoubleTurn = {
            playerId: currentPlayer.id,
            meepleIds: [...triggeredIds],
        };
    }

    /** Starts the two-sweep interrupt when the current tile bears a dragon symbol. */
    protected activateDragonSymbol(): void {
        if (
            this.gameOver ||
            this.turnPhase !== 'placing-tile' ||
            this.nextTile?.effect !== 'dragon' ||
            !this.dragon
        ) {
            return;
        }

        if (!this.applyDragonSweep()) {
            this.turnPhase = 'orienting-dragon-after-first-sweep';
        }
    }

    /** Scores and returns meeples from features completed by the pending tile. */
    private resolveCompletedFeatures(placedTile: PlacedTile): void {
        const completedComponents = getCompletedFeaturesForTile(this.placedTiles, placedTile);
        const includeGoods = this.selectedExpansions.includes('traders-and-builders');
        let mayPlaceFairy = false;

        for (const component of completedComponents) {
            const score = calculateCompletedFeatureScore(component);
            if (score !== null) {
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
                        tile.meeples.some(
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
            }

            if (includeGoods && this.currentPlayer) {
                this.players = awardCompletedCityGoods(
                    this.players,
                    component,
                    this.currentPlayer.id,
                );
            }
        }

        if (mayPlaceFairy && this.selectedExpansions.includes('dragon-and-fairy')) {
            this.pendingFairyDecision = true;
        }

        const coatOfArmsCityCompleted =
            includeGoods &&
            completedComponents.some(
                (component) =>
                    component.type === 'city' &&
                    component.features.some(({ feature }) =>
                        feature.attributes?.some(({ type }) => type === 'coatOfArms'),
                    ),
            );
        if (!coatOfArmsCityCompleted) return;

        const result = scoreTriggeredPigs(this.players, this.placedTiles);
        this.players = result.players;
        this.placedTiles = result.placedTiles;
        this.pendingPigDecisions = result.decisions;
    }

    /** Advances the turn unless pig-triggered farmer choices still need resolving. */
    private finishMeeplePhase(): void {
        if (this.pendingPigDecisions.length > 0) {
            this.turnPhase = 'resolving-pigs';
            return;
        }

        if (this.pendingFairyDecision && this.getFairyPlacementTargets().length > 0) {
            this.turnPhase = 'placing-fairy';
            return;
        }
        this.pendingFairyDecision = false;

        if (this.pendingMeepleTile && getDragonHoardLocation(this.pendingMeepleTile)) {
            this.turnPhase = 'placing-dragon';
            return;
        }

        this.finishTurn();
        this.resolveEndGameIfDeckEmpty();
    }

    /** Scores unfinished features and fields after the final tile turn is resolved. */
    private resolveEndGameIfDeckEmpty(): void {
        if (!this.shouldResolveEndGame() || this.tileDeck.length !== 0 || this.gameOver) return;

        const result = scoreEndGame(
            this.players,
            this.placedTiles,
            this.selectedExpansions.includes('farmers'),
            this.selectedExpansions.includes('traders-and-builders'),
            this.fairyMeepleId,
        );
        this.players = result.players;
        this.fairyMeepleId = null;
        this.placedTiles = result.placedTiles;
        this.pendingMeepleTile = null;
        this.pendingHeldDragonHoard = null;
        this.pendingBuilderDoubleTurn = null;
        this.builderDoubleTurnActive = false;
        this.turnPhase = 'placing-tile';
        this.gameOver = true;
    }

    protected advanceDeckAfterPlacement(): void {
        this.tileDeck = this.tileDeck.slice(1);
    }

    protected shouldResolveEndGame(): boolean {
        return true;
    }

    /** Applies shared turn-start interrupts for ordinary and builder turns. */
    private beginCurrentPlayerTurn(): void {
        this.turnPhase = 'placing-tile';
        if (this.dragonPlayerId === this.currentPlayer?.id) {
            this.pendingHeldDragonHoard = null;
            this.turnPhase = 'placing-held-dragon';
            return;
        }
        this.activateDragonSymbol();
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
        this.turnPhase = 'placing-tile';
        return true;
    }
}
