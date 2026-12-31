# Carcassonne

A browser-based Carcassonne game built with SvelteKit, Svelte 5, TypeScript, and Vite.

The app provides local games for one to six players, a zoomable tile board with dragging and rotation, meeple placement, scoring, partial expansion support, and developer tools for maintaining tile data and testing scoring scenarios.

## Features

- Solo and local multiplayer games for up to six players
- Drag-and-drop tile placement on a zoomable board
- Clockwise and anticlockwise tile rotation, including composite tiles
- Tile, edge, river, feature, and occupied-cell placement checks
- Meeple placement and availability tracking
- Messenger movement after completed-road scoring
- Connected roads, cities, fields, and monasteries
- Completed-feature, field, and end-of-game scoring
- Large meeple majority weight, builder bonus turns, and triggered pig scoring
- Base-game, river, farmer, Messenger & Mayor, and selected expansion tile catalogs
- Meeple anchor editor with saved, imported, and exported JSON
- Tile definition editor with edge and feature editing plus JSON export
- Scoring lab with repeatable tile selection for testing live board and scoring behavior

## Routes

- `/` — personal home page and selected work
- `/carcassonne` — game overview
- `/carcassonne/play` — game setup and gameplay
- `/carcassonne/editor` — developer tools
- `/carcassonne/editor/meeple` — meeple anchor editor
- `/carcassonne/editor/definition` — tile edge and feature editor
- `/carcassonne/editor/scoring` — live scoring lab

## Getting started

Requirements:

- Node.js 20 or newer
- npm

Install dependencies:

```sh
npm install
```

Start the development server:

```sh
npm run dev
```

Open the URL printed by Vite, or start the browser automatically:

```sh
npm run dev -- --open
```

## Available scripts

| Command                        | Description                                    |
| ------------------------------ | ---------------------------------------------- |
| `npm run dev`                  | Start the Vite development server              |
| `npm run build`                | Create a production build                      |
| `npm run preview`              | Preview the production build locally           |
| `npm run check`                | Run Svelte and TypeScript checks               |
| `npm run check:watch`          | Run Svelte and TypeScript checks in watch mode |
| `npm run lint`                 | Check formatting with Prettier                 |
| `npm run format`               | Format the project with Prettier               |
| `npm run test`                 | Run the unit test suite once                   |
| `npm run test:unit -- --watch` | Run the unit suite in watch mode               |

## Project structure

```text
src/
  lib/
    components/  Board, tile, and meeple UI components
    data/        Tile catalogs and game setup data
    game/        Placement, deck, feature, and scoring logic
    state/       Reactive game state
    types/       Shared TypeScript types
  routes/
    +page.svelte             Project home page
    carcassonne/
      +page.svelte           Game overview
      play/                  Game setup and play screens
      editor/                Tile, anchor, and scoring tools
  app.html
static/
  baseGame/     Base-game tile artwork
  meeple/       Meeple artwork
  other/        Shared artwork and tile backs
```

The remaining directories under `static/` contain artwork for supported and upcoming expansions.

## Development

Project conventions:

- [Terminology](./doc/terminology.md)
- [Coding standards](./doc/coding-standards.md)
- [Turn actions](./doc/turn-actions.md)
- [Architecture](./doc/architecture.md)
- [Tile data format](./doc/tile-data-format.md)
- [Deck and startup](./doc/deck-and-startup.md)
- [Board coordinates](./doc/board-coordinates.md)
- [UI and commands](./doc/ui-and-command.md)
- [Scoring](./doc/scoring.md)
- [Testing](./doc/testing.md)
- [Expansion support](./doc/expansion-support.md)

Documentation files under `doc/` use lower-case, kebab-case names. The root `README.md` and
`TODO.md` keep their standard GitHub-style capitalization.

Run the type and Svelte checks while changing game logic or components:

```sh
npm run check
```

Check formatting before opening a change:

```sh
npm run lint
```

Run the unit tests:

```sh
npm test
```

## Implementation status

The core game loop, tile connectivity, turn handling, meeple placement, majority scoring, completed-feature scoring, farmers, and end-game scoring are implemented.

Expansion support is partial. Base Game, The River, The Farmers, Inns & Cathedrals, Traders & Builders, Dragon & Fairy, Towers & Thieves, and Messengers & Mayors have implemented rule paths. Tile catalogs for additional expansions are available for editing and selected in the scoring lab, while their expansion-specific rules remain under development. See [Expansion support](./doc/expansion-support.md) and [TODO.md](./TODO.md).
