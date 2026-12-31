# TODO

## Recommended implementation order

1. Local-game hardening and code organization
2. Responsive UI, accessibility, and visual consistency
3. Server-authoritative multiplayer
4. Scanned tile artwork
5. Animations and Meeple presentation
6. Additional expansion support

Do not develop multiplayer and a major expansion in parallel. They would both change state and turn
coordination at the same time.

## 1. Local-game hardening

- Validate setup inputs and player counts independently of the UI.
- Validate placement coordinates, Meeple targets, turn actions, payload IDs, and tile ownership at
  the domain boundary.
- Introduce a plain, serializable game snapshot separate from Svelte reactive state.
- Keep public state mutation behind `GameState` commands.
- Make setup data and immutable catalog values difficult to mutate accidentally.
- Separate setup, board and deck, turn and interruption, and expansion orchestration responsibilities.
- Move clockwise turn ordering and active-control-player calculations into shared helpers.
- Keep pure game rules in `src/lib/game/` and reactive UI orchestration in `src/lib/state/`.
- Add focused browser tests for tile placement, Meeple placement, and one blocking interruption.
- Add snapshot round-trip and state recovery tests.

## 2. UI, mobile, and accessibility

### Layout

- Define stable board, sidebar, control-panel, and footer regions for desktop and mobile.
- Test portrait and landscape layouts, touch targets, zoom controls, and long control labels.
- Prevent board controls from overlapping active controls.
- Restore focus to the control panel after it is reopened from the collapsed state.
- Make player-status semantics explicit: the sidebar identifies the active turn cycle, while the
  control panel identifies the player owning the current interruption.

### Accessibility

- Add visible focus states and a logical keyboard focus order.
- Use labelled controls and native radio groups or clearly labelled button semantics.
- Announce blocking actions and turn changes to assistive technology.
- Make score changes understandable to keyboard and screen-reader users.
- Test keyboard-only navigation and one mobile screen reader.

### Visual consistency

- Consolidate repeated panel typography, spacing, colors, buttons, and state indicators.
- Keep one visual pattern for active players, interrupt owners, primary actions, and secondary
  actions.
- Document the preferred interaction and component patterns for future screens.
- Improve player setup with editable names and colors.

### Animations

After layout and interaction behavior are stable:

- Animate tile placement, Meeple placement and return, score changes, and player-status changes.
- Respect `prefers-reduced-motion`.
- Provide skip or fast-forward controls.
- Keep animations presentation-only; never delay or gate a turn command.

## 3. Server-authoritative multiplayer

### MVP

- Create a server-owned game session and assign stable player IDs.
- Prevent one client from acting as another player or outside the active turn.
- Add server-side setup and command validation.
- Move deck randomness and state mutation behind server commands.
- Send a serialized public snapshot after every accepted command.
- Reject stale, invalid, and out-of-turn commands.

### Shared sessions

- Choose and configure a SvelteKit adapter and server transport.
- Add real-time updates with reconnect and command retry handling.
- Add invite links or room codes, host controls, and leave/rejoin behavior.
- Add loading, disconnection, and reconnecting states.

### Persistence and recovery

- Add persistent sessions, public and private player state, and game history.
- Save snapshots or event-log entries for replay and recovery.
- Restore a game after server restart or disconnect.

### Production controls

- Define session limits and clean up abandoned games.
- Add rate limits and server-side setup validation.
- Add abuse prevention, logging, metrics, and automated multiplayer tests.

## 4. Scanned tile artwork

- Preserve the existing tile definition, feature, and rotation model while replacing scanned
  artwork.
- Verify that every scan maps correctly to existing anchors and composite-tile segments.
- Start with one tile-art review and comparison format.
- Complete one expansion's tile artwork before enabling unsupported rules for that expansion.

## 5. Meeple presentation

- Prefer SVG or CSS Meeples as the first 2D improvement.
- Use 3D artwork only after tokens remain readable, accessible, and consistently recognizable.
- Keep a flat fallback for reduced-motion or low-detail environments.

## 6. Expansion support

The implemented and partial expansion status is documented in
[expansion-support.md](./doc/expansion-support.md).

Implement one expansion set at a time. Each expansion needs:

- Catalog and setup validation
- Tile and feature artwork
- Rule implementation
- State transitions and UI controls
- Focused unit and browser tests
- Explicit implemented, partial, and preview status in the UI

### Abbot

- Implement the Abbot expansion after garden artwork is available.

### Jousts & Crests

- Tournament tile
- Emblems
- Tournament rules

### Siege & Defense

- Siege tile

### Castles & Bridges

- Bridges
- Castles
- Barns

### Sheep & Shepherds

- Shepherd
- Sheep
- Geese
- Vineyards

### Circus & Artists

- Acrobat site
- Circus site
- Ringmistress
