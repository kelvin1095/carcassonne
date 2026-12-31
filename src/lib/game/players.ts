import type { ExpansionId } from '#lib/types/game.ts';
import type { Meeple, MeepleType } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { getStartingMeepleTypes } from '#lib/game/expansionRules.ts';
import { PLAYER_COLORS } from '#lib/game/config.ts';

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
