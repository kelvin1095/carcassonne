# Turn Phases

## Purpose

The turn-phase model makes the order of a Carcassonne turn explicit and keeps
gameplay decisions in `GameState`. Components should render the current phase
and call a permitted action; they should not decide which phase comes next.

`TurnPhase` lists the valid phase names. Its declaration order is not a state
machine. The authoritative control flow lives in:

- `GameState.advanceTurn()` for the post-placement priority queue
- `GameState.beginCurrentPlayerTurn()` for turn-start interrupts
- `GameState.placeDragon()` and `GameState.confirmDragonSymbol()` for the
  two-stage dragon-symbol sequence
- `GameState.completeTurn()` for builder bonus turns and final scoring

## Canonical order

### 1. Begin the turn

```text
Select active player
  -> redeploy a held dragon, if the active player holds it
  -> confirm a dragon symbol on the next tile, if applicable
  -> run the first dragon sweep
  -> orient the dragon
  -> run the second dragon sweep
  -> orient the dragon
  -> place the next tile
```

Relevant phases:

```text
placing-held-dragon
dragon-symbol-confirm
orienting-dragon-after-first-sweep
orienting-dragon-after-second-sweep
placing-tile
```

The dragon sweep phases are only entered when the next tile has a dragon
symbol and a dragon is on the board. A dragon interrupted by the fairy ends
the sweep sequence and is assigned to the fairy owner's hand.

The held dragon must be deployed before a dragon-symbol tile is activated.

### 2. Place the tile

```text
Choose a tile variant, if required
  -> rotate the tile
  -> place the tile
  -> record expansion triggers caused by the placement
  -> remove the tile from the deck
  -> enter meeple placement
```

Tile choice and rotation are sub-actions of `placing-tile`; they do not
currently have separate phases.

```text
placing-tile -> placing-meeple
```

### 3. Place or skip a meeple

Both actions must enter the same scoring path:

```text
placing-meeple
  -> place a legal meeple
     or skip placement
  -> calculate completed-feature scoring
  -> resolving-scores
```

Points are awarded before a score event is presented. Continuing a score event
only advances presentation; it cannot apply points again.

### 4. Present scoring

```text
Calculate score events
  -> award feature points and bonuses
  -> return completed-feature meeples
  -> present each event
  -> continue after the score-event queue is empty
```

Relevant phase:

```text
resolving-scores
```

The score-event queue may contain completed-feature, Pig, and end-game
events. Goods can be awarded during completed-city scoring, and Fairy bonuses
are included in the point delta for the corresponding event.

### 5. Resolve post-scoring decisions

After the score-event queue is exhausted, `advanceTurn()` uses this priority:

```text
Pig decisions
  -> Fairy placement
  -> Dragon-hoard placement
  -> Builder bonus turn
  -> complete turn
```

Relevant phases:

```text
resolving-pigs
placing-fairy
placing-dragon
builder-double-turn-confirm
```

Unavailable or inapplicable phases are skipped automatically.

### 6. Complete the turn

```text
If the current player has a pending Builder bonus:
  confirm the bonus
    -> begin another tile placement for the same player

Otherwise, if tiles remain:
  advance to the next player
    -> begin the turn-start sequence

Otherwise:
  calculate end-game scoring
    -> present final score events
    -> game-over
```

The final tile must pass through normal completed-feature scoring before final
unfinished-feature, field, goods-majority, and Fairy scoring. End-game scoring
is only calculated once.

## Post-placement priority

The current `advanceTurn()` priority is:

1. Present pending score events.
2. End the game if final scoring has already resolved.
3. Resolve pending Pig decisions.
4. Offer Fairy placement when eligible and a legal target exists.
5. Place and orient a Dragon-hoard dragon.
6. Complete the turn.

This ordering is intentional. Pig choices can affect final field scoring,
Fairy placement depends on surviving followers, and Dragon-hoard placement
belongs to the tile just played.

## Phase responsibilities

### `GameState`

`GameState` owns:

- the current phase
- pending decisions and phase-specific state
- transition priority
- active player advancement
- score-event queue
- final-scoring and game-over state

### Rule modules

Modules under `src/lib/game/` calculate rule results, such as feature scores,
majorities, Dragon sweeps, and Pig outcomes. They do not choose the next UI
phase.

### UI components

UI components:

- render the current phase
- display the active score event
- call the command permitted by that phase
- reject or disable actions while another phase is active

The UI must not apply scoring, advance the active player, or infer an expansion
transition independently.

## Invariants

- Every blocking phase has an explicit exit command.
- Placing and skipping a meeple use the same scoring path.
- Score events are presentation state; scores are not reapplied when continued.
- A phase command is rejected unless that phase is active.
- The next player advances at most once at turn completion.
- A Builder bonus retains the current player.
- A Fairy interruption leaves the Dragon held by its owner before the next
  turn continues.
- The final tile is scored normally and then enters end-game scoring once.
- Skipping or fast-forwarding score presentation produces the same final game
  state as continuing every event.

## Adding a phase

When adding an expansion mechanic:

1. Add the phase name to `TurnPhase`.
2. Store only the decision data required by that phase.
3. Perform the expansion rule calculation in the appropriate game module.
4. Add the phase to the canonical priority in `advanceTurn()`.
5. Add one command that exits the phase and returns to `advanceTurn()`.
6. Add a control-panel branch for the phase.
7. Add state tests for both its valid path and invalid out-of-phase commands.

Avoid generic callback queues or external state-machine dependencies unless
several expansions require them. Current phases and pending decision data are
intentionally explicit.
