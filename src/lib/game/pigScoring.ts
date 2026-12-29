import { getAllFeatureComponents } from '#lib/game/feature.ts';
import {
    getCityComponentsByTile,
    getCompletedCitiesTouchingField,
} from '#lib/game/fieldScoring.ts';
import type { PendingPigDecision } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { PIG_COMPLETED_CITY_POINTS } from '#lib/game/config.ts';
import { meepleDefinitions } from '#lib/data/meeples.ts';

export interface TriggeredPigResult {
    players: Player[];
    placedTiles: PlacedTile[];
    decisions: PendingPigDecision[];
}

/** Scores and returns every placed pig, retaining farmers for player decisions. */
export function scoreTriggeredPigs(
    players: Player[],
    placedTiles: PlacedTile[],
    currentPlayerId: string | null = null,
): TriggeredPigResult {
    const components = getAllFeatureComponents(placedTiles);
    const cityComponentsByTile = getCityComponentsByTile(components);
    const meepleById = new Map(
        players.flatMap((player) =>
            player.meeples.map(
                (meeple) => [meeple.id, { ...meeple, playerId: player.id }] as const,
            ),
        ),
    );
    const triggeredPigIds = new Set<string>();
    const countedPigIds = new Set<string>();
    const decisions: PendingPigDecision[] = [];
    let scoredPlayers = players;

    for (const component of components) {
        if (component.type !== 'field') continue;

        const points =
            getCompletedCitiesTouchingField(cityComponentsByTile, component).size *
            PIG_COMPLETED_CITY_POINTS;

        for (const { tile, feature } of component.features) {
            for (const placement of tile.meeplePlacements) {
                if (placement.featureId !== feature.id || countedPigIds.has(placement.meepleId)) {
                    continue;
                }

                const pig = meepleById.get(placement.meepleId);
                if (!pig || pig.type !== 'pig') continue;

                countedPigIds.add(pig.id);
                triggeredPigIds.add(pig.id);

                const farmerId = placement.attachedMeepleId;
                if (!farmerId) {
                    throw new Error(`Pig ${pig.id} has no attached farmer`);
                }
                const farmer = meepleById.get(farmerId);
                if (
                    !farmer ||
                    farmer.playerId !== pig.playerId ||
                    !meepleDefinitions[farmer.type].canBePigFarmer
                ) {
                    throw new Error(`Pig ${pig.id} has an invalid attached farmer ${farmerId}`);
                }

                scoredPlayers = scoredPlayers.map((player) =>
                    player.id === pig.playerId
                        ? { ...player, score: player.score + points }
                        : player,
                );
                decisions.push({
                    pigMeepleId: pig.id,
                    farmerMeepleId: farmer.id,
                    playerId: pig.playerId,
                    points,
                });
            }
        }
    }

    return {
        players: scoredPlayers,
        placedTiles: placedTiles.map((tile) => {
            const meeplePlacements = tile.meeplePlacements.filter(
                ({ meepleId }) => !triggeredPigIds.has(meepleId),
            );
            return meeplePlacements.length === tile.meeplePlacements.length
                ? tile
                : { ...tile, meeplePlacements };
        }),
        decisions: orderPigDecisions(players, decisions, currentPlayerId),
    };
}

/** Orders farmer decisions by turn order, beginning with the active player. */
function orderPigDecisions(
    players: Player[],
    decisions: PendingPigDecision[],
    currentPlayerId: string | null,
): PendingPigDecision[] {
    if (!currentPlayerId) return decisions;

    const startIndex = players.findIndex(({ id }) => id === currentPlayerId);
    if (startIndex < 0) return decisions;

    const orderedPlayerIds = [
        ...players.slice(startIndex).map(({ id }) => id),
        ...players.slice(0, startIndex).map(({ id }) => id),
    ];
    const playerRank = new Map(
        orderedPlayerIds.map((playerId, index) => [playerId, index]),
    );

    return [...decisions].sort(
        (first, second) =>
            (playerRank.get(first.playerId) ?? Number.MAX_SAFE_INTEGER) -
            (playerRank.get(second.playerId) ?? Number.MAX_SAFE_INTEGER),
    );
}
