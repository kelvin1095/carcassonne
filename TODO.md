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

- **Scarecrow:** Implemented as a primary field Meeple. It can share occupied fields, has zero
  strength while standing and one while lying, and resolves replacement, lay-down, or return when
  enclosed on four sides.
- **Messenger:** May replace a regular Meeple on a road. After completed-road scoring, the owner
  may return it or move it to an incomplete road or city selected from tile endpoint metadata.
  Multiple Messengers resolve in clockwise player order.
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
