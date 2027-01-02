# Coding standards

Keep code changes small, explicit, and consistent with the existing project. These standards are
intended to reduce ambiguity rather than add abstraction for its own sake.

## Naming

- Use the vocabulary in [terminology.md](./terminology.md).
- Name values for the type of thing they contain, not the UI action that produced them.
- Use `is`, `has`, `can`, or `should` for boolean predicates.
- Use verb-object function names: `getAvailableMeepleCounts`, `resolveMeeplePlacement`.
- Classes and interfaces describe a role or domain value: `GameState`, `TilePlacementManager`,
  `MeeplePlacementTarget`. Do not add suffixes such as `Util`, `Helper`, or `Data` unless they
  describe a real responsibility.
- Use PascalCase for classes, interfaces, and types; camelCase for functions, methods, variables,
  and object properties; SCREAMING_SnakeCase only for true compile-time constants.
- Use kebab-case for route segments and expansion IDs, camelCase for tile and feature catalog IDs,
  and `.test.ts` beside the code covered by the test.
- Name event handlers after the user action or UI event: `handlePointerDown`, `handleRotationShortcut`.
  Keep handlers thin and delegate state changes or rule checks to game/state modules.
- Prefer `create` or `build` for constructing values, `calculate` for derived values, `validate`
  for checks that do not mutate state, `resolve` for applying a domain result, `confirm` for
  pending player choices, and `complete` for finishing a workflow or turn.
- Keep setters and getters aligned with the property concept. Prefer `getAvailableMeepleCounts`
  over `getAvailableCounts` when the domain noun is Meeples.
- Use distinct names for template data, board state, and calculated previews.
- Keep short local names only when their type is obvious in the immediate scope.
- Do not invent abbreviations. Prefer `cellX` and `featureId` over ambiguous alternatives.
- Prefer `boardCell`, `candidateCell`, or `occupiedCell` for board grid positions. Prefer
  `cellX` and `cellY` when coordinates are stored as separate fields.

```ts
const previewTileDefinition: TileDefinition = nextTile;
const previewPlacement: PlacedTile = createPlacement(previewTileDefinition);
```

## Organization

Follow the existing dependency direction:

```text
types        Shared domain shapes
game         Pure game rules and calculations
state        Reactive game orchestration
components   Reusable Svelte UI
routes       Route-level composition and page state
data         Catalogs and static setup data
```

- Keep pure rules in `src/lib/game`; do not require Svelte state to calculate a legal move or score.
- Keep reactive orchestration in `src/lib/state`.
- Keep route-specific behavior in the route directory.
- Reuse existing modules instead of creating wrappers that only forward one call.
- Name a file after its primary responsibility. For example, use `tilePlacement.ts` rather than a
  generic `game.ts`.
- Use directory names that match their layer: `types/`, `game/`, `state/`, `components/`, `data/`,
  and `routes/`. Keep test fixtures in `__tests__/`; shared state fixtures belong in
  `state/__tests__/`.
- Use `.svelte.ts` only for state modules that rely on Svelte runes or reactive state.
- Split a module when it contains independent workflows or domain responsibilities. Do not split
  one small workflow into forwarding wrappers just to create smaller files.
- Colocate pure tests with their module and state/component tests with the state/component surface
  they exercise. Shared pure fixtures belong in `__tests__/factories.ts` within the owning module
  area (for example, `game/__tests__/factories.ts`).
- Keep exports focused. Barrel files may be used for a cohesive public surface, but do not hide
  unrelated behavior behind them.

## Types and validation

- Prefer explicit domain types over primitives or loosely shaped objects at boundaries.
- Do not use `any`, `as any`, or `as unknown as` to silence mismatches.
- Treat arrays received from setup, catalogs, or UI input as trust boundaries; validate assumptions
  before mutating persistent state.
- Do not silently substitute invalid input with a success-shaped result. Throw for invalid internal
  configuration and return a clear failure value for player actions that may be rejected.
- Preserve established serialized names and identifiers when renaming internal code.

## State and game rules

- Keep rule calculations pure where practical. Return updated arrays or result objects instead of
  mutating caller-owned input.
- Make `GameState` expose UI-facing commands and delegate live gameplay to focused state managers.
  Keep reusable calculations in pure game modules. `setupService.ts` and `playerManager.ts`
  are setup and player-data services rather than reactive turn coordinators.
- Name turn-state values after what is pending, not after the UI panel that renders them.
- Resolve one workflow concept in one shared place; do not duplicate expansion checks across callers.
- When changing an API, update every caller and test in the same change.
- Prefer complete domain types over loose identifiers at public and internal boundaries.

## Svelte

- Pass domain values as props rather than deriving rules inside components.
- Keep event handlers small; delegate rule validation and state changes to game/state modules.
- Use derived values for presentation that depends on state.
- Keep user-facing errors visible and actionable. Do not catch errors merely to hide them.
- Use semantic HTML, button types, labels, and keyboard-accessible interactions.
- Do not mix a `PlacedTile` with a raw `TileDefinition` in similarly named props.

## Tests

- Add focused tests for new branches, parsers, scoring rules, turn transitions, and trust-boundary
  validation.
- Keep unit tests next to the code they exercise and reuse `src/lib/game/__tests__/factories.ts`
  for common board fixtures.
- Assert behavior, not implementation trivia or constants.
- Include a regression test when a rename or refactor preserves an existing API contract.

## Comments and documentation

- Comments should explain a non-obvious constraint or rule, not repeat the identifier.
- Keep public function comments concise and in present-tense action form.
- Use `shortcut: <limit>, <when to upgrade>` when knowingly accepting a bounded shortcut.
- Update directly related documentation when terminology or public behavior changes.
- Do not add planning or temporary notes to source files.

## Validation

Run the smallest checks that cover the change. For domain or state changes, normally run:

```sh
npm run check
npm test
npm run lint
```

Before finishing a rename, search for old identifiers as well as compiling callers. Type checking
catches many stale names, but not comments or documentation.
