<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import PlayerCard from '#lib/components/game/PlayerCard.svelte';
    import GameBoard from '#lib/components/board/GameBoard.svelte';
    import PlayerControlPanel from '#lib/components/game/PlayerControlPanel.svelte';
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
    let showControlPanel = $state(true);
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

    function selectMeepleFeature(featureId: string) {
        selectedMeepleFeatureId = featureId;
        meeplePlacementError = '';
        showControlPanel = true;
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
                dragon={game.dragon}
                onPlace={placeNextTile}
                onSelectMeepleFeature={selectMeepleFeature}
            />
            <PlayerControlPanel
                {game}
                {tileCatalog}
                {meeplePlacementFeatures}
                {meeplePlacementOptions}
                {selectedMeepleFeatureId}
                {dragPosition}
                {meeplePlacementError}
                bind:showControls={showControlPanel}
                onStartDragging={startDragging}
                onStopDragging={stopDragging}
                onPlaceMeeple={placeMeeple}
                onSkipMeeple={skipMeeple}
            />
        </section>

        <aside class="game-sidebar">
            <section class="players-section" aria-labelledby="players-heading">
                <header class="players-header">
                    <h2 id="players-heading">Players</h2>
                    <div class="players-meta">
                        {#if game.deckReady}
                            <span class="tiles-remaining">
                                {game.tileDeck.length}
                                {game.tileDeck.length === 1 ? 'tile' : 'tiles'} left
                            </span>
                        {/if}
                        <span class="player-total">{game.players.length}</span>
                    </div>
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
        grid-template-columns: minmax(0, 1fr) clamp(280px, 24vw, 360px);
        gap: 24px;
        margin-top: 24px;
    }

    .board-section,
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

    .players-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
    }

    .players-header h2 {
        margin: 0;
    }

    .players-meta {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .tiles-remaining {
        color: #9eafa2;
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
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
        gap: 10px;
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
    }
</style>
