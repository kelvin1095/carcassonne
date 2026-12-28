# TODO

## General

- Prepare game logic for a server-authoritative migration
    - Validate setup inputs and player counts independently of the UI.
    - Validate placement coordinates, tile ownership, Meeple targets, turn actions, and payload IDs against authoritative server state.
    - Preserve the pure rule modules in `src/lib/game/`; keep reactive UI orchestration separate from server/session orchestration.
    - Add session ownership and player identity; prevent one client from acting as another player or outside the active turn.
    - Move deck randomness and state mutation behind server commands, with serializable state snapshots and replay or state-recovery support.

- Add staged scoring and board animations
    - Animate meeples returning to players and score changes in the player cards.
    - Add short tile-placement and meeple-placement animations.
    - Support preferring-reduced-motion and a skip/fast-forward control.

- Fix issue where game can get stuck if tile drawn has no valid placement locations.

- Improve player setup with editable names and colours.

## Expansion

- Implement the Abbot expansion?
- Use scanned tiles?

### Inns & Cathedrals

**Implemented**

- **Large meeple:** Each player receives one extra large meeple when this expansion is selected.
  The large meeple counts as two meeple pieces for feature majority scoring.
- **Inn:** A completed road containing an Inn scores two points per tile. An unfinished
  Inn road scores one point per tile.
- **Cathedral:** A completed city containing a Cathedral scores three points per city
  tile or coat of arms. An unfinished Cathedral city scores one point per tile or coat
  of arms.
- **Coat of arms:** Pennants add one point each in completed and unfinished city scoring.

### Traders & Builders

**Implemented**

- **Builder:** The Builder can be placed on an unoccupied road or city, alongside a
  regular meeple or large meeple. Extending that player's Builder feature removes the
  Builder from the board and grants an immediate second tile turn. The Builder remains
  reserved until that bonus turn is confirmed.
- **Pig:** The Pig can be placed with a regular meeple or large meeple in a field.
  When a field is triggered by a completed adjacent city, the Pig scores three points
  per completed city with the field and is returned to the player. The player can
  return the attached farmer instead, at the cost of leaving it in the field.
- **Goods:** Completing a city collects its wheat, cloth, and chicken symbols for the
  player who completes the city. The goods are tracked in each player's inventory;
  at end-game scoring, each goods type awards 10 points to the tied player or players
  holding the highest quantity.

### Dragon & Fairy

**Implemented**

- **Dragon hoards:** Placing a tile with a Dragon hoard moves the neutral Dragon to
  that board cell. The player chooses an adjacent board direction. When meeples are
  in continuous sight lines from the hoard, only directions containing meeples are
  offered. Meeples cannot be placed on a feature in a Dragon-hoard cell.
- **Dragon symbols:** Drawing a Dragon-symbol tile interrupts the turn before tile
  placement. The Dragon sweeps in the current direction, removes meeples in its path
  without scoring, and then lets the drawing player orient it for a second sweep.
  Meeples and attached Pigs are returned to their owners. The turn resumes after the
  two sweeps and normal tile placement.
- **Fairy:** After completing a road or city for which the active player wins no
  majority, that player may assign the Fairy to one of their eligible surviving
  followers, including moving it from an existing follower.
- When a Dragon reaches a Fairy-bearing follower, the Fairy interrupts the sweep:
  followers at or behind the Fairy are protected, and the Dragon is held by the
  Fairy owner's player.
- The held Dragon is redeployed at the beginning of that player's turn, unless another
  player places a Dragon hoard and redeploys it instead.
- Completing the feature carrying the Fairy awards the owner 3 points and returns the
  Fairy to the shared area. The Fairy also awards 3 points during final scoring while
  it remains attached.
- **Magic portals:** The current player's meeple can be placed normally on the portal
  tile, or on any unoccupied, incomplete feature elsewhere on the board. Placement
  is not allowed in a Dragon-hoard cell.

### Towers & Thieves

- Tower floor tokens
    - Max of 20 floor tokens
- Tower foundation
    - When a tile with a tower foundation is placed, place a tower floor token.
    - 1 tower foundation on river, 5 'tower tiles' that come into play with thief symbol.
    - If a tile is placed in 'tower range', you may place a meeple on the tower.
- Thief symbol
    - Place a tower floor on all unoccupied towers (Max height of 5).
    - If there is at least 1 meeple on any watch tower, score the number on the thief symbol in points
        - One for every meeple on watch tower.
        - Then return meeple to player.
    - If there are no meeple on tower, place the tile next to the scoreboard and draw and place a tower tile instead.

### Messengers & Mayors

- Mayor
    - Only can be placed in city instead of a meeple. Can be placed in occupied cities. Has strength of 0 (in case of ties).
    - When tile with mayor is surrounded by tiles, you can replace an opponents standard meeple with your own.
- Scarecrow
    - Only can be placed on field instead of a meeple. Can be placed on occupied fields.
    - When tile with scarecrow is surrounded by tiles, can swap scarecrow with farmer or lay down to be treated as farmer.
- Messenger
    - Only can be placed on road instead of a meeple. After scoring a road, move the messenger to a connected road/city or return to player.
- Town hall tile can be placed anywhere.
    - Can be placed instead of drawing a regular tile. Can be placed anywhere, treat all edges as boundary.
    - Remove mayors without activating their ability

### Jousts & Crests

- Tournament Tile
- Emblems
- Tournament

### Siege & Defense

- Siege Tile

### Castles & Bridges

- Bridges
- Castle
- Barns

### Sheep & Shepherds

- Shepherd
- Sheep
- Geese
- Vineyard

### Circus & Artists

- Acrobat Site
- Circus Site
- The Ringmistress
