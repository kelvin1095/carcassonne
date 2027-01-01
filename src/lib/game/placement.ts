import type {
    PlacedTile,
    Direction,
    EdgeType,
    FeatureConnection,
    TileDefinition,
    TileFeature,
    TileSegment,
} from '#lib/types/tiles.ts';

export interface RotatedTileSegment extends TileSegment {
    x: number;
    y: number;
}

export interface PlacedTileSegmentIndex {
    segmentsByCell: Map<string, RotatedTileSegment>;
}

const directions: Direction[] = ['north', 'east', 'south', 'west'];
// shortcut: tile definitions are immutable after first rotation; clone them before editing catalog data.
const rotatedSegmentCache = new WeakMap<TileDefinition, RotatedTileSegment[][]>();

/** Reads a tile's dimensions, using one cell for tiles without composite segments. */
function getTileDimensions(tile: TileDefinition): { width: number; height: number } {
    if (tile.segments !== undefined) return { width: tile.width, height: tile.height };
    return { width: 1, height: 1 };
}

/** Gets every unrotated composite segment or creates the single segment for a simple tile. */
function getTileSegments(tile: TileDefinition): TileSegment[] {
    if (tile.segments !== undefined) return tile.segments;

    return [{ x: 0, y: 0, edges: tile.edges, features: tile.features }];
}

/** Normalizes a rotation angle into a whole number of clockwise quarter-turns. */
function getRotationTurns(rotation: number): number {
    const normalized = (((rotation / 90) % 4) + 4) % 4;
    return Math.trunc(normalized);
}

/** Returns the rotated board offset of the tile's unrotated top-left cell. */
export function getRotatedTileOriginOffset(
    tile: TileDefinition,
    rotation: number,
): { x: number; y: number } {
    let { width, height } = getTileDimensions(tile);
    let x = 0;
    let y = 0;

    for (let turn = 0; turn < getRotationTurns(rotation); turn++) {
        [x, y] = [height - 1 - y, x];
        [width, height] = [height, width];
    }

    return { x, y };
}

/** Rotates edge directions clockwise once. */
function rotateEdges(edges: Record<Direction, EdgeType>): Record<Direction, EdgeType> {
    return {
        north: edges.west,
        east: edges.north,
        south: edges.east,
        west: edges.south,
    };
}

/** Returns the tile's segments with their offsets, edges, and features rotated. */
export function getRotatedTileSegments(
    tile: TileDefinition,
    rotation: number,
): RotatedTileSegment[] {
    const turns = getRotationTurns(rotation);
    const cachedRotations = rotatedSegmentCache.get(tile);
    const cached = cachedRotations?.[turns];
    if (cached) return cached;

    let { width, height } = getTileDimensions(tile);
    let segments = getTileSegments(tile).map((segment) => ({
        ...segment,
        edges: { ...segment.edges },
        features: segment.features.map((feature) => ({ ...feature, edges: [...feature.edges] })),
    }));

    for (let turn = 0; turn < turns; turn++) {
        segments = segments.map((segment) => ({
            x: height - 1 - segment.y,
            y: segment.x,
            edges: rotateEdges(segment.edges),
            features: segment.features.map((feature) => ({
                ...feature,
                edges: getRotatedFeatureConnections(feature.edges, 90),
            })),
        }));
        [width, height] = [height, width];
    }

    const rotations = cachedRotations ?? [];
    rotations[turns] = segments;
    rotatedSegmentCache.set(tile, rotations);

    return segments;
}

/** Indexes every rotated segment on the board by absolute cell. */
export function getPlacedTileSegmentIndex(placedTiles: PlacedTile[]): PlacedTileSegmentIndex {
    const segmentsByCell = new Map<string, RotatedTileSegment>();

    for (const tile of placedTiles) {
        for (const segment of getRotatedTileSegments(tile.tile, tile.rotation)) {
            segmentsByCell.set(`${tile.x + segment.x},${tile.y + segment.y}`, segment);
        }
    }

    return { segmentsByCell };
}

/** Returns unique logical features for the tile, suitable for meeple choices. */
export function getTileFeatures(tile: TileDefinition): TileFeature[] {
    const features = new Map<string, TileFeature>();

    for (const segment of getTileSegments(tile)) {
        for (const feature of segment.features) {
            if (!features.has(feature.id)) features.set(feature.id, feature);
        }
    }

    return [...features.values()];
}

/** Returns every occupied board coordinate for a placed tile. */
export function getOccupiedTileCells(placedTile: PlacedTile): { x: number; y: number }[] {
    return getRotatedTileSegments(placedTile.tile, placedTile.rotation).map((segment) => ({
        x: placedTile.x + segment.x,
        y: placedTile.y + segment.y,
    }));
}

/** Returns a tile's rotated dimensions in board cells. */
export function getRotatedTileDimensions(
    tile: TileDefinition,
    rotation: number,
): { width: number; height: number } {
    const dimensions = getTileDimensions(tile);
    const turns = getRotationTurns(rotation);

    return turns % 2 === 0 ? dimensions : { width: dimensions.height, height: dimensions.width };
}

function touchesExistingCell(
    x: number,
    y: number,
    segmentsByCell: Map<string, RotatedTileSegment>,
): boolean {
    return (
        segmentsByCell.has(`${x},${y - 1}`) ||
        segmentsByCell.has(`${x},${y + 1}`) ||
        segmentsByCell.has(`${x - 1},${y}`) ||
        segmentsByCell.has(`${x + 1},${y}`)
    );
}

/** Rotates feature connection identifiers clockwise by the requested angle. */
function getRotatedFeatureConnections(
    edges: FeatureConnection[],
    rotation: number,
): FeatureConnection[] {
    const clockwise: Record<FeatureConnection, FeatureConnection> = {
        north: 'east',
        east: 'south',
        south: 'west',
        west: 'north',

        'north-west': 'east-north',
        'north-east': 'east-south',
        'east-north': 'south-east',
        'east-south': 'south-west',
        'south-east': 'west-south',
        'south-west': 'west-north',
        'west-south': 'north-west',
        'west-north': 'north-east',
    };

    let rotatedEdges = [...edges];

    for (let turn = 0; turn < getRotationTurns(rotation); turn++) {
        rotatedEdges = rotatedEdges.map((edge) => clockwise[edge]);
    }

    return rotatedEdges;
}

function edgesConnect(first: EdgeType, second: EdgeType): boolean {
    return first === 'townHall' || second === 'townHall' || first === second;
}

/** Checks all external and internal segment edges for matching feature types. */
export function edgesMatch(
    tile: TileDefinition,
    x: number,
    y: number,
    rotation: number,
    placedTiles: PlacedTile[],
    index = getPlacedTileSegmentIndex(placedTiles),
): boolean {
    const proposedSegments = getRotatedTileSegments(tile, rotation);
    const proposedAt = new Map(
        proposedSegments.map((segment) => [`${segment.x},${segment.y}`, segment]),
    );
    const offsets: Record<Direction, { x: number; y: number; opposite: Direction }> = {
        north: { x: 0, y: -1, opposite: 'south' },
        east: { x: 1, y: 0, opposite: 'west' },
        south: { x: 0, y: 1, opposite: 'north' },
        west: { x: -1, y: 0, opposite: 'east' },
    };

    return proposedSegments.every((segment) =>
        directions.every((direction) => {
            const offset = offsets[direction];
            const neighbourX = segment.x + offset.x;
            const neighbourY = segment.y + offset.y;
            const internalNeighbour = proposedAt.get(`${neighbourX},${neighbourY}`);

            if (internalNeighbour) {
                return edgesConnect(
                    segment.edges[direction],
                    internalNeighbour.edges[offset.opposite],
                );
            }

            const neighbour = index.segmentsByCell.get(`${x + neighbourX},${y + neighbourY}`);
            return (
                !neighbour ||
                edgesConnect(segment.edges[direction], neighbour.edges[offset.opposite])
            );
        }),
    );
}

/** Checks whether any segment of a tile touches the existing board. */
export function tileTouchesExisting(
    tile: TileDefinition,
    x: number,
    y: number,
    rotation: number,
    placedTiles: PlacedTile[],
    index = getPlacedTileSegmentIndex(placedTiles),
): boolean {
    return getRotatedTileSegments(tile, rotation).some((segment) =>
        touchesExistingCell(x + segment.x, y + segment.y, index.segmentsByCell),
    );
}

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

    const getNeighbours = (key: string, segments: Map<string, RotatedTileSegment>): string[] => {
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

    const bfs = (
        sourceKeys: readonly string[],
        segments: Map<string, RotatedTileSegment>,
    ): { distances: Map<string, number>; parents: Map<string, string> } => {
        const distances = new Map<string, number>();
        const parents = new Map<string, string>();
        const queue = [...sourceKeys];
        for (const key of queue) distances.set(key, 0);
        for (let cursor = 0; cursor < queue.length; cursor++) {
            const key = queue[cursor]!;
            const distance = distances.get(key) ?? 0;
            for (const neighbour of getNeighbours(key, segments)) {
                if (distances.has(neighbour)) continue;
                distances.set(neighbour, distance + 1);
                parents.set(neighbour, key);
                queue.push(neighbour);
            }
        }
        return { distances, parents };
    };

    const startTile = placedTiles.find(
        ({ tile }) => tile.category === 'river' && tile.role === 'riverStart',
    );
    const sourceKeys = startTile
        ? [...getRotatedTileSegments(startTile.tile, startTile.rotation)]
              .filter((segment) =>
                  directions.some((direction) => segment.edges[direction] === 'river'),
              )
              .map((segment) => `${startTile.x + segment.x},${startTile.y + segment.y}`)
              .filter((key, position, keys) => keys.indexOf(key) === position)
        : placedTiles.length > 0
          ? [...getRotatedTileSegments(placedTiles[0]!.tile, placedTiles[0]!.rotation)]
                .filter((segment) =>
                    directions.some((direction) => segment.edges[direction] === 'river'),
                )
                .map(
                    (segment) =>
                        `${placedTiles[0]!.x + segment.x},${placedTiles[0]!.y + segment.y}`,
                )
          : [];
    if (sourceKeys.length === 0) return false;

    const existingGraph = bfs(sourceKeys, existingRiverSegments);
    if (existingGraph.distances.size === 0) return false;

    const combinedRiverSegments = new Map(existingRiverSegments);
    for (const [key, segment] of proposedRiverSegments) combinedRiverSegments.set(key, segment);

    const combinedGraph = bfs(sourceKeys, combinedRiverSegments);
    const candidateKeys = [...proposedRiverSegments.keys()];
    let candidateConnectedAndGrowing = false;
    for (const candidateKey of candidateKeys) {
        const candidate = proposedRiverSegments.get(candidateKey);
        if (!candidate) continue;
        for (const direction of directions) {
            if (candidate.edges[direction] !== 'river') continue;
            const offset = offsets[direction];
            const neighbourKey = `${candidate.x + offset.x},${candidate.y + offset.y}`;
            const neighbourDistance = existingGraph.distances.get(neighbourKey);
            if (
                neighbourDistance !== undefined &&
                (combinedGraph.distances.get(candidateKey) ?? -1) === neighbourDistance + 1
            ) {
                candidateConnectedAndGrowing = true;
            }
        }
    }
    if (!candidateConnectedAndGrowing) return false;

    for (const candidateKey of candidateKeys) {
        const candidate = proposedRiverSegments.get(candidateKey);
        if (!candidate) continue;
        for (const incomingDirection of directions) {
            if (candidate.edges[incomingDirection] !== 'river') continue;
            const incomingOffset = offsets[incomingDirection];
            const neighbourKey = `${candidate.x + incomingOffset.x},${candidate.y + incomingOffset.y}`;
            if (!existingRiverSegments.has(neighbourKey)) continue;

            const chain: string[] = [];
            let chainKey: string | undefined = neighbourKey;
            while (chainKey) {
                chain.unshift(chainKey);
                chainKey = existingGraph.parents.get(chainKey);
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
                if (
                    outgoingX !== undefined &&
                    outgoingY !== undefined &&
                    incomingX * outgoingX + incomingY * outgoingY === 0
                ) {
                    bendDirections.push(incomingX * outgoingY - incomingY * outgoingX);
                }
            }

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
