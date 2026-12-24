import type { FeatureConnection, FeatureType, PlacedTile, TileFeature } from '#lib/types/tiles.ts';
import { getOccupiedTileCells, getRotatedTileSegments } from '#lib/game/placement.ts';

export interface PlacedFeature {
    tile: PlacedTile;
    feature: TileFeature;
    key: string;
    x: number;
    y: number;
}

export interface FeatureComponent {
    type: FeatureType;
    features: PlacedFeature[];
    complete: boolean;
}

/** Builds a stable identifier for a feature segment on the board. */
export function getPlacedFeatureKey(
    tile: PlacedTile,
    feature: TileFeature,
    x: number,
    y: number,
): string {
    return `${tile.x},${tile.y}:${x},${y}:${feature.id}`;
}

/** Resolves a feature connection to the neighboring cell and opposite connection. */
function getBoundaryNeighbour(
    connection: FeatureConnection,
): { x: number; y: number; opposite: FeatureConnection } | null {
    switch (connection) {
        case 'north':
            return { x: 0, y: -1, opposite: 'south' };
        case 'south':
            return { x: 0, y: 1, opposite: 'north' };
        case 'east':
            return { x: 1, y: 0, opposite: 'west' };
        case 'west':
            return { x: -1, y: 0, opposite: 'east' };
        case 'north-west':
            return { x: 0, y: -1, opposite: 'south-west' };
        case 'north-east':
            return { x: 0, y: -1, opposite: 'south-east' };
        case 'south-west':
            return { x: 0, y: 1, opposite: 'north-west' };
        case 'south-east':
            return { x: 0, y: 1, opposite: 'north-east' };
        case 'east-north':
            return { x: 1, y: 0, opposite: 'west-north' };
        case 'east-south':
            return { x: 1, y: 0, opposite: 'west-south' };
        case 'west-north':
            return { x: -1, y: 0, opposite: 'east-north' };
        case 'west-south':
            return { x: -1, y: 0, opposite: 'east-south' };
        default:
            return null;
    }
}

/** Extracts rotated feature segments and their board coordinates from a placed tile. */
export function getPlacedFeatures(tile: PlacedTile): PlacedFeature[] {
    return getRotatedTileSegments(tile.tile, tile.rotation).flatMap((segment) =>
        segment.features.map((feature) => {
            const x = tile.x + segment.x;
            const y = tile.y + segment.y;

            return {
                tile,
                feature,
                x,
                y,
                key: getPlacedFeatureKey(tile, feature, x, y),
            };
        }),
    );
}

/**
 * Finds the complete connected component for one logical feature on a tile.
 * Matching feature IDs across composite segments represent the same feature.
 */
export function getFeatureComponent(
    placedTiles: PlacedTile[],
    startX: number,
    startY: number,
    startFeatureId: string,
): FeatureComponent | null {
    const startTile = placedTiles.find((tile) => tile.x === startX && tile.y === startY);
    if (!startTile) return null;

    const allFeatures = placedTiles.flatMap(getPlacedFeatures);
    const startFeatures = allFeatures.filter(
        ({ tile, feature }) => tile === startTile && feature.id === startFeatureId,
    );
    const startFeature = startFeatures[0];
    if (!startFeature) return null;

    const featuresByCell = new Map<string, PlacedFeature[]>();
    const featuresByTile = new Map<PlacedTile, PlacedFeature[]>();
    for (const placedFeature of allFeatures) {
        const cellKey = `${placedFeature.x},${placedFeature.y}`;
        const cellFeatures = featuresByCell.get(cellKey) ?? [];
        cellFeatures.push(placedFeature);
        featuresByCell.set(cellKey, cellFeatures);

        const tileFeatures = featuresByTile.get(placedFeature.tile) ?? [];
        tileFeatures.push(placedFeature);
        featuresByTile.set(placedFeature.tile, tileFeatures);
    }
    const occupiedCells = new Set(
        placedTiles.flatMap((tile) => getOccupiedTileCells(tile).map(({ x, y }) => `${x},${y}`)),
    );

    const visited = new Map<string, PlacedFeature>();
    const queue = [...startFeatures];
    let open = false;
    let queueIndex = 0;

    while (queueIndex < queue.length) {
        const current = queue[queueIndex++];
        if (!current || visited.has(current.key)) continue;
        visited.set(current.key, current);

        for (const placedFeature of featuresByTile.get(current.tile) ?? []) {
            if (
                current.feature.type !== 'road' &&
                placedFeature.feature.id !== current.feature.id &&
                placedFeature.feature.type === current.feature.type &&
                current.feature.edges.includes('centre') &&
                placedFeature.feature.edges.includes('centre') &&
                !visited.has(placedFeature.key)
            ) {
                queue.push(placedFeature);
            }
        }

        for (const connection of current.feature.edges) {
            if (connection === 'centre') continue;

            const neighbourOffset = getBoundaryNeighbour(connection);
            if (!neighbourOffset) continue;

            const neighbourX = current.x + neighbourOffset.x;
            const neighbourY = current.y + neighbourOffset.y;
            const neighbourFeatures = featuresByCell.get(`${neighbourX},${neighbourY}`);

            if (!neighbourFeatures) {
                open = true;
                continue;
            }

            const matchingFeatures = neighbourFeatures.filter(
                ({ feature }) =>
                    feature.type === current.feature.type &&
                    feature.edges.includes(neighbourOffset.opposite),
            );

            if (matchingFeatures.length === 0) {
                open = true;
                continue;
            }

            for (const matchingFeature of matchingFeatures) {
                if (!visited.has(matchingFeature.key)) queue.push(matchingFeature);
            }
        }
    }

    let complete = !open;

    if (startFeature.feature.type === 'monastery') {
        const neighbours = [
            [-1, -1],
            [0, -1],
            [1, -1],
            [-1, 0],
            [1, 0],
            [-1, 1],
            [0, 1],
            [1, 1],
        ];
        complete = neighbours.every(([dx, dy]) =>
            occupiedCells.has(`${startFeature.x + dx},${startFeature.y + dy}`),
        );
    }

    return {
        type: startFeature.feature.type,
        features: [...visited.values()],
        complete,
    };
}

/** Finds the unique connected feature components across every placed tile. */
export function getAllFeatureComponents(placedTiles: PlacedTile[]): FeatureComponent[] {
    const components = new Map<string, FeatureComponent>();

    for (const tile of placedTiles) {
        for (const feature of getPlacedFeatures(tile)) {
            if (components.has(feature.key)) continue;

            const component = getFeatureComponent(placedTiles, tile.x, tile.y, feature.feature.id);
            if (!component) continue;

            for (const member of component.features) {
                components.set(member.key, component);
            }
        }
    }

    return [...new Set(components.values())];
}

/** Finds feature components affected by a newly placed tile. */
export function getFeatureComponentsForTile(
    placedTiles: PlacedTile[],
    placedTile: PlacedTile,
): FeatureComponent[] {
    const newCells = getOccupiedTileCells(placedTile);

    return getAllFeatureComponents(placedTiles).filter(
        (component) =>
            component.features.some(
                ({ tile }) => tile.x === placedTile.x && tile.y === placedTile.y,
            ) ||
            (component.type === 'monastery' &&
                component.features.some(({ x, y }) =>
                    newCells.some((cell) => Math.abs(x - cell.x) <= 1 && Math.abs(y - cell.y) <= 1),
                )),
    );
}

/** Finds completed components that involve a newly placed tile or surrounding monastery. */
export function getCompletedFeaturesForTile(
    placedTiles: PlacedTile[],
    placedTile: PlacedTile,
): FeatureComponent[] {
    return getFeatureComponentsForTile(placedTiles, placedTile).filter(
        (component) => component.complete,
    );
}
