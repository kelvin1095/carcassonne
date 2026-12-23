<script lang="ts">
    import GamePlay from '../../play/GamePlay.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import { expansionOptions } from '#lib/data/gameSetup.ts';
    import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
    import { riverTiles } from '#lib/data/riverTiles.ts';
    import { innsAndCathedralsTiles } from '#lib/data/innsAndCathedralsTiles.ts';
    import { tradersAndBuildersTiles } from '#lib/data/tradersAndBuildersTiles.ts';
    import { dragonAndFairyTiles } from '#lib/data/dragonAndFairyTiles.ts';
    import { towersAndThievesTiles } from '#lib/data/towersAndThievesTiles.ts';
    import { messengersAndMayorsTiles } from '#lib/data/messengersAndMayorsTiles.ts';
    import { joustsAndCrestsTiles } from '#lib/data/joustsAndCrestsTiles.ts';
    import { siegeAndDefenseTiles } from '#lib/data/siegeAndDefenseTiles.ts';
    import { castlesAndBridgesTiles } from '#lib/data/castlesAndBridgesTiles.ts';
    import { sheepAndShepherdsTiles } from '#lib/data/sheepAndShepherdsTiles.ts';
    import { circusAndArtistsTiles } from '#lib/data/circusAndArtistsTiles.ts';

    const tileCatalog = [
        { name: 'Base game', tiles: baseGameTiles },
        { name: 'The River', tiles: riverTiles },
        { name: 'Inns & Cathedrals', tiles: innsAndCathedralsTiles },
        { name: 'Traders & Builders', tiles: tradersAndBuildersTiles },
        { name: 'Dragon & Fairy', tiles: dragonAndFairyTiles },
        { name: 'Towers & Thieves', tiles: towersAndThievesTiles },
        { name: 'Messengers & Mayors', tiles: messengersAndMayorsTiles },
        { name: 'Jousts & Crests', tiles: joustsAndCrestsTiles },
        { name: 'Siege & Defense', tiles: siegeAndDefenseTiles },
        { name: 'Castles & Bridges', tiles: castlesAndBridgesTiles },
        { name: 'Sheep & Shepherds', tiles: sheepAndShepherdsTiles },
        { name: 'Circus & Artists', tiles: circusAndArtistsTiles },
    ]
        .map(({ name, tiles }) => ({
            name,
            tiles: tiles.filter(({ category }) => category === 'regular'),
        }))
        .filter(({ tiles }) => tiles.length > 0);

    const firstTile = tileCatalog[0]?.tiles[0];
    const startTile = baseGameTiles.find(({ role }) => role === 'start');
    if (!firstTile || !startTile) {
        throw new Error('The scoring lab requires a base starting tile and regular tiles.');
    }

    const game = new GameState(
        [],
        startTile,
        expansionOptions.map(({ id }) => id),
        [],
        undefined,
        true,
    );
    game.initializePlayers(2);
    game.selectNextTile(firstTile);
</script>

<svelte:head>
    <title>Scoring lab - Carcassonne</title>
</svelte:head>

<main>
    <GamePlay {game} {tileCatalog} />
</main>

<style>
    main {
        min-height: 100vh;
        padding: clamp(20px, 4vw, 48px);
        background:
            radial-gradient(ellipse at 50% 0%, rgb(37 83 63 / 32%), transparent 58%), #0f1915;
    }
</style>
