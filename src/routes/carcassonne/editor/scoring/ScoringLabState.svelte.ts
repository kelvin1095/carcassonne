import { GameState } from '#lib/state/game.svelte.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';

/** Adds repeatable tile selection and explicit player control for the scoring lab. */
export class ScoringLabState extends GameState {
    selectNextTile(tile: TileDefinition): boolean {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') return false;

        this.tileDeck = [tile];
        this.deckReady = true;
        this.rotation = 0;
        this.triggerDragonSymbolIfNeeded();
        return true;
    }

    setCurrentPlayer(playerIndex: number): boolean {
        if (!Number.isInteger(playerIndex) || !this.players[playerIndex]) return false;

        this.currentPlayerIndex = playerIndex;
        return true;
    }

    protected removePlacedTileFromDeck(): void {}

    protected endGameScoringEnabled(): boolean {
        return false;
    }
}
