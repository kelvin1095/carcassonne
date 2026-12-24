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

/** Checks whether a grid position directly touches at least one placed segment. */
export function touchesExistingTile(x: number, y: number, placedTiles: PlacedTile[]): boolean {
    return touchesExistingCell(x, y, getPlacedTileSegmentIndex(placedTiles).segmentsByCell);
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
export function getRotatedFeatureConnections(
    edges: FeatureConnection[],
    rotation: number,
): FeatureConnection[] {
    const clockwise: Record<FeatureConnection, FeatureConnection> = {
        north: 'east',
        east: 'south',
        south: 'west',
        west: 'north',
        centre: 'centre',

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
                return segment.edges[direction] === internalNeighbour.edges[offset.opposite];
            }

            const neighbour = index.segmentsByCell.get(`${x + neighbourX},${y + neighbourY}`);
            return !neighbour || segment.edges[direction] === neighbour.edges[offset.opposite];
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

    return riverConnections === 1;
}
