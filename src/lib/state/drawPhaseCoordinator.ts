import { resolveTurnInterrupt } from '#lib/state/turnInterruptCoordinator.ts';
import {
    getThiefTowerFloorTargets,
    getTowerKey,
    resolveThiefTowerFloors,
} from '#lib/game/tower.ts';
import type { DragonState, TowerState, TurnAction } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

export interface DrawPhaseHost {
    readonly gameOver: boolean;
    readonly turnAction: TurnAction;
    readonly nextTile: TileDefinition | null;
    readonly dragon: DragonState | null;
    readonly dragonPlayerId: string | null;
    readonly currentPlayer: Player | null;
    readonly placedTiles: PlacedTile[];
    towerFloorTokensRemaining: number;
    towers: TowerState[];
    transitionTo(action: TurnAction): void;
    resolveThiefEffect(watchmanPoints: number, floorsAdded: number): void;
}

/** Resolves draw-time Dragon and Tower/Thief interruptions in priority order. */
export class DrawPhaseCoordinator {
    /** Initializes draw-interruption coordination. */
    constructor(private readonly host: DrawPhaseHost) {}

    /** Resolves the highest-priority draw interruption. */
    resolve(includeDragonSymbols = true): void {
        if (this.host.gameOver || this.host.turnAction.type !== 'draw-or-place-tile') {
            return;
        }

        const interrupt = resolveTurnInterrupt({
            phase: 'draw',
            nextTile: this.host.nextTile,
            dragonIsPlaced: this.host.dragon !== null,
            heldDragonPlayerId: this.host.dragonPlayerId,
            currentPlayerId: this.host.currentPlayer?.id ?? null,
            includeDragonSymbols,
        });
        if (!interrupt) return;

        if (interrupt.kind === 'turn-action') {
            this.host.transitionTo(interrupt.action);
            return;
        }

        const floorResult = resolveThiefTowerFloors({
            floorTokensRemaining: this.host.towerFloorTokensRemaining,
            towers: this.host.towers,
            placedTiles: this.host.placedTiles,
        });
        if (floorResult.requiresSelection) {
            const towerTargets = getThiefTowerFloorTargets({
                towers: this.host.towers,
                placedTiles: this.host.placedTiles,
            });
            this.host.transitionTo({
                type: 'select-thief-tower-floors',
                tileId: interrupt.tile.id,
                floorsToAdd: this.host.towerFloorTokensRemaining,
                towerKeys: towerTargets.map(getTowerKey),
            });
            return;
        }
        this.host.towerFloorTokensRemaining = floorResult.floorTokensRemaining;
        this.host.towers = floorResult.towers;
        this.host.resolveThiefEffect(interrupt.watchmanPoints, floorResult.floorsAdded ?? 0);
    }
}
