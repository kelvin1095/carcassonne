# UI and commands

## Responsibility

Svelte components should render `GameState` and call public commands. They should not calculate scores, advance the
active player, infer the next turn action, or mutate placed tiles.

The route layer creates `GameState`. `GamePlay.svelte` passes state and callbacks to the board, player cards, and
control panel. Reusable components receive domain values as props.

## The blocking action

`GameState.turnAction` is the authoritative action the UI may currently resolve. The UI reads `turnAction.type` and uses
the payload to identify the pending target:

- `tileId` identifies a pending tile or Dragon symbol.
- `eventId` identifies a score event.
- `decisionId` identifies a Pig decision.
- `messengerMeepleId` identifies a completed-road Messenger.
- `targetKeys` identify the currently legal Messenger destinations.
- `meepleIds` identify valid Fairy targets.
- `kind` distinguishes a Tower foundation from a Thief effect.
- `playerId` identifies the player holding a Builder or Dragon decision.

Every blocking action should be represented in `TurnAction`. The UI must not infer the next action from several
independent state fields.

## Panel selection

`PlayerControlPanel.svelte` maps `turnAction.type` to a control-panel mode. Examples:

| Turn action                   | UI control                      |
| ----------------------------- | ------------------------------- |
| `draw-or-place-tile`          | Tile placement                  |
| `place-meeple`                | Meeple placement                |
| `resolve-score`               | Score presentation              |
| `resolve-pig`                 | Pig keep-or-return choice       |
| `resolve-messenger`           | Messenger move choice           |
| `resolve-mayor`               | Mayor replacement choice        |
| `resolve-scarecrow`           | Scarecrow action choice         |
| `place-fairy`                 | Fairy placement                 |
| `confirm-builder-double-turn` | Builder confirmation            |
| `confirm-dragon-symbol`       | Dragon symbol confirmation      |
| `confirm-unplaceable-tile`    | Unplaceable tile acknowledgment |
| `orient-dragon`               | Dragon direction                |
| `confirm-tower-effect`        | Tower acknowledgment            |
| `select-thief-tower-floors`   | Tower floor selection           |
| `game-over`                   | Waiting/game-over state         |

The panel gets `activeControlPlayer` from `GameState.getActiveControlPlayer()`. This helper returns the owner of the
current Pig, Mayor, Scarecrow, Messenger, or other blocking interrupt, or the ordinary turn owner when no interrupt is
active. The panel should not calculate whether a blocking action is pending by scanning unrelated fields.

`PlayerControlPanel.svelte` owns the shared player header and Hide/Show controls. Individual panels provide their body
and any footer; they do not render their own headers. Hiding unmounts the active panel, so any unconfirmed local
selection is reset when it is shown again.

Score resolution, waiting/game-over status, and Thief tower-floor selection are separate panels. Shared body, footer,
and action-button styles live in `player-control.css`; panel-specific layout stays with its component. Two-action
footers place the secondary/skip action before the primary action.

## Public commands

Call the command that exits the active blocking action:

| Turn action                                                   | Command                                                     |
| ------------------------------------------------------------- | ----------------------------------------------------------- |
| `draw-or-place-tile`                                          | `rotateTile()`, `chooseNextTileChoice()`, `placeNextTile()` |
| `place-meeple`                                                | `placeMeeple()`, `skipMeeple()`                             |
| `resolve-score`                                               | `continueScoring()`, `finishScoring()`                      |
| `resolve-pig`                                                 | `resolvePigDecision()`                                      |
| `resolve-messenger`                                           | `resolveMessenger()`                                        |
| `resolve-mayor`                                               | `resolveMayorReplacement()`                                 |
| `resolve-scarecrow`                                           | `resolveScarecrow()`                                        |
| `place-fairy`                                                 | `placeFairy()`, `skipFairy()`                               |
| `confirm-builder-double-turn`                                 | `confirmBuilderDoubleTurn()`                                |
| `confirm-dragon-symbol`                                       | `confirmDragonSymbol()`                                     |
| `confirm-unplaceable-tile`                                    | `discardUnplaceableTile()`                                  |
| `place-dragon-hoard`, `redeploy-held-dragon`, `orient-dragon` | `placeDragon()` or hoard-selection commands                 |
| `confirm-tower-effect`                                        | `confirmTowerEffect()`                                      |
| `select-thief-tower-floors`                                   | `confirmThiefTowerFloorSelection()`                         |

Each command validates the action and payload-specific state before mutation. Invalid commands return `false` when the
command is a player attempt, or throw for invalid internal transitions through `transitionTo()`.

Public orchestration commands use only IDs and coordinates, not caller-owned `Player`, `PlacedTile`, or `TileDefinition`
objects. Meeple targets must match the current canonical placement choices, and tile-specific commands must refer to
`pendingMeepleTile` or `nextTile` as appropriate. Rejected commands do not mutate game state.

## Board interactions

`GameBoard.svelte` owns pointer and viewport behavior:

- Drag previews are calculated with `getTilePlacementPreview()`.
- Preview validity uses `canPlaceTile()`.
- Pointer up commits the preview through `onPlace()`.
- Board bounds and zoom are calculated from domain state.

The board does not decide whether the turn permits placement. It calls `onPlace()`, and `GameState.placeNextTile()`
rejects a placement outside `draw-or-place-tile`.

Meeple targets come from `GameState.getMeeplePlacementChoices()`. Selecting a target updates UI selection state;
`placeMeeple()` validates that the target and Meeple types match the pending action.

## Validation and errors

UI rejection is a normal state:

- Keep visible placement or Meeple errors when a command returns `false`.
- Disable or hide controls that do not match the active action.
- Do not show stale payload controls after the action queue advances.

Internal state-machine violations are configuration or implementation errors. `transitionTo()` throws when a transition
or payload is invalid so stale or bypassed workflow code is not silently accepted.
