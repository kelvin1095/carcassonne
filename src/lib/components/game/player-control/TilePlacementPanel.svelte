<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import type { Snippet } from 'svelte';
    import ControlPanelHeader from './ControlPanelHeader.svelte';

    let {
        game,
        playerName,
        tileActions,
        dragPosition,
        onStartDragging,
        onHide,
    }: {
        game: GameState;
        playerName: string;
        tileActions?: Snippet;
        dragPosition: { x: number; y: number } | null;
        onStartDragging: (event: PointerEvent) => void;
        onHide: () => void;
    } = $props();
</script>

<ControlPanelHeader {playerName} turnAction="draw-or-place-tile" {onHide} />

<div class="control-body" id="player-control-content">
    {#if game.nextTileChoice}
        <div class="river-end-layout">
            <div class="choice-copy">
                <p class="body-title">Choose a river-end design</p>
                <p class="body-muted">Pick the design that best continues the river.</p>
            </div>
            <div class="river-end-options">
                {#each game.nextTileChoice.choices as choice, index (choice.id)}
                    <button
                        type="button"
                        class="river-end-option"
                        class:selected={game.nextTile?.id === choice.id}
                        aria-label={`Choose river-end design ${index + 1}`}
                        aria-pressed={game.nextTile?.id === choice.id}
                        onclick={() => game.chooseNextTileChoice(choice.id)}
                    >
                        <TileDisplay tile={choice} />
                        <span>Design {index + 1}</span>
                    </button>
                {/each}
            </div>
        </div>
    {:else if game.nextTile}
        <div class="tile-layout">
            <div
                class="next-tile"
                role="group"
                class:dragging={dragPosition !== null}
                onpointerdown={onStartDragging}
            >
                <TileDisplay tile={game.nextTile} rotation={game.rotation} />
            </div>
            <div class="tile-actions">
                {#if game.builderDoubleTurnActive}
                    <p class="builder-turn-status" role="status">
                        {playerName} is placing the second tile of their builder double turn.
                    </p>
                {/if}
                {#if tileActions}
                    {@render tileActions()}
                {/if}
                <div class="rotate-controls">
                    <button
                        type="button"
                        class="rotate-button"
                        onclick={() => game.rotateTile('anticlockwise')}
                    >
                        <kbd>Q</kbd>
                        <span class="rotate-icon" aria-hidden="true">↺</span>
                        <span>Rotate left</span>
                    </button>
                    <button type="button" class="rotate-button" onclick={() => game.rotateTile()}>
                        <kbd>E</kbd>
                        <span class="rotate-icon" aria-hidden="true">↻</span>
                        <span>Rotate right</span>
                    </button>
                </div>
                <p class="tile-instruction">
                    Drag the tile to a highlighted board space. Press Q or E to rotate.
                </p>
            </div>
        </div>
    {/if}
</div>

<footer class="control-footer">
    <span class="footer-hint">
        {game.nextTileChoice && !game.nextTile
            ? 'Choose one river-end design to continue.'
            : 'Drag the preview onto a valid board space to continue.'}
    </span>
</footer>

<style>
    .control-body {
        min-height: 0;
        overflow: auto;
        padding: 18px;
    }
    .tile-layout {
        display: grid;
        height: 100%;
        grid-template-columns: 180px minmax(0, 1fr);
        gap: 18px;
        align-items: center;
    }
    .next-tile {
        aspect-ratio: 1;
        cursor: grab;
        touch-action: none;
    }
    .next-tile.dragging {
        cursor: grabbing;
    }
    .tile-actions {
        display: grid;
        min-width: 0;
        gap: 12px;
    }
    .body-title {
        margin: 0;
        color: #f1e8d1;
        font-size: 0.9rem;
        font-weight: 700;
    }
    .body-muted,
    .tile-instruction,
    .builder-turn-status,
    .footer-hint {
        margin: 0;
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
    }
    .choice-copy {
        display: grid;
        gap: 3px;
    }
    .rotate-controls {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }
    .rotate-button {
        position: relative;
        display: grid;
        min-height: 84px;
        place-content: center;
        gap: 3px;
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #25372a;
        color: #e4ecdf;
        cursor: pointer;
        font-size: 0.78rem;
    }
    .rotate-button:hover,
    .rotate-button:focus-visible {
        border-color: #e3bd70;
        background: #304632;
    }
    .rotate-icon {
        color: #e3bd70;
        font-size: 1.8rem;
        line-height: 1;
    }
    kbd {
        position: absolute;
        top: 6px;
        right: 7px;
        border: 1px solid #657b69;
        border-radius: 4px;
        background: #17251d;
        padding: 1px 4px;
        color: #b6c8ba;
        font-family: inherit;
        font-size: 0.62rem;
    }
    .builder-turn-status {
        border-left: 3px solid #e3bd70;
        border-radius: 4px;
        background: rgb(227 189 112 / 8%);
        padding: 8px 10px;
    }
    .river-end-layout {
        display: grid;
        height: 100%;
        grid-template-columns: minmax(120px, 0.7fr) minmax(0, 1.3fr);
        align-items: center;
        gap: 18px;
    }
    .river-end-options {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 120px));
        justify-content: end;
        gap: 8px;
    }
    .river-end-option {
        display: grid;
        min-width: 0;
        grid-template-rows: minmax(0, 1fr) auto;
        gap: 4px;
        border: 1px solid #405548;
        border-radius: 8px;
        background: #111b16;
        padding: 7px;
        color: #b6c8ba;
        cursor: pointer;
        font-size: 0.7rem;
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
    .control-footer {
        display: flex;
        height: 59px;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        border-top: 1px solid #405548;
        background: #17231c;
        padding: 10px 16px;
    }
    .control-footer .footer-hint {
        margin-right: auto;
    }
    @media (max-width: 700px) {
        .tile-layout {
            grid-template-columns: 128px minmax(0, 1fr);
            gap: 12px;
        }
    }
    @media (max-width: 520px) {
        .tile-layout {
            grid-template-columns: 1fr;
        }
        .next-tile {
            width: 128px;
            justify-self: center;
        }
    }
</style>
