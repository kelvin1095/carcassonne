import {
    calculateEndGameWatchmanPoints,
    getThiefTowerFloorTargets,
    getTowerKey,
    hasTowerWatchmen,
    resolveThiefTowerFloors,
    resolveThiefWatchmen,
    resolveTowerFloorAddition,
} from '#lib/game/tower.ts';
import { createScoreEvent, getMeeplePlacementSnapshots } from '#lib/game/scorePresentation.ts';
import type { ScoreEvent, TowerState, TurnAction } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';
import type { TileDeckEntry } from '#lib/types/tiles.ts';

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
    towerTileDeck: TileDefinition[];
    tileDeck: TileDeckEntry[];
    rotation: number;
    clearNextTileChoice(): void;
    resolveEndGameScoring(): void;
    resolveDrawEffects(): void;
    continueEnclosureInterrupt(): boolean;
    transitionTo(action: TurnAction): void;
}

export class TowerThiefManager {
    constructor(private readonly host: TowerThiefManagerHost) {}

    get endGameWatchmanPoints(): number {
        return calculateEndGameWatchmanPoints(this.host.scorecardTile);
    }

    syncMeepleOccupancy(): void {
        this.host.towers = this.host.towers.map((tower) => {
            const placement = this.host.placedTiles
                .find((tile) => tile.x === tower.tileX && tile.y === tower.tileY)
                ?.meeplePlacements.find(
                    ({ featureId, cellX, cellY }) =>
                        featureId === tower.featureId &&
                        cellX === tower.cellX &&
                        cellY === tower.cellY,
                );
            return placement
                ? { ...tower, meepleId: placement.meepleId }
                : { ...tower, meepleId: undefined };
        });
    }

    addFloor(tileX: number, tileY: number, featureId: string): boolean {
        const result = resolveTowerFloorAddition({
            floorTokensRemaining: this.host.towerFloorTokensRemaining,
            towers: this.host.towers,
            tileX,
            tileY,
            featureId,
        });
        const changed =
            result.floorTokensRemaining !== this.host.towerFloorTokensRemaining ||
            result.towers.some((tower, index) => tower.height !== this.host.towers[index]?.height);
        if (!changed) return false;
        this.host.towerFloorTokensRemaining = result.floorTokensRemaining;
        this.host.towers = result.towers;
        return true;
    }

    getThiefTowerFloorTargets(): TowerState[] {
        if (this.host.turnAction.type !== 'select-thief-tower-floors') return [];
        const keys = new Set(this.host.turnAction.towerKeys);
        return getThiefTowerFloorTargets({
            towers: this.host.towers,
            placedTiles: this.host.placedTiles,
        }).filter((tower) => keys.has(getTowerKey(tower)));
    }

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

    replaceDraw(tile: TileDefinition): boolean {
        this.host.scorecardTile = tile;
        this.host.towerTileDeck = this.host.towerTileDeck.slice(1);
        return true;
    }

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
            this.host.tileDeck = this.host.tileDeck.slice(1);
            this.host.clearNextTileChoice();
            this.host.rotation = 0;
            const towerTile = this.host.towerTileDeck[0];
            if (towerTile) {
                this.host.towerTileDeck = this.host.towerTileDeck.slice(1);
                this.host.tileDeck = [towerTile, ...this.host.tileDeck];
            }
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
        }
        return true;
    }
}
