<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    let {
        playerName,
        tileDefinition,
        rotation,
        kind,
        floorsAdded,
        onConfirm,
        onHide,
    }: {
        playerName: string;
        tileDefinition: TileDefinition | null;
        rotation: number;
        kind: 'foundation' | 'thief';
        floorsAdded: number;
        onConfirm: () => void;
        onHide: () => void;
    } = $props();

    const title = $derived(kind === 'foundation' ? 'Tower foundation' : 'Thief tile drawn');
    const effectText = $derived(
        kind === 'foundation'
            ? floorsAdded === 0
                ? 'No tower floor could be added.'
                : 'One tower floor was added.'
            : floorsAdded === 0
              ? 'No tower floors could be added.'
              : `${floorsAdded} tower floor${floorsAdded === 1 ? ' was' : 's were'} added.`,
    );
</script>

<header class="control-header">
    <div class="phase-heading">
        <span class="player-indicator" aria-hidden="true"></span>
        <span>
            <strong class="active-player">{playerName}</strong>
            <span class="interrupt-title">{title}</span>
        </span>
    </div>
    <button type="button" class="control-toggle" aria-expanded="true" onclick={onHide}>Hide</button>
</header>

<div class="control-body" id="player-control-content">
    <div class="confirmation" role="status">
        {#if tileDefinition}
            <div class="effect-tile">
                <TileDisplay tile={tileDefinition} {rotation} />
            </div>
        {/if}
        <div>
            <p class="body-title">{effectText}</p>
            <p class="body-muted">
                {kind === 'foundation'
                    ? floorsAdded > 0
                        ? 'The tower foundation received its automatic floor token.'
                        : 'No shared floor token was available for this foundation.'
                    : 'Every unoccupied tower received one floor where possible. Any watchmen now score and return to their players.'}
                {kind === 'foundation'
                    ? 'Continue to meeple placement.'
                    : 'Continue to place the drawn tile.'}
            </p>
        </div>
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="primary-action" onclick={onConfirm}>Continue</button>
</footer>

<style>
    .control-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        border-bottom: 1px solid #405548;
        background: #1d2b23;
        padding: 14px 16px;
    }
    .phase-heading {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 9px;
    }
    .phase-heading > span:last-child {
        display: grid;
        gap: 2px;
    }
    .player-indicator {
        width: 13px;
        height: 13px;
        flex: 0 0 auto;
        border: 2px solid rgb(255 255 255 / 25%);
        border-radius: 50%;
        background: var(--player-color);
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
    }
    .interrupt-title {
        color: #e3bd70;
        font-size: 0.72rem;
    }
    .control-toggle {
        border: 1px solid color-mix(in srgb, var(--player-color) 55%, #657b69);
        border-radius: 6px;
        background: color-mix(in srgb, var(--player-color) 12%, #25372a);
        padding: 6px 10px;
        color: #f1e8d1;
        cursor: pointer;
        font: inherit;
        font-size: 0.78rem;
    }
    .control-body {
        min-height: 0;
        overflow: auto;
        padding: 18px;
    }
    .confirmation {
        display: flex;
        height: 100%;
        align-items: center;
        justify-content: center;
        gap: 18px;
    }
    .effect-tile {
        width: 160px;
        height: 160px;
        flex: 0 0 auto;
    }
    .body-title {
        margin: 0;
        color: #f1e8d1;
        font-size: 0.9rem;
        font-weight: 700;
    }
    .body-muted {
        max-width: 360px;
        margin: 6px 0 0;
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
    }
    .control-footer {
        display: flex;
        height: 59px;
        align-items: center;
        justify-content: flex-end;
        border-top: 1px solid #405548;
        background: #17231c;
        padding: 10px 16px;
    }
    .primary-action {
        min-width: 190px;
        min-height: 38px;
        border: 1px solid #d6c179;
        border-radius: 7px;
        background: #d6c179;
        padding: 8px 12px;
        color: #172016;
        cursor: pointer;
        font: inherit;
        font-size: 0.8rem;
        font-weight: 700;
    }
    @media (max-width: 520px) {
        .primary-action {
            width: 100%;
        }
    }
</style>
