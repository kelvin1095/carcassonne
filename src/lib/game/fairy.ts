import type { Meeple } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { FairyPlacementTarget } from '#lib/types/game.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { meepleDefinitions } from '#lib/data/meeples.ts';
import { FAIRY_BONUS_POINTS } from '#lib/game/config.ts';

/** Checks whether a placed meeple is eligible to carry the fairy. */
export function canCarryFairy(meeple: Meeple): boolean {
    return meepleDefinitions[meeple.type].canCarryFairy;
}

/** Returns the owner of a meeple and throws for invalid board state. */
export function getMeepleOwner(players: Player[], meepleId: string): Player {
    const owner = players.find((player) => player.meeples.some(({ id }) => id === meepleId));
    if (!owner) throw new Error(`No player owns meeple ${meepleId}`);
    return owner;
}

/** Returns surviving eligible followers owned by the active player. */
export function getFairyPlacementTargets(
    player: Player | null,
    placedTiles: PlacedTile[],
): FairyPlacementTarget[] {
    if (!player) return [];

    const owned = new Map(
        player.meeples.filter(canCarryFairy).map((meeple) => [meeple.id, meeple] as const),
    );
    return placedTiles.flatMap((tile) =>
        tile.meeplePlacements.flatMap((placement) => {
            const meeple = owned.get(placement.meepleId);
            return meeple
                ? [
                      {
                          meepleId: meeple.id,
                          type: meeple.type,
                          tileX: tile.x,
                          tileY: tile.y,
                          cellX: placement.cellX,
                          cellY: placement.cellY,
                          featureId: placement.featureId,
                      },
                  ]
                : [];
        }),
    );
}

/** Awards the independent three-point fairy bonus. */
export function awardFairyBonus(players: Player[], fairyMeepleId: string | null): Player[] {
    if (!fairyMeepleId) return players;
    const ownerId = getMeepleOwner(players, fairyMeepleId).id;

    return players.map((player) =>
        player.id === ownerId ? { ...player, score: player.score + FAIRY_BONUS_POINTS } : player,
    );
}
