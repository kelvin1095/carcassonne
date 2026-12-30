# Terminology

Use these terms consistently in types, functions, properties, variables, tests, and user-facing
developer text.

## Tiles

| Term                          | Meaning                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `TileDefinition`              | Unplaced catalog/template data describing a tile.                              |
| `PlacedTile`                  | A tile definition with board coordinates and rotation.                         |
| `tilePlacement` / `placement` | A proposed or calculated `PlacedTile` that has not necessarily been committed. |
| `startingTile`                | The tile placed when a game or lab is created.                                 |
| `TileSegment`                 | A tile's segment and features within one cell of a tile definition.            |
| `boardCell`                   | A board grid position identified by `x` and `y` coordinates.                   |

Use `boardCell`, `candidateCell`, or `occupiedCell` for board grid positions when the
role is otherwise ambiguous. Use `TileSegment` for a segment declared by a tile definition;
it is not merely a board coordinate.

Use `tileDefinition` when a variable's role is otherwise ambiguous. Short `tile` is acceptable when a
type or parameter already makes the distinction clear.

```ts
function createPreview(previewTileDefinition: TileDefinition): PlacedTile | null {
    // ...
}

const candidatePlacement: PlacedTile = {
    tile: previewTileDefinition,
    x: 0,
    y: 0,
    rotation: 0,
    meeplePlacements: [],
};
```

Do not call a value `candidateTile` or `previewTile` when it is already a positioned `PlacedTile`.
Use `candidatePlacement` or `previewPlacement`.

## Features

| Term                                    | Meaning                                                                     |
| --------------------------------------- | --------------------------------------------------------------------------- |
| `TileFeature` / `tileFeature`           | A feature declared by one tile definition or segment.                       |
| `PlacedFeature` / `placedFeature`       | A tile feature projected onto board coordinates.                            |
| `FeatureComponent` / `featureComponent` | A connected logical road, city, field, monastery, or other feature network. |

Reserve `component` for a `FeatureComponent` in game-domain code. When a Svelte or other UI component
is meant, use `UI component` in prose or a more specific variable name.

Do not call a complete connected network a `feature`. Functions that return components should say so:

```ts
getFeatureComponentsForTile(...)
getCompletedFeatureComponentsForTile(...)
resolveCompletedFeatureComponents(...)
```

## Meeples

| Term                                                | Meaning                                                |
| --------------------------------------------------- | ------------------------------------------------------ |
| `Meeple` / `meeple`                                 | A piece owned by a player.                             |
| `meeples`                                           | A player's inventory of `Meeple` objects.              |
| `MeeplePlacement` / `meeplePlacement`               | A record attaching a meeple to a board feature.        |
| `meeplePlacements`                                  | Board-side placement records stored on a `PlacedTile`. |
| `MeeplePlacementTarget` / `meeplePlacementTarget`   | A complete valid board location for a meeple.          |
| `MeeplePlacementOptions` / `meeplePlacementOptions` | Available meeple types and counts for a target.        |
| `meeplePlacementChoice`                             | A target paired with its available options.            |

The role name of a follower depends on the feature it occupies. A Regular Meeple
is a Traveller on a road, Knight in a city, Monk on a monastery, Farmer in a
field, and Watchman on a Tower. A Large Meeple has the corresponding Large
Traveller, Large Knight, Large Monk, or Large Farmer role. These are contextual
roles, not separate persisted Meeple types.

Use `canBeBuilderFollower` for whether a primary Meeple type can accompany a
Builder on a road or city. It is `true` for Regular and Large Meeples and
`false` for all other Meeple types.

Messenger is a separate Meeple piece type. It has weight one, replaces a Regular
Meeple on a road, and can move after that road completes. It is not a contextual
role name for a Regular Meeple.

Use the piece type for inventory and rule identity, and the role name when
describing feature-specific behavior. Do not call a Regular Meeple permanently a
Knight or a Farmer; it can occupy different supported features.

```ts
player.meeples; // Meeple[]
placedTile.meeplePlacements; // MeeplePlacement[]
```

Do not use `meeples` for board-side placement records. A `MeeplePlacement` contains references such as
`meepleId` and `featureId`; it is not the player-owned `Meeple` itself.

APIs that identify a Meeple placement must accept a complete `MeeplePlacementTarget`. A feature ID
alone is not unique across board tiles or composite-tile segments.

## Expansions

Use:

- `ExpansionId` for one expansion identifier.
- `selectedExpansionIds` for IDs enabled for a game or lab.
- `expansionOptions` for display/setup entries.

Avoid `selectedExpansions` and ambiguous `expansions` parameters when the values are identifiers.
Do not rename persisted identifiers such as `river`, `farmers`, or `dragon-and-fairy`.

## Turns and state

Use these action terms with their specific meanings:

| Verb               | Meaning                                      |
| ------------------ | -------------------------------------------- |
| `validate`         | Check data without changing game state.      |
| `create` / `build` | Construct a new value.                       |
| `calculate`        | Derive a count, score, or coordinate.        |
| `resolve`          | Apply pending rules and state changes.       |
| `continue`         | Advance through a workflow or turn sequence. |
| `confirm`          | Accept or confirm a pending player choice.   |
| `complete`         | Finish an entire operation or turn.          |
| `skip`             | Intentionally omit an optional action.       |

Use `confirm` for code APIs that accept a pending player choice. User-facing buttons may say
`Continue` when that wording better describes the game's workflow.

Prefix values awaiting a player action with `pending`, for example:

```ts
pendingMeepleTile;
pendingPigDecisions;
pendingBuilderDoubleTurn;
```

Use `turnAction` for the explicit, blocking game-loop operation. Prefer action names that describe
the command the player or system may perform next. Avoid generic synonyms such as `turnStep` or
`turnStage`.

## Stable external vocabulary

Serialized identifiers, tile roles, and game data names are external contracts. Do not rename values
such as `riverStart`, `riverEnd`, `magicPortal`, or expansion IDs as part of code-only terminology
cleanup.
