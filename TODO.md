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

- Force remaining Town Hall placement after the land-tile deck is exhausted and delay game end
  until all player Town Halls have been placed.
- Prevent unrelated road/city components from being re-scored when a Town Hall is placed beside
  them. This is a separate bug from the normal Town Hall completion rule: placing a Town Hall
  does complete a road or city when it occupies that feature's open edge, and the edge-specific
  logic in `getFeatureComponent()` must continue to treat that boundary as closed.
    - In `getFeatureComponentsForTile()`, the broad Town Hall branch currently checks only whether
      a road/city component feature is on an orthogonally adjacent tile. It does not verify that
      the component itself has an open edge facing the Town Hall. A Town Hall placed beside a
      tile on a field edge can therefore include that tile's unrelated road/city component.
    - Also ensure only components touched by the placement are scored. The `placedTile` itself
      does not have road/city features, so the affected-component query must use exact edge
      connections from the component feature to the Town Hall cell rather than tile adjacency alone.
    - The re-inclusion case matters because `resolvePostPlacementScoring()` processes every
      completed component and applies goods, coat-of-arms/city, and pig effects. An already
      completed city that is merely adjacent to the Town Hall on another edge could therefore be
      re-awarded by a later Town Hall placement. This must not happen even when the city was
      completed earlier and is no longer newly affected.
    - Example: a city or road on tile A is already complete and has a field edge facing a Town
      Hall on tile B. The Town Hall closes no city/road boundary because the shared edge is
      field-to-Town Hall. The placement must not include the city/road component in the
      post-placement scoring pass.
    - Example: a city on tile A has an open city edge on its east side, and the Town Hall is
      placed immediately east of it. That exact city edge now meets the Town Hall boundary and
      the city should be considered complete and score normally.
    - Add a focused test with both cases: one where the Town Hall touches a non-feature field edge
      and must not re-score the adjacent completed city/road, and one where it touches the exact
      open city/road edge and must complete and score the component.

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
