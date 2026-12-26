import { getFeatureComponentsForTile } from '#lib/game/feature.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

export interface TriggeredBuilderDoubleTurn {
    placedTiles: PlacedTile[];
    pending: {
        playerId: string;
        meepleIds: string[];
    };
}

/** Removes triggered Builders and returns the bonus-turn state for their owner. */
export function resolveTriggeredBuilderDoubleTurn(
    currentPlayer: Player | null,
    placedTiles: PlacedTile[],
    placedTile: PlacedTile,
): TriggeredBuilderDoubleTurn | null {
    if (!currentPlayer) return null;

    const builderIds = new Set(
        currentPlayer.meeples.filter(({ type }) => type === 'builder').map(({ id }) => id),
    );
    const triggeredIds = new Set<string>();

    for (const component of getFeatureComponentsForTile(placedTiles, placedTile)) {
        if (component.type !== 'road' && component.type !== 'city') continue;

        for (const { tile, feature } of component.features) {
            for (const placement of tile.meeplePlacements) {
                if (placement.featureId === feature.id && builderIds.has(placement.meepleId)) {
                    triggeredIds.add(placement.meepleId);
                }
            }
        }
    }

    if (triggeredIds.size === 0) return null;

    return {
        placedTiles: placedTiles.map((tile) => ({
            ...tile,
            meeplePlacements: tile.meeplePlacements.filter(
                ({ meepleId }) => !triggeredIds.has(meepleId),
            ),
        })),
        pending: {
            playerId: currentPlayer.id,
            meepleIds: [...triggeredIds],
        },
    };
}
