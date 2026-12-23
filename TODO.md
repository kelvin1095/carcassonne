# TODO

## General

- **Finish layered board rendering:** `GameBoard.svelte` computes a tile-border overlay, but `.tile-border-layer` is hidden with `display: none`. Finish the background → tile images → boundary frames rendering and verify alignment at different zoom levels, including previews and shared edges.

- Improve player setup with editable names and colours.

- Redesign the tile and meeple placement controls.
    - Consider a larger control panel along the bottom of the board.

- Redesign the player score section.
    - After freeing space from tile controls, show more scoring information.

- Revisit explicit turn and interrupt handling.
    1. Place tile
    2. Place meeple
    3. Score features
    - Define how interruptions from Dragon, Tower, Joust, and Siege rules interact with this order.

- Improve closed-road topology.
    - Replace duplicate `centre` values currently used for closed internal roads (`['centre', 'centre']`) with an explicit model.
    - Minimal approach: add `closed?: boolean` to road features and use `edges: []` with `closed: true`.
    - During feature traversal, closed roads contribute no open boundaries and score as complete.
    - Consider named internal ports later if more complex internal topology is needed.

- Add automated catalog validation for duplicate IDs, invalid feature connections, anchors, field/city references, and asset paths.
- Add component or browser tests for drag/drop placement, board zoom/pan, meeple controls, and scoring-lab flows.

- Fix issue where game can get stuck if tile drawn has no valid placement locations.

## Expansion

- Should the abbott meeple be implemented with the monastery only?
- Should use scanned tiles instead?

### Inns & Cathedrals

The large meeple, inn, and cathedral scoring rules are implemented.

### Traders & Builders

Builder bonus turns and pig placement/triggered scoring are implemented.

- Track chicken, wheat, and cloth goods in completed cities.
    - Award one token per matching city attribute to the player who completes the city.
    - Award 10 points to the player with the most of each good, including ties.

### Dragon & Fairy

- If a player places a tile with dragon hoard, they must take the dragon and place it on the hoard. Player decides direction dragon is facing.
    - Dragon must face adjacent tile.
    - Then move toward a meeple in its direct line of sight.
    - If multiple, player can choose.
    - Meeple cannot be placed on tile with dragon hoard.
- A dragon symbol activates the dragon.
    - The player who places the dragon symbol decides the second sweep direction.
    - Orient dragon according to rules above.
    - Then place tile and proceed with turn normally.
- The player that completes a feature but scores no points can assign the fairy to one of their meeple.
    - Fairy protects meeple from dragon. Remove dragon from play.
    - Bonus 3 points if feature the meeple the fairy is attached to is complete.
    - At the start of the next turn, the player decides where to place the dragon.
- A magic portal allows a player to place a meeple on any incomplete feature.

### Towers & Thieves

- Tower foundation
- Thief symbol

### Messengers & Mayors

- Mayor
- Scarecrow
- Messenger
- Town hall tile can be placed anywhere.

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
