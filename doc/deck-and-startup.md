# Deck and startup

## Game setup

`/carcassonne/play` collects the player count and expansion IDs. `/carcassonne/play/+page.svelte` calls
`getExpansionTileSetup()` to choose the starting tile, opening tiles, regular deck, opening choice, and Tower deck.

The setup route constructs `GameState` and initializes the players and deck through the setup boundary:

```text
GameSetup
  -> getExpansionTileSetup()
  -> new GameState(...)
  -> initializeSetup(playerCount)
  -> GamePlay
```

`initializeSetup()` delegates player creation and supply initialization to `PlayerManager` and deck creation to
`DeckManager`. It validates setup input independently of the UI before mutating the game. `SetupService` validates
player count and expansion input.

Neither setup nor player initialization recovers or persists a previous game. Reloading the page creates a new setup
state. Snapshot recovery is handled separately by `gameSnapshot.ts` and `GameState.restoreSnapshot()`. Restoring into an
initialized game requires the snapshot's expansion setup, options, player count, player IDs, Meeple inventories, tiles,
and turn payload references to match the target `GameState`. Restore validation is atomic: no live state is replaced
when ownership or consistency checks fail.

## Deck construction

`createExpansionDeck()` builds three groups:

1. Shuffled opening River and River-compatible expansion tiles.
2. An optional River-end choice entry.
3. Shuffled regular tiles.

When an opening-end choice exists, it is placed after the opening tiles. Otherwise, River-end tiles are placed after the
shuffled opening tiles and before regular tiles.

When Dragon & Fairy uses the two-outlet River start, the plain River lake end remains among the opening tiles and the
selected Dragon & Fairy end is the last opening choice. These two end tiles close the two River outlets; they do not
represent a duplicate lake end.

Shuffle functions copy the supplied array and do not mutate the catalog.

## Starting and regular tiles

Without selected expansions, the starting tile is the base start tile and the deck contains the base regular tiles.

With Dragon & Fairy, five regular land tiles are removed from the shuffled regular deck before play.

When The River is selected:

- The starting tile is a River start tile.
- Opening River tiles precede the regular deck.
- The starting tile is excluded from the regular deck.
- Dragon & Fairy supplies a two-option River-end choice.
- River tiles from selected expansions are added to the opening sequence.

Tower tiles are stored in a separate `towerTileDeck`. They are not part of the normal `tileDeck` unless a Thief effect
replaces the drawn tile with a Tower tile.

## Tile choices

A `TileChoiceDefinition` is a deck entry rather than an immediate `TileDefinition`. Its first entry remains in the deck
until a valid choice ID is selected.

```text
TileChoiceDefinition
  -> chooseNextTileChoice(tileId)
  -> selectedNextTileChoice
  -> nextTile
```

Before selection, `nextTile` is `null` and `nextTileChoice` contains the choice entry. After selection, `nextTile`
contains the chosen tile and `nextTileChoice` is `null`. A stale or unknown choice ID is rejected.

## Draw interrupts and unplaceable tiles

Before ordinary placement, `resolveDrawInterrupt()` checks the drawn tile:

- A held Dragon, Dragon symbol, or Thief effect can replace ordinary placement with a blocking action.
- After draw effects finish, legal placement is checked.
- An unplaceable tile enters `confirm-unplaceable-tile` unless repeat-draw mode is enabled.
- Dismissing the interrupt discards the tile. If another tile remains, draw resolution continues; if the deck is empty,
  final scoring is resolved.

`resolveDrawInterrupt()` is not deck-resumption code for every state. Callers should already be in the
`draw-or-place-tile` action.

## Placing and removing a deck entry

Successful tile placement removes the first deck entry unless `repeatDrawDeck` is enabled. `repeatDrawDeck` is used by
the scoring lab, where selecting a tile replaces the lab deck and placing that tile leaves it available for repeated
placement.

Do not remove a deck entry from code that has only validated or previewed a placement. Removal happens only after
`placeTile()` has produced a successful `PlacedTile`.

## Scoring-lab startup

`ScoringLabState` subclasses `GameState` with:

- `repeatDrawDeck: true`
- `enableEndGameScoring: false`

The scoring lab starts with an explicitly selected tile, can choose any catalog tile, and allows the current player to
be changed while placement or Meeple placement is active.
