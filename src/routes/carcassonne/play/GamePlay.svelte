<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import PlayerCard from '#lib/components/game/PlayerCard.svelte';
    import GameBoard from '#lib/components/board/GameBoard.svelte';
    import PlayerControlPanel from '#lib/components/game/player-control/PlayerControlPanel.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import type { Snippet } from 'svelte';
    import type { MeepleType } from '#lib/types/meeple.ts';
    import {
        getMeeplePlacementTargetKey,
        isTileChoiceDefinition,
        type MeeplePlacementTarget,
    } from '#lib/types/tiles.ts';

    type Props = {
        game: GameState;
        title?: string;
        tileActions?: Snippet;
    };

    let { game, tileActions }: Props = $props();
    let meeplePlacementError = $state('');
    let showControlPanel = $state(true);
    let selectedMeepleTargetKey = $state<string | null>(null);
    let dragPosition = $state<{ x: number; y: number } | null>(null);
    const meeplePlacementChoices = $derived(game.getMeeplePlacementChoices());
    const meeplePlacementTargets = $derived(meeplePlacementChoices.map(({ target }) => target));
    const meeplePlacementOptions = $derived(
        new Map(
            meeplePlacementChoices.map(({ target, options }) => [
                getMeeplePlacementTargetKey(target),
                options,
            ]),
        ),
    );
    const riverTilesRemaining = $derived(
        game.tileDeck.filter((entry) =>
            isTileChoiceDefinition(entry)
                ? entry.choices.some(({ category }) => category === 'river')
                : entry.category === 'river',
        ).length,
    );
    const towerTilesRemaining = $derived(
        game.towerTileDeck.length +
            game.tileDeck.filter((entry) =>
                isTileChoiceDefinition(entry) ? false : entry.category === 'tower',
            ).length,
    );
    const normalTilesRemaining = $derived(
        game.tileDeck.length -
            riverTilesRemaining -
            game.tileDeck.filter((entry) =>
                isTileChoiceDefinition(entry) ? false : entry.category === 'tower',
            ).length,
    );
    const totalTilesRemaining = $derived(
        riverTilesRemaining + towerTilesRemaining + normalTilesRemaining,
    );
    const turnAction = $derived(game.turnAction);
    const pendingPigDecision = $derived(
        turnAction.type === 'resolve-pig'
            ? (game.pendingPigDecisions.find(
                  ({ pigMeepleId }) => pigMeepleId === turnAction.decisionId,
              ) ?? null)
            : null,
    );
    const pendingPigPlayer = $derived(
        pendingPigDecision
            ? game.players.find(({ id }) => id === pendingPigDecision.playerId)
            : null,
    );
    const pendingMessengerDecision = $derived(
        turnAction.type === 'resolve-messenger'
            ? (game.pendingMessengerDecisions.find(
                  ({ messengerMeepleId }) => messengerMeepleId === turnAction.messengerMeepleId,
              ) ?? null)
            : null,
    );
    const pendingMessengerPlayer = $derived(
        pendingMessengerDecision
            ? (game.players.find(({ id }) => id === pendingMessengerDecision.playerId) ?? null)
            : null,
    );
    const activeControlPlayer = $derived(
        turnAction.type === 'resolve-pig'
            ? pendingPigPlayer
            : turnAction.type === 'resolve-messenger'
              ? pendingMessengerPlayer
              : game.currentPlayer,
    );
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
    function placeMeeple(target: MeeplePlacementTarget, meepleTypes: MeepleType[]): boolean {
        const placed = game.placeMeeple(target, meepleTypes);
        if (placed) selectedMeepleTargetKey = null;
        meeplePlacementError = placed
            ? ''
            : "Couldn't place those meeples there. The feature or meeple type may be unavailable, or you may not have enough meeples left.";
        return placed;
    }

    /** Clears any placement error and finishes the meeple phase without placing. */
    function skipMeeple() {
        meeplePlacementError = '';
        selectedMeepleTargetKey = null;
        game.skipMeeple();
    }

    function selectMeepleTarget(target: MeeplePlacementTarget) {
        selectedMeepleTargetKey = getMeeplePlacementTargetKey(target);
        meeplePlacementError = '';
        showControlPanel = true;
    }
</script>

{#snippet boardOverlay()}
    <PlayerControlPanel
        {game}
        {tileActions}
        {meeplePlacementTargets}
        {meeplePlacementOptions}
        {selectedMeepleTargetKey}
        {dragPosition}
        {meeplePlacementError}
        bind:showControlPanel
        onStartDragging={startDragging}
        onPlaceMeeple={placeMeeple}
        onSkipMeeple={skipMeeple}
    />
{/snippet}

<div class="game-play">
    <div class="game-layout">
        <section class="board-section">
            <p class="eyebrow">Carcassonne</p>
            <GameBoard
                placedTiles={game.getDisplayPlacedTiles()}
                players={game.players}
                scoringMeepleIds={turnAction.type === 'resolve-score'
                    ? new Set(game.activeScoreEvent?.returnedMeepleIds ?? [])
                    : new Set()}
                meeplePlacementTile={turnAction.type === 'place-meeple'
                    ? game.pendingMeepleTile
                    : null}
                {meeplePlacementTargets}
                {selectedMeepleTargetKey}
                {dragPosition}
                previewTileDefinition={turnAction.type === 'draw-or-place-tile'
                    ? game.nextTile
                    : null}
                previewRotation={game.rotation}
                dragon={game.dragon}
                fairyMeepleId={game.fairyMeepleId}
                towers={game.towers}
                onPlace={placeNextTile}
                onSelectMeepleTarget={selectMeepleTarget}
                overlay={boardOverlay}
            />
        </section>

        <aside class="game-sidebar">
            {#if game.deckReady}
                <section
                    class="game-info-section players-section"
                    aria-labelledby="game-info-heading"
                >
                    <header class="game-info-header">
                        <h2 id="game-info-heading">Game info</h2>
                        <span class="tiles-remaining">
                            <strong>{totalTilesRemaining}</strong> total remaining
                        </span>
                    </header>
                    <div class="tile-counts" aria-label="Tiles remaining by category">
                        <span>
                            <strong>{riverTilesRemaining}</strong>
                            {riverTilesRemaining === 1 ? 'river tile' : 'river tiles'}
                        </span>
                        <span>
                            <strong>{towerTilesRemaining}</strong>
                            {towerTilesRemaining === 1 ? 'tower tile' : 'tower tiles'}
                        </span>
                        <span>
                            <strong>{normalTilesRemaining}</strong>
                            {normalTilesRemaining === 1 ? 'normal tile' : 'normal tiles'}
                        </span>
                    </div>
                    {#if game.playArea.stolenTile}
                        <div class="stolen-tile" aria-label="Thieves have stolen a tile">
                            <div class="stolen-tile-description">
                                <strong>The thieves have stolen a tile</strong>
                                <span>
                                    Each remaining Watchman scores {game.endGameWatchmanPoints} points.
                                </span>
                            </div>
                            <div class="stolen-tile-image">
                                <TileDisplay tile={game.playArea.stolenTile} />
                            </div>
                        </div>
                    {/if}
                </section>
            {/if}
            <section class="players-section">
                <ul>
                    {#each game.players as player, index}
                        <PlayerCard
                            {player}
                            active={activeControlPlayer?.id === player.id ||
                                (!activeControlPlayer && index === game.currentPlayerIndex)}
                            meepleCounts={game.getAvailableMeepleCounts(player)}
                            showGoods={game.selectedExpansionIds.includes('traders-and-builders')}
                            showTownHall={game.selectedExpansionIds.includes(
                                'messengers-and-mayors',
                            )}
                            holdsDragon={game.playArea.dragon.type === 'held-by-player' &&
                                game.playArea.dragon.playerId === player.id}
                        />
                    {/each}
                </ul>
            </section>
        </aside>

        {#if dragPosition && turnAction.type === 'draw-or-place-tile' && game.nextTile}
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

    .eyebrow {
        margin: 0 0 8px;
        padding-bottom: 8px;
        color: #e3bd70;
        font-size: 0.8rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
    }

    .game-layout {
        display: grid;
        min-height: 0;
        flex: 1;
        grid-template-columns: minmax(0, 1fr) clamp(280px, 24vw, 360px);
        gap: 24px;
    }

    .board-section,
    .game-info-section,
    .players-section {
        border: 1px solid #405548;
        border-radius: 12px;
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

    .board-section :global(.board-canvas) {
        height: auto;
        min-height: 0;
        flex: 1;
    }

    .game-sidebar {
        display: grid;
        align-content: start;
        gap: 18px;
    }

    .game-info-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }

    .game-info-header h2 {
        margin: 0;
    }

    .tiles-remaining {
        color: #9eafa2;
        font-size: 0.78rem;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .tiles-remaining strong {
        color: #f1e8d1;
        font-size: 1rem;
    }

    .tile-counts {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        margin-top: 14px;
        border-top: 1px solid #34483b;
        padding-top: 12px;
        color: #9eafa2;
        font-size: 0.72rem;
    }

    .tile-counts span {
        display: grid;
        gap: 2px;
        text-align: center;
    }

    .tile-counts strong {
        color: #f1e8d1;
        font-size: 0.9rem;
        font-variant-numeric: tabular-nums;
    }

    .stolen-tile {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 64px;
        align-items: center;
        gap: 12px;
        margin-top: 14px;
        border-top: 1px solid #34483b;
        padding-top: 12px;
    }

    .stolen-tile-description {
        display: grid;
        gap: 4px;
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
    }

    .stolen-tile-description strong {
        color: #f1e8d1;
        font-size: 0.82rem;
    }

    .stolen-tile-image {
        width: 64px;
        height: 64px;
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

        .board-section :global(.board-canvas) {
            height: min(600px, 65svh);
            min-height: 360px;
            flex: initial;
        }

        .game-sidebar {
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        }
    }
</style>
