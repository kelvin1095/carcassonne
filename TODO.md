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
- Restore focus to the player control panel after it is reopened from the collapsed Show button.
- Keep player-status semantics explicit: the sidebar identifies the player whose turn cycle is
  active, while interrupts in the control panel identify whichever player must take the current
  action. These indicators are not expected to match during interrupts owned by another player.
- Review player controls across mobile and differently sized screens. Verify that the board zoom
  toolbar does not overlap the control-panel footer and that long footer labels can wrap without
  clipping.
- Implement the expected keyboard interaction for custom radio groups in the Fairy, Mayor, and
  Messenger target selectors, or convert them to buttons with `aria-pressed` semantics.

## Expansion

- Use scanned tiles.
- Implement the Abbot expansion (pending scanned tiles for garden art).
- See [Expansion support](./doc/expansion-support.md) for implemented expansions.

### Messengers & Mayors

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
