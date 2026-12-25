import type { Meeple, MeepleType } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';

const fairyMeepleTypes = new Set<MeepleType>(['normal', 'big', 'mayor', 'abbot', 'messenger']);

/** Checks whether a placed meeple is eligible to carry the fairy. */
export function canCarryFairy(meeple: Meeple): boolean {
    return fairyMeepleTypes.has(meeple.type);
}

/** Returns the owner of a meeple and throws for invalid board state. */
export function getMeepleOwner(players: Player[], meepleId: string): Player {
    const owner = players.find((player) => player.meeples.some(({ id }) => id === meepleId));
    if (!owner) throw new Error(`No player owns meeple ${meepleId}`);
    return owner;
}

/** Awards the independent three-point fairy bonus. */
export function awardFairyBonus(players: Player[], fairyMeepleId: string | null): Player[] {
    if (!fairyMeepleId) return players;
    const ownerId = getMeepleOwner(players, fairyMeepleId).id;

    return players.map((player) =>
        player.id === ownerId ? { ...player, score: player.score + 3 } : player,
    );
}
