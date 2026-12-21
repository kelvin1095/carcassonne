<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import GameBoard from '#lib/components/board/GameBoard.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import { getTileFeatures } from '#lib/game/placement.ts';

    type Props = {
        game: GameState;
    };

    let { game }: Props = $props();
    let meeplePlacementError = $state('');
    const meeplePlacementFeatures = $derived(
        game.pendingMeepleTile
            ? getTileFeatures(game.pendingMeepleTile.tile).filter(
                  ({ id, anchor }) => anchor && game.canPlaceMeepleOnPendingTile(id),
              )
            : [],
    );

    /** Starts dragging the next tile from the user's pointer position. */
    function startDragging(event: PointerEvent) {
        event.preventDefault();
        game.startDragging(event.button, event.clientX, event.clientY);
    }

    /** Updates the fixed-position preview while the pointer moves. */
    function moveDragging(event: PointerEvent) {
        game.moveDragging(event.clientX, event.clientY);
    }

    /** Attempts to place the current player's meeple and records a useful UI error. */
    function placeMeeple(featureId: string) {
        meeplePlacementError = game.placeMeeple(featureId)
            ? ''
            : "Couldn't place a meeple there. The feature may be occupied or unavailable, or you may have no meeples left.";
    }

    /** Clears any placement error and finishes the meeple phase without placing. */
    function skipMeeple() {
        meeplePlacementError = '';
        game.skipMeeple();
    }

    function chooseRiverEnd(tileId: string) {
        game.chooseNextTileChoice(tileId);
    }
</script>

<div class="game-play">
    <div class="game-header">
        <div>
            <p class="eyebrow">Carcassonne</p>
            <h1>Build your kingdom</h1>
        </div>
    </div>

    <div class="game-layout">
        <section class="board-section">
            <GameBoard
                placedTiles={game.placedTiles}
                players={game.players}
                meeplePlacementTile={game.pendingMeepleTile}
                {meeplePlacementFeatures}
                dragPosition={game.dragPosition}
                previewTile={game.nextTile}
                previewRotation={game.rotation}
                onPlace={(x, y) => game.placeNextTile(x, y)}
                onPlaceMeeple={placeMeeple}
            />
            {#if game.turnPhase === 'placing-meeple' && game.pendingMeepleTile}
                <button class="skip-button board-skip-button" onclick={skipMeeple}>
                    Skip meeple placement
                </button>
            {/if}
        </section>

        <aside class="game-sidebar">
            <section class="next-section">
                <h2>Next Tile</h2>
                {#if game.deckReady}
                    <p class="tiles-remaining" role="status">
                        <span>Tiles remaining</span>
                        <strong>{game.tileDeck.length}</strong>
                    </p>
                {/if}
                {#if game.turnPhase === 'placing-meeple' && game.pendingMeepleTile}
                    <img
                        class="tile-back"
                        src={game.pendingMeepleTile.tile.category === 'river'
                            ? '/other/River_Back.jpeg'
                            : '/other/Regular_Back.jpeg'}
                        alt={game.pendingMeepleTile.tile.category === 'river'
                            ? 'River tile back'
                            : 'Regular tile back'}
                    />
                    {#if meeplePlacementError}
                        <p class="meeple-error" role="status">{meeplePlacementError}</p>
                    {/if}
                {:else if game.nextTileChoice}
                    <p class="river-end-instruction">Choose which river-end design to use.</p>
                    <div class="river-end-options">
                        {#each game.nextTileChoice.choices as choice, index (choice.id)}
                            <button
                                type="button"
                                class="river-end-option"
                                class:selected={game.nextTile?.id === choice.id}
                                aria-label={`Choose river-end design ${index + 1}`}
                                aria-pressed={game.nextTile?.id === choice.id}
                                onclick={() => chooseRiverEnd(choice.id)}
                            >
                                <TileDisplay tile={choice} />
                                <span>Design {index + 1}</span>
                            </button>
                        {/each}
                    </div>
                    {#if game.nextTile}
                        <div
                            class="next-tile"
                            role="group"
                            class:dragging={game.dragPosition !== null}
                            onpointerdown={startDragging}
                        >
                            <TileDisplay tile={game.nextTile} rotation={game.rotation} />
                        </div>

                        <button class="rotate-button" onclick={() => game.rotateTile()}>
                            Rotate clockwise ↻
                        </button>
                    {/if}
                {:else if game.nextTile}
                    <div
                        class="next-tile"
                        role="group"
                        class:dragging={game.dragPosition !== null}
                        onpointerdown={startDragging}
                    >
                        <TileDisplay tile={game.nextTile} rotation={game.rotation} />
                    </div>

                    <button class="rotate-button" onclick={() => game.rotateTile()}>
                        Rotate clockwise ↻
                    </button>
                {:else if game.deckReady}
                    <p>No more tiles!</p>
                {/if}
                {#if game.gameOver}
                    <p role="status"><strong>Game over</strong></p>
                {/if}
            </section>

            <section class="players-section" aria-labelledby="players-heading">
                <header class="players-header">
                    <h2 id="players-heading">Players</h2>
                    <span class="player-total">{game.players.length}</span>
                </header>
                <ul>
                    {#each game.players as player, index}
                        <li
                            class:active={index === game.currentPlayerIndex}
                            aria-current={index === game.currentPlayerIndex ? 'true' : undefined}
                            style={`--player-color: ${player.color}`}
                        >
                            <div class="player-heading">
                                <span class="player-name">{player.name}</span>
                                <div class="player-heading-meta">
                                    {#if index === game.currentPlayerIndex}
                                        <span class="turn-label">
                                            <span class="turn-dot"></span>
                                            Playing
                                        </span>
                                    {/if}
                                    <span class="player-score">
                                        <span class="stat-value">{player.score}</span>
                                        <span class="stat-label">points</span>
                                    </span>
                                </div>
                            </div>
                            <div class="player-stats">
                                <div class="player-stat meeple-stat">
                                    <span class="stat-label">Meeples available</span>
                                    <div class="meeple-counts">
                                        {#each game.getAvailableMeepleCounts(player) as meepleCount}
                                            <span class="meeple-count">
                                                <strong>{meepleCount.count}</strong>
                                                <span>{meepleCount.type}</span>
                                            </span>
                                        {/each}
                                    </div>
                                </div>
                            </div>
                        </li>
                    {/each}
                </ul>
            </section>
        </aside>

        {#if game.dragPosition && game.nextTile}
            <div
                class="drag-preview"
                style={`
                left: ${game.dragPosition.x}px;
                top: ${game.dragPosition.y}px;
            `}
            >
                <TileDisplay tile={game.nextTile} rotation={game.rotation} />
            </div>
        {/if}
    </div>
</div>

<svelte:window
    onpointermove={moveDragging}
    onpointerup={() => game.stopDragging()}
    onpointercancel={() => game.stopDragging()}
/>

<style>
    .game-play {
        display: flex;
        height: calc(100svh - clamp(40px, 8vw, 96px));
        flex-direction: column;
    }

    .game-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
    }

    .eyebrow {
        margin: 0 0 10px;
        color: #e3bd70;
        font-size: 0.8rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
    }

    h1 {
        margin: 0;
        color: #f5eedb;
        font-family: Georgia, serif;
        font-size: clamp(1.8rem, 4vw, 2.7rem);
        font-weight: 500;
    }

    .game-layout {
        display: grid;
        min-height: 0;
        flex: 1;
        grid-template-columns: minmax(0, 1fr) 340px;
        gap: 24px;
        margin-top: 24px;
    }

    .board-section,
    .next-section,
    .players-section {
        border: 1px solid #405548;
        border-radius: 14px;
        background: #19261f;
        padding: 20px;
    }

    h2 {
        margin: 0 0 18px;
        color: #f1e8d1;
        font-size: 1.05rem;
    }

    .next-section h2 {
        color: #e3bd70;
        font-size: 1.2rem;
        font-weight: 700;
        text-align: center;
    }

    .tiles-remaining {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: -8px 0 14px;
        padding: 8px 10px;
        border: 1px solid #405548;
        border-radius: 8px;
        background: #111b16;
        color: #b9c6ba;
        font-size: 0.85rem;
    }

    .tiles-remaining strong {
        min-width: 28px;
        color: #f1e8d1;
        font-size: 1rem;
        text-align: right;
    }

    .board-section {
        position: relative;
        display: flex;
        min-height: 0;
        flex-direction: column;
        min-width: 0;
    }

    .skip-button.board-skip-button {
        position: absolute;
        z-index: 2;
        top: 84px;
        right: 40px;
        border-color: #405548;
        background: #19261f;
        color: #f1e8d1;
        font-weight: 700;
        box-shadow: 0 4px 12px rgb(0 0 0 / 35%);
    }

    .skip-button.board-skip-button:hover {
        border-color: #657b69;
        background: #1f3024;
    }

    .board-section :global(.board-panel) {
        display: flex;
        min-height: 0;
        flex: 1;
        flex-direction: column;
    }

    .board-section :global(.board-container) {
        height: auto;
        min-height: 0;
        flex: 1;
    }

    .game-sidebar {
        display: grid;
        align-content: start;
        gap: 18px;
    }

    .skip-button {
        min-height: 44px;
        padding: 8px 12px;
        border-radius: 8px;
        font: inherit;
        cursor: pointer;
        transition:
            border-color 150ms ease,
            background 150ms ease,
            transform 150ms ease;
    }

    .skip-button:focus-visible {
        outline: 2px solid #e3bd70;
        outline-offset: 2px;
    }

    .skip-button {
        border: 1px solid #405548;
        background: transparent;
        color: #b6c8ba;
    }

    .skip-button:hover {
        border-color: #657b69;
        background: #1f3024;
        color: #eef3ea;
    }

    .meeple-error {
        margin: 0 0 10px;
        color: #b6c8ba;
        font-size: 0.82rem;
        line-height: 1.45;
        text-align: center;
    }

    .meeple-error {
        color: #ffb8a8;
    }

    .next-tile {
        width: 220px;
        height: 220px;
        margin: 0 auto 12px;
        cursor: grab;
        touch-action: none;
    }

    .river-end-instruction {
        margin: 0 0 8px;
        color: #b6c8ba;
        font-size: 0.85rem;
        text-align: center;
    }

    .river-end-options {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 12px;
    }

    .river-end-option {
        display: grid;
        min-width: 0;
        grid-template-rows: minmax(0, 1fr) auto;
        gap: 4px;
        aspect-ratio: 1;
        border: 1px solid #405548;
        border-radius: 8px;
        background: #111b16;
        padding: 8px;
        color: #b6c8ba;
        cursor: pointer;
    }

    .river-end-option.selected,
    .river-end-option:hover,
    .river-end-option:focus-visible {
        border-color: #e3bd70;
        color: #f1e8d1;
    }

    .river-end-option:focus-visible {
        outline: 2px solid #e3bd70;
        outline-offset: 2px;
    }

    .tile-back {
        display: block;
        width: 220px;
        height: 220px;
        margin: 0 auto 12px;
        object-fit: contain;
    }

    .next-tile.dragging {
        cursor: grabbing;
    }

    .rotate-button {
        width: 100%;
        min-height: 42px;
        margin-top: 8px;
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #25372a;
        color: #e4ecdf;
        cursor: pointer;
    }

    .rotate-button:hover {
        background: #304632;
    }

    .players-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
    }

    .players-header h2 {
        margin: 0;
    }

    .player-total {
        display: grid;
        width: 26px;
        height: 26px;
        place-items: center;
        border: 1px solid #405548;
        border-radius: 50%;
        color: #b6c8ba;
        font-size: 0.78rem;
        font-weight: 500;
    }

    .players-section ul {
        display: grid;
        gap: 8px;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .players-section li {
        position: relative;
        display: grid;
        gap: 10px;
        border: 1px solid #34483b;
        border-left: 3px solid color-mix(in srgb, var(--player-color) 65%, #19261f);
        border-radius: 9px;
        background: #1d2b23;
        padding: 11px 12px;
    }

    .players-section li.active {
        border-color: #796841;
        border-left-color: color-mix(in srgb, var(--player-color) 65%, #19261f);
        background: #223128;
    }

    .player-heading {
        display: flex;
        min-width: 0;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }

    .player-heading-meta {
        display: flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 8px;
    }

    .player-score {
        display: inline-flex;
        align-items: baseline;
        gap: 5px;
    }

    .player-name {
        overflow: hidden;
        color: #e4ecdf;
        font-size: 0.9rem;
        font-weight: 600;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .player-stats {
        border-top: 1px solid #34483b;
        padding-top: 8px;
    }

    .player-stat {
        display: flex;
        align-items: baseline;
        gap: 6px;
    }

    .meeple-stat {
        align-items: flex-start;
        flex-direction: column;
        gap: 4px;
    }

    .meeple-counts {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 8px;
    }

    .meeple-count {
        display: inline-flex;
        gap: 4px;
        color: #b6c8ba;
        font-size: 0.72rem;
        text-transform: capitalize;
    }

    .meeple-count strong {
        color: #f1e8d1;
        font-variant-numeric: tabular-nums;
    }

    .stat-value {
        color: #f1e8d1;
        font-size: 1rem;
        font-variant-numeric: tabular-nums;
        font-weight: 600;
    }

    .stat-label {
        color: #9eafa2;
        font-size: 0.7rem;
    }

    .turn-label {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 5px;
        border-radius: 999px;
        background: rgba(227, 189, 112, 0.1);
        padding: 3px 7px;
        color: #e3bd70;
        font-size: 0.68rem;
        font-weight: 600;
    }

    .turn-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
        animation: turn-dot-pulse 3.2s ease-in-out infinite;
    }

    @keyframes turn-dot-pulse {
        0%,
        100% {
            opacity: 0.55;
            transform: scale(0.85);
        }

        50% {
            opacity: 1;
            transform: scale(1.15);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .turn-dot {
            animation: none;
        }
    }

    .drag-preview {
        position: fixed;
        z-index: 1000;
        width: 100px;
        height: 100px;
        transform: translate(-50%, -50%);
        pointer-events: none;
    }

    .drag-preview :global(.tile-button) {
        width: 100%;
        height: 100%;
        opacity: 0.85;
    }

    @media (max-width: 700px) {
        .game-play {
            height: auto;
            min-height: calc(100svh - clamp(40px, 8vw, 96px));
        }

        .game-layout {
            flex: initial;
            grid-template-columns: minmax(0, 1fr);
        }

        .board-section :global(.board-container) {
            height: min(600px, 65svh);
            min-height: 360px;
            flex: initial;
        }

        .game-header {
            align-items: flex-start;
        }

        .game-sidebar {
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        }
    }
</style>
