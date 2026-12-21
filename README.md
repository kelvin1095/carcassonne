# Carcassonne

A browser-based Carcassonne game built with SvelteKit, Svelte 5, TypeScript, and Vite.

The app provides local game setup for one to six players, a tile board with dragging and rotation, meeple placement, player turn tracking, expansion selection, and a utility for editing tile feature anchors.

## Features

- Solo and local multiplayer games for up to six players
- Drag-and-drop tile placement on a zoomable board
- Clockwise tile rotation
- Tile, edge, river, feature, and occupied-cell placement checks
- Meeple placement and availability tracking
- Completed and end-of-game feature scoring
- Base, river, farmers, and selected expansion tile catalogs
- Meeple anchor editor with saved, imported, and exported JSON
- Tile definition editor with edge and feature editing plus JSON export

## Routes

- `/` — project home page
- `/game` — game setup and gameplay
- `/tiles` — developer tool for positioning meeple anchors on tile artwork
- `/tiles/definition` — editor for tile edges and features with JSON export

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

| Command               | Description                                    |
| --------------------- | ---------------------------------------------- |
| `npm run dev`         | Start the Vite development server              |
| `npm run build`       | Create a production build                      |
| `npm run preview`     | Preview the production build locally           |
| `npm run check`       | Run Svelte and TypeScript checks               |
| `npm run check:watch` | Run Svelte and TypeScript checks in watch mode |
| `npm run lint`        | Check formatting with Prettier                 |
| `npm run format`      | Format the project with Prettier               |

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
    game/        Game setup and play screens
    tiles/       Meeple anchor and tile-definition editors
  app.html
static/
  baseGame/     Base-game tile artwork
  meeple/       Meeple artwork
  other/        Shared artwork and tile backs
```

The remaining directories under `static/` contain artwork for supported and upcoming expansions.

## Development

Run the type and Svelte checks while changing game logic or components:

```sh
npm run check
```

Check formatting before opening a change:

```sh
npm run lint
```

## Implementation status

The game has core tile placement, turn, meeple, and scoring systems. Expansion setup and tile catalogs are also present, but full expansion-specific rules are still under development. The setup screen identifies this where applicable.
