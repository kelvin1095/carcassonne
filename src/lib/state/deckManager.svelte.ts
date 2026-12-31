import { createExpansionDeck } from '#lib/game/deck.ts';
import { hasValidTilePlacement } from '#lib/game/tilePlacement.ts';
import { isRiverBuildingPhase, removePlacedDeckEntry, selectTileChoice } from './deckState.ts';
import type { FairyPlacementTarget } from '#lib/types/game.ts';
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
    placedTiles: PlacedTile[];
    players: Player[];
    currentPlayerIndex: number;
    readonly currentPlayer: Player | null;
    readonly townHallTile: TileDefinition | null;
    readonly turnAction: { type: string; playerId?: string };
    endGameTownHallPlacementActive: boolean;
    pendingMeepleTile: PlacedTile | null;
    rotation: number;
    readonly repeatDrawDeck: boolean;
    selectedExpansionIds: string[];
    fairyMeepleId: string | null;
    resolveDrawInterrupt(includeDragonSymbols?: boolean): void;
    resolveEndGameScoring(): void;
    transitionTo(action: any): void;
    clearTileSource(): void;
}

export class DeckManager {
    selectedChoice = $state<{ choiceId: string; tile: TileDefinition } | null>(null);
    selectedSource = $state<'draw' | 'townHall' | null>(null);
    includeDragonSymbolsOnNextDraw = $state(true);

    constructor(private readonly host: DeckManagerHost) {}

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

    get nextTile(): TileDefinition | null {
        if (this.selectedSource === 'townHall') return this.host.townHallTile;
        const entry = this.host.tileDeck[0];
        if (!entry) return null;
        if (!('choices' in entry)) return entry;
        return this.selectedChoice?.choiceId === entry.id ? this.selectedChoice.tile : null;
    }

    get nextTileChoice(): TileChoiceDefinition | null {
        if (this.selectedSource === 'townHall') return null;
        const entry = this.host.tileDeck[0];
        return entry && 'choices' in entry && this.selectedChoice?.choiceId !== entry.id
            ? entry
            : null;
    }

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

    chooseSource(source: 'draw' | 'townHall'): boolean {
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

    removePlacedTile(): void {
        this.host.tileDeck = this.host.repeatDrawDeck
            ? [...this.host.tileDeck]
            : removePlacedDeckEntry(this.host.tileDeck, false);
    }

    clearSource(): void {
        this.selectedSource = null;
        this.includeDragonSymbolsOnNextDraw = true;
    }

    skipInvalidPlacement(includeDragonSymbols = true): boolean {
        const nextTile = this.nextTile;
        if (
            nextTile &&
            !this.host.repeatDrawDeck &&
            !hasValidTilePlacement(nextTile, this.host.placedTiles)
        ) {
            this.host.tileDeck = removePlacedDeckEntry(this.host.tileDeck, false);
            this.selectedChoice = null;
            this.host.rotation = 0;
            if (!this.nextTile && this.host.pendingMeepleTile === null) {
                this.host.resolveEndGameScoring();
            } else {
                this.host.resolveDrawInterrupt(includeDragonSymbols);
            }
            return true;
        }
        return false;
    }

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
