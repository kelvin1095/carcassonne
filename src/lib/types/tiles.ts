export type Direction = 'north' | 'east' | 'south' | 'west';
export type EdgeType = 'city' | 'road' | 'river' | 'field' | 'townHall';

export type FeatureEdge =
    | 'north-west'
    | 'north-east'
    | 'east-north'
    | 'east-south'
    | 'south-west'
    | 'south-east'
    | 'west-north'
    | 'west-south';

export type FeatureType = Exclude<EdgeType, 'townHall'> | 'monastery' | 'dragonHoard' | 'tower';

export type TileCategory =
    'start' | 'regular' | 'river' | 'prize' | 'tower' | 'tournament' | 'townHall';

export type TileRole = 'start' | 'riverStart' | 'riverEnd';

export type TileEffect = 'dragon' | 'magicPortal' | { type: 'thief'; watchmanPoints: number };

export type FeatureAttributeType =
    'coatOfArms' | 'inn' | 'cathedral' | 'wheat' | 'cloth' | 'chicken';

export type FeatureConnection = Direction | FeatureEdge;

export interface FeatureAttribute {
    type: FeatureAttributeType;
    quantity?: number;
}

interface TileFeatureBase {
    id: string;
    edges: FeatureConnection[];
    anchor: { x: number; y: number };
    attributes?: FeatureAttribute[];
}

export type TileFeature =
    | (TileFeatureBase & {
          type: 'field';
          adjacentCityIds: string[];
      })
    | (TileFeatureBase & {
          type: 'road';
          junctionRoadIds: string[];
          adjacentCityIds: string[];
      })
    | (TileFeatureBase & {
          type: Exclude<FeatureType, 'field' | 'road'>;
      });

export interface TileSegment {
    x: number;
    y: number;
    edges: Record<Direction, EdgeType>;
    features: TileFeature[];
}

interface TileDefinitionBase {
    id: string;
    image: string;
    category: TileCategory;
    role?: TileRole;
    effect?: TileEffect;
}

export interface SingleTileDefinition extends TileDefinitionBase {
    edges: Record<Direction, EdgeType>;
    features: TileFeature[];
    segments?: never;
    width?: never;
    height?: never;
}

export interface CompositeTileDefinition extends TileDefinitionBase {
    width: number;
    height: number;
    segments: TileSegment[];
    edges?: never;
    features?: never;
}

export type TileDefinition = SingleTileDefinition | CompositeTileDefinition;

export interface TileChoiceDefinition {
    kind: 'choice';
    id: string;
    label: string;
    choices: TileDefinition[];
}

export type TileDeckEntry = TileDefinition | TileChoiceDefinition;

/** Checks whether a deck entry represents a choice instead of a fixed tile. */
export function isTileChoiceDefinition(entry: TileDeckEntry): entry is TileChoiceDefinition {
    return 'kind' in entry && entry.kind === 'choice';
}

export interface MeeplePlacement {
    meepleId: string;
    featureId: string;
    cellX: number;
    cellY: number;
    attachedMeepleId?: string;
    state?: 'standing' | 'lying';
}

export interface MeeplePlacementTarget {
    tileX: number;
    tileY: number;
    cellX: number;
    cellY: number;
    featureId: string;
}

export function getMeeplePlacementTargetKey(target: MeeplePlacementTarget): string {
    return `${target.tileX},${target.tileY}:${target.cellX},${target.cellY}:${target.featureId}`;
}

export interface PlacedTile {
    tile: TileDefinition;
    x: number;
    y: number;
    rotation: number;
    meeplePlacements: MeeplePlacement[];
}
