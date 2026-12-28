<script lang="ts">
    import ScoringLabPlay from './ScoringLabPlay.svelte';
    import { ScoringLabState } from './ScoringLabState.svelte.ts';
    import { expansionOptions } from '#lib/data/gameSetup.ts';
    import { getExpansionTileSetup } from '#lib/game/expansionRules.ts';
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
    import { DEFAULT_PLAYER_COUNT, MAX_PLAYER_COUNT, MIN_PLAYER_COUNT } from '#lib/game/config.ts';

    const catalogs = [
        { id: 'base', name: 'Base game', tiles: baseGameTiles },
        { id: 'river', name: 'The River', tiles: riverTiles },
        {
            id: 'inns-and-cathedrals',
            name: 'Inns & Cathedrals',
            tiles: innsAndCathedralsTiles,
        },
        {
            id: 'traders-and-builders',
            name: 'Traders & Builders',
            tiles: tradersAndBuildersTiles,
        },
        { id: 'dragon-and-fairy', name: 'Dragon & Fairy', tiles: dragonAndFairyTiles },
        { id: 'towers-and-thieves', name: 'Towers & Thieves', tiles: towersAndThievesTiles },
        {
            id: 'messengers-and-mayors',
            name: 'Messengers & Mayors',
            tiles: messengersAndMayorsTiles,
        },
        { id: 'jousts-and-crests', name: 'Jousts & Crests', tiles: joustsAndCrestsTiles },
        { id: 'siege-and-defense', name: 'Siege & Defense', tiles: siegeAndDefenseTiles },
        { id: 'castles-and-bridges', name: 'Castles & Bridges', tiles: castlesAndBridgesTiles },
        { id: 'sheep-and-shepherds', name: 'Sheep & Shepherds', tiles: sheepAndShepherdsTiles },
        { id: 'circus-and-artists', name: 'Circus & Artists', tiles: circusAndArtistsTiles },
    ].map(({ id, name, tiles }) => ({
        id,
        name,
        tiles: tiles.filter(({ role }) => role !== 'start' && role !== 'riverStart'),
    }));

    const baseStartingTile = baseGameTiles.find(({ role }) => role === 'start');
    const foundBaseCatalog = catalogs.find(({ id }) => id === 'base');
    if (!baseStartingTile || !foundBaseCatalog?.tiles[0]) {
        throw new Error('The scoring lab requires a base starting tile and regular tiles.');
    }
    const baseCatalog = foundBaseCatalog;

    let playerCount = $state(DEFAULT_PLAYER_COUNT);
    let playerIndex = $state(0);
    let selectedDeckIds = $state(catalogs.map(({ id }) => id));
    const allDecksSelected = $derived(selectedDeckIds.length === catalogs.length);

    function getLabSetup() {
        const tileCatalog = catalogs.filter(({ id }) => selectedDeckIds.includes(id));
        const selectedExpansionIds = expansionOptions
            .map(({ id }) => id)
            .filter((id) => selectedDeckIds.includes(id));
        const startingTile = getExpansionTileSetup(selectedExpansionIds).startingTile;
        return { startingTile, tileCatalog };
    }

    function createLabGame() {
        const { startingTile, tileCatalog } = getLabSetup();
        const game = new ScoringLabState(
            [],
            startingTile,
            expansionOptions.map(({ id }) => id),
            [],
            undefined,
        );
        game.initializePlayers(playerCount);
        game.setCurrentPlayer(playerIndex);
        const firstTile = tileCatalog[0]?.tiles[0];
        if (!firstTile) throw new Error('The selected scoring-lab deck has no playable tiles.');
        game.selectNextTile(firstTile);
        return { game, tileCatalog };
    }

    let lab = $state(createLabGame());

    function resetLab() {
        playerIndex = Math.min(playerIndex, playerCount - 1);
        lab = createLabGame();
    }

    function changePlayer(event: Event) {
        playerIndex = Number((event.currentTarget as HTMLSelectElement).value);
        lab.game.setCurrentPlayer(playerIndex);
    }

    function toggleDeck(deckId: string, selected: boolean) {
        if (!selected && selectedDeckIds.length === 1 && selectedDeckIds.includes(deckId)) {
            return;
        }

        selectedDeckIds = selected
            ? [...selectedDeckIds, deckId]
            : selectedDeckIds.filter((id) => id !== deckId);
        resetLab();
    }

    function toggleAllDecks(selected: boolean) {
        selectedDeckIds = selected ? catalogs.map(({ id }) => id) : ['base'];
        resetLab();
    }
</script>

<svelte:head>
    <title>Scoring lab - Carcassonne</title>
</svelte:head>

<main>
    <section class="lab-options" aria-label="Scoring lab setup">
        <label>
            <span>Players</span>
            <select
                value={playerCount}
                onchange={(event) => {
                    playerCount = Number((event.currentTarget as HTMLSelectElement).value);
                    resetLab();
                }}
            >
                {#each Array.from({ length: MAX_PLAYER_COUNT - MIN_PLAYER_COUNT + 1 }, (_, index) => MIN_PLAYER_COUNT + index) as count}
                    <option value={count}>{count}</option>
                {/each}
            </select>
        </label>
        <label>
            <span>Play as</span>
            <select
                value={lab.game.currentPlayerIndex}
                disabled={!['draw-or-place-tile', 'place-meeple'].includes(
                    lab.game.turnAction.type,
                )}
                onchange={changePlayer}
            >
                {#each lab.game.players as player, index (player.id)}
                    <option value={index}>{player.name}</option>
                {/each}
            </select>
        </label>
        <fieldset class="deck-options">
            <legend>Decks</legend>
            <div class="deck-checkboxes">
                <label class="all-decks">
                    <input
                        type="checkbox"
                        checked={allDecksSelected}
                        onchange={(event) =>
                            toggleAllDecks((event.currentTarget as HTMLInputElement).checked)}
                    />
                    <span>All tile sets</span>
                </label>
                {#each catalogs as catalog (catalog.id)}
                    {@const selected = selectedDeckIds.includes(catalog.id)}
                    <label>
                        <input
                            type="checkbox"
                            checked={selected}
                            disabled={selected && selectedDeckIds.length === 1}
                            onchange={(event) =>
                                toggleDeck(
                                    catalog.id,
                                    (event.currentTarget as HTMLInputElement).checked,
                                )}
                        />
                        <span>{catalog.name}</span>
                    </label>
                {/each}
            </div>
        </fieldset>
        <p>Changing player count or deck resets the board.</p>
    </section>
    <ScoringLabPlay game={lab.game} tileCatalog={lab.tileCatalog} />
</main>

<style>
    main {
        min-height: 100svh;
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: clamp(20px, 4vw, 48px);
        background:
            radial-gradient(ellipse at 50% 0%, rgb(37 83 63 / 32%), transparent 58%), #0f1915;
    }

    main :global(.game-play) {
        min-height: 0;
        height: auto;
        flex: 1;
    }

    .lab-options {
        display: flex;
        align-items: end;
        gap: 12px;
        padding: 14px 16px;
        border: 1px solid #405548;
        border-radius: 10px;
        background: #17251e;
    }

    .lab-options label {
        display: grid;
        gap: 5px;
        color: #b8c5ba;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
    }

    .lab-options select {
        min-height: 38px;
        padding: 0 34px 0 10px;
        border: 1px solid #4f6558;
        border-radius: 7px;
        background: #0f1915;
        color: #f1e8d1;
        font-size: 0.88rem;
        text-transform: none;
    }

    .deck-options {
        min-width: 0;
        flex: 1;
        margin: 0;
        padding: 0;
        border: 0;
    }

    .deck-options legend {
        margin-bottom: 5px;
        color: #b8c5ba;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
    }

    .deck-checkboxes {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .deck-checkboxes label {
        display: flex;
        min-height: 34px;
        align-items: center;
        gap: 6px;
        padding: 0 9px;
        border: 1px solid #405548;
        border-radius: 6px;
        background: #0f1915;
        color: #d6e0d7;
        font-size: 0.76rem;
        font-weight: 500;
        letter-spacing: 0;
        text-transform: none;
        cursor: pointer;
    }

    .deck-checkboxes label:has(input:checked) {
        border-color: #b99c62;
        color: #fff0ca;
    }

    .deck-checkboxes label:has(input:disabled) {
        cursor: default;
        opacity: 0.72;
    }

    .deck-checkboxes input {
        margin: 0;
        accent-color: #d9b469;
    }

    .all-decks {
        font-weight: 700 !important;
    }

    .lab-options p {
        margin: 0 0 10px auto;
        color: #91a195;
        font-size: 0.75rem;
    }

    @media (max-width: 700px) {
        .lab-options {
            display: grid;
            grid-template-columns: 1fr 1fr;
            align-items: end;
        }

        .deck-options {
            grid-column: 1 / -1;
        }

        .lab-options p {
            grid-column: 1 / -1;
            margin: 0;
        }
    }
</style>
