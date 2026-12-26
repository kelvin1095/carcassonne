# Turn Actions

## Purpose

`TurnAction` is the authoritative description of the one blocking operation
that the game currently expects. It carries the IDs and decision context
needed by that operation, so UI components do not infer the next decision from
several independent state fields.

The union is declared in `src/lib/types/game.ts`. `GameState.turnAction` is
read-only; transitions can only be made through the internal
`transitionTo()` boundary.

## Canonical order

### 1. Begin the turn

```text
Select active player
  -> redeploy a held Dragon, if applicable
  -> confirm the Dragon symbol on the next tile, if applicable
  -> perform the first Dragon sweep
  -> orient the Dragon
  -> perform the second Dragon sweep
  -> orient the Dragon
  -> draw or place a tile
```

Relevant actions:

```text
redeploy-held-dragon
confirm-dragon-symbol
orient-dragon { sweep: 'first' }
orient-dragon { sweep: 'second' }
draw-or-place-tile
```

The held Dragon must be redeployed before a Dragon-symbol tile is activated.
A Fairy interruption ends the sweep sequence and leaves the Dragon with the
Fairy's owner.

Tile choice and rotation remain sub-actions of `draw-or-place-tile`.

### 2. Place the tile and Meeple

```text
draw-or-place-tile
  -> place the tile and remove it from the deck
  -> place-meeple
  -> place or skip a Meeple
  -> calculate completed-feature scoring
```

`place-meeple` carries the placed tile's definition ID. Placing and skipping a
Meeple use the same scoring and post-placement path.

### 3. Present scoring

Completed features, Pig scoring, and end-game scoring are calculated before
their events are presented:

```text
resolve-score { eventId }
  -> continue to the next event
  -> resolve the next applicable post-placement action
```

Continuing or skipping score presentation never reapplies points.

### 4. Resolve post-placement decisions

`GameState.advanceTurn()` owns this priority:

```text
resolve-score
  -> game-over after resolved end-game scoring
  -> resolve-pig
  -> place-fairy
  -> place-dragon-hoard
  -> confirm-builder-double-turn
  -> complete the turn
```

Unavailable decisions are skipped automatically.

The order is intentional:

- Pig choices affect field scoring.
- Fairy placement depends on followers surviving earlier scoring.
- Dragon-hoard placement belongs to the tile just played.
- A Builder bonus retains the current player for one additional tile turn.

### 5. Complete the turn

When no post-placement action remains:

- Present end-game scoring after the final tile.
- Otherwise advance to the next player and begin the turn-start sequence.
- A confirmed Builder bonus starts another tile placement for the same player.

The final tile passes through normal completed-feature scoring before final
unfinished-feature, field, goods-majority, and Fairy scoring.

## Action payloads

Payloads identify the decision currently being resolved:

- `eventId` selects the active score event.
- `decisionId` identifies the active Pig by its Meeple ID.
- `tileId` identifies a pending Meeple-placement, Dragon-symbol, or hoard tile.
- `playerId` identifies a held Dragon or Builder decision owner.
- `meepleIds` lists the currently legal Fairy targets.
- `sweep` distinguishes first and second Dragon orientations.

Commands validate both the action type and its payload-specific state before
mutating the game.

## Responsibilities

### `GameState`

`GameState` owns:

- the authoritative `turnAction`
- pending decisions and phase-specific data
- transition priority
- active player advancement
- score-event queue
- final scoring and game-over state

### Rule modules

Modules under `src/lib/game/` calculate rule results, such as feature scores,
majorities, Dragon sweeps, and Pig outcomes. They do not select a turn action.

### UI components

UI components:

- inspect `turnAction.type` to select the correct control
- use the action payload and `GameState` query methods for decision data
- call only the command permitted by that action
- disable or reject commands outside the active action

The UI must not apply scoring, advance the active player, or infer expansion
transition order independently.

## Invariants

- There is one current `turnAction`; it is not mutable outside `GameState`.
- Every blocking action has an explicit exit command.
- A command is rejected unless its action and payload match.
- Score events are presentation state and cannot apply points again.
- The next player advances at most once at turn completion.
- A Builder bonus retains the current player.
- The final tile is scored normally and enters end-game scoring once.
- Skipping score presentation produces the same final state as continuing every
  event.

## Adding an expansion action

1. Add a payload-bearing variant to `TurnAction`.
2. Store only the decision data required by that action.
3. Perform rule calculations in the appropriate game module.
4. Add the action in the canonical priority in `advanceTurn()` or the relevant
   turn-start sequence.
5. Add one command that validates and exits the action.
6. Select the corresponding control directly from `turnAction.type`.
7. Test its valid path, priority, payload validation, and invalid out-of-action
   commands.

Avoid generic callback queues or external state-machine dependencies. Pending
state plus the explicit action union is sufficient for the current and planned
expansion mechanics.
