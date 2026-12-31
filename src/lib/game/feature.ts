import type { FeatureConnection, FeatureType, PlacedTile, TileFeature } from '#lib/types/tiles.ts';
import {
    getOccupiedTileCells,
    getPlacedTileSegmentIndex,
    getRotatedTileSegments,
} from '#lib/game/placement.ts';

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

interface FeatureIndex {
    allFeatures: PlacedFeature[];
    featuresByCell: Map<string, PlacedFeature[]>;
    featuresByTile: Map<PlacedTile, PlacedFeature[]>;
    occupiedCells: Set<string>;
    segmentsByCell: ReturnType<typeof getPlacedTileSegmentIndex>['segmentsByCell'];
}

/** Builds a stable identifier for a feature segment on the board. */
function getPlacedFeatureKey(tile: PlacedTile, feature: TileFeature, x: number, y: number): string {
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

function createFeatureIndex(placedTiles: PlacedTile[]): FeatureIndex {
    const allFeatures = placedTiles.flatMap(getPlacedFeatures);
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

    return {
        allFeatures,
        featuresByCell,
        featuresByTile,
        occupiedCells: new Set(
            placedTiles.flatMap((tile) =>
                getOccupiedTileCells(tile).map(({ x, y }) => `${x},${y}`),
            ),
        ),
        segmentsByCell: getPlacedTileSegmentIndex(placedTiles).segmentsByCell,
    };
}

function isTownHallBoundary(
    index: FeatureIndex,
    x: number,
    y: number,
    offsetX: number,
    offsetY: number,
): boolean {
    const neighbour = index.segmentsByCell.get(`${x + offsetX},${y + offsetY}`);
    if (!neighbour) return false;

    if (offsetX === 1) return neighbour.edges.west === 'townHall';
    if (offsetX === -1) return neighbour.edges.east === 'townHall';
    if (offsetY === 1) return neighbour.edges.north === 'townHall';
    return neighbour.edges.south === 'townHall';
}

function getFeatureComponentFromIndex(
    index: FeatureIndex,
    originFeatures: PlacedFeature[],
    visited: Map<string, PlacedFeature>,
): FeatureComponent | null {
    const originFeature = originFeatures[0];
    if (!originFeature) return null;

    const queue = [...originFeatures];
    let open = false;
    let queueIndex = 0;

    while (queueIndex < queue.length) {
        const current = queue[queueIndex++];
        if (!current || visited.has(current.key)) continue;
        visited.set(current.key, current);

        for (const connection of current.feature.edges) {
            const neighbourOffset = getBoundaryNeighbour(connection);
            if (!neighbourOffset) continue;

            const neighbourFeatures = index.featuresByCell.get(
                `${current.x + neighbourOffset.x},${current.y + neighbourOffset.y}`,
            );
            const matchingFeatures = (neighbourFeatures ?? []).filter(
                ({ feature }) =>
                    feature.type === current.feature.type &&
                    feature.edges.includes(neighbourOffset.opposite),
            );

            if (matchingFeatures.length === 0) {
                const closesAtTownHall =
                    (current.feature.type === 'road' || current.feature.type === 'city') &&
                    isTownHallBoundary(
                        index,
                        current.x,
                        current.y,
                        neighbourOffset.x,
                        neighbourOffset.y,
                    );
                if (!closesAtTownHall) open = true;
                continue;
            }

            for (const matchingFeature of matchingFeatures) {
                if (!visited.has(matchingFeature.key)) queue.push(matchingFeature);
            }
        }
    }

    let complete = !open;

    if (originFeature.feature.type === 'monastery') {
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
            index.occupiedCells.has(
                `${originFeature.x + (dx ?? 0)},${originFeature.y + (dy ?? 0)}`,
            ),
        );
    }

    return {
        type: originFeature.feature.type,
        features: [...visited.values()],
        complete,
    };
}

/**
 * Finds the complete connected component for one logical feature on a tile.
 * Matching feature IDs across composite segments represent the same feature.
 */
export function getFeatureComponent(
    placedTiles: PlacedTile[],
    originX: number,
    originY: number,
    originFeatureId: string,
): FeatureComponent | null {
    const originTile = placedTiles.find((tile) => tile.x === originX && tile.y === originY);
    if (!originTile) return null;

    const index = createFeatureIndex(placedTiles);
    const originFeatures = (index.featuresByTile.get(originTile) ?? []).filter(
        ({ tile, feature }) => tile === originTile && feature.id === originFeatureId,
    );
    return getFeatureComponentFromIndex(index, originFeatures, new Map());
}

/** Finds the unique connected feature components across every placed tile. */
export function getAllFeatureComponents(placedTiles: PlacedTile[]): FeatureComponent[] {
    const index = createFeatureIndex(placedTiles);
    const visited = new Map<string, PlacedFeature>();
    const components: FeatureComponent[] = [];

    for (const feature of index.allFeatures) {
        if (visited.has(feature.key)) continue;

        const componentVisited = new Map<string, PlacedFeature>();
        const component = getFeatureComponentFromIndex(
            index,
            (index.featuresByTile.get(feature.tile) ?? []).filter(
                ({ feature: candidate }) => candidate.id === feature.feature.id,
            ),
            componentVisited,
        );
        if (!component) continue;

        for (const member of componentVisited.values()) visited.set(member.key, member);
        components.push(component);
    }

    return components;
}

/** Finds feature components affected by a newly placed tile. */
export function getFeatureComponentsForTile(
    placedTiles: PlacedTile[],
    placedTile: PlacedTile,
): FeatureComponent[] {
    const newCells = getOccupiedTileCells(placedTile);
    const hasTownHallEdge = getRotatedTileSegments(placedTile.tile, placedTile.rotation).some(
        ({ edges }) => Object.values(edges).includes('townHall'),
    );

    return getAllFeatureComponents(placedTiles).filter(
        (component) =>
            component.features.some(
                ({ tile }) => tile.x === placedTile.x && tile.y === placedTile.y,
            ) ||
            (component.type === 'monastery' &&
                component.features.some(({ x, y }) =>
                    newCells.some((cell) => Math.abs(x - cell.x) <= 1 && Math.abs(y - cell.y) <= 1),
                )) ||
            (hasTownHallEdge &&
                (component.type === 'road' || component.type === 'city') &&
                component.features.some(
                    ({ x, y, feature }) =>
                        feature.edges.some((edge) => {
                            const neighbour = getBoundaryNeighbour(edge);
                            return (
                                neighbour &&
                                newCells.some(
                                    (cell) =>
                                        cell.x === x + neighbour.x && cell.y === y + neighbour.y,
                                )
                            );
                        }),
                )),
    );
}

/** Finds completed components that involve a newly placed tile or surrounding monastery. */
export function getCompletedFeatureComponentsForTile(
    placedTiles: PlacedTile[],
    placedTile: PlacedTile,
): FeatureComponent[] {
    return getFeatureComponentsForTile(placedTiles, placedTile).filter(
        (component) => component.complete,
    );
}
