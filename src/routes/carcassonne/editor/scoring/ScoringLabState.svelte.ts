import { GameState } from '#lib/state/game.svelte.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';
import type { ExpansionId } from '#lib/types/game.ts';

/** Adds repeatable tile selection and explicit player control for the scoring lab. */
export class ScoringLabState extends GameState {
    constructor(
        baseTiles: TileDefinition[],
        startingTile: TileDefinition,
        selectedExpansionIds: ExpansionId[] = [],
    ) {
        super(baseTiles, startingTile, selectedExpansionIds, [], undefined, [], {
            repeatDrawDeck: true,
            enableEndGameScoring: false,
        });
    }

    selectNextTile(tile: TileDefinition): boolean {
        if (this.gameOver || this.turnAction.type !== 'draw-or-place-tile') return false;

        this.tileDeck = [tile];
        this.deckReady = true;
        this.rotation = 0;
        this.resolveDrawEffects();
        return true;
    }

    setCurrentPlayer(playerIndex: number): boolean {
        if (!Number.isInteger(playerIndex) || !this.players[playerIndex]) return false;

        this.currentPlayerIndex = playerIndex;
        return true;
    }
}
