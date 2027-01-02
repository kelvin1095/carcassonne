import {
    applyMayorReplacement,
    getMayorDecisionForPlacement,
    getMayorReplacementTargets,
    type MayorReplacementTarget,
} from '#lib/game/mayor.ts';
import {
    applyScarecrowResolution,
    getScarecrowDecisionForPlacement,
    type ScarecrowResolution,
} from '#lib/game/scarecrow.ts';
import type { ExpansionId, TowerState, TurnAction } from '#lib/types/game.ts';
import type {
    Meeple,
    PendingEnclosureDecision,
    PendingMayorDecision,
    PendingScarecrowDecision,
} from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { getAvailableMeeplesForPlacement } from '#lib/game/meeplePlacement.ts';
import { getClockwisePlayerRanking } from '#lib/game/players.ts';

export interface EnclosureManagerHost {
    gameOver: boolean;
    turnAction: TurnAction;
    placedTiles: PlacedTile[];
    pendingMeepleTile: PlacedTile | null;
    pendingEnclosureDecisions: PendingEnclosureDecision[];
    pendingBuilderDoubleTurn: { playerId: string; meepleIds: string[] } | null;
    players: Player[];
    towers: TowerState[];
    selectedExpansionIds: ExpansionId[];
    fairyMeepleId: string | null;
    currentPlayerIndex: number;
    syncTowerMeepleOccupancy(): void;
    resolvePostPlacementScoring(): void;
    advanceTurn(): void;
    transitionTo(action: TurnAction): void;
}

export class EnclosureManager {
    private continuation: 'place-meeple' | 'scoring' = 'place-meeple';

    /** Initializes shared enclosure interruption handling. */
    constructor(private readonly host: EnclosureManagerHost) {}

    /** Returns the action to resume after enclosure decisions finish. */
    get continuationState(): 'place-meeple' | 'scoring' {
        return this.continuation;
    }

    /** Restores the enclosure continuation state. */
    restoreContinuation(continuation: 'place-meeple' | 'scoring'): void {
        this.continuation = continuation;
    }

    /** Creates enclosure decisions for placed Mayors and Scarecrows. */
    queueForPlacement(
        selectedMeeples: readonly Meeple[],
        continuation: 'place-meeple' | 'scoring',
    ): void {
        if (!this.host.selectedExpansionIds.includes('messengers-and-mayors')) {
            this.clear();
            return;
        }
        const mayorDecisions = selectedMeeples.flatMap((meeple) =>
            meeple.type === 'mayor'
                ? [
                      getMayorDecisionForPlacement({
                          placedTiles: this.host.placedTiles,
                          mayorMeepleId: meeple.id,
                          players: this.host.players,
                      }),
                  ].filter((decision): decision is PendingMayorDecision => decision !== null)
                : [],
        );
        const scarecrowDecisions = selectedMeeples.flatMap((meeple) =>
            meeple.type === 'scarecrow'
                ? [
                      getScarecrowDecisionForPlacement({
                          placedTiles: this.host.placedTiles,
                          scarecrowMeepleId: meeple.id,
                          players: this.host.players,
                      }),
                  ].filter((decision): decision is PendingScarecrowDecision => decision !== null)
                : [],
        );
        this.queue(mayorDecisions, scarecrowDecisions, continuation);
    }

    /** Orders pending enclosure decisions and records the continuation phase. */
    queue(
        mayorDecisions: readonly PendingMayorDecision[],
        scarecrowDecisions: readonly PendingScarecrowDecision[],
        continuation: 'place-meeple' | 'scoring',
    ): void {
        const decisions: PendingEnclosureDecision[] = [
            ...new Map(
                mayorDecisions.map(
                    (decision) => [decision.mayorMeepleId, { type: 'mayor', ...decision }] as const,
                ),
            ).values(),
            ...new Map(
                scarecrowDecisions.map(
                    (decision) =>
                        [decision.scarecrowMeepleId, { type: 'scarecrow', ...decision }] as const,
                ),
            ).values(),
        ];
        const playerOrder = getClockwisePlayerRanking(
            this.host.players,
            this.host.currentPlayerIndex,
        );
        this.host.pendingEnclosureDecisions = decisions.sort((first, second) => {
            const difference =
                (playerOrder.get(first.playerId) ?? Number.MAX_SAFE_INTEGER) -
                (playerOrder.get(second.playerId) ?? Number.MAX_SAFE_INTEGER);
            return difference !== 0
                ? difference
                : first.type === second.type
                  ? 0
                  : first.type === 'mayor'
                    ? -1
                    : 1;
        });
        this.continuation = continuation;
    }

    /** Clears pending enclosure decisions. */
    clear(): void {
        this.host.pendingEnclosureDecisions = [];
        this.continuation = 'place-meeple';
    }

    /** Advances to the next enclosure decision or resumes the turn. */
    continue(): boolean {
        while (this.host.pendingEnclosureDecisions.length > 0) {
            const decision = this.host.pendingEnclosureDecisions[0]!;
            if (decision.type === 'mayor') {
                const targets = this.hasAvailableRegular(decision.playerId)
                    ? getMayorReplacementTargets({
                          placedTiles: this.host.placedTiles,
                          players: this.host.players,
                          decision,
                          fairyMeepleId: this.host.fairyMeepleId,
                      })
                    : [];
                if (targets.length === 0) {
                    this.returnMayorToSupply(decision);
                    this.host.pendingEnclosureDecisions =
                        this.host.pendingEnclosureDecisions.slice(1);
                    continue;
                }
                this.host.transitionTo({
                    type: 'resolve-mayor',
                    mayorMeepleId: decision.mayorMeepleId,
                    playerId: decision.playerId,
                    candidateMeepleIds: targets.map(({ meepleId }) => meepleId),
                });
                return true;
            }
            this.host.transitionTo({
                type: 'resolve-scarecrow',
                scarecrowMeepleId: decision.scarecrowMeepleId,
                playerId: decision.playerId,
                canReplace: this.hasAvailableRegular(decision.playerId),
            });
            return true;
        }
        const pendingTile = this.host.pendingMeepleTile;
        if (!pendingTile) return false;
        if (this.continuation === 'scoring') {
            this.host.resolvePostPlacementScoring();
            this.host.advanceTurn();
            return true;
        }
        this.host.transitionTo({ type: 'place-meeple', tileId: pendingTile.tile.id });
        return true;
    }

    /** Returns legal Meeples available for a Mayor replacement. */
    getMayorReplacementTargets(): MayorReplacementTarget[] {
        const decision = this.host.pendingEnclosureDecisions[0];
        if (decision?.type !== 'mayor' || this.host.turnAction.type !== 'resolve-mayor') {
            return [];
        }
        if (!this.hasAvailableRegular(decision.playerId)) return [];
        return getMayorReplacementTargets({
            placedTiles: this.host.placedTiles,
            players: this.host.players,
            decision,
            fairyMeepleId: this.host.fairyMeepleId,
        });
    }

    /** Applies a selected Mayor replacement. */
    resolveMayorReplacement(targetMeepleId: string): boolean {
        const action = this.host.turnAction;
        const decision = this.host.pendingEnclosureDecisions[0];
        if (
            this.host.gameOver ||
            action.type !== 'resolve-mayor' ||
            decision?.type !== 'mayor' ||
            action.mayorMeepleId !== decision.mayorMeepleId ||
            action.playerId !== decision.playerId ||
            !action.candidateMeepleIds.includes(targetMeepleId)
        ) {
            return false;
        }
        const result = applyMayorReplacement({
            placedTiles: this.host.placedTiles,
            players: this.host.players,
            decision,
            targetMeepleId,
            fairyMeepleId: this.host.fairyMeepleId,
            reservedMeepleIds: this.host.pendingBuilderDoubleTurn?.meepleIds,
        });
        if (!result) return false;
        this.host.placedTiles = result.placedTiles;
        this.host.fairyMeepleId = result.fairyMeepleId;
        this.returnMayorToSupply(decision);
        this.host.syncTowerMeepleOccupancy();
        this.host.pendingEnclosureDecisions = this.host.pendingEnclosureDecisions.slice(1);
        this.continue();
        return true;
    }

    /** Declines the current Mayor replacement. */
    skipMayorReplacement(): boolean {
        const decision = this.host.pendingEnclosureDecisions[0];
        if (
            this.host.gameOver ||
            this.host.turnAction.type !== 'resolve-mayor' ||
            decision?.type !== 'mayor' ||
            this.host.turnAction.mayorMeepleId !== decision.mayorMeepleId
        ) {
            return false;
        }
        this.returnMayorToSupply(decision);
        this.host.pendingEnclosureDecisions = this.host.pendingEnclosureDecisions.slice(1);
        this.continue();
        return true;
    }

    /** Returns a Mayor Meeple to the player's supply. */
    private returnMayorToSupply(decision: PendingMayorDecision): void {
        this.host.placedTiles = this.host.placedTiles.map((tile) => ({
            ...tile,
            meeplePlacements: tile.meeplePlacements.filter(
                ({ meepleId }) => meepleId !== decision.mayorMeepleId,
            ),
        }));
        if (this.host.fairyMeepleId === decision.mayorMeepleId) {
            this.host.fairyMeepleId = null;
        }
        this.host.syncTowerMeepleOccupancy();
    }

    /** Applies the selected Scarecrow resolution. */
    resolveScarecrow(resolution: ScarecrowResolution): boolean {
        const action = this.host.turnAction;
        const decision = this.host.pendingEnclosureDecisions[0];
        if (
            this.host.gameOver ||
            action.type !== 'resolve-scarecrow' ||
            decision?.type !== 'scarecrow' ||
            action.scarecrowMeepleId !== decision.scarecrowMeepleId ||
            action.playerId !== decision.playerId ||
            (resolution === 'replace' && !action.canReplace)
        ) {
            return false;
        }
        const result = applyScarecrowResolution({
            placedTiles: this.host.placedTiles,
            players: this.host.players,
            decision,
            resolution,
            fairyMeepleId: this.host.fairyMeepleId,
            reservedMeepleIds: this.host.pendingBuilderDoubleTurn?.meepleIds,
        });
        if (!result) return false;
        this.host.placedTiles = result.placedTiles;
        this.host.fairyMeepleId = result.fairyMeepleId;
        this.host.syncTowerMeepleOccupancy();
        this.host.pendingEnclosureDecisions = this.host.pendingEnclosureDecisions.slice(1);
        this.continue();
        return true;
    }

    /** Reports whether a player has a regular Meeple available. */
    hasAvailableRegular(playerId: string): boolean {
        const player = this.host.players.find(({ id }) => id === playerId);
        if (!player) return false;
        const available = getAvailableMeeplesForPlacement(
            player,
            this.host.placedTiles,
            this.host.pendingBuilderDoubleTurn?.meepleIds,
        );
        return available.some(({ type }) => type === 'regular');
    }

    /** Returns Mayor replacement targets for turn-transition validation. */
    getMayorTargetsWithoutAction(decision: PendingMayorDecision): MayorReplacementTarget[] {
        if (!this.hasAvailableRegular(decision.playerId)) return [];
        return getMayorReplacementTargets({
            placedTiles: this.host.placedTiles,
            players: this.host.players,
            decision,
            fairyMeepleId: this.host.fairyMeepleId,
        });
    }
}
