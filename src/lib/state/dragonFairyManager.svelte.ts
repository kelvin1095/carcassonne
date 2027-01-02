import {
    getAllDragonHoardCells,
    getDragonActionDirectionOptions,
    getDragonHoardLocation,
    resolveDragonSweep,
} from '#lib/game/dragon.ts';
import { getFairyPlacementTargets } from '#lib/game/fairy.ts';
import type { DragonState, FairyPlacementTarget, TurnAction } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { Direction, PlacedTile } from '#lib/types/tiles.ts';

export interface DragonFairyManagerHost {
    gameOver: boolean;
    turnAction: TurnAction;
    placedTiles: PlacedTile[];
    players: Player[];
    pendingMeepleTile: PlacedTile | null;
    currentPlayer: Player | null;
    dragon: DragonState | null;
    dragonPlayerId: string | null;
    fairyMeepleId: string | null;
    pendingFairyDecision: boolean;
    pendingHeldDragonHoard: { cellX: number; cellY: number } | null;
    towers: unknown[];
    nextTile: { id: string; effect?: unknown } | null;
    syncTowerMeepleOccupancy(): void;
    completeTurn(): void;
    beginTilePlacement(includeDragonSymbols?: boolean): void;
    resolveDrawInterrupt(includeDragonSymbols?: boolean): void;
    advanceTurn(): void;
    transitionTo(action: TurnAction): void;
}

export class DragonFairyManager {
    /** Initializes Dragon and Fairy expansion handling. */
    constructor(private readonly host: DragonFairyManagerHost) {}

    /** Returns dragon direction options. */
    getDragonDirectionOptions(): Direction[] {
        return getDragonActionDirectionOptions({
            action: this.host.turnAction,
            placedTiles: this.host.placedTiles,
            pendingMeepleTile: this.host.pendingMeepleTile,
            dragon: this.host.dragon,
            pendingHeldDragonHoard: this.host.pendingHeldDragonHoard,
        });
    }

    /** Returns held dragon hoard choices. */
    getHeldDragonHoardChoices(): { x: number; y: number }[] {
        return this.host.turnAction.type === 'redeploy-held-dragon'
            ? getAllDragonHoardCells(this.host.placedTiles)
            : [];
    }

    /** Chooses held dragon hoard. */
    chooseHeldDragonHoard(cellX: number, cellY: number): boolean {
        if (
            this.host.gameOver ||
            this.host.turnAction.type !== 'redeploy-held-dragon' ||
            this.host.turnAction.playerId !== this.host.currentPlayer?.id ||
            this.host.dragonPlayerId !== this.host.currentPlayer?.id ||
            !this.getHeldDragonHoardChoices().some(({ x, y }) => x === cellX && y === cellY)
        ) {
            return false;
        }
        this.host.pendingHeldDragonHoard = { cellX, cellY };
        return true;
    }

    /** Places dragon. */
    placeDragon(direction: Direction): boolean {
        const pendingTile = this.host.pendingMeepleTile;
        if (this.host.gameOver || !this.getDragonDirectionOptions().includes(direction)) {
            return false;
        }
        if (
            this.host.turnAction.type === 'place-dragon-hoard' &&
            this.host.turnAction.tileId === pendingTile?.tile.id &&
            pendingTile
        ) {
            const hoard = getDragonHoardLocation(pendingTile);
            if (!hoard) return false;
            this.host.dragon = { cellX: hoard.x, cellY: hoard.y, direction };
            this.host.dragonPlayerId = null;
            this.host.completeTurn();
            return true;
        }
        if (
            this.host.turnAction.type === 'redeploy-held-dragon' &&
            this.host.turnAction.playerId === this.host.currentPlayer?.id &&
            this.host.pendingHeldDragonHoard &&
            this.host.dragonPlayerId === this.host.currentPlayer?.id
        ) {
            this.host.dragon = { ...this.host.pendingHeldDragonHoard, direction };
            this.host.dragonPlayerId = null;
            this.host.pendingHeldDragonHoard = null;
            this.host.beginTilePlacement();
            return true;
        }
        if (!this.host.dragon) return false;
        this.host.dragon = { ...this.host.dragon, direction };
        if (
            this.host.turnAction.type === 'orient-dragon' &&
            this.host.turnAction.sweep === 'first'
        ) {
            if (!this.applySweep()) {
                this.host.transitionTo({ type: 'orient-dragon', sweep: 'second' });
            }
        } else if (
            this.host.turnAction.type === 'orient-dragon' &&
            this.host.turnAction.sweep === 'second'
        ) {
            this.host.transitionTo({ type: 'draw-or-place-tile' });
            this.host.resolveDrawInterrupt(false);
        } else {
            return false;
        }
        return true;
    }

    /** Confirms symbol. */
    confirmSymbol(): boolean {
        if (
            this.host.gameOver ||
            this.host.turnAction.type !== 'confirm-dragon-symbol' ||
            this.host.turnAction.tileId !== this.host.nextTile?.id ||
            this.host.nextTile?.effect !== 'dragon' ||
            !this.host.dragon
        ) {
            return false;
        }
        if (!this.applySweep()) {
            this.host.transitionTo({ type: 'orient-dragon', sweep: 'first' });
        }
        return true;
    }

    /** Applies sweep. */
    applySweep(): boolean {
        if (!this.host.dragon) return false;
        const result = resolveDragonSweep({
            placedTiles: this.host.placedTiles,
            dragon: this.host.dragon,
            fairyMeepleId: this.host.fairyMeepleId,
            players: this.host.players,
        });
        this.host.placedTiles = result.placedTiles;
        this.host.syncTowerMeepleOccupancy();
        this.host.dragon = result.dragon;
        if (!result.fairyInterrupted || !result.dragonPlayerId) return false;
        this.host.dragonPlayerId = result.dragonPlayerId;
        this.host.pendingHeldDragonHoard = null;
        this.host.transitionTo({ type: 'draw-or-place-tile' });
        this.host.resolveDrawInterrupt();
        return true;
    }

    /** Returns fairy targets. */
    getFairyTargets(): FairyPlacementTarget[] {
        return this.host.pendingFairyDecision
            ? getFairyPlacementTargets(this.host.currentPlayer, this.host.placedTiles)
            : [];
    }

    /** Places fairy. */
    placeFairy(meepleId: string): boolean {
        if (
            this.host.gameOver ||
            this.host.turnAction.type !== 'place-fairy' ||
            !this.host.turnAction.meepleIds.includes(meepleId) ||
            !this.getFairyTargets().some((target) => target.meepleId === meepleId)
        ) {
            return false;
        }
        this.host.fairyMeepleId = meepleId;
        this.host.pendingFairyDecision = false;
        this.host.advanceTurn();
        return true;
    }

    /** Skips fairy. */
    skipFairy(): void {
        if (this.host.gameOver || this.host.turnAction.type !== 'place-fairy') return;
        this.host.pendingFairyDecision = false;
        this.host.advanceTurn();
    }
}
