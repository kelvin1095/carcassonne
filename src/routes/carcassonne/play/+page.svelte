<script lang="ts">
    import GamePlay from './GamePlay.svelte';
    import GameSetup from './GameSetup.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import { getExpansionTileSetup } from '#lib/game/expansionRules.ts';
    import type { GameSetupOptions } from '#lib/types/game.ts';

    let game = $state<GameState | null>(null);

    /** Creates a game instance and transitions from setup to play. */
    function startGame(options: GameSetupOptions) {
        const tileSetup = getExpansionTileSetup(options.selectedExpansionIds);
        const newGame = new GameState(
            tileSetup.regularTiles,
            tileSetup.startingTile,
            options.selectedExpansionIds,
            tileSetup.openingTiles,
            tileSetup.openingEndChoice,
            tileSetup.towerTiles,
            { ...(tileSetup.townHallTile ? { townHallTile: tileSetup.townHallTile } : {}) },
        );
        newGame.initializePlayers(options.playerCount);
        newGame.initializeDeck();
        game = newGame;
    }
</script>

<svelte:head>
    <title>Carcassonne - {game ? 'Game' : 'Game setup'}</title>
</svelte:head>

<main>
    {#if game}
        <GamePlay {game} />
    {:else}
        <GameSetup onStart={startGame} />
    {/if}
</main>

<style>
    main {
        min-height: 100vh;
        padding: clamp(20px, 4vw, 48px);
        background:
            radial-gradient(ellipse at 50% 0%, rgb(37 83 63 / 32%), transparent 58%), #0f1915;
    }
</style>
