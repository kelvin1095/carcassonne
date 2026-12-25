import type {
    Direction,
    EdgeType,
    MeeplePlacement,
    PlacedTile,
    SingleTileDefinition,
    TileCategory,
    TileFeature,
    TileRole,
} from '#lib/types/tiles.ts';

export const fieldEdges: Record<Direction, EdgeType> = {
    north: 'field',
    east: 'field',
    south: 'field',
    west: 'field',
};

export function createTile(
    id: string,
    options: {
        category?: TileCategory;
        role?: TileRole;
        edges?: Partial<Record<Direction, EdgeType>>;
        features?: TileFeature[];
    } = {},
): SingleTileDefinition {
    return {
        id,
        image: '',
        category: options.category ?? 'regular',
        ...(options.role ? { role: options.role } : {}),
        edges: { ...fieldEdges, ...options.edges },
        features: options.features ?? [],
    };
}

export function createPlacedTile(
    tile: SingleTileDefinition | PlacedTile['tile'],
    x: number = 0,
    y: number = 0,
    rotation: number = 0,
    meeplePlacements: MeeplePlacement[] = [],
): PlacedTile {
    return { tile, x, y, rotation, meeplePlacements };
}

export function createBoardRect(left: number = 0, top: number = 0): DOMRect {
    return { left, top } as DOMRect;
}
