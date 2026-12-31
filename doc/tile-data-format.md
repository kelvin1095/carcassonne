# Tile data format

## Definitions and placed tiles

`TileDefinition` is immutable catalog data. It describes a tile before it is placed.
`PlacedTile` adds board coordinates, rotation, and Meeple placements.

```ts
interface TileDefinition {
    id: string;
    image: string;
    category: 'start' | 'regular' | 'river' | 'prize' | 'tower' | 'tournament' | 'townHall';
    role?: 'start' | 'riverStart' | 'riverEnd';
    effect?:
        | 'dragon'
        | 'magicPortal'
        | {
              type: 'thief';
              watchmanPoints: number;
          };
}

interface PlacedTile {
    tile: TileDefinition;
    x: number;
    y: number;
    rotation: number;
    meeplePlacements: MeeplePlacement[];
}
```

Short names are acceptable only when the surrounding type is clear. Use `tileDefinition` for a
catalog template and `placedTile` or `candidatePlacement` for board state.

## Single tiles

A regular one-cell tile declares four edge types and its features:

```ts
{
    id: 'example',
    image: '/baseGame/Example.jpeg',
    category: 'regular',
    edges: {
        north: 'city',
        east: 'road',
        south: 'field',
        west: 'road',
    },
    features: [],
}
```

The edge values are `city`, `road`, `river`, `field`, or `townHall`. Placement rejects overlapping
cells, disconnected cells, and mismatched neighboring edges.

The `townHall` category identifies a player-owned tile kept outside the draw deck. Every Town Hall
edge is declared as `townHall`; it matches any neighboring edge without creating a corresponding
feature connection. Town Hall tiles declare no features, so they do not join road, city, or field
components.

## Composite tiles

A composite tile occupies multiple board cells. Its `width`, `height`, and `segments` replace the
single `edges` and `features` fields:

```ts
{
    id: 'example-composite',
    image: '/expansion/Example.jpeg',
    category: 'regular',
    width: 2,
    height: 1,
    segments: [
        {
            x: 0,
            y: 0,
            edges: {
                north: 'field',
                east: 'road',
                south: 'field',
                west: 'field',
            },
            features: [],
        },
        {
            x: 1,
            y: 0,
            edges: {
                north: 'field',
                east: 'field',
                south: 'field',
                west: 'road',
            },
            features: [],
        },
    ],
}
```

Segment offsets use the tile's unrotated origin. Rotation recalculates segment offsets, edge
directions, and feature connections. Internal segment edges must match one another.

## Feature declarations

Every feature has an ID, type, anchor, and connections:

```ts
{
    id: 'road_1',
    type: 'road',
    edges: ['east', 'west'],
    anchor: { x: 0.5, y: 0.5 },
    adjacentCityIds: [],
    junctionRoadIds: [],
}
```

Feature types are `city`, `road`, `field`, `river`, `monastery`, `dragonHoard`, and `tower`.
Cardinal connections use `north`, `east`, `south`, and `west`. Corner field and city connections
use values such as `north-west`, `east-north`, and `south-east`.

`TileFeature.edges` declares which parts of the tile belong to that feature. Road and river
features use cardinal connections. Field and city features use corner or edge-half connections
where a segment needs to distinguish separate areas.

A field feature must declare `adjacentCityIds`. Its IDs refer to city features on the same tile
or composite segment. Test catalog data with [tileCatalog.test.ts](../src/lib/data/tileCatalog.test.ts),
which checks matching edge types, feature IDs, subedge use, and adjacent city references.

Every road feature declares `adjacentCityIds` for cities at its local road ending and
`junctionRoadIds` for other road features at the same junction. These relationships are local to
the tile or segment and are used when a completed-road Messenger chooses its next destination.

## Feature IDs

Feature IDs identify features within a tile segment. They are not globally unique. A placement
target must include the tile coordinates, board cell, and feature ID.

Matching feature IDs across segments of one composite tile represent one logical feature. Feature
components are also connected across neighboring placed tiles when their edge types and opposing
connections match.

## Attributes

Optional feature attributes are:

- `coatOfArms`
- `inn`
- `cathedral`
- `wheat`
- `cloth`
- `chicken`

Attributes may include `quantity`. For example:

```ts
attributes: [
    { type: 'coatOfArms', quantity: 2 },
    { type: 'wheat', quantity: 1 },
];
```

Attributes remain on the catalog feature and are counted from the connected placed component.

## Tile choices and effects

A choice deck entry prevents the next tile from being known until the player selects a variant:

```ts
{
    kind: 'choice',
    id: 'river-end',
    label: 'River end',
    choices: [],
}
```

Tile effects are `dragon`, `magicPortal`, or a Thief object with `watchmanPoints`.

## Catalog and editor workflow

Catalog modules live in `src/lib/data/`. The definition editor loads a catalog template, clones it,
edits a copy, validates basic metadata and feature IDs, and exports JSON. It does not modify the
TypeScript catalog file.

When changing tile data:

1. Use the existing catalog naming and sequential feature-ID conventions.
2. Add or update the artwork path.
3. Confirm every non-field edge has a matching feature.
4. Confirm field `adjacentCityIds` refer to city features on that tile.
5. Confirm road `adjacentCityIds` and `junctionRoadIds` refer to same-tile or same-segment
   endpoints.
6. Run `npm test` and `npm run check`.
7. Test the tile in `/carcassonne/editor/scoring` when placement or scoring behavior is uncertain.
