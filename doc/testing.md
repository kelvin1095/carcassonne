# Testing

## Available commands

Run the smallest command that covers a change:

```sh
npm test             # Run all Vitest unit tests once
npm run check        # Run Svelte and TypeScript checks
npm run lint         # Check formatting with Prettier
npm run build        # Build the production application
npm run test:unit -- --watch
                     # Watch unit tests
```

Vitest runs node-environment server tests from `src/**/*.{test,spec}.{js,ts}`. It does not currently configure a browser
test project.

## Test layout

Keep unit tests next to the module they exercise:

- `src/lib/game/*.test.ts` tests pure placement, feature, Dragon, Tower, and scoring rules.
- `src/lib/state/*.test.ts` tests turn transitions, deck state, and `GameState` orchestration.
- `src/lib/data/*.test.ts` validates catalogs.
- `src/routes/carcassonne/editor/scoring/*.test.ts` tests scoring-lab state.
- `src/lib/components/**/*.test.ts` tests reusable component logic.

Use `src/lib/game/__tests__/factories.ts` for common `TileDefinition` and `PlacedTile` fixtures. Use small explicit
fixtures for behavior that depends on a specific feature or Meeple shape.

## What to test

Add a focused test for:

- A new turn transition or blocking action.
- A payload or trust-boundary rejection.
- Invalid player counts or duplicate expansion setup IDs.
- A placement, rotation, or composite-tile edge case.
- A completed or unfinished scoring branch.
- A tied majority or expansion-Meeple weight.
- An empty, final, repeated, stale, or out-of-phase state.
- Invalid catalog references or tile configuration.
- Integer board coordinates, River bend repetition, Watchman capture, snapshot Tower occupancy, Tower inventory, Fairy
  carrier placement, player-count and roster mismatches, foreign tile catalogs, forged Meeple targets, stale payload
  IDs, and out-of-phase commands.

Prefer behavior assertions over implementation trivia. One regression test is enough for a small bug fix when it fails
without the fix.

## State tests

`GameState` tests should verify the public command and its resulting state:

- Start with a tile deck and players explicitly.
- Place or remove the tile expected by the test.
- Call the public command such as `placeNextTile`, `skipMeeple`, `finishScoring`, or `confirmTowerEffect`.
- Assert the resulting action, board state, score, or Meeple availability.

Do not assume the deck is initialized by the constructor. In unit tests, initialize players and assign `tileDeck`
explicitly when the scenario requires it.

## Catalog tests

Catalog tests should cover all implemented tile catalogs through shared assertions. A valid tile catalog must:

- Connect every non-field edge to a matching feature.
- Use cardinal and subedge connections consistently.
- Use each subedge no more than once per segment.
- Use sequential, tile-local feature IDs.
- Reference only city IDs that exist on the same tile.
- Reference road junction IDs and adjacent city IDs only to features on the same tile or composite segment.

Add a targeted catalog fixture when a catalog-specific rule is not exercised by the shared checks.

## Validation sequence

For most source changes:

```sh
npm run check
npm test
```

Run `npm run lint` before submitting formatting-sensitive changes. Run `npm run build` for route, import, or packaging
changes.

The unit suite is the local baseline, not a browser test. It does not replace manual checks for drag preview, pointer
placement, responsive layout, keyboard controls, or score presentation.
