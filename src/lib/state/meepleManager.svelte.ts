import { meepleDefinitions } from '#lib/data/meeples.ts';
import { WATCHMAN_REPLACEMENT_POINTS } from '#lib/game/config.ts';
import {
    applyMeeplePlacement,
    calculateMeeplePlacementChoices,
    getAvailableMeeplesForPlacement,
    getMeeplePlacementChoice,
    resolveMeeplePlacement,
} from '#lib/game/meeplePlacement.ts';
import { canPlaceMeepleOnFeatureType } from '#lib/game/expansionRules.ts';
import type { ExpansionId, TowerState, TurnAction } from '#lib/types/game.ts';
import type { MeeplePlacementOptions, MeepleType } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { MeeplePlacementTarget, PlacedTile } from '#lib/types/tiles.ts';
import type { EnclosureManager } from './enclosureManager.svelte.ts';

export interface MeepleManagerHost {
    gameOver: boolean;
    turnAction: TurnAction;
    placedTiles: PlacedTile[];
    pendingMeepleTile: PlacedTile | null;
    players: Player[];
    currentPlayer: Player | null;
    selectedExpansionIds: ExpansionId[];
    pendingBuilderDoubleTurn: { playerId: string; meepleIds: string[] } | null;
    towers: TowerState[];
    fairyMeepleId?: string | null;
    syncTowerMeepleOccupancy(): void;
    resolvePostPlacementScoring(): void;
    advanceTurn(): void;
}

export class MeepleManager {
    /** Initializes Meeple placement coordination. */
    constructor(
        private readonly host: MeepleManagerHost,
        private readonly enclosure: EnclosureManager,
    ) {}

    /** Checks whether a feature type permits Meeple placement. */
    canPlaceFeature(featureType: import('#lib/types/tiles.ts').FeatureType): boolean {
        return canPlaceMeepleOnFeatureType(this.host.selectedExpansionIds, featureType);
    }

    /** Reports whether a Meeple placement choice is available. */
    hasMeeplePlacementChoice(reference: MeeplePlacementTarget): boolean {
        const context = this.getContext(reference);
        return context !== null && context.options.primary.length > 0;
    }

    /** Returns meeple placement targets. */
    getMeeplePlacementTargets(): MeeplePlacementTarget[] {
        return this.getMeeplePlacementChoices().map(({ target }) => target);
    }

    /** Returns meeple placement choices. */
    getMeeplePlacementChoices(): {
        target: MeeplePlacementTarget;
        options: MeeplePlacementOptions;
    }[] {
        const pendingTile = this.host.pendingMeepleTile;
        const currentPlayer = this.host.currentPlayer;
        if (
            this.host.gameOver ||
            this.host.turnAction.type !== 'place-meeple' ||
            this.host.turnAction.tileId !== pendingTile?.tile.id ||
            !pendingTile ||
            !this.host.placedTiles.includes(pendingTile) ||
            !currentPlayer
        ) {
            return [];
        }
        return calculateMeeplePlacementChoices({
            placedTiles: this.host.placedTiles,
            pendingTile,
            currentPlayer,
            selectedExpansionIds: this.host.selectedExpansionIds,
            reservedMeepleIds: this.host.pendingBuilderDoubleTurn?.meepleIds,
            towers: this.host.towers,
        });
    }

    /** Returns meeple placement options. */
    getMeeplePlacementOptions(target: MeeplePlacementTarget): MeeplePlacementOptions {
        return this.getContext(target)?.options ?? { primary: [], additional: [] };
    }

    /** Places Meeples on the current feature target. */
    place(target: MeeplePlacementTarget, meepleTypes: MeepleType[]): boolean {
        const pendingTile = this.host.pendingMeepleTile;
        const context = this.getContext(target);
        if (!pendingTile || !context) return false;
        const selectedMeeples = resolveMeeplePlacement(
            meepleTypes,
            context.options,
            context.availableMeeples,
        );
        if (!selectedMeeples) return false;
        const farmer = selectedMeeples.find(({ type }) => meepleDefinitions[type].canBePigFarmer);
        if (selectedMeeples.some(({ type }) => type === 'pig') && !farmer) return false;

        const replacedTower = this.host.towers.find(
            (tower) =>
                tower.tileX === target.tileX &&
                tower.tileY === target.tileY &&
                tower.featureId === target.featureId &&
                tower.cellX === target.cellX &&
                tower.cellY === target.cellY,
        );
        const oldWatchman = replacedTower
            ? this.host.placedTiles
                  .find((tile) => tile.x === target.tileX && tile.y === target.tileY)
                  ?.meeplePlacements.find(
                      (placement) =>
                          placement.featureId === target.featureId &&
                          placement.cellX === target.cellX &&
                          placement.cellY === target.cellY,
                  )
            : undefined;

        this.host.placedTiles = applyMeeplePlacement({
            placedTiles: this.host.placedTiles,
            pendingTile,
            target: context.target,
            selectedMeeples,
            farmer,
            replaceExistingPlacement: replacedTower !== undefined,
        });
        this.host.pendingMeepleTile =
            this.host.placedTiles.find(({ x, y }) => x === pendingTile.x && y === pendingTile.y) ??
            null;
        if (oldWatchman) {
            this.host.players = this.host.players.map((player) =>
                player.meeples.some(({ id }) => id === oldWatchman.meepleId)
                    ? { ...player, score: player.score + WATCHMAN_REPLACEMENT_POINTS }
                    : player,
            );
            if (this.host.fairyMeepleId === oldWatchman.meepleId) {
                this.host.fairyMeepleId = null;
            }
        }
        this.host.syncTowerMeepleOccupancy();
        if (this.host.selectedExpansionIds.includes('messengers-and-mayors')) {
            this.enclosure.queueForPlacement(selectedMeeples, 'scoring');
            if (this.enclosure.continue()) return true;
        }
        this.host.resolvePostPlacementScoring();
        this.host.advanceTurn();
        return true;
    }

    /** Skips Meeple placement and advances the turn. */
    skip(): void {
        const pendingTile = this.host.pendingMeepleTile;
        if (
            this.host.gameOver ||
            this.host.turnAction.type !== 'place-meeple' ||
            !pendingTile ||
            !this.host.placedTiles.includes(pendingTile)
        ) {
            return;
        }
        this.host.resolvePostPlacementScoring();
        this.host.advanceTurn();
    }

    /** Returns context. */
    private getContext(target: MeeplePlacementTarget): {
        availableMeeples: ReturnType<typeof getAvailableMeeplesForPlacement>;
        target: MeeplePlacementTarget;
        options: MeeplePlacementOptions;
    } | null {
        const pendingTile = this.host.pendingMeepleTile;
        const currentPlayer = this.host.currentPlayer;
        if (
            this.host.gameOver ||
            this.host.turnAction.type !== 'place-meeple' ||
            this.host.turnAction.tileId !== pendingTile?.tile.id ||
            !pendingTile ||
            !this.host.placedTiles.includes(pendingTile) ||
            !currentPlayer
        ) {
            return null;
        }
        const choice = getMeeplePlacementChoice(target, this.getMeeplePlacementChoices());
        if (!choice) return null;
        return {
            availableMeeples: getAvailableMeeplesForPlacement(
                currentPlayer,
                this.host.placedTiles,
                this.host.pendingBuilderDoubleTurn?.meepleIds,
            ),
            target: choice.target,
            options: choice.options,
        };
    }
}
