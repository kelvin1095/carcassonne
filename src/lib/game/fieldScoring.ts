import type { FeatureComponent } from '#lib/game/feature.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

/** Groups city components by their tile and city feature identifiers. */
export function getCityComponentsByTile(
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
export function getCompletedCitiesTouchingField(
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
