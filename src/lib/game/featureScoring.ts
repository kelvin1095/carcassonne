import type { FeatureComponent } from '#lib/game/feature.ts';
import type { FeatureAttributeType } from '#lib/types/tiles.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { getOccupiedTileCells } from '#lib/game/placement.ts';

/** Counts distinct board tiles occupied by a feature component. */
function getDistinctTileCount(component: FeatureComponent): number {
    return new Set(component.features.map(({ tile }) => tile)).size;
}

/** Checks whether any feature in a component has the requested attribute. */
function hasFeatureAttribute(
    component: FeatureComponent,
    attributeType: FeatureAttributeType,
): boolean {
    return component.features.some(({ feature }) =>
        feature.attributes?.some((attribute) => attribute.type === attributeType),
    );
}

/** Adds tile and coat-of-arms values to a city's base point count. */
function getCityTileAndCoatOfArmsCount(component: FeatureComponent): number {
    const coatOfArmsCount = component.features.reduce(
        (count, { feature }) =>
            count +
            (feature.attributes?.reduce(
                (sum, attribute) =>
                    sum + (attribute.type === 'coatOfArms' ? (attribute.quantity ?? 1) : 0),
                0,
            ) ?? 0),
        0,
    );

    return getDistinctTileCount(component) + coatOfArmsCount;
}

/** Returns the completed-feature score, including inns and cathedrals when present. */
export function calculateCompletedFeatureScore(component: FeatureComponent): number | null {
    switch (component.type) {
        case 'city':
            return (
                getCityTileAndCoatOfArmsCount(component) *
                (hasFeatureAttribute(component, 'cathedral') ? 3 : 2)
            );
        case 'road':
            return (
                getDistinctTileCount(component) * (hasFeatureAttribute(component, 'inn') ? 2 : 1)
            );
        case 'monastery':
            return 9;
        default:
            return null;
    }
}

/** Returns the tile and pennant score for an unfinished feature at game end. */
export function calculateIncompleteFeatureScore(
    placedTiles: PlacedTile[],
    component: FeatureComponent,
): number | null {
    switch (component.type) {
        case 'city':
            return getCityTileAndCoatOfArmsCount(component);
        case 'road':
            return getDistinctTileCount(component);
        case 'monastery': {
            const monastery = component.features[0];
            if (!monastery) return null;

            const occupiedCells = new Set(
                placedTiles.flatMap((tile) =>
                    getOccupiedTileCells(tile).map(({ x, y }) => `${x},${y}`),
                ),
            );
            const occupied = new Set([`${monastery.x},${monastery.y}`]);
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    const x = monastery.x + dx;
                    const y = monastery.y + dy;
                    if (occupiedCells.has(`${x},${y}`)) {
                        occupied.add(`${x},${y}`);
                    }
                }
            }
            return occupied.size;
        }
        default:
            return null;
    }
}
