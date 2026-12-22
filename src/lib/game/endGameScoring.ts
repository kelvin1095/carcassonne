import type { FeatureComponent } from '#lib/game/feature.ts';
import { getAllFeatureComponents } from '#lib/game/feature.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import type { Player } from '#lib/types/player.ts';
import { calculateIncompleteFeatureScore } from '#lib/game/featureScoring.ts';
import { awardFeaturePoints, returnCompletedFeatureMeeples } from '#lib/game/majorityScoring.ts';

/** Groups city components by their tile and city feature identifiers. */
function getCityComponentsByTile(
    components: FeatureComponent[],
): Map<PlacedTile, Map<string, FeatureComponent>> {
    const cityComponentsByTile = new Map<PlacedTile, Map<string, FeatureComponent>>();

    for (const component of components) {
        if (component.type !== 'city') continue;

        for (const { tile, feature } of component.features) {
            const cityComponents = cityComponentsByTile.get(tile) ?? new Map();
            cityComponents.set(feature.id, component);
            cityComponentsByTile.set(tile, cityComponents);
        }
    }

    return cityComponentsByTile;
}

/** Finds completed cities adjacent to a field component. */
function getCompletedCitiesTouchingField(
    cityComponentsByTile: Map<PlacedTile, Map<string, FeatureComponent>>,
    fieldComponent: FeatureComponent,
): Set<FeatureComponent> {
    const touchingCities = new Set<FeatureComponent>();

    for (const { tile, feature } of fieldComponent.features) {
        if (feature.type !== 'field') continue;

        for (const cityId of feature.adjacentCityIds) {
            const city = cityComponentsByTile.get(tile)?.get(cityId);
            if (!city) {
                throw new Error(
                    `Field ${feature.id} on tile ${tile.tile.id} references unknown city ${cityId}`,
                );
            }
            if (city.complete) touchingCities.add(city);
        }
    }

    return touchingCities;
}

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
