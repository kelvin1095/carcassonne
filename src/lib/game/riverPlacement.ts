import type { PlacedTile, Direction, TileDefinition } from '#lib/types/tiles.ts';
import {
    getPlacedTileSegmentIndex,
    getRotatedTileSegments,
    type RotatedTileSegment,
} from '#lib/game/placement.ts';

const directions: Direction[] = ['north', 'east', 'south', 'west'];
const riverOffsets: Record<Direction, { x: number; y: number; opposite: Direction }> = {
    north: { x: 0, y: -1, opposite: 'south' },
    east: { x: 1, y: 0, opposite: 'west' },
    south: { x: 0, y: 1, opposite: 'north' },
    west: { x: -1, y: 0, opposite: 'east' },
};

interface RiverPoint {
    x: number;
    y: number;
}

interface RiverGraphEntry {
    point: RiverPoint;
    neighbours: Map<string, number>;
}

/** Creates a coordinate key for a river graph point. */
const pointKey = ({ x, y }: RiverPoint): string => `${x},${y}`;

/** Converts a rotated river segment into a graph point. */
function segmentPoint(segment: RotatedTileSegment): RiverPoint {
    return { x: segment.x + 0.5, y: segment.y + 0.5 };
}

/** Converts a river edge into a graph point. */
function edgePoint(segment: RotatedTileSegment, direction: Direction): RiverPoint {
    const centre = segmentPoint(segment);
    if (direction === 'north') return { x: centre.x, y: segment.y };
    if (direction === 'east') return { x: segment.x + 1, y: centre.y };
    if (direction === 'south') return { x: centre.x, y: segment.y + 1 };
    return { x: segment.x, y: centre.y };
}

/** Returns river segments. */
function getRiverSegments(tiles: readonly PlacedTile[]): Map<string, RotatedTileSegment> {
    const riverSegments = new Map<string, RotatedTileSegment>();
    for (const placedTile of tiles) {
        for (const segment of getRotatedTileSegments(placedTile.tile, placedTile.rotation)) {
            if (!directions.some((direction) => segment.edges[direction] === 'river')) continue;
            riverSegments.set(`${placedTile.x + segment.x},${placedTile.y + segment.y}`, {
                ...segment,
                x: placedTile.x + segment.x,
                y: placedTile.y + segment.y,
            });
        }
    }
    return riverSegments;
}

/** Returns proposed river segments. */
function getProposedRiverSegments(
    x: number,
    y: number,
    segments: readonly RotatedTileSegment[],
): Map<string, RotatedTileSegment> {
    const proposed = new Map<string, RotatedTileSegment>();
    for (const segment of segments) {
        if (!directions.some((direction) => segment.edges[direction] === 'river')) continue;
        proposed.set(`${x + segment.x},${y + segment.y}`, {
            ...segment,
            x: x + segment.x,
            y: y + segment.y,
        });
    }
    return proposed;
}

/** Adds graph edge. */
function addGraphEdge(
    graph: Map<string, RiverGraphEntry>,
    first: RiverPoint,
    second: RiverPoint,
): void {
    const firstKey = pointKey(first);
    const secondKey = pointKey(second);
    const weight = Math.hypot(first.x - second.x, first.y - second.y);
    const firstEntry = graph.get(firstKey) ?? { point: first, neighbours: new Map() };
    const secondEntry = graph.get(secondKey) ?? { point: second, neighbours: new Map() };
    firstEntry.neighbours.set(secondKey, weight);
    secondEntry.neighbours.set(firstKey, weight);
    graph.set(firstKey, firstEntry);
    graph.set(secondKey, secondEntry);
}

/** Builds river point graph. */
function buildRiverPointGraph(
    segments: Map<string, RotatedTileSegment>,
    sourcePoints: readonly RiverPoint[],
    sourceSegments: readonly RotatedTileSegment[],
): Map<string, RiverGraphEntry> {
    const graph = new Map<string, RiverGraphEntry>();
    for (const segment of segments.values()) {
        const centre = segmentPoint(segment);
        for (const direction of directions) {
            if (segment.edges[direction] === 'river') {
                addGraphEdge(graph, centre, edgePoint(segment, direction));
            }
        }
    }
    for (const source of sourcePoints) {
        const sourceEntry = graph.get(pointKey(source)) ?? { point: source, neighbours: new Map() };
        graph.set(pointKey(source), sourceEntry);
        for (const sourceSegment of sourceSegments) {
            addGraphEdge(graph, source, segmentPoint(sourceSegment));
        }
    }
    return graph;
}

/** Finds the shortest weighted river path through the graph. */
function weightedDijkstra(
    graph: Map<string, RiverGraphEntry>,
    sourcePoints: readonly RiverPoint[],
): Map<string, number> {
    const distances = new Map<string, number>();
    const queue = sourcePoints.map((source) => ({ key: pointKey(source), distance: 0 }));
    for (const source of queue) distances.set(source.key, 0);
    while (queue.length > 0) {
        queue.sort((first, second) => first.distance - second.distance);
        const current = queue.shift();
        if (!current || (distances.get(current.key) ?? Infinity) < current.distance) continue;
        for (const [neighbourKey, weight] of graph.get(current.key)?.neighbours ?? []) {
            const nextDistance = current.distance + weight;
            if (nextDistance >= (distances.get(neighbourKey) ?? Infinity)) continue;
            distances.set(neighbourKey, nextDistance);
            queue.push({ key: neighbourKey, distance: nextDistance });
        }
    }
    return distances;
}

/** Returns river start segments. */
function getRiverStartSegments(placedTiles: readonly PlacedTile[]): RotatedTileSegment[] {
    const startTile = placedTiles.find(
        ({ tile }) => tile.category === 'river' && tile.role === 'riverStart',
    );
    if (startTile) {
        return getRotatedTileSegments(startTile.tile, startTile.rotation)
            .filter((segment) =>
                directions.some((direction) => segment.edges[direction] === 'river'),
            )
            .map((segment) => ({
                ...segment,
                x: startTile.x + segment.x,
                y: startTile.y + segment.y,
            }));
    }
    return placedTiles
        .flatMap((placedTile) =>
            getRotatedTileSegments(placedTile.tile, placedTile.rotation)
                .filter((segment) =>
                    directions.some((direction) => segment.edges[direction] === 'river'),
                )
                .map((segment) => ({
                    ...segment,
                    x: placedTile.x + segment.x,
                    y: placedTile.y + segment.y,
                })),
        )
        .slice(0, 1);
}

/** Returns river source points. */
function getRiverSourcePoints(
    placedTiles: readonly PlacedTile[],
    startSegments: readonly RotatedTileSegment[],
): RiverPoint[] {
    const startTile = placedTiles.find(
        ({ tile }) => tile.category === 'river' && tile.role === 'riverStart',
    );
    if (startTile?.tile.width === 2 && startTile.tile.height === 1) {
        for (const segment of startSegments) {
            for (const direction of directions) {
                if (segment.edges[direction] !== 'river') continue;
                const offset = riverOffsets[direction];
                const neighbour = startSegments.find(
                    (candidate) =>
                        candidate.x === segment.x + offset.x &&
                        candidate.y === segment.y + offset.y &&
                        candidate.edges[offset.opposite] === 'river',
                );
                if (neighbour) return [edgePoint(segment, direction)];
            }
        }
    }
    return startSegments[0] ? [segmentPoint(startSegments[0])] : [];
}

/** Returns repeated bend directions. */
function getRepeatedBendDirections(
    startSegments: readonly RotatedTileSegment[],
    existingSegments: Map<string, RotatedTileSegment>,
): number[] {
    const startKeys = startSegments.map((segment) => `${segment.x},${segment.y}`);
    const distances = new Map<string, number>();
    const parents = new Map<string, string>();
    const queue = [...startKeys];
    for (const key of queue) distances.set(key, 0);

    for (let cursor = 0; cursor < queue.length; cursor++) {
        const key = queue[cursor]!;
        const segment = existingSegments.get(key);
        if (!segment) continue;
        const distance = distances.get(key) ?? 0;
        for (const direction of directions) {
            if (segment.edges[direction] !== 'river') continue;
            const offset = riverOffsets[direction];
            const neighbourKey = `${segment.x + offset.x},${segment.y + offset.y}`;
            const neighbour = existingSegments.get(neighbourKey);
            if (!neighbour || neighbour.edges[offset.opposite] !== 'river') continue;
            if (distances.has(neighbourKey)) continue;
            distances.set(neighbourKey, distance + 1);
            parents.set(neighbourKey, key);
            queue.push(neighbourKey);
        }
    }

    let farthestKey: string | undefined;
    let farthestDistance = -1;
    for (const [key, distance] of distances) {
        if (distance > farthestDistance) {
            farthestKey = key;
            farthestDistance = distance;
        }
    }
    const chain: string[] = [];
    for (let key = farthestKey; key; key = parents.get(key)) chain.unshift(key);

    const bends: number[] = [];
    for (let index = 1; index < chain.length; index++) {
        const [previousX, previousY] = chain[index - 1]!.split(',').map(Number);
        const [currentX, currentY] = chain[index]!.split(',').map(Number);
        const incomingX = currentX! - previousX!;
        const incomingY = currentY! - previousY!;
        let outgoingX: number | undefined;
        let outgoingY: number | undefined;
        if (index + 1 < chain.length) {
            const [nextX, nextY] = chain[index + 1]!.split(',').map(Number);
            outgoingX = nextX! - currentX!;
            outgoingY = nextY! - currentY!;
        } else {
            const segment = existingSegments.get(chain[index]!);
            if (!segment) continue;
            const outgoingDirection = directions.find((direction) => {
                if (segment.edges[direction] !== 'river') return false;
                const offset = riverOffsets[direction];
                return `${currentX! + offset.x},${currentY! + offset.y}` !== chain[index - 1];
            });
            if (!outgoingDirection) continue;
            outgoingX = riverOffsets[outgoingDirection].x;
            outgoingY = riverOffsets[outgoingDirection].y;
        }
        if (incomingX * outgoingX + incomingY * outgoingY === 0) {
            bends.push(incomingX * outgoingY - incomingY * outgoingX);
        }
    }
    return bends;
}

/** Checks whether two river tiles connect. */
export function riverTileConnects(
    tile: TileDefinition,
    x: number,
    y: number,
    rotation: number,
    placedTiles: PlacedTile[],
    index = getPlacedTileSegmentIndex(placedTiles),
): boolean {
    if (tile.category !== 'river') return true;

    const proposedSegments = getRotatedTileSegments(tile, rotation);
    let riverConnections = 0;
    for (const segment of proposedSegments) {
        for (const direction of directions) {
            if (segment.edges[direction] !== 'river') continue;
            const offset = riverOffsets[direction];
            const neighbour = index.segmentsByCell.get(
                `${x + segment.x + offset.x},${y + segment.y + offset.y}`,
            );
            if (neighbour?.edges[offset.opposite] === 'river') riverConnections++;
        }
    }
    if (riverConnections !== 1) return false;

    const existingSegments = getRiverSegments(placedTiles);
    const proposedSegmentsByKey = getProposedRiverSegments(x, y, proposedSegments);
    const startSegments = getRiverStartSegments(placedTiles);
    if (startSegments.length === 0) return false;
    const sourcePoints = getRiverSourcePoints(placedTiles, startSegments);
    if (sourcePoints.length === 0) return false;

    const existingGraph = buildRiverPointGraph(existingSegments, sourcePoints, startSegments);
    const existingDistances = weightedDijkstra(existingGraph, sourcePoints);
    if (existingDistances.size === 0) return false;

    const combinedSegments = new Map(existingSegments);
    for (const [key, segment] of proposedSegmentsByKey) combinedSegments.set(key, segment);
    const combinedDistances = weightedDijkstra(
        buildRiverPointGraph(combinedSegments, sourcePoints, startSegments),
        sourcePoints,
    );

    for (const candidate of proposedSegmentsByKey.values()) {
        if (tile.role === 'riverEnd') continue;
        for (const incomingDirection of directions) {
            if (candidate.edges[incomingDirection] !== 'river') continue;
            const incomingOffset = riverOffsets[incomingDirection];
            const neighbourKey = `${candidate.x + incomingOffset.x},${candidate.y + incomingOffset.y}`;
            const neighbour = existingSegments.get(neighbourKey);
            if (!neighbour || neighbour.edges[incomingOffset.opposite] !== 'river') continue;

            const incomingPoint = edgePoint(neighbour, incomingOffset.opposite);
            const incomingDistance = existingDistances.get(pointKey(incomingPoint)) ?? -Infinity;
            let hasGrowingOutlet = false;
            let outgoingCount = 0;
            for (const outgoingDirection of directions) {
                if (outgoingDirection === incomingDirection) continue;
                if (candidate.edges[outgoingDirection] !== 'river') continue;
                outgoingCount++;
                const outgoingPoint = edgePoint(candidate, outgoingDirection);
                if (
                    (combinedDistances.get(pointKey(outgoingPoint)) ?? -Infinity) > incomingDistance
                ) {
                    hasGrowingOutlet = true;
                }
            }
            if (outgoingCount > 0 && !hasGrowingOutlet) return false;
        }
    }

    const bendDirections = getRepeatedBendDirections(startSegments, existingSegments);
    for (const candidate of proposedSegmentsByKey.values()) {
        for (const incomingDirection of directions) {
            if (candidate.edges[incomingDirection] !== 'river') continue;
            const incomingOffset = riverOffsets[incomingDirection];
            const neighbourKey = `${candidate.x + incomingOffset.x},${candidate.y + incomingOffset.y}`;
            if (!existingSegments.has(neighbourKey)) continue;
            for (const outgoingDirection of directions) {
                if (outgoingDirection === incomingDirection) continue;
                if (candidate.edges[outgoingDirection] !== 'river') continue;
                const outgoingOffset = riverOffsets[outgoingDirection];
                const travelX = -incomingOffset.x;
                const travelY = -incomingOffset.y;
                if (travelX * outgoingOffset.x + travelY * outgoingOffset.y !== 0) continue;
                const candidateDirection = travelX * outgoingOffset.y - travelY * outgoingOffset.x;
                if (bendDirections.at(-1) === candidateDirection) return false;
            }
        }
    }
    return true;
}
