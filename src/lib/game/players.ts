import type { ExpansionId } from '#lib/types/game.ts';
import type { Meeple, MeepleType, PendingPigDecision } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import type { TurnAction } from '#lib/types/game.ts';
import { getStartingMeepleTypes } from '#lib/game/expansionRules.ts';
import { PLAYER_COLORS } from '#lib/game/config.ts';

type ClockwiseStart = number | string;

function getClockwiseStartIndex(players: readonly Player[], start: ClockwiseStart): number {
    if (typeof start === 'string') {
        return players.findIndex(({ id }) => id === start);
    }
    return Number.isInteger(start) && start >= 0 && start < players.length ? start : -1;
}

/** Returns every player in turn order, beginning with the supplied player. */
export function getClockwisePlayers(players: readonly Player[], start: ClockwiseStart): Player[] {
    const startIndex = getClockwiseStartIndex(players, start);
    return startIndex < 0 ? [] : [...players.slice(startIndex), ...players.slice(0, startIndex)];
}

/** Returns clockwise player IDs mapped to stable sort ranks. */
export function getClockwisePlayerRanking(
    players: readonly Player[],
    start: ClockwiseStart,
): Map<string, number> {
    return new Map(getClockwisePlayers(players, start).map(({ id }, index) => [id, index]));
}

/** Returns the player immediately after the supplied player in turn order. */
export function getNextClockwisePlayer(
    players: readonly Player[],
    start: ClockwiseStart,
): Player | null {
    const startIndex = getClockwiseStartIndex(players, start);
    return startIndex < 0 ? null : (players[(startIndex + 1) % players.length] ?? null);
}

/** Returns the next player satisfying the predicate, including the start after a full wrap. */
export function getNextClockwisePlayerMatching(
    players: readonly Player[],
    start: ClockwiseStart,
    predicate: (player: Player) => boolean,
): Player | null {
    const startIndex = getClockwiseStartIndex(players, start);
    if (startIndex < 0) return null;

    for (let offset = 1; offset <= players.length; offset++) {
        const player = players[(startIndex + offset) % players.length]!;
        if (predicate(player)) return player;
    }
    return null;
}

/** Resolves the player who owns the current blocking interrupt. */
export function getInterruptOwner(
    players: readonly Player[],
    currentPlayer: Player | null,
    action: TurnAction,
    pendingPigDecisions: readonly PendingPigDecision[] = [],
): Player | null {
    const findPlayer = (playerId: string) => players.find(({ id }) => id === playerId) ?? null;

    switch (action.type) {
        case 'resolve-pig': {
            const decision = pendingPigDecisions.find(
                ({ pigMeepleId }) => pigMeepleId === action.decisionId,
            );
            return decision ? findPlayer(decision.playerId) : null;
        }
        case 'choose-tile-source':
        case 'resolve-mayor':
        case 'resolve-scarecrow':
        case 'resolve-messenger':
        case 'redeploy-held-dragon':
        case 'confirm-builder-double-turn':
            return findPlayer(action.playerId);
        case 'confirm-unplaceable-tile':
        case 'resolve-score':
        case 'place-fairy':
        case 'confirm-dragon-symbol':
        case 'confirm-tower-effect':
        case 'select-thief-tower-floors':
        case 'orient-dragon':
        case 'place-dragon-hoard':
            return currentPlayer;
        default:
            return null;
    }
}

/** Resolves the interrupt owner, or the ordinary turn owner without an interrupt. */
export function getActiveControlPlayer(
    players: readonly Player[],
    currentPlayer: Player | null,
    action: TurnAction,
    pendingPigDecisions: readonly PendingPigDecision[] = [],
): Player | null {
    return getInterruptOwner(players, currentPlayer, action, pendingPigDecisions) ?? currentPlayer;
}

/** Initializes numbered players and their starting meeple sets. */
export function initializePlayers(
    playerCount: number,
    selectedExpansionIds: ExpansionId[],
): Player[] {
    return Array.from({ length: playerCount }, (_, index) => {
        const playerId = `player_${index + 1}`;
        const meeples: Meeple[] = getStartingMeepleTypes(selectedExpansionIds).map((type, i) => ({
            id: `${playerId}_meeple_${i + 1}`,
            playerId,
            type,
        }));

        return {
            id: playerId,
            name: `Player ${index + 1}`,
            color: PLAYER_COLORS[index],
            townHallAvailable: selectedExpansionIds.includes('messengers-and-mayors'),
            score: 0,
            meeples,
            goods: {
                chicken: 0,
                wheat: 0,
                cloth: 0,
            },
        };
    });
}

/** Counts meeples still available to a player across the board. */
export function getAvailableMeepleCounts(
    player: Player,
    placedTiles: PlacedTile[],
): { type: MeepleType; count: number }[] {
    const placedMeepleIds = new Set(
        placedTiles.flatMap((tile) => tile.meeplePlacements.map(({ meepleId }) => meepleId)),
    );
    const counts = new Map<MeepleType, number>();

    for (const { type } of player.meeples) {
        counts.set(type, 0);
    }
    for (const { id, type } of player.meeples) {
        if (!placedMeepleIds.has(id)) {
            counts.set(type, (counts.get(type) ?? 0) + 1);
        }
    }

    return [...counts].map(([type, count]) => ({ type, count }));
}
