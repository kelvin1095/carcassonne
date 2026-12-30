<script lang="ts">
    let {
        playerName,
        turnAction,
        title,
        panelId,
        onHide,
    }: {
        playerName: string;
        turnAction:
            | 'draw-or-place-tile'
            | 'place-meeple'
            | 'resolve-score'
            | 'resolve-messenger'
            | 'waiting'
            | null;
        title?: string;
        panelId: string;
        onHide: () => void;
    } = $props();
</script>

<header class="control-header">
    <div class="phase-heading">
        <span class="player-indicator" aria-hidden="true"></span>
        <span class="heading-copy">
            <span class="active-player">{playerName}</span>
            {#if title}<span class="interrupt-title">{title}</span>{/if}
        </span>
    </div>
    <div class="header-actions">
        <button
            type="button"
            class="control-toggle"
            aria-expanded="true"
            aria-controls={panelId}
            onclick={onHide}
        >
            Hide
        </button>
    </div>
    {#if turnAction}
        <ol class="step-indicator" aria-label="Turn steps">
            <li class:active={turnAction === 'draw-or-place-tile'}>1. Place Tile</li>
            <li class:active={turnAction === 'place-meeple'}>2. Place Meeple</li>
            <li class:active={turnAction === 'resolve-score' || turnAction === 'resolve-messenger'}>
                3. Score
            </li>
        </ol>
    {/if}
</header>

<style>
    .control-header {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 10px 16px;
        border-bottom: 1px solid #405548;
        background: #1d2b23;
        padding: 14px 16px 12px;
    }
    .phase-heading,
    .header-actions {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 9px;
    }
    .header-actions {
        justify-content: flex-end;
    }
    .player-indicator {
        width: 13px;
        height: 13px;
        flex: 0 0 auto;
        border: 2px solid rgb(255 255 255 / 25%);
        border-radius: 50%;
        background: var(--player-color);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--player-color) 18%, transparent);
    }
    .heading-copy {
        display: grid;
        min-width: 0;
        gap: 2px;
    }
    .active-player,
    .interrupt-title {
        overflow: hidden;
        color: #f1e8d1;
        font-family: Georgia, serif;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .active-player {
        font-size: 0.95rem;
        font-weight: 700;
    }
    .interrupt-title {
        color: #e3bd70;
        font-size: 0.72rem;
    }
    .control-toggle {
        border: 1px solid color-mix(in srgb, var(--player-color) 55%, #657b69);
        border-radius: 8px;
        background: color-mix(in srgb, var(--player-color) 12%, #25372a);
        padding: 6px 10px;
        color: #f1e8d1;
        cursor: pointer;
        font: inherit;
        font-size: 0.78rem;
    }
    .control-toggle:hover {
        border-color: var(--player-color);
        background: color-mix(in srgb, var(--player-color) 20%, #25372a);
    }
    .step-indicator {
        display: grid;
        grid-column: 1 / -1;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        margin: 0;
        padding: 0;
        color: #76877a;
        font-size: 0.68rem;
        list-style: none;
        text-align: center;
    }
    .step-indicator li {
        border-bottom: 2px solid #34483b;
        padding-bottom: 5px;
    }
    .step-indicator li.active {
        border-color: var(--player-color);
        color: #f1e8d1;
        font-weight: 700;
    }
</style>
