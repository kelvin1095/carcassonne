import type { FeatureComponent } from '#lib/game/feature.ts';
import { getAllFeatureComponents } from '#lib/game/feature.ts';
import type { FeatureAttributeType, PlacedTile } from '#lib/types/tiles.ts';
import type { Player } from '#lib/types/player.ts';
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
                    sum +
                    (attribute.type === 'coatOfArms' ? (attribute.quantity ?? 1) : 0),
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

/** Awards points to every player tied for the most meeples in a component. */
export function awardFeaturePoints(
    players: Player[],
    component: FeatureComponent,
    points: number,
): Player[] {
    const meepleById = new Map(
        players.flatMap((player) =>
            player.meeples.map(({ id, type }) => [id, { playerId: player.id, type }] as const),
        ),
    );
    const meepleCountsByPlayer = new Map<string, number>();
    const countedMeepleIds = new Set<string>();

    for (const { tile, feature } of component.features) {
        for (const { meepleId, featureId } of tile.meeples) {
            if (featureId !== feature.id || countedMeepleIds.has(meepleId)) continue;

            const meepleOwner = meepleById.get(meepleId);
            if (!meepleOwner) throw new Error(`No player owns meeple ${meepleId}`);

            countedMeepleIds.add(meepleId);
            if (meepleOwner.type === 'builder' || meepleOwner.type === 'pig') continue;

            meepleCountsByPlayer.set(
                meepleOwner.playerId,
                (meepleCountsByPlayer.get(meepleOwner.playerId) ?? 0) + 1,
            );
        }
    }

    if (meepleCountsByPlayer.size === 0) return players;

    const majorityCount = Math.max(...meepleCountsByPlayer.values());
    const majorityPlayerIds = new Set(
        [...meepleCountsByPlayer]
            .filter(([, count]) => count === majorityCount)
            .map(([playerId]) => playerId),
    );

    return players.map((player) =>
        majorityPlayerIds.has(player.id) ? { ...player, score: player.score + points } : player,
    );
}

/** Removes meeples from every tile feature in a completed component. */
export function returnCompletedFeatureMeeples(
    placedTiles: PlacedTile[],
    component: FeatureComponent,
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

        const meeples = tile.meeples.filter(({ featureId }) => !completedFeatureIds.has(featureId));
        return meeples.length === tile.meeples.length ? tile : { ...tile, meeples };
    });
}
