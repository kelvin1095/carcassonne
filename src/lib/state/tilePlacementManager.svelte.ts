import { resolveTilePlacementWorkflow } from '#lib/game/tilePlacementWorkflow.ts';
import { resolveTownHallCrisis } from '#lib/game/townHall.ts';
import { getMayorsActivatedByTilePlacement } from '#lib/game/mayor.ts';
import { getScarecrowsActivatedByTilePlacement } from '#lib/game/scarecrow.ts';
import type { ExpansionId, PlacementResult, TowerState, TurnAction } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';
import type { EnclosureManager } from './enclosureManager.svelte.ts';

export interface TilePlacementManagerHost {
    gameOver: boolean;
    turnAction: TurnAction;
    nextTile: TileDefinition | null;
    rotation: number;
    placedTiles: PlacedTile[];
    towerFloorTokensRemaining: number;
    towers: TowerState[];
    selectedExpansionIds: ExpansionId[];
    currentPlayer: Player | null;
    pendingBuilderDoubleTurn: { playerId: string; meepleIds: string[] } | null;
    pendingMeepleTile: PlacedTile | null;
    fairyMeepleId: string | null;
    players: Player[];
    townHallTile: TileDefinition | null;
    removePlacedTileFromDeck(): void;
    transitionTo(action: TurnAction): void;
}

export class TilePlacementManager {
    /** Initializes tile placement coordination. */
    constructor(
        private readonly host: TilePlacementManagerHost,
        private readonly enclosure: EnclosureManager,
    ) {}

    /** Places the selected tile on the board. */
    place(x: number, y: number): PlacementResult {
        if (this.host.gameOver || this.host.turnAction.type !== 'draw-or-place-tile') {
            return { placed: false };
        }
        const nextTile = this.host.nextTile;
        if (!nextTile) return { placed: false };
        const isTownHall = nextTile.category === 'townHall';
        if (isTownHall && !this.host.currentPlayer?.townHallAvailable) {
            return { placed: false };
        }

        const beforePlacedTiles = this.host.placedTiles;
        const workflow = resolveTilePlacementWorkflow({
            request: { tile: nextTile, x, y, rotation: this.host.rotation },
            placedTiles: this.host.placedTiles,
            towerFloorTokensRemaining: this.host.towerFloorTokensRemaining,
            towers: this.host.towers,
            selectedExpansionIds: this.host.selectedExpansionIds,
            currentPlayer: this.host.currentPlayer,
        });
        if (!workflow.result.placed || !workflow.result.placedTile) {
            return workflow.result;
        }

        this.host.placedTiles = workflow.placedTiles;
        this.host.towerFloorTokensRemaining = workflow.towerFloorTokensRemaining;
        this.host.towers = workflow.towers;
        this.host.pendingBuilderDoubleTurn = workflow.pendingBuilderDoubleTurn;
        if (isTownHall) {
            const crisis = resolveTownHallCrisis({
                placedTiles: this.host.placedTiles,
                placedTile: workflow.result.placedTile,
                players: this.host.players,
                fairyMeepleId: this.host.fairyMeepleId,
            });
            this.host.placedTiles = crisis.placedTiles;
            this.host.fairyMeepleId = crisis.fairyMeepleId;
            this.host.players = this.host.players.map((player) =>
                player.id === this.host.currentPlayer?.id
                    ? { ...player, townHallAvailable: false }
                    : player,
            );
        } else {
            this.host.removePlacedTileFromDeck();
        }
        this.host.rotation = 0;
        const pendingMeepleTile =
            this.host.placedTiles.find(
                ({ x, y, tile }) =>
                    x === workflow.result.placedTile?.x &&
                    y === workflow.result.placedTile?.y &&
                    tile.id === workflow.result.placedTile?.tile.id,
            ) ?? null;
        if (!pendingMeepleTile) {
            throw new Error('Placed tile is missing from authoritative board state');
        }
        this.host.pendingMeepleTile = pendingMeepleTile;

        if (this.host.selectedExpansionIds.includes('messengers-and-mayors')) {
            this.enclosure.queue(
                getMayorsActivatedByTilePlacement({
                    beforePlacedTiles,
                    placedTiles: this.host.placedTiles,
                    players: this.host.players,
                }),
                getScarecrowsActivatedByTilePlacement({
                    beforePlacedTiles,
                    placedTiles: this.host.placedTiles,
                    players: this.host.players,
                }),
                'place-meeple',
            );
        } else {
            this.enclosure.clear();
        }

        if (workflow.towerEffect) {
            this.host.transitionTo({
                type: 'confirm-tower-effect',
                tileId: workflow.result.placedTile.tile.id,
                ...workflow.towerEffect,
            });
        } else if (!this.enclosure.continue()) {
            this.host.transitionTo({
                type: 'place-meeple',
                tileId: workflow.result.placedTile.tile.id,
            });
        }
        return workflow.result;
    }
}
