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

- Improve player setup with editable names and colours.

## Expansion

- Use scanned tiles.
- Implement the Abbot expansion (pending scanned tiles for garden art).
- See [Expansion support](./doc/expansion-support.md) for implemented expansions.

### Messengers & Mayors

**Implemented**

- **Mayor:** A Mayor may be placed in an occupied city and has zero majority strength.
  When its tile is enclosed on all four sides, its owner can replace an opponent's
  standard Meeple in the connected city. Attached Builders and the Fairy are removed
  with the target Meeple. Multiple Mayors resolve from the active player in turn order.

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
