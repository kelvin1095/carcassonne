# TODO

## General

- Finish layered board rendering

- Improve player setup with editable names and colours.

- Redesign the player score section.
    - After freeing space from tile controls, show more scoring information.

- Revisit explicit turn and interrupt handling.
    1. Place tile
    2. Place meeple
    3. Score features
    - Define interruptions from Dragon, Tower, Joust, and Siege rules interact with this order.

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

- Large meeple,
- Inn
- Cathedral

### Traders & Builders

- Builder
- Pig
- Goods (chicken, wheat, and cloth)

### Dragon & Fairy

- **Implemented: dragon hoards**
    - Placing a hoard moves the neutral dragon onto the new hoard.
    - The player orients it toward an adjacent occupied tile.
    - Continuous line of sight containing a meeple restricts orientation to those directions.
    - Meeples cannot be placed on features in the dragon-hoard cell.
- **Implemented: dragon symbols**
    - Before placing the symbol tile, the dragon is activated twice.
    - The dragon does one sweep (moves forward in a straight line until there are no more tiles) in the direction it is facing.
        - All meeple gets 'eaten' and returned to the player without scoring.
    - The player who drew the dragon symbol tile then picks the direction the dragon faces at the end of the first sweep.
        - The rules are the same as placing on dragon hoard.
    - The dragon then does a second sweep eating meeples in its path.
    - The player picks the next orientation of the dragon according to the same rules.
    - Then place tile and proceed with turn normally.
- **Implemented: fairy**
    - When the player completes a road or city but scored no points, they can assign the fairy to one of their meeple (including if its already assigned to another meeple).
    - This is independent of if another player scored points from the road or city.
    - Fairy protects meeple from dragon. If fairy attached meeple is in the dragon's sweep, remove dragon from play and place in front of the player whose meeple is assigned to the fairy.
        - Meeple 'behind' the fairy are protected.
        - If the dragon token is in front of the player when they start their turn, they pick which dragon hoard and direction to place the dragon.
        - If another player places a dragon hoard, that player moves the dragon from with the player on to the hoard.
    - Bonus 3 points if feature the meeple the fairy is attached to is complete. The fairy gets moved back next to the play area.
        - If the player loses majority, they still get the 3 bonus points from the fairy.
        - Score bonus 3 points in the final scoring round.
- **Implemented: magic portals**
    - A player may place a meeple on the portal tile as usual.
    - A player may instead place on any incomplete, unoccupied feature elsewhere on the board.
    - Placement is not allowed in a dragon-hoard cell.
    - Portal placement targets are calculated in a single board traversal.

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
