import {
    calculateEndGameWatchmanPoints,
    getThiefTowerFloorTargets,
    getTowerKey,
    hasTowerWatchmen,
    resolveThiefTowerFloors,
    resolveThiefWatchmen,
    syncTowerMeepleOccupancy,
} from '#lib/game/tower.ts';
import { createScoreEvent, getMeeplePlacementSnapshots } from '#lib/game/scorePresentation.ts';
import type { ScoreEvent, TowerState, TurnAction } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

export interface TowerThiefManagerHost {
    gameOver: boolean;
    towers: TowerState[];
    placedTiles: PlacedTile[];
    players: Player[];
    scoreEvents: ScoreEvent[];
    fairyMeepleId: string | null;
    scorecardTile: TileDefinition | null;
    readonly turnAction: TurnAction;
    readonly nextTile: TileDefinition | null;
    readonly pendingMeepleTile: PlacedTile | null;
    towerFloorTokensRemaining: number;
    replaceThiefDraw(): boolean;
    resolveEndGameScoring(): void;
    resolveDrawEffects(): void;
    resolveUnplaceableDraw(): void;
    continueEnclosureInterrupt(): boolean;
    transitionTo(action: TurnAction): void;
}

export class TowerThiefManager {
    /** Initializes tower and thief expansion handling. */
    constructor(private readonly host: TowerThiefManagerHost) {}

    /** Returns end game watchman points. */
    get endGameWatchmanPoints(): number {
        return calculateEndGameWatchmanPoints(this.host.scorecardTile);
    }

    /** Synchronizes meeple occupancy. */
    syncMeepleOccupancy(): void {
        this.host.towers = syncTowerMeepleOccupancy(this.host.towers, this.host.placedTiles);
    }

    /** Returns thief tower floor targets. */
    getThiefTowerFloorTargets(): TowerState[] {
        if (this.host.turnAction.type !== 'select-thief-tower-floors') return [];
        const keys = new Set(this.host.turnAction.towerKeys);
        return getThiefTowerFloorTargets({
            towers: this.host.towers,
            placedTiles: this.host.placedTiles,
        }).filter((tower) => keys.has(getTowerKey(tower)));
    }

    /** Confirms thief tower floor selection. */
    confirmThiefTowerFloorSelection(selectedTowerKeys: readonly string[]): boolean {
        const action = this.host.turnAction;
        const tile = this.host.nextTile;
        if (
            this.host.gameOver ||
            action.type !== 'select-thief-tower-floors' ||
            !tile ||
            action.tileId !== tile.id ||
            typeof tile.effect !== 'object' ||
            tile.effect.type !== 'thief' ||
            new Set(selectedTowerKeys).size !== selectedTowerKeys.length ||
            selectedTowerKeys.length !== action.floorsToAdd ||
            selectedTowerKeys.some((key) => !action.towerKeys.includes(key))
        ) {
            return false;
        }
        const result = resolveThiefTowerFloors({
            floorTokensRemaining: this.host.towerFloorTokensRemaining,
            towers: this.host.towers,
            placedTiles: this.host.placedTiles,
            selectedTowerKeys,
        });
        this.host.towerFloorTokensRemaining = result.floorTokensRemaining;
        this.host.towers = result.towers;
        this.resolveThiefEffect(tile, tile.effect.watchmanPoints, result.floorsAdded ?? 0);
        return true;
    }

    /** Resolves thief effect. */
    resolveThiefEffect(tile: TileDefinition, watchmanPoints: number, floorsAdded: number): void {
        if (!hasTowerWatchmen({ towers: this.host.towers, placedTiles: this.host.placedTiles })) {
            this.host.transitionTo({
                type: 'confirm-tower-effect',
                tileId: tile.id,
                kind: 'thief',
                floorsAdded,
                replaceDraw: true,
            });
            return;
        }
        const beforeScores = new Map(this.host.players.map(({ id, score }) => [id, score]));
        const beforeMeepleIds = new Set(
            this.host.placedTiles.flatMap(({ meeplePlacements }) =>
                meeplePlacements.map(({ meepleId }) => meepleId),
            ),
        );
        const beforeMeeplePlacements = getMeeplePlacementSnapshots(this.host.placedTiles);
        const scorecardPoints =
            this.host.scorecardTile && typeof this.host.scorecardTile.effect === 'object'
                ? this.host.scorecardTile.effect.watchmanPoints
                : 0;
        const result = resolveThiefWatchmen({
            players: this.host.players,
            placedTiles: this.host.placedTiles,
            towers: this.host.towers,
            watchmanPoints: watchmanPoints + scorecardPoints,
            fairyMeepleId: this.host.fairyMeepleId,
        });
        const event = createScoreEvent({
            id: `thief-${this.host.scoreEvents.length}`,
            kind: 'thief',
            label: 'Watchtower scoring',
            componentCells: result.scoredTowerCells,
            players: result.players,
            placedTiles: result.placedTiles,
            beforeScores,
            beforeMeepleIds,
            beforeMeeplePlacements,
        });
        this.host.players = result.players;
        this.host.placedTiles = result.placedTiles;
        this.host.towers = result.towers;
        this.host.fairyMeepleId = result.fairyMeepleId;
        this.host.scorecardTile = null;
        if (event) this.host.scoreEvents = [...this.host.scoreEvents, event];
        this.host.transitionTo({
            type: 'confirm-tower-effect',
            tileId: tile.id,
            kind: 'thief',
            floorsAdded,
            replaceDraw: false,
        });
    }

    /** Confirms effect. */
    confirmEffect(): boolean {
        const action = this.host.turnAction;
        if (
            this.host.gameOver ||
            action.type !== 'confirm-tower-effect' ||
            (action.kind === 'foundation'
                ? action.tileId !== this.host.pendingMeepleTile?.tile.id
                : action.tileId !== this.host.nextTile?.id)
        ) {
            return false;
        }

        if (action.kind === 'thief' && action.replaceDraw) {
            const tile = this.host.nextTile;
            if (!tile || typeof tile.effect !== 'object' || tile.effect.type !== 'thief') {
                return false;
            }
            this.host.scorecardTile = tile;
            if (!this.host.replaceThiefDraw()) return false;
            if (!this.host.nextTile) {
                this.host.resolveEndGameScoring();
                return true;
            }
            this.host.transitionTo({ type: 'draw-or-place-tile' });
            this.host.resolveDrawEffects();
        } else if (action.kind === 'foundation' && this.host.pendingMeepleTile) {
            if (!this.host.continueEnclosureInterrupt()) {
                this.host.transitionTo({
                    type: 'place-meeple',
                    tileId: this.host.pendingMeepleTile.tile.id,
                });
            }
        } else if (this.host.scoreEvents[0]) {
            this.host.transitionTo({
                type: 'resolve-score',
                eventId: this.host.scoreEvents[0].id,
            });
        } else {
            this.host.transitionTo({ type: 'draw-or-place-tile' });
            this.host.resolveUnplaceableDraw();
        }
        return true;
    }
}
