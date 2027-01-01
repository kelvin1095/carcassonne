import type { PlacedTile, Direction, TileDefinition } from '#lib/types/tiles.ts';
import {
    getPlacedTileSegmentIndex,
    getRotatedTileSegments,
    type RotatedTileSegment,
} from '#lib/game/placement.ts';

const directions: Direction[] = ['north', 'east', 'south', 'west'];

/** Checks that a river tile continues the river through exactly one open river edge. */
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
    const offsets: Record<Direction, { x: number; y: number; opposite: Direction }> = {
        north: { x: 0, y: -1, opposite: 'south' },
        east: { x: 1, y: 0, opposite: 'west' },
        south: { x: 0, y: 1, opposite: 'north' },
        west: { x: -1, y: 0, opposite: 'east' },
    };

    let riverConnections = 0;

    for (const segment of proposedSegments) {
        for (const direction of directions) {
            if (segment.edges[direction] !== 'river') continue;

            const offset = offsets[direction];
            const neighbour = index.segmentsByCell.get(
                `${x + segment.x + offset.x},${y + segment.y + offset.y}`,
            );
            if (neighbour?.edges[offset.opposite] === 'river') {
                riverConnections++;
            }
        }
    }

    if (riverConnections !== 1) return false;

    const getRiverSegments = (tiles: readonly PlacedTile[]): Map<string, RotatedTileSegment> => {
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
    };

    const existingRiverSegments = getRiverSegments(placedTiles);
    const proposedRiverSegments = new Map<string, RotatedTileSegment>();
    for (const segment of proposedSegments) {
        if (!directions.some((direction) => segment.edges[direction] === 'river')) continue;
        proposedRiverSegments.set(`${x + segment.x},${y + segment.y}`, {
            ...segment,
            x: x + segment.x,
            y: y + segment.y,
        });
    }

    interface RiverPoint {
        x: number;
        y: number;
    }

    const pointKey = ({ x, y }: RiverPoint): string => `${x},${y}`;
    const segmentPoint = (segment: RotatedTileSegment): RiverPoint => ({
        x: segment.x + 0.5,
        y: segment.y + 0.5,
    });
    const edgePoint = (segment: RotatedTileSegment, direction: Direction): RiverPoint => {
        const centre = segmentPoint(segment);
        if (direction === 'north') return { x: centre.x, y: segment.y };
        if (direction === 'east') return { x: segment.x + 1, y: centre.y };
        if (direction === 'south') return { x: centre.x, y: segment.y + 1 };
        return { x: segment.x, y: centre.y };
    };
    const pointDistance = (first: RiverPoint, second: RiverPoint): number =>
        Math.hypot(first.x - second.x, first.y - second.y);

    const addGraphEdge = (
        graph: Map<string, { point: RiverPoint; neighbours: Map<string, number> }>,
        first: RiverPoint,
        second: RiverPoint,
    ): void => {
        const firstKey = pointKey(first);
        const secondKey = pointKey(second);
        const weight = pointDistance(first, second);
        const firstEntry = graph.get(firstKey) ?? { point: first, neighbours: new Map() };
        const secondEntry = graph.get(secondKey) ?? { point: second, neighbours: new Map() };
        firstEntry.neighbours.set(secondKey, weight);
        secondEntry.neighbours.set(firstKey, weight);
        graph.set(firstKey, firstEntry);
        graph.set(secondKey, secondEntry);
    };

    const buildRiverPointGraph = (
        segments: Map<string, RotatedTileSegment>,
        sourcePoints: readonly RiverPoint[],
        sourceSegments: readonly RotatedTileSegment[],
    ): Map<string, { point: RiverPoint; neighbours: Map<string, number> }> => {
        const graph = new Map<string, { point: RiverPoint; neighbours: Map<string, number> }>();

        for (const segment of segments.values()) {
            const centre = segmentPoint(segment);
            for (const direction of directions) {
                if (segment.edges[direction] !== 'river') continue;
                addGraphEdge(graph, centre, edgePoint(segment, direction));
            }
        }

        for (const source of sourcePoints) {
            const sourceKey = pointKey(source);
            const sourceEntry = graph.get(sourceKey) ?? { point: source, neighbours: new Map() };
            graph.set(sourceKey, sourceEntry);
            for (const sourceSegment of sourceSegments) {
                addGraphEdge(graph, source, segmentPoint(sourceSegment));
            }
        }
        return graph;
    };

    const weightedDijkstra = (
        graph: Map<string, { point: RiverPoint; neighbours: Map<string, number> }>,
        sourcePoints: readonly RiverPoint[],
    ): Map<string, number> => {
        const distances = new Map<string, number>();
        const queue = sourcePoints.map((source) => ({ key: pointKey(source), distance: 0 }));
        for (const source of queue) distances.set(source.key, 0);

        while (queue.length > 0) {
            queue.sort((first, second) => first.distance - second.distance);
            const current = queue.shift();
            if (!current) break;
            if ((distances.get(current.key) ?? Infinity) < current.distance) continue;
            const entry = graph.get(current.key);
            if (!entry) continue;
            for (const [neighbourKey, weight] of entry.neighbours) {
                const nextDistance = current.distance + weight;
                if (nextDistance >= (distances.get(neighbourKey) ?? Infinity)) continue;
                distances.set(neighbourKey, nextDistance);
                queue.push({ key: neighbourKey, distance: nextDistance });
            }
        }
        return distances;
    };

    const startTile = placedTiles.find(
        ({ tile }) => tile.category === 'river' && tile.role === 'riverStart',
    );
    const startSegments = startTile
        ? getRotatedTileSegments(startTile.tile, startTile.rotation)
              .filter((segment) =>
                  directions.some((direction) => segment.edges[direction] === 'river'),
              )
              .map((segment) => ({
                  ...segment,
                  x: startTile.x + segment.x,
                  y: startTile.y + segment.y,
              }))
        : placedTiles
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
    if (startSegments.length === 0) return false;

    let sourcePoints: RiverPoint[] = [];
    if (startTile?.tile.width === 2 && startTile.tile.height === 1) {
        for (const segment of startSegments) {
            for (const direction of directions) {
                if (segment.edges[direction] !== 'river') continue;
                const offset = offsets[direction];
                const neighbour = startSegments.find(
                    (candidate) =>
                        candidate.x === segment.x + offset.x &&
                        candidate.y === segment.y + offset.y &&
                        candidate.edges[offset.opposite] === 'river',
                );
                if (neighbour) {
                    sourcePoints = [edgePoint(segment, direction)];
                    break;
                }
            }
            if (sourcePoints.length > 0) break;
        }
    }
    if (sourcePoints.length === 0) {
        sourcePoints = [segmentPoint(startSegments[0]!)];
    }

    const existingPointGraph = buildRiverPointGraph(
        existingRiverSegments,
        sourcePoints,
        startSegments,
    );
    const existingDistances = weightedDijkstra(existingPointGraph, sourcePoints);
    if (existingDistances.size === 0) return false;

    const combinedRiverSegments = new Map(existingRiverSegments);
    for (const [key, segment] of proposedRiverSegments) combinedRiverSegments.set(key, segment);
    const combinedPointGraph = buildRiverPointGraph(
        combinedRiverSegments,
        sourcePoints,
        startSegments,
    );
    const combinedDistances = weightedDijkstra(combinedPointGraph, sourcePoints);

    for (const candidateKey of [...proposedRiverSegments.keys()]) {
        const candidate = proposedRiverSegments.get(candidateKey);
        if (!candidate) continue;
        if (tile.role === 'riverEnd') continue;
        for (const incomingDirection of directions) {
            if (candidate.edges[incomingDirection] !== 'river') continue;
            const incomingOffset = offsets[incomingDirection];
            const neighbourKey = `${candidate.x + incomingOffset.x},${candidate.y + incomingOffset.y}`;
            const neighbour = existingRiverSegments.get(neighbourKey);
            if (!neighbour || neighbour.edges[incomingOffset.opposite] !== 'river') continue;

            const incomingPoint = edgePoint(neighbour, incomingOffset.opposite);
            const existingIncomingDistance =
                existingDistances.get(pointKey(incomingPoint)) ?? -Infinity;

            let hasGrowingOutlet = false;
            let outgoingCount = 0;
            for (const outgoingDirection of directions) {
                if (outgoingDirection === incomingDirection) continue;
                if (candidate.edges[outgoingDirection] !== 'river') continue;
                outgoingCount++;
                const outgoingPoint = edgePoint(candidate, outgoingDirection);
                const combinedOutgoingDistance =
                    combinedDistances.get(pointKey(outgoingPoint)) ?? -Infinity;
                if (combinedOutgoingDistance > existingIncomingDistance) {
                    hasGrowingOutlet = true;
                }
            }
            if (outgoingCount > 0 && !hasGrowingOutlet) return false;
        }
    }

    const getSegmentNeighbours = (
        key: string,
        segments: Map<string, RotatedTileSegment>,
    ): string[] => {
        const segment = segments.get(key);
        if (!segment) return [];
        return directions.flatMap((direction) => {
            if (segment.edges[direction] !== 'river') return [];
            const offset = offsets[direction];
            const neighbourKey = `${segment.x + offset.x},${segment.y + offset.y}`;
            const neighbour = segments.get(neighbourKey);
            return neighbour?.edges[offset.opposite] === 'river' ? [neighbourKey] : [];
        });
    };

    const segmentDistances = new Map<string, number>();
    const segmentParents = new Map<string, string>();
    const segmentQueue = startSegments.map((segment) => `${segment.x},${segment.y}`);
    for (const key of segmentQueue) segmentDistances.set(key, 0);
    for (let cursor = 0; cursor < segmentQueue.length; cursor++) {
        const key = segmentQueue[cursor]!;
        const distance = segmentDistances.get(key) ?? 0;
        for (const neighbour of getSegmentNeighbours(key, existingRiverSegments)) {
            if (segmentDistances.has(neighbour)) continue;
            segmentDistances.set(neighbour, distance + 1);
            segmentParents.set(neighbour, key);
            segmentQueue.push(neighbour);
        }
    }

    let farthestKey: string | undefined;
    let farthestDistance = -1;
    for (const [key, distance] of segmentDistances) {
        if (distance > farthestDistance) {
            farthestKey = key;
            farthestDistance = distance;
        }
    }

    const chain: string[] = [];
    let chainKey = farthestKey;
    while (chainKey) {
        chain.unshift(chainKey);
        chainKey = segmentParents.get(chainKey);
    }

    const bendDirections: number[] = [];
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
            const segment = existingRiverSegments.get(chain[index]!);
            if (!segment) continue;
            const previousKey = chain[index - 1]!;
            const outgoingDirection = directions.find((direction) => {
                if (segment.edges[direction] !== 'river') return false;
                const offset = offsets[direction];
                return `${currentX! + offset.x},${currentY! + offset.y}` !== previousKey;
            });
            if (!outgoingDirection) continue;
            outgoingX = offsets[outgoingDirection].x;
            outgoingY = offsets[outgoingDirection].y;
        }
        if (outgoingX === undefined || outgoingY === undefined) continue;
        if (incomingX * outgoingX + incomingY * outgoingY === 0) {
            bendDirections.push(incomingX * outgoingY - incomingY * outgoingX);
        }
    }

    for (const candidateKey of [...proposedRiverSegments.keys()]) {
        const candidate = proposedRiverSegments.get(candidateKey);
        if (!candidate) continue;
        for (const incomingDirection of directions) {
            if (candidate.edges[incomingDirection] !== 'river') continue;
            const incomingOffset = offsets[incomingDirection];
            const neighbourKey = `${candidate.x + incomingOffset.x},${candidate.y + incomingOffset.y}`;
            if (!existingRiverSegments.has(neighbourKey)) continue;
            for (const outgoingDirection of directions) {
                if (outgoingDirection === incomingDirection) continue;
                if (candidate.edges[outgoingDirection] !== 'river') continue;
                const outgoingOffset = offsets[outgoingDirection];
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
