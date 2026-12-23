import { getAllFeatureComponents } from '#lib/game/feature.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import type { Player } from '#lib/types/player.ts';
import { calculateIncompleteFeatureScore } from '#lib/game/featureScoring.ts';
import { awardFeaturePoints, returnCompletedFeatureMeeples } from '#lib/game/majorityScoring.ts';
import {
    getCityComponentsByTile,
    getCompletedCitiesTouchingField,
} from '#lib/game/fieldScoring.ts';

/** Scores every unfinished feature and every field for completed cities at game end. */
export function scoreEndGame(
    players: Player[],
    placedTiles: PlacedTile[],
    includeFields: boolean,
): { players: Player[]; placedTiles: PlacedTile[] } {
    let scoredPlayers = players;
    let scoredTiles = placedTiles;
    const components = getAllFeatureComponents(placedTiles);
    const cityComponentsByTile = includeFields ? getCityComponentsByTile(components) : new Map();

    for (const component of components) {
        let points: number | null;

        if (component.type === 'field') {
            if (!includeFields) continue;
            points = getCompletedCitiesTouchingField(cityComponentsByTile, component).size * 3;
        } else if (!component.complete) {
            points = calculateIncompleteFeatureScore(placedTiles, component);
        } else {
            continue;
        }

        if (points === null || points === 0) continue;
        scoredPlayers = awardFeaturePoints(scoredPlayers, component, points);
        scoredTiles = returnCompletedFeatureMeeples(scoredTiles, component);
    }

    return { players: scoredPlayers, placedTiles: scoredTiles };
}
