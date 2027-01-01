# Turn Actions

## Purpose

`TurnAction` is the authoritative description of the one blocking operation that the game currently expects. It carries
the IDs and decision context needed by that operation, so UI components do not infer the next decision from several
independent state fields.

The union is declared in `src/lib/types/game.ts`. `GameState.turnAction` is read-only; transitions can only be made
through the internal `transitionTo()` boundary.

## Canonical order

### 1. Begin the turn

```text
Select active player
  -> redeploy a held Dragon, if applicable
  -> draw a land tile or place the player's available Town Hall
  -> confirm the Dragon symbol on the next tile, if applicable
  -> perform the first Dragon sweep
  -> orient the Dragon
  -> perform the second Dragon sweep
  -> orient the Dragon
  -> resolve the Thief symbol on the next tile, if applicable
  -> draw or place a tile
```

Relevant actions:

```text
choose-tile-source
redeploy-held-dragon
confirm-dragon-symbol
orient-dragon { sweep: 'first' }
orient-dragon { sweep: 'second' }
confirm-tower-effect { kind: 'thief' }
draw-or-place-tile
```

The held Dragon must be redeployed before a Dragon-symbol tile is activated. When the active player still has a Town
Hall, the source choice is resolved before any draw-time Dragon or Thief effects. Choosing the Town Hall bypasses those
effects and does not consume the draw deck. A Fairy interruption ends the sweep sequence and leaves the Dragon with the
Fairy's owner.

Tile choice and rotation remain sub-actions of `draw-or-place-tile`.

When a Thief tile is next, the Thief effect is calculated before tile placement. First, every unoccupied tower gains one
floor where inventory and height limits allow. If all towers are then unoccupied, the Thief tile is moved beside the
scorecard after confirmation and replaces any previous scorecard tile. A Tower tile replaces the draw when one remains;
otherwise, the next regular tile is drawn. If neither supply has a replacement, the game proceeds to final scoring.

When Watchmen exist, every Watchman scores the tile's `watchmanPoints` and returns after tower growth. Confirmation
enters `resolve-score` before returning to `draw-or-place-tile`, after which the Thief tile is placed.

### 2. Place the tile and Meeple

```text
draw-or-place-tile
  -> place the tile and remove it from the deck
  -> consume the player's Town Hall instead when it was selected
  -> confirm a tower-foundation floor, if applicable
  -> resolve newly enclosed Mayor and Scarecrow abilities, if applicable
  -> place-meeple
  -> place or skip a Meeple
  -> resolve an enclosed Mayor or Scarecrow just placed, if applicable
  -> calculate completed-feature scoring
```

`place-meeple` carries the placed tile's definition ID. Placing and skipping a Meeple use the same scoring and
post-placement path.

Mayor decisions use `resolve-mayor`. They are ordered from the active player around the table and carry the Mayor and
currently legal opponent Meeple IDs. An opponent enclosure is resolved before the active player places a Meeple. Placing
a Mayor on an already enclosed tile resolves after that placement and before completed-feature scoring.

Scarecrow decisions use `resolve-scarecrow` and offer replacement, lay-down, or return. Mayor and Scarecrow decisions
share one queue: beginning with the active player, each player's Mayors resolve before that player's Scarecrows.
Existing-piece interrupts run before `place-meeple`; newly placed-piece interrupts run before completed-feature scoring.

Tower foundation placement produces:

```text
confirm-tower-effect {
  kind: 'foundation',
  tileId,
  floorsAdded
}
  -> place-meeple
```

Tower-range Watchman selection is not a separate interrupt. During `place-meeple`, the player may target a tower,
occupied or unoccupied, when any cell of the newly placed tile is zero through `height` cells away on the same row or
column. Zero distance covers placement on a newly placed tower foundation. Intermediate gaps are allowed, and Magic
Portal access does not bypass tower range. Replacing an occupied tower removes its former Watchman and awards the former
owner 2 points. The Fairy leaves a Watchman it carries.

### 3. Present scoring

Completed features, Pig scoring, Thief Watchmen, and end-game scoring are calculated before their events are presented:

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
  -> resolve-messenger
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
- Messenger choices are resolved after completed-road score presentation and before Pig choices.
- Fairy placement depends on followers surviving earlier scoring.
- Dragon-hoard placement belongs to the tile just played.
- A Builder bonus retains the current player for one additional tile turn.

### 5. Complete the turn

When no post-placement action remains:

- Present end-game scoring after the final tile.
- Otherwise advance to the next player and begin the turn-start sequence.
- A confirmed Builder bonus starts another tile placement for the same player.

The final tile passes through normal completed-feature scoring before final unfinished-feature, field, goods-majority,
Fairy, and Watchman scoring. Each remaining Watchman scores 5 points plus the `watchmanPoints` value of the tile beside
the scorecard, or 5 points when there is no scorecard tile.

## Action payloads

Payloads identify the decision currently being resolved:

- `playerId` on `choose-tile-source` identifies the player making the pre-draw decision.
- `eventId` selects the active score event.
- `decisionId` identifies the active Pig by its Meeple ID.
- `mayorMeepleId` identifies the Mayor currently resolving its replacement ability.
- `candidateMeepleIds` lists the opponent standard Meeples that can be replaced.
- `scarecrowMeepleId` identifies the Scarecrow currently being resolved.
- `canReplace` reports whether that player has an available regular Meeple.
- `messengerMeepleId` identifies the completed-road Messenger being resolved.
- `targetKeys` lists the currently legal incomplete road and city destinations.
- `tileId` identifies a pending Meeple-placement, Dragon-symbol, or hoard tile.
- `kind` distinguishes a tower `foundation` effect from a `thief` effect.
- `floorsAdded` reports the automatic floor changes shown by the tower effect.
- `replaceDraw` indicates that confirming an unoccupied Thief effect moves the Thief beside the scorecard and draws its
  replacement.
- `playerId` identifies a held Dragon or Builder decision owner.
- `meepleIds` lists the currently legal Fairy targets.
- `sweep` distinguishes first and second Dragon orientations.

Commands validate both the action type and its payload-specific state before mutating the game. The validation is
command-time: stale events, decisions, Meeple IDs, Tower keys, and pending or next tile IDs are rejected against the
authoritative live state before delegating to a manager. A transition also rejects an action that is not valid from the
current blocking action.

## Responsibilities

### `GameState`

`GameState` owns:

- the authoritative `turnAction`
- pending decisions and phase-specific data
- transition priority
- active player advancement
- score-event queue
- final scoring and game-over state

Turn completion and post-placement priority are coordinated by `src/lib/state/turnLifecycle.ts`. Draw-time Dragon and
Thief interrupts are coordinated by `src/lib/state/drawPhaseCoordinator.ts`. Immediate tile placement follow-up is
orchestrated by `src/lib/state/tilePlacementManager.svelte.ts`; `src/lib/game/tilePlacementWorkflow.ts` is the pure
placement worker. Tower and Thief acknowledgement sequencing is owned by `src/lib/state/towerThiefManager.svelte.ts`.
Builder double-turn confirmation remains in `src/lib/state/turnLifecycle.ts`.

### Rule modules

Modules under `src/lib/game/` calculate rule results, such as feature scores, majorities, Dragon sweeps, and Pig
outcomes. They do not select a turn action.

### UI components

UI components:

- inspect `turnAction.type` to select the correct control
- use the action payload and `GameState` query methods for decision data
- call only the command permitted by that action
- disable or reject commands outside the active action

The UI must not apply scoring, advance the active player, or infer expansion transition order independently.

## Invariants

- There is one current `turnAction`; it is not mutable outside `GameState`.
- Every blocking action has an explicit exit command.
- A command is rejected unless its action and payload match.
- Score events are presentation state and cannot apply points again.
- The next player advances at most once at turn completion.
- A Builder bonus retains the current player.
- The final tile is scored normally and enters end-game scoring once.
- Skipping score presentation produces the same final state as continuing every event.

## Adding an expansion action

1. Add a payload-bearing variant to `TurnAction`.
2. Store only the decision data required by that action.
3. Perform rule calculations in the appropriate game module.
4. Add the action in the canonical priority in `advanceTurn()` or the relevant turn-start sequence.
5. Add one command that validates and exits the action.
6. Select the corresponding control directly from `turnAction.type`.
7. Test its valid path, priority, payload validation, and invalid out-of-action commands.

Avoid generic callback queues or external state-machine dependencies. Pending state plus the explicit action union is
sufficient for the current and planned expansion mechanics.
