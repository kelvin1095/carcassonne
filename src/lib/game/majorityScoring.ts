import type { FeatureComponent } from '#lib/game/feature.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import type { Player } from '#lib/types/player.ts';
import { meepleDefinitions } from '#lib/data/meeples.ts';

/** Finds every player tied for the highest meeple weight in a component. */
export function getFeatureScoringPlayerIds(
    players: Player[],
    component: FeatureComponent,
): Set<string> {
    const meepleById = new Map(
        players.flatMap((player) =>
            player.meeples.map(({ id, type }) => [id, { playerId: player.id, type }] as const),
        ),
    );
    const meepleCountsByPlayer = new Map<string, number>();
    const zeroStrengthMayorPlayerIds = new Set<string>();
    const countedMeepleIds = new Set<string>();

    for (const { tile, feature } of component.features) {
        for (const { meepleId, featureId, state } of tile.meeplePlacements) {
            if (featureId !== feature.id || countedMeepleIds.has(meepleId)) continue;

            const meepleOwner = meepleById.get(meepleId);
            if (!meepleOwner) throw new Error(`No player owns meeple ${meepleId}`);

            countedMeepleIds.add(meepleId);
            if (meepleOwner.type === 'builder' || meepleOwner.type === 'pig') continue;

            const strength =
                meepleOwner.type === 'scarecrow' && state === 'lying'
                    ? 1
                    : meepleDefinitions[meepleOwner.type].majorityWeight;
            if (strength === 0) {
                if (meepleOwner.type === 'mayor' && component.type === 'city') {
                    zeroStrengthMayorPlayerIds.add(meepleOwner.playerId);
                }
                continue;
            }

            meepleCountsByPlayer.set(
                meepleOwner.playerId,
                (meepleCountsByPlayer.get(meepleOwner.playerId) ?? 0) + strength,
            );
        }
    }

    if (meepleCountsByPlayer.size === 0) return zeroStrengthMayorPlayerIds;

    const majorityCount = Math.max(...meepleCountsByPlayer.values());
    return new Set(
        [...meepleCountsByPlayer]
            .filter(([, count]) => count === majorityCount)
            .map(([playerId]) => playerId),
    );
}

/** Awards points to every player tied for the highest meeple weight in a component. */
export function awardFeaturePoints(
    players: Player[],
    component: FeatureComponent,
    points: number,
): Player[] {
    const majorityPlayerIds = getFeatureScoringPlayerIds(players, component);
    if (majorityPlayerIds.size === 0) return players;

    return players.map((player) =>
        majorityPlayerIds.has(player.id) ? { ...player, score: player.score + points } : player,
    );
}

/** Removes meeples from every tile feature in a completed component. */
export function returnCompletedFeatureMeeples(
    placedTiles: PlacedTile[],
    component: FeatureComponent,
    retainedMeepleIds: ReadonlySet<string> = new Set(),
): PlacedTile[] {
    const featureIdsByTile = new Map<string, Set<string>>();

    for (const { tile, feature } of component.features) {
        const tileKey = `${tile.x},${tile.y}`;
        const featureIds = featureIdsByTile.get(tileKey) ?? new Set<string>();
        featureIds.add(feature.id);
        featureIdsByTile.set(tileKey, featureIds);
    }

    return placedTiles.map((tile) => {
        const completedFeatureIds = featureIdsByTile.get(`${tile.x},${tile.y}`);
        if (!completedFeatureIds) return tile;

        const meeplePlacements = tile.meeplePlacements.filter(
            ({ featureId, meepleId }) =>
                !completedFeatureIds.has(featureId) || retainedMeepleIds.has(meepleId),
        );
        return meeplePlacements.length === tile.meeplePlacements.length
            ? tile
            : { ...tile, meeplePlacements };
    });
}
