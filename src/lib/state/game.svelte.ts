import type { DragPosition, ExpansionId, PlacementResult, TurnPhase } from '#lib/types/game.ts';
import {
    isTileChoiceDefinition,
    type PlacedTile,
    type TileChoiceDefinition,
    type TileDeckEntry,
    type TileDefinition,
    type FeatureType,
} from '#lib/types/tiles.ts';
import { createExpansionDeck } from '#lib/game/deck.ts';
import { placeTile } from '#lib/game/game.ts';
import { getCompletedFeaturesForTile, getFeatureComponent } from '#lib/game/feature.ts';
import {
    awardFeaturePoints,
    calculateCompletedFeatureScore,
    returnCompletedFeatureMeeples,
    scoreEndGame,
} from '#lib/game/scoring.ts';
import type { Player } from '#lib/types/player.ts';
import type { MeeplePlacementOptions, MeepleType } from '#lib/types/meeple.ts';
import { canPlaceMeepleOnFeature } from '#lib/game/expansionRules.ts';
import { getAvailableMeepleCounts, initializePlayers } from '#lib/game/players.ts';
import { getMeeplePlacementOptions, resolveMeeplePlacement } from '#lib/game/meeplePlacement.ts';

export class GameState {
    tileDeck = $state<TileDeckEntry[]>([]);
    deckReady = $state(false);
    placedTiles = $state<PlacedTile[]>([]);
    rotation = $state(0);
    dragPosition = $state<DragPosition | null>(null);
    players = $state<Player[]>([]);
    currentPlayerIndex = $state(0);
    turnPhase = $state<TurnPhase>('placing-tile');
    pendingMeepleTile = $state<PlacedTile | null>(null);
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
        return entry && isTileChoiceDefinition(entry) ? entry : null;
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

    /** Reports whether the selected expansion rules permit a base feature type. */
    canPlaceMeeple(featureType: FeatureType): boolean {
        return canPlaceMeepleOnFeature(this.selectedExpansions, featureType);
    }

    /** Checks whether at least one meeple type can be placed on a pending feature. */
    canPlaceMeepleOnPendingTile(featureId: string): boolean {
        return this.getMeeplePlacementOptions(featureId).primary.length > 0;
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
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    }

    /** Places a meeple on a feature of the tile just placed. */
    placeMeeple(featureId: string, meepleTypes: MeepleType[]): boolean {
        const pendingTile = this.pendingMeepleTile;
        const placement = this.getMeeplePlacement(featureId, meepleTypes);
        if (!pendingTile || !placement) return false;
        const { meeples } = placement;

        this.placedTiles = this.placedTiles.map((tile) =>
            tile.x === pendingTile.x && tile.y === pendingTile.y
                ? {
                      ...tile,
                      meeples: [
                          ...tile.meeples,
                          ...meeples.map(({ id }) => ({ meepleId: id, featureId })),
                      ],
                  }
                : tile,
        );

        this.resolveCompletedFeatures(pendingTile);
        this.finishTurn();
        this.resolveEndGameIfDeckEmpty();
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
        if (!canPlaceMeepleOnFeature(this.selectedExpansions, component.type)) return null;

        const featureIsOccupied = component.features.some(({ tile, feature }) =>
            tile.meeples.some((meeple) => meeple.featureId === feature.id),
        );
        if (featureIsOccupied) return null;

        const usedMeepleIds = new Set(
            this.placedTiles.flatMap((tile) => tile.meeples.map(({ meepleId }) => meepleId)),
        );
        const availableMeeples = currentPlayer.meeples.filter(({ id }) => !usedMeepleIds.has(id));

        return { availableMeeples, featureType: component.type };
    }

    /** Ends the current turn without placing a meeple. */
    skipMeeple(): void {
        const pendingTile = this.pendingMeepleTile;
        if (this.gameOver || this.turnPhase !== 'placing-meeple' || !pendingTile) return;
        this.resolveCompletedFeatures(pendingTile);
        this.finishTurn();
        this.resolveEndGameIfDeckEmpty();
    }

    /** Counts available meeples by type for the supplied player. */
    getAvailableMeepleCounts(player: Player): { type: MeepleType; count: number }[] {
        return getAvailableMeepleCounts(player, this.placedTiles);
    }

    /** Rotates the next tile by 90 degrees. */
    rotateTile(direction: 'clockwise' | 'anticlockwise' = 'clockwise'): void {
        this.rotation = (this.rotation + (direction === 'clockwise' ? 90 : 270)) % 360;
    }

    /** Begins a tile drag when the primary pointer button is used. */
    startDragging(button: number, x: number, y: number): void {
        if (button !== 0) return;
        this.dragPosition = { x, y };
    }

    /** Updates the drag preview position while a tile is being dragged. */
    moveDragging(x: number, y: number): void {
        if (!this.dragPosition) return;
        this.dragPosition = { x, y };
    }

    /** Clears the active tile drag state. */
    stopDragging(): void {
        this.dragPosition = null;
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
        this.tileDeck = this.tileDeck.slice(1);
        this.selectedNextTileChoice = null;
        this.rotation = 0;
        this.stopDragging();
        this.pendingMeepleTile = result.placedTile;
        this.turnPhase = 'placing-meeple';

        return result;
    }

    /** Scores and returns meeples from features completed by the pending tile. */
    private resolveCompletedFeatures(placedTile: PlacedTile): void {
        const completedComponents = getCompletedFeaturesForTile(this.placedTiles, placedTile);

        for (const component of completedComponents) {
            const score = calculateCompletedFeatureScore(component);
            if (score !== null) {
                this.players = awardFeaturePoints(this.players, component, score);
                this.placedTiles = returnCompletedFeatureMeeples(this.placedTiles, component);
            }
        }
    }

    /** Scores unfinished features and fields after the final tile turn is resolved. */
    private resolveEndGameIfDeckEmpty(): void {
        if (this.tileDeck.length !== 0 || this.gameOver) return;

        const result = scoreEndGame(
            this.players,
            this.placedTiles,
            this.selectedExpansions.includes('farmers'),
        );
        this.players = result.players;
        this.placedTiles = result.placedTiles;
        this.pendingMeepleTile = null;
        this.turnPhase = 'placing-tile';
        this.gameOver = true;
    }
}
