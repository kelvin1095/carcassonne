# Architecture

## System shape

Carcassonne is a client-side SvelteKit application. It has no server game state, database, or network game session. A
game is held in memory by `GameState` and is lost when the page is reloaded.

The main dependency direction is:

```text
routes
  -> state
  -> game
  -> types
  -> data
components -> state/game/types
```

Keep reusable game calculations in `src/lib/game/`, reactive orchestration in `src/lib/state/`, shared shapes in
`src/lib/types/`, static catalogs in `src/lib/data/`, and route composition in `src/routes/`. Components should render
state and call commands; they should not calculate turn order or apply scores.

## Entry points

- `/` is the personal project home page.
- `/carcassonne` is the game overview.
- `/carcassonne/play` creates and runs a local game.
- `/carcassonne/editor/definition` edits and exports tile definitions.
- `/carcassonne/editor/meeple` edits and exports meeple anchors.
- `/carcassonne/editor/scoring` runs repeatable scoring scenarios.

The setup route calls `getExpansionTileSetup()` to choose the starting tile, opening river tiles, regular deck, and
Tower tiles. It constructs `GameState`, initializes players, and initializes the deck through `initializeSetup()`.

## Main game flow

```text
GameSetup
  -> getExpansionTileSetup()
  -> GameState
  -> initializeSetup(playerCount)
  -> GamePlay

draw or place tile
  -> placement validation
  -> immediate placement effects
  -> Meeple placement or skip
  -> completed-feature scoring
  -> blocking decisions
  -> turn completion
```

`TilePlacementManager` owns `placeNextTile()` orchestration: validation, Town Hall handling, placement workflow
application, deck removal, Tower and enclosure follow-up, and Builder state. `tilePlacementWorkflow.ts` remains the
worker that combines board placement with expansion effects. It does not choose the next blocking UI action.

## State and turn coordination

`GameState` is the authoritative client-side state object. It owns the board, deck, players, active turn, pending Meeple
decisions, Dragon and Tower state, score events, and game-over state. Neutral or temporarily unplaced objects use
`playArea`: the Dragon's location, Fairy location, remaining tower floor inventory, and any stolen Thief scorecard tile.

The state modules have separate jobs:

- `turnLifecycle.ts` coordinates turn completion, post-placement decisions, and end-game scoring.
- `turnProgression.ts` validates turn transitions and payloads.
- `turnInterruptCoordinator.ts` orders turn-start, draw, and post-placement interrupts.
- `drawPhaseCoordinator.ts` resolves Dragon and Thief draw effects.
- `scoringQueueState.ts` advances through score and Pig decision queues.
- `deckManager.svelte.ts` owns tile-source, choice, deck, and Thief draw-replacement interactions.
- `tilePlacementManager.svelte.ts` owns successful tile-placement follow-up.
- `meepleManager.svelte.ts` owns Meeple targets and placement.
- `enclosureManager.svelte.ts` owns Mayor and Scarecrow queue continuation.
- `postPlacementManager.svelte.ts` owns completed-feature, Pig, Messenger, and Fairy eligibility work.
- `scoringPresentationManager.svelte.ts` owns score-event presentation.
- `dragonFairyManager.svelte.ts`, `towerThiefManager.svelte.ts`, and `playerManager.ts` isolate their respective
  live-game concerns.
- `setupService.ts` validates setup inputs and owns setup validation rules.
- `gameSnapshot.ts` copies, validates, and deserializes plain game snapshots. Snapshot restore rejects conflicting Tower
  occupancy, invalid Tower inventory or height, unplaced Fairy carriers, stale decision payloads, foreign tile catalogs,
  invalid Meeple ownership, and player counts or rosters that differ from the initialized `GameState`; it synchronizes
  Tower occupancy with placed Meeples.

`TowerThiefManager` owns Tower and Thief acknowledgement sequencing, including stolen draws, enclosure/Meeple
continuation, score presentation, and return-to-draw behavior. `TurnLifecycle` owns Builder double-turn confirmation
because it is turn sequencing rather than a separate Builder domain manager.

`TurnAction` is the single description of the blocking operation the UI may perform. See
[Turn actions](./turn-actions.md) for the canonical action order and invariants.

## Rule modules

Rules under `src/lib/game/` should return derived values or updated state without depending on Svelte. Important areas
are:

- `players.ts` for clockwise lists, rankings, next-player lookup, and interrupt ownership.
- `placement.ts` and `tilePlacement.ts` for board geometry and legal placement.
- `feature.ts` for connected feature components.
- `featureScoring.ts`, `majorityScoring.ts`, and `endGameScoring.ts` for points.
- `meeplePlacement.ts` for board targets and available Meeple types.
- `postPlacementScoring.ts` for scoring immediately after a tile turn.
- `dragon.ts`, `builder.ts`, `pigScoring.ts`, `goodsScoring.ts`, `fairy.ts`, `tower.ts`, `messenger.ts`, `mayor.ts`, and
  `scarecrow.ts` for expansion rules.

Pure modules may throw for invalid internal configuration. Player commands should return a clear failure result, or a
boolean that indicates that no state changed.

## Components and routes

Routes should adapt setup and route state to domain objects. Reusable components receive domain values as props rather
than duplicating placement or scoring rules.

`GamePlay.svelte` connects `GameState` to the board, player cards, and blocking control panel. The editor routes use
static catalogs and export JSON; they do not write exported JSON into the source catalog automatically.

## Partial expansion support

The tile setup currently activates the base game and River, and has implemented paths for Farmers, Inns & Cathedrals,
Traders & Builders, Dragon & Fairy, Towers & Thieves, and Messengers & Mayors. Catalog entries exist for additional
expansions, but setup and rule support remain incomplete. [TODO.md](../TODO.md) is the implementation checklist. See
[Expansion support](./expansion-support.md) for the implemented expansion behavior.
