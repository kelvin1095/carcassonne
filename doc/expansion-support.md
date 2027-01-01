# Expansion support

## Implemented

The following expansions have implemented setup and game-rule paths:

### Base Game

- Tile placement, rotation, and edge matching
- Roads, cities, fields, and monasteries
- Completed-feature and end-game scoring
- Meeple placement and feature majorities

### The River

- River starting tile
- River opening tiles
- River-end placement
- Optional Dragon & Fairy river-end choices

The Dragon & Fairy River start has two River outlets. One outlet follows the original
River lake tile; the other follows the selected Dragon & Fairy River-end choice. The lake
tile and the chosen end tile therefore both end an outlet, with no extra lake tile added.

### The Farmers

- Farmer Meeples on fields
- Completed-city field scoring at end of game

The Abbot expansion is not implemented. Abbot is separate from the implemented Farmer rules.

### Inns & Cathedrals

- **Large Meeple:** One extra large Meeple per player, counted as two Meeples for feature
  majorities.
- **Inn:** A completed Inn road scores two points per tile. An unfinished Inn road scores one point
  per tile.
- **Cathedral:** A completed Cathedral city scores three points per tile or coat of arms. An
  unfinished Cathedral city scores one point per tile or coat of arms.
- **Coat of arms:** Pennants add one point per coat of arms in completed and unfinished city
  scoring.

### Traders & Builders

- **Builder:** The Builder can accompany a regular or large Meeple on a road or city. Extending
  that player's Builder feature removes the Builder immediately, reserves it for the pending
  bonus, and grants a second turn after confirmation. Completing the feature also returns
  ordinary Meeples as part of feature scoring.
- **Pig:** The Pig can accompany a regular or large Meeple on a field. A Pig scores three points
  for each completed adjacent city, then is returned. The attached farmer may be kept or returned.
- **Goods:** Completing a city adds wheat, cloth, and chicken goods to the player who placed the
  completing tile. At end of game, tied players with the highest non-zero quantity receive ten
  points per goods type.

### Dragon & Fairy

- **Dragon hoards:** Placing a tile with a Dragon hoard moves the neutral Dragon to that board
  cell. The player chooses an adjacent direction, prioritizing continuous sight lines containing
  Meeples.
- **Dragon symbols:** Drawing a Dragon-symbol tile interrupts the turn. The Dragon sweeps twice
  and removes Meeples in its path. Attached Pigs are removed with their farmer.
- **Fairy:** After a completed road or city where the active player wins no majority, the player
  may attach the Fairy to one eligible follower. Completing the carrying feature awards three
  points and returns the Fairy. A Fairy left attached at final scoring awards three points.
- **Held Dragon:** If the Dragon reaches a Fairy-bearing follower, the Dragon is held by the
  Fairy owner's player and redeployed at that player's turn start or when a Dragon hoard
  redeploys it.
- **Magic portals:** The current player's Meeple may be placed on the portal tile or on an
  unoccupied, incomplete feature elsewhere on the board. Dragon-hoard cells remain unavailable.

### Towers & Thieves

- **Tower foundations:** Placing a tile with a tower foundation consumes one of twenty shared
  floor tokens and creates or updates a Tower.
- **Tower placement:** A newly placed tile can place a Watchman on a Tower at or within the Tower's
  height in the same row or column. An occupied Tower may be used to replace its current Watchman.
  The former Watchman's owner receives 2 points, and the Fairy leaves a Watchman it carried.
- **Thief symbols:** Drawing a Thief adds floors to eligible Towers. Towers with Watchmen score
  the Thief tile's points and return the Watchmen.
- **Scorecard Thief:** If no Watchmen exist, the Thief tile becomes the scorecard tile and a Tower
  tile or regular replacement tile is drawn. The previous scorecard is replaced.
- **End-game Watchmen:** Remaining Watchmen score five points plus the scorecard Thief value, or
  five points with no scorecard tile.

### Messengers & Mayors

- **Mayor:** A Mayor may be placed in an occupied city and has zero majority strength. When its
  tile becomes enclosed by directly adjacent tiles, its owner may replace an opponent's regular
  Meeple in the connected city. Attached Builders and the Fairy are removed with the opponent.
- **Scarecrow:** A Scarecrow may replace a regular Meeple on an occupied or unoccupied field.
  A standing Scarecrow has zero strength. When its segment becomes enclosed on four sides, its
  owner may replace it with an available regular farmer, lay it down as a strength-one farmer,
  or return it to supply. Scarecrows may carry the Fairy but may not receive a Pig. Fields still
  score only at end-game.
- **Messenger:** The Messenger may replace a regular Meeple on a road and has strength one. After
  completed-road scoring, its owner may return it or move it to an incomplete road at an eligible
  junction or an adjacent incomplete city. Multiple Messenger decisions resolve clockwise from
  the active player. A Messenger moved to a city returns when that city scores.
- **Town Hall:** Before drawing, a player with their Town Hall available may place it instead.
  Its edges match any adjacent edge, close roads and cities without joining their features, and
  count as occupied but scoreless cells for monasteries. Adjacent Mayors are returned without
  activating their ability, and hall placement does not trigger a Builder bonus or consume the
  draw deck.

Town Halls are unavailable while River opening tiles are being built. They become available
again on the first ordinary land-tile turn after the River phase.

Forced Town Hall placement after the ordinary deck is exhausted and final game-end gating remain
unimplemented.

## Partial support

The tile catalogs for Jousts & Crests, Siege & Defense, Castles & Bridges, Sheep & Shepherds, and
Circus & Artists exist for editing and for the scoring lab. Their expansion-specific rules are not
implemented in normal game setup.

For a cross-expansion view of overlapping pieces and effects, see
[Interaction Effects Matrix](./interaction-effects.md).

Use [TODO.md](../TODO.md) for remaining expansion work.
