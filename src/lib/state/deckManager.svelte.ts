import {
    createExpansionDeck,
    getNextTile,
    getNextTileChoice,
    isRiverBuildingPhase,
    removePlacedDeckEntry,
    selectTileChoice,
} from '#lib/game/deck.ts';
import { hasValidTilePlacement } from '#lib/game/tilePlacement.ts';
import type { TurnAction } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type {
    PlacedTile,
    TileChoiceDefinition,
    TileDeckEntry,
    TileDefinition,
} from '#lib/types/tiles.ts';

export interface DeckManagerHost {
    gameOver: boolean;
    tileDeck: TileDeckEntry[];
    towerTileDeck: TileDefinition[];
    placedTiles: PlacedTile[];
    players: Player[];
    currentPlayerIndex: number;
    readonly currentPlayer: Player | null;
    readonly townHallTile: TileDefinition | null;
    readonly turnAction: TurnAction;
    endGameTownHallPlacementActive: boolean;
    pendingMeepleTile: PlacedTile | null;
    rotation: number;
    readonly repeatDrawDeck: boolean;
    selectedExpansionIds: string[];
    fairyMeepleId: string | null;
    resolveDrawInterrupt(includeDragonSymbols?: boolean): void;
    resolveEndGameScoring(): void;
    transitionTo(action: TurnAction): void;
    clearTileSource(): void;
}

export class DeckManager {
    selectedChoice = $state<{ choiceId: string; tile: TileDefinition } | null>(null);
    selectedSource = $state<'draw' | 'townHall' | null>(null);
    includeDragonSymbolsOnNextDraw = $state(true);

    /** Initializes tile deck selection and source tracking. */
    constructor(private readonly host: DeckManagerHost) {}

    /** Restores tile choice and source selections. */
    restoreState(
        selectedChoice: { choiceId: string; tile: TileDefinition } | null,
        selectedSource: 'draw' | 'townHall' | null,
        includeDragonSymbolsOnNextDraw: boolean,
    ): void {
        this.selectedChoice = selectedChoice;
        this.selectedSource = selectedSource;
        this.includeDragonSymbolsOnNextDraw = includeDragonSymbolsOnNextDraw;
    }

    /** Builds the active tile deck for the game. */
    initialize(
        openingTiles: TileDefinition[],
        baseTiles: TileDefinition[],
        startingTile: TileDefinition,
        openingEndChoice?: TileChoiceDefinition,
    ): void {
        this.host.tileDeck = createExpansionDeck(
            openingTiles,
            baseTiles,
            startingTile,
            openingEndChoice,
        );
        this.selectedChoice = null;
        this.selectedSource = null;
    }

    /** Returns next tile. */
    get nextTile(): TileDefinition | null {
        return this.selectedSource === 'townHall'
            ? this.host.townHallTile
            : getNextTile(this.host.tileDeck, this.selectedChoice);
    }

    /** Returns next tile choice. */
    get nextTileChoice(): TileChoiceDefinition | null {
        if (this.selectedSource === 'townHall') return null;
        return getNextTileChoice(this.host.tileDeck, this.selectedChoice);
    }

    /** Chooses next tile choice. */
    chooseNextTileChoice(tileId: string): boolean {
        if (this.host.gameOver || this.host.turnAction.type !== 'draw-or-place-tile') {
            return false;
        }
        const selected = selectTileChoice(this.host.tileDeck, this.selectedChoice, tileId);
        if (!selected) return false;
        this.selectedChoice = selected;
        this.host.rotation = 0;
        this.host.resolveDrawInterrupt();
        return true;
    }

    /** Chooses tile source. */
    chooseTileSource(source: 'draw' | 'townHall'): boolean {
        const action = this.host.turnAction;
        const player = this.host.currentPlayer;
        if (
            this.host.gameOver ||
            action.type !== 'choose-tile-source' ||
            action.playerId !== player?.id ||
            (this.host.endGameTownHallPlacementActive && source !== 'townHall') ||
            (source === 'townHall' && isRiverBuildingPhase(this.host.tileDeck)) ||
            (source === 'townHall' && (!player?.townHallAvailable || !this.host.townHallTile))
        ) {
            return false;
        }

        this.selectedSource = source;
        this.selectedChoice = null;
        this.host.rotation = 0;
        this.host.transitionTo({ type: 'draw-or-place-tile' });
        if (source === 'draw') {
            this.host.resolveDrawInterrupt(this.includeDragonSymbolsOnNextDraw);
            this.includeDragonSymbolsOnNextDraw = true;
        }
        return true;
    }

    /** Clears tile source. */
    clearTileSource(): void {
        this.selectedSource = null;
        this.includeDragonSymbolsOnNextDraw = true;
    }

    /** Interrupts the draw for an unplaceable tile. */
    interruptIfUnplaceable(): boolean {
        const nextTile = this.nextTile;
        if (
            nextTile &&
            !this.host.repeatDrawDeck &&
            !hasValidTilePlacement(nextTile, this.host.placedTiles)
        ) {
            this.host.transitionTo({
                type: 'confirm-unplaceable-tile',
                tileId: nextTile.id,
            });
            return true;
        }
        return false;
    }

    /** Discards unplaceable tile. */
    discardUnplaceableTile(): boolean {
        const action = this.host.turnAction;
        if (
            this.host.gameOver ||
            action.type !== 'confirm-unplaceable-tile' ||
            action.tileId !== this.nextTile?.id
        ) {
            return false;
        }
        this.host.tileDeck = removePlacedDeckEntry(this.host.tileDeck, false);
        this.selectedChoice = null;
        this.host.rotation = 0;
        if (!this.nextTile && this.host.pendingMeepleTile === null) {
            this.host.resolveEndGameScoring();
        } else {
            this.host.transitionTo({ type: 'draw-or-place-tile' });
            this.host.resolveDrawInterrupt();
        }
        return true;
    }

    /** Replaces thief draw. */
    replaceThiefDraw(): boolean {
        const action = this.host.turnAction;
        if (
            this.host.gameOver ||
            action.type !== 'confirm-tower-effect' ||
            action.kind !== 'thief' ||
            action.replaceDraw !== true
        ) {
            return false;
        }

        this.host.tileDeck = removePlacedDeckEntry(this.host.tileDeck, false);
        this.selectedChoice = null;
        this.host.rotation = 0;

        const towerTile = this.host.towerTileDeck[0];
        if (towerTile) {
            this.host.towerTileDeck = this.host.towerTileDeck.slice(1);
            this.host.tileDeck = [towerTile, ...this.host.tileDeck];
        }
        return true;
    }

    /** Begins tile placement. */
    beginTilePlacement(includeDragonSymbols = true): void {
        this.includeDragonSymbolsOnNextDraw = includeDragonSymbols;
        if (
            this.selectedSource === null &&
            this.host.currentPlayer?.townHallAvailable &&
            this.host.townHallTile &&
            !isRiverBuildingPhase(this.host.tileDeck)
        ) {
            this.host.transitionTo({
                type: 'choose-tile-source',
                playerId: this.host.currentPlayer.id,
            });
            return;
        }
        this.host.transitionTo({ type: 'draw-or-place-tile' });
        if (this.selectedSource !== 'townHall') {
            this.host.resolveDrawInterrupt(includeDragonSymbols);
        }
    }
}
