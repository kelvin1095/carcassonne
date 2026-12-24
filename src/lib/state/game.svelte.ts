import type { DragonState, ExpansionId, PlacementResult, TurnPhase } from '#lib/types/game.ts';
import {
    isTileChoiceDefinition,
    type PlacedTile,
    type TileChoiceDefinition,
    type TileDeckEntry,
    type TileDefinition,
    type FeatureType,
    type Direction,
} from '#lib/types/tiles.ts';
import { getDragonDirectionOptions, getDragonHoardLocation } from '#lib/game/dragon.ts';
import { createExpansionDeck } from '#lib/game/deck.ts';
import { placeTile } from '#lib/game/game.ts';
import {
    getCompletedFeaturesForTile,
    getFeatureComponent,
    getFeatureComponentsForTile,
} from '#lib/game/feature.ts';
import {
    awardFeaturePoints,
    calculateCompletedFeatureScore,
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
        readonly tileSelectionEnabled = false,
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
        return true;
    }

    /** Replaces the next tile while using the repeatable scoring-lab deck. */
    selectNextTile(tile: TileDefinition): boolean {
        if (!this.tileSelectionEnabled || this.gameOver || this.turnPhase !== 'placing-tile') {
            return false;
        }

        this.tileDeck = [tile];
        this.deckReady = true;
        this.selectedNextTileChoice = null;
        this.rotation = 0;
        return true;
    }

    /** Reports whether the selected expansion rules permit a base feature type. */
    canPlaceMeeple(featureType: FeatureType): boolean {
        return canPlaceMeepleOnFeature(this.selectedExpansions, featureType);
    }

    /** Checks whether at least one meeple type can be placed on a pending feature. */
    canPlaceMeepleOnPendingTile(featureId: string): boolean {
        return this.getMeeplePlacementOptions(featureId).primary.length > 0;
    }

    /** Returns the valid absolute board directions for the pending dragon placement. */
    getDragonDirectionOptions(): Direction[] {
        if (this.turnPhase !== 'placing-dragon' || !this.pendingMeepleTile) return [];
        return getDragonDirectionOptions(this.placedTiles, this.pendingMeepleTile);
    }

    /** Moves and orients the neutral dragon, then resumes the normal meeple phase. */
    placeDragon(direction: Direction): boolean {
        const pendingTile = this.pendingMeepleTile;
        if (this.gameOver || this.turnPhase !== 'placing-dragon' || !pendingTile) return false;
        if (!this.getDragonDirectionOptions().includes(direction)) return false;

        const hoard = getDragonHoardLocation(pendingTile);
        if (!hoard) return false;

        this.dragon = {
            tileX: pendingTile.x,
            tileY: pendingTile.y,
            featureId: hoard.feature.id,
            direction,
        };
        this.turnPhase = 'placing-meeple';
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
        this.turnPhase = 'placing-tile';
        return true;
    }

    /** Places a meeple on a feature of the tile just placed. */
    placeMeeple(featureId: string, meepleTypes: MeepleType[]): boolean {
        const pendingTile = this.pendingMeepleTile;
        const placement = this.getMeeplePlacement(featureId, meepleTypes);
        if (!pendingTile || !placement) return false;
        const { meeples } = placement;
        const farmer = meeples.find(({ type }) => type === 'normal' || type === 'big');
        if (meeples.some(({ type }) => type === 'pig') && !farmer) return false;

        this.placedTiles = this.placedTiles.map((tile) =>
            tile.x === pendingTile.x && tile.y === pendingTile.y
                ? {
                      ...tile,
                      meeples: [
                          ...tile.meeples,
                          ...meeples.map(({ id, type }) => ({
                              meepleId: id,
                              featureId,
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
    getMeeplePlacementOptions(featureId: string): MeeplePlacementOptions {
        const placement = this.getMeeplePlacementContext(featureId);
        if (!placement) return { primary: [], additional: [] };
        return getMeeplePlacementOptions(
            placement.availableMeeples,
            placement.featureType,
            this.selectedExpansions,
        );
    }

    /** Validates a requested meeple combination and resolves the meeples to place. */
    private getMeeplePlacement(featureId: string, meepleTypes: MeepleType[]) {
        const placement = this.getMeeplePlacementContext(featureId);
        if (!placement) return null;
        const options = this.getMeeplePlacementOptions(featureId);
        const meeples = resolveMeeplePlacement(meepleTypes, options, placement.availableMeeples);
        return meeples ? { meeples } : null;
    }

    /** Builds placement context after checking turn, feature, occupancy, and player state. */
    private getMeeplePlacementContext(featureId: string) {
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

        const component = getFeatureComponent(
            this.placedTiles,
            pendingTile.x,
            pendingTile.y,
            featureId,
        );
        if (!component || !['city', 'road', 'field', 'monastery'].includes(component.type)) {
            return null;
        }
        if (getDragonHoardLocation(pendingTile)) return null;
        if (!canPlaceMeepleOnFeature(this.selectedExpansions, component.type)) return null;

        const featureIsOccupied = component.features.some(({ tile, feature }) =>
            tile.meeples.some((meeple) => meeple.featureId === feature.id),
        );
        if (featureIsOccupied) return null;

        const usedMeepleIds = new Set(
            this.placedTiles.flatMap((tile) => tile.meeples.map(({ meepleId }) => meepleId)),
        );
        const reservedMeepleIds = new Set(this.pendingBuilderDoubleTurn?.meepleIds ?? []);
        const availableMeeples = currentPlayer.meeples.filter(
            ({ id }) => !usedMeepleIds.has(id) && !reservedMeepleIds.has(id),
        );

        return { availableMeeples, featureType: component.type };
    }

    /** Ends the current turn without placing a meeple. */
    skipMeeple(): void {
        const pendingTile = this.pendingMeepleTile;
        if (this.gameOver || this.turnPhase !== 'placing-meeple' || !pendingTile) return;
        this.resolveCompletedFeatures(pendingTile);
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
            this.finishTurn();
            this.resolveEndGameIfDeckEmpty();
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
        if (!this.tileSelectionEnabled) {
            this.tileDeck = this.tileDeck.slice(1);
        }
        this.selectedNextTileChoice = null;
        this.rotation = 0;
        this.pendingMeepleTile = result.placedTile;
        this.turnPhase = getDragonHoardLocation(result.placedTile)
            ? 'placing-dragon'
            : 'placing-meeple';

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

    /** Scores and returns meeples from features completed by the pending tile. */
    private resolveCompletedFeatures(placedTile: PlacedTile): void {
        const completedComponents = getCompletedFeaturesForTile(this.placedTiles, placedTile);
        const includeGoods = this.selectedExpansions.includes('traders-and-builders');

        for (const component of completedComponents) {
            const score = calculateCompletedFeatureScore(component);
            if (score !== null) {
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

        this.finishTurn();
        this.resolveEndGameIfDeckEmpty();
    }

    /** Scores unfinished features and fields after the final tile turn is resolved. */
    private resolveEndGameIfDeckEmpty(): void {
        if (this.tileSelectionEnabled || this.tileDeck.length !== 0 || this.gameOver) return;

        const result = scoreEndGame(
            this.players,
            this.placedTiles,
            this.selectedExpansions.includes('farmers'),
            this.selectedExpansions.includes('traders-and-builders'),
        );
        this.players = result.players;
        this.placedTiles = result.placedTiles;
        this.pendingMeepleTile = null;
        this.pendingBuilderDoubleTurn = null;
        this.builderDoubleTurnActive = false;
        this.turnPhase = 'placing-tile';
        this.gameOver = true;
    }
}
