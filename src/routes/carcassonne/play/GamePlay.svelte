<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import PlayerCard from '#lib/components/game/PlayerCard.svelte';
    import GameBoard from '#lib/components/board/GameBoard.svelte';
    import MeeplePlacementPanel from '#lib/components/board/MeeplePlacementPanel.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import { getTileFeatures } from '#lib/game/placement.ts';
    import type { MeepleType } from '#lib/types/meeple.ts';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    type Props = {
        game: GameState;
        tileCatalog?: { name: string; tiles: TileDefinition[] }[];
    };

    let { game, tileCatalog = [] }: Props = $props();
    let meeplePlacementError = $state('');
    let showNextTile = $state(true);
    let selectedMeepleFeatureId = $state<string | null>(null);
    let dragPosition = $state<{ x: number; y: number } | null>(null);
    const meeplePlacementFeatures = $derived(
        game.turnPhase === 'placing-meeple' && game.pendingMeepleTile
            ? getTileFeatures(game.pendingMeepleTile.tile).filter(
                  ({ id, anchor }) => anchor && game.canPlaceMeepleOnPendingTile(id),
              )
            : [],
    );
    const meeplePlacementOptions = $derived.by(
        () =>
            new Map(
                meeplePlacementFeatures.map((feature) => [
                    feature.id,
                    game.getMeeplePlacementOptions(feature.id),
                ]),
            ),
    );
    const pendingPigDecision = $derived(game.pendingPigDecisions[0] ?? null);
    const pendingPigPlayer = $derived(
        pendingPigDecision
            ? game.players.find(({ id }) => id === pendingPigDecision.playerId)
            : null,
    );
    const controlPlayer = $derived(
        game.turnPhase === 'resolving-pigs' ? pendingPigPlayer : game.currentPlayer,
    );
    const pendingBuilderPlayer = $derived(
        game.pendingBuilderTurn
            ? game.players.find(({ id }) => id === game.pendingBuilderTurn?.playerId)
            : null,
    );
    const isScoringLab = $derived(tileCatalog.length > 0);

    /** Starts dragging the next tile from the user's pointer position. */
    function startDragging(event: PointerEvent) {
        event.preventDefault();
        if (event.button === 0) dragPosition = { x: event.clientX, y: event.clientY };
    }

    /** Updates the fixed-position preview while the pointer moves. */
    function moveDragging(event: PointerEvent) {
        if (dragPosition) dragPosition = { x: event.clientX, y: event.clientY };
    }

    function stopDragging() {
        dragPosition = null;
    }

    function placeNextTile(x: number, y: number) {
        stopDragging();
        return game.placeNextTile(x, y);
    }

    /** Attempts to place the current player's meeple and records a useful UI error. */
    function placeMeeple(featureId: string, meepleTypes: MeepleType[]): boolean {
        const placed = game.placeMeeple(featureId, meepleTypes);
        if (placed) selectedMeepleFeatureId = null;
        meeplePlacementError = placed
            ? ''
            : "Couldn't place those meeples there. The feature or meeple type may be unavailable, or you may not have enough meeples left.";
        return placed;
    }

    /** Clears any placement error and finishes the meeple phase without placing. */
    function skipMeeple() {
        meeplePlacementError = '';
        selectedMeepleFeatureId = null;
        game.skipMeeple();
    }

    /** Resolves whether the farmer attached to the current pig returns to supply. */
    function resolvePigDecision(returnFarmer: boolean) {
        game.resolvePigDecision(returnFarmer);
    }

    function selectMeepleFeature(featureId: string) {
        selectedMeepleFeatureId = featureId;
        meeplePlacementError = '';
        showNextTile = true;
    }

    /** Selects a river-end design for the next tile choice. */
    function chooseRiverEnd(tileId: string) {
        game.chooseNextTileChoice(tileId);
    }

    /** Selects the repeatable tile offered by the scoring lab. */
    function selectNextTile(event: Event) {
        stopDragging();
        const tileId = (event.currentTarget as HTMLSelectElement).value;
        const tile = tileCatalog.flatMap(({ tiles }) => tiles).find(({ id }) => id === tileId);
        if (tile) game.selectNextTile(tile);
    }
</script>

<div class="game-play">
    <div class="game-header">
        <div>
            <p class="eyebrow">Carcassonne</p>
            <h1>{isScoringLab ? 'Scoring lab' : 'Build your kingdom'}</h1>
        </div>
    </div>

    <div class="game-layout">
        <section class="board-section">
            <GameBoard
                placedTiles={game.placedTiles}
                players={game.players}
                meeplePlacementTile={game.turnPhase === 'placing-meeple'
                    ? game.pendingMeepleTile
                    : null}
                {meeplePlacementFeatures}
                {selectedMeepleFeatureId}
                {dragPosition}
                previewTile={game.nextTile}
                previewRotation={game.rotation}
                onPlace={placeNextTile}
                onSelectMeepleFeature={selectMeepleFeature}
            />
            <section
                class="next-section"
                class:collapsed={!showNextTile}
                aria-label="Game controls"
            >
                <header class="next-header">
                    <h2 hidden={!showNextTile}>
                        {game.turnPhase === 'placing-meeple'
                            ? 'Meeple placement'
                            : game.turnPhase === 'resolving-pigs'
                              ? 'Pig scoring'
                              : 'Next Tile'}{controlPlayer ? ` — ${controlPlayer.name}` : ''}
                    </h2>
                    <button
                        type="button"
                        class="next-toggle"
                        aria-expanded={showNextTile}
                        aria-controls="next-tile-content"
                        onclick={() => (showNextTile = !showNextTile)}
                    >
                        {showNextTile ? 'Hide' : 'Show game controls'}
                    </button>
                </header>
                <div class="next-content" id="next-tile-content" hidden={!showNextTile}>
                    {#if game.turnPhase === 'placing-tile' && game.nextTile}
                        <div
                            class="next-tile"
                            role="group"
                            class:dragging={dragPosition !== null}
                            onpointerdown={startDragging}
                        >
                            <TileDisplay tile={game.nextTile} rotation={game.rotation} />
                        </div>
                    {/if}
                    <div class="next-details">
                        {#if game.pendingBuilderTurn}
                            <p class="builder-turn-status" role="status">
                                Builder moved next to the deck. {pendingBuilderPlayer?.name ??
                                    'The player'}
                                will take another turn.
                            </p>
                        {:else if game.builderBonusTurnActive}
                            <p class="builder-turn-status" role="status">
                                {controlPlayer?.name ?? 'The player'} is taking their builder bonus turn.
                            </p>
                        {/if}
                        {#if isScoringLab}
                            <label class="tile-picker">
                                <span>Next tile</span>
                                <select
                                    value={game.nextTile?.id ?? ''}
                                    disabled={game.turnPhase !== 'placing-tile'}
                                    onchange={selectNextTile}
                                >
                                    {#each tileCatalog as group}
                                        <optgroup label={group.name}>
                                            {#each group.tiles as tile (tile.id)}
                                                <option value={tile.id}>{tile.id}</option>
                                            {/each}
                                        </optgroup>
                                    {/each}
                                </select>
                            </label>
                        {:else if game.deckReady}
                            <p class="tiles-remaining" role="status">
                                Tiles remaining: <strong>{game.tileDeck.length}</strong>
                            </p>
                        {/if}
                        {#if game.turnPhase === 'placing-meeple' && game.pendingMeepleTile}
                            <MeeplePlacementPanel
                                features={meeplePlacementFeatures}
                                options={meeplePlacementOptions}
                                playerColor={game.currentPlayer?.color}
                                selectedFeatureId={selectedMeepleFeatureId}
                                onPlace={placeMeeple}
                                onSkip={skipMeeple}
                            />
                            {#if meeplePlacementError}
                                <p class="meeple-error" role="status">{meeplePlacementError}</p>
                            {/if}
                        {:else if game.turnPhase === 'resolving-pigs' && pendingPigDecision}
                            <div
                                class="pig-resolution"
                                role="group"
                                aria-label="Pig scoring choice"
                            >
                                <p>
                                    {pendingPigPlayer?.name ?? 'Player'} scores
                                    <strong>{pendingPigDecision.points}</strong> points from their pig.
                                </p>
                                <p>Return the attached farmer meeple to supply?</p>
                                <div class="pig-resolution-buttons">
                                    <button type="button" onclick={() => resolvePigDecision(false)}>
                                        Keep farmer
                                    </button>
                                    <button type="button" onclick={() => resolvePigDecision(true)}>
                                        Return farmer
                                    </button>
                                </div>
                            </div>
                        {:else if game.nextTileChoice}
                            <p class="river-end-instruction">
                                Choose which river-end design to use.
                            </p>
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
                        {/if}
                        {#if game.turnPhase === 'placing-tile' && game.nextTile}
                            <div class="rotate-controls">
                                <button
                                    class="rotate-button"
                                    onclick={() => game.rotateTile('anticlockwise')}
                                >
                                    <span class="rotate-icon" aria-hidden="true">↺</span>
                                    <span>Rotate anticlockwise</span>
                                </button>
                                <button class="rotate-button" onclick={() => game.rotateTile()}>
                                    <span class="rotate-icon" aria-hidden="true">↻</span>
                                    <span>Rotate clockwise</span>
                                </button>
                            </div>
                            <p class="tile-instruction">
                                Drag the tile onto the board to place it.
                            </p>
                        {:else if game.deckReady && game.turnPhase === 'placing-tile' && !game.nextTileChoice}
                            <p>No more tiles!</p>
                        {/if}
                        {#if game.gameOver}
                            <p role="status"><strong>Game over</strong></p>
                        {/if}
                    </div>
                </div>
            </section>
        </section>

        <aside class="game-sidebar">
            <section class="players-section" aria-labelledby="players-heading">
                <header class="players-header">
                    <h2 id="players-heading">Players</h2>
                    <span class="player-total">{game.players.length}</span>
                </header>
                <ul>
                    {#each game.players as player, index}
                        <PlayerCard
                            {player}
                            active={controlPlayer?.id === player.id ||
                                (!controlPlayer && index === game.currentPlayerIndex)}
                            meepleCounts={game.getAvailableMeepleCounts(player)}
                            showGoods={game.selectedExpansions.includes('traders-and-builders')}
                        />
                    {/each}
                </ul>
            </section>
        </aside>

        {#if dragPosition && game.nextTile}
            <div
                class="drag-preview"
                style={`
                left: ${dragPosition.x}px;
                top: ${dragPosition.y}px;
            `}
            >
                <TileDisplay tile={game.nextTile} rotation={game.rotation} />
            </div>
        {/if}
    </div>
</div>

<svelte:window
    onpointermove={moveDragging}
    onpointerup={stopDragging}
    onpointercancel={stopDragging}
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
        flex: 1;
        margin: 0;
        color: #e3bd70;
        font-family: Georgia, serif;
        font-size: 1rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-align: center;
        text-transform: uppercase;
    }

    .next-section {
        position: absolute;
        z-index: 4;
        bottom: 32px;
        left: 32px;
        box-sizing: border-box;
        width: min(640px, calc(100% - 64px));
        height: 380px;
        max-height: calc(100% - 100px);
        overflow: auto;
        border-color: #9c8953;
        background: #19261f;
        box-shadow: 0 8px 24px rgb(0 0 0 / 35%);
    }

    .next-content {
        display: flex;
        align-items: flex-start;
        gap: 16px;
    }

    .next-section.collapsed {
        width: auto;
        height: auto;
        padding: 8px;
    }

    .next-header {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .next-section:not(.collapsed) .next-header {
        margin-bottom: 18px;
    }

    .next-toggle {
        border: 1px solid #657b69;
        border-radius: 6px;
        background: #25372a;
        padding: 6px 10px;
        color: #e4ecdf;
        cursor: pointer;
    }

    .next-toggle:hover {
        background: #304632;
    }

    .next-content[hidden] {
        display: none;
    }

    .next-details {
        min-width: 0;
        flex: 1;
    }

    .tiles-remaining {
        margin: 0 0 12px;
        color: #b9c6ba;
        font-size: 0.85rem;
    }

    .tiles-remaining strong {
        color: #f1e8d1;
    }

    .tile-picker {
        display: grid;
        gap: 6px;
        margin-bottom: 14px;
        color: #b9c6ba;
        font-size: 0.82rem;
    }

    .tile-picker select {
        width: 100%;
        border: 1px solid #657b69;
        border-radius: 6px;
        background: #25372a;
        padding: 9px 10px;
        color: #e4ecdf;
    }

    .tile-picker select:disabled {
        cursor: not-allowed;
        opacity: 0.6;
    }

    .board-section {
        position: relative;
        display: flex;
        min-height: 0;
        flex-direction: column;
        min-width: 0;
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

    .meeple-error {
        margin: 0 0 10px;
        color: #ffb8a8;
        font-size: 0.82rem;
        line-height: 1.45;
        text-align: center;
    }

    .pig-resolution {
        display: grid;
        gap: 10px;
        color: #b6c8ba;
        text-align: center;
    }

    .pig-resolution p {
        margin: 0;
    }

    .pig-resolution strong {
        color: #f1e8d1;
    }

    .pig-resolution-buttons {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }

    .pig-resolution-buttons button {
        min-height: 42px;
        border: 1px solid #657b69;
        border-radius: 6px;
        background: #25372a;
        padding: 8px;
        color: #e4ecdf;
        cursor: pointer;
    }

    .pig-resolution-buttons button:hover,
    .pig-resolution-buttons button:focus-visible {
        border-color: #e3bd70;
    }

    .next-tile {
        width: min(45%, 220px);
        aspect-ratio: 1;
        flex: none;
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

    .next-tile.dragging {
        cursor: grabbing;
    }

    .rotate-controls {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }

    .rotate-button {
        display: grid;
        width: 100%;
        min-height: 88px;
        place-content: center;
        gap: 6px;
        overflow-wrap: anywhere;
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #25372a;
        padding: 8px;
        color: #e4ecdf;
        cursor: pointer;
        font-size: 0.8rem;
    }

    .rotate-icon {
        color: #e3bd70;
        font-size: 2rem;
        line-height: 1;
    }

    .rotate-button:hover {
        background: #304632;
    }

    .tile-instruction {
        margin: 12px 0 0;
        color: #b6c8ba;
        font-size: 0.85rem;
        line-height: 1.45;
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

        .next-section {
            bottom: 28px;
            left: 28px;
            width: min(640px, calc(100% - 56px));
            padding: 12px;
        }
    }
</style>
