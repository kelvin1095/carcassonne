# Board coordinates

## Coordinate system

The board is a grid of square cells. Coordinates are integers stored separately as `x` and `y`.
The origin is not fixed:

- `x` increases east.
- `y` increases south.
- The starting tile is placed at `{ x: 0, y: 0 }`.
- Coordinates may be negative as the board grows west or north.

Use `boardCell` for a grid position, `TileSegment` for a declared segment in a tile definition,
and `PlacedTile` for a tile positioned on the board.

## Simple tiles

Every simple `TileDefinition` occupies one board cell. Its placed origin is also the occupied cell:

```text
PlacedTile({ x, y, rotation })
  -> occupied cell ({ x, y })
```

## Composite tiles

Composite tiles declare a width, height, and segment offsets:

```text
PlacedTile.x + segment.x
PlacedTile.y + segment.y
```

An unrotated segment at `{ x: 1, y: 0 }` means the segment is one cell east of the placed tile
origin.

`getOccupiedTileCells()` returns the absolute board cell for every segment. Placement, feature
connections, and monastery and Tower range calculations consume these absolute cells rather than raw
segment offsets.

## Rotation

Rotations are normalized to quarter-turns, and placement stores a normalized angle of `0`, `90`,
`180`, or `270`. Negative angles and angles above `360` are accepted only as normalized input in
rotation helpers; `placeTile()` converts the stored value to a standard angle.

When a tile rotates:

- Segment offsets rotate around the tile dimensions.
- Edge directions rotate clockwise.
- Feature connections rotate clockwise.
- The placed origin represents the rotated tile's top-left grid position.

For a proposed placement, `getRotatedTileOriginOffset()` calculates the offset between the user's
board origin and the rotated tile's top-left cell. Drag preview code must account for this offset
before calling `placeTile()`.

## Placement rules

A placement is legal only when:

- The requested rotation is a multiple of 90 degrees.
- No proposed segment overlaps an occupied board cell.
- At least one proposed segment touches an existing board cell.
- Every proposed edge matches the edge of the neighboring segment or placed tile.
- A River tile has exactly one connection to the existing River.
- Composite internal segment edges match one another.

`edgesMatch()` compares the feature-bearing edge type, not only the visual edge. It also checks
internal segment boundaries.

## Candidate cells and bounds

`getBoardViewCells()` returns:

- `occupied`: every occupied board cell.
- `candidates`: unoccupied cells orthogonally adjacent to a board cell.
- `all`: occupied and candidate cells for rendering.

Candidate cells are deduplicated. `getBoardBounds()` adds a one-cell padding region around the
minimum and maximum occupied coordinates. `getBoardSize()` converts those bounds to grid
dimensions and pixel dimensions.

`TILE_SIZE` and `GRID_GAP` define the rendered pitch. Pointer coordinates are converted by
`getBoardCoordinates()` before the UI converts a drag preview into a proposed placement.
