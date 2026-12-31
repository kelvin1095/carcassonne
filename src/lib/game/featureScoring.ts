import type { FeatureComponent } from '#lib/game/feature.ts';
import type { FeatureAttributeType } from '#lib/types/tiles.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { getOccupiedTileCells } from '#lib/game/placement.ts';
import {
    COMPLETED_CITY_POINTS_PER_TILE,
    COMPLETED_CITY_WITH_CATHEDRAL_MULTIPLIER,
    COMPLETED_ROAD_POINTS_PER_TILE,
    COMPLETED_ROAD_WITH_INN_MULTIPLIER,
} from '#lib/game/config.ts';

function countMonasteryPoints(
    placedTiles: readonly PlacedTile[],
    component: FeatureComponent,
): number {
    const monastery = component.features[0];
    if (!monastery) return 0;

    const tileByCell = new Map<string, PlacedTile>(
        placedTiles.flatMap((tile) =>
            getOccupiedTileCells(tile).map(({ x, y }) => [`${x},${y}`, tile] as const),
        ),
    );
    const scoringCells = new Set<string>();

    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
            const key = `${monastery.x + dx},${monastery.y + dy}`;
            const tile = tileByCell.get(key);
            if (tile && tile.tile.category !== 'townHall') scoringCells.add(key);
        }
    }

    return scoringCells.size;
}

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
export function calculateCompletedFeatureScore(
    placedTiles: readonly PlacedTile[],
    component: FeatureComponent,
): number | null {
    switch (component.type) {
        case 'city':
            return (
                getCityTileAndCoatOfArmsCount(component) *
                (hasFeatureAttribute(component, 'cathedral')
                    ? COMPLETED_CITY_WITH_CATHEDRAL_MULTIPLIER
                    : COMPLETED_CITY_POINTS_PER_TILE)
            );
        case 'road':
            return (
                getDistinctTileCount(component) *
                (hasFeatureAttribute(component, 'inn')
                    ? COMPLETED_ROAD_WITH_INN_MULTIPLIER
                    : COMPLETED_ROAD_POINTS_PER_TILE)
            );
        case 'monastery':
            return countMonasteryPoints(placedTiles, component);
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
            return countMonasteryPoints(placedTiles, component);
        }
        default:
            return null;
    }
}
