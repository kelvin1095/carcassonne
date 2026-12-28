<script lang="ts">
    import type { FairyPlacementTarget } from '#lib/types/game.ts';

    let {
        playerName,
        targets,
        onPlace,
        onSkip,
        onHide,
    }: {
        playerName: string;
        targets: FairyPlacementTarget[];
        onPlace: (meepleId: string) => void;
        onSkip: () => void;
        onHide: () => void;
    } = $props();

    let selectedMeepleId = $state<string | null>(null);

    $effect(() => {
        if (!selectedMeepleId || !targets.some(({ meepleId }) => meepleId === selectedMeepleId)) {
            selectedMeepleId = targets[0]?.meepleId ?? null;
        }
    });
</script>

<header class="control-header">
    <div>
        <strong>{playerName}</strong>
        <span>Fairy placement</span>
    </div>
    <button type="button" onclick={onHide}>Hide</button>
</header>

<div class="control-body">
    <div class="choice-copy">
        <img src="/meeple/fairy.svg" alt="" aria-hidden="true" />
        <div>
            <p class="body-title">Choose a meeple for the fairy</p>
            <p class="body-muted">
                The fairy may move from another meeple. It protects this meeple during a dragon
                sweep and awards 3 points when its feature is scored.
            </p>
        </div>
    </div>
    <div class="targets" role="radiogroup" aria-label="Choose fairy meeple">
        {#each targets as target (target.meepleId)}
            <button
                type="button"
                role="radio"
                aria-checked={selectedMeepleId === target.meepleId}
                class:selected={selectedMeepleId === target.meepleId}
                onclick={() => (selectedMeepleId = target.meepleId)}
            >
                <span
                    class="meeple-icon"
                    class:large={target.type === 'large'}
                    aria-hidden="true"
                    style={`--meeple-mask: url('/meeple/${target.type === 'regular' || target.type === 'large' ? 'meeple' : target.type}.svg')`}
                ></span>
                <span>
                    <strong>{target.type}</strong>
                    <small>{target.featureId} at {target.tileX}, {target.tileY}</small>
                </span>
            </button>
        {/each}
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="secondary" onclick={onSkip}>Do not move fairy</button>
    <button
        type="button"
        class="primary"
        disabled={!selectedMeepleId}
        onclick={() => selectedMeepleId && onPlace(selectedMeepleId)}
    >
        Place fairy
    </button>
</footer>

<style>
    .control-header,
    .control-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: #1d2b23;
        padding: 14px 16px;
    }
    .control-header {
        border-bottom: 1px solid #405548;
    }
    .control-header > div {
        display: grid;
        gap: 2px;
        color: #f1e8d1;
    }
    .control-header span,
    .body-muted,
    small {
        color: #b6c8ba;
        font-size: 0.75rem;
    }
    .control-header button {
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #25372a;
        padding: 6px 10px;
        color: #f1e8d1;
        cursor: pointer;
    }
    .control-body {
        display: grid;
        min-height: 0;
        overflow: auto;
        gap: 14px;
        padding: 18px;
    }
    .choice-copy {
        display: flex;
        align-items: center;
        gap: 14px;
    }
    .choice-copy img {
        width: 70px;
        height: 70px;
        object-fit: contain;
    }
    .body-title,
    .body-muted {
        margin: 0;
    }
    .body-title {
        color: #f1e8d1;
        font-weight: 700;
    }
    .targets {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 7px;
    }
    .targets button {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 7px;
        border: 1px solid #4b6755;
        border-radius: 8px;
        background: #25382c;
        padding: 7px;
        color: #e4ecdf;
        cursor: pointer;
        text-align: left;
    }
    .targets button.selected {
        border-color: #e3bd70;
        background: #594924;
    }
    .targets button > span:last-child {
        display: grid;
        min-width: 0;
        gap: 2px;
    }
    .targets strong,
    .targets small {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .meeple-icon {
        width: 22px;
        height: 25px;
        flex: 0 0 auto;
        background: var(--player-color);
        mask: var(--meeple-mask) center / contain no-repeat;
    }
    .meeple-icon.large {
        width: 25px;
        height: 28px;
    }
    .control-footer {
        border-top: 1px solid #405548;
    }
    .control-footer button {
        min-height: 38px;
        border-radius: 8px;
        padding: 8px 12px;
        cursor: pointer;
        font: inherit;
        font-weight: 700;
    }
    .primary {
        border: 1px solid #d6c179;
        background: #d6c179;
        color: #172016;
    }
    .secondary {
        border: 1px solid #657b69;
        background: #25372a;
        color: #f1e8d1;
    }
    @media (max-width: 900px) {
        .targets {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }
    @media (max-width: 520px) {
        .targets {
            grid-template-columns: minmax(0, 1fr);
        }
    }
</style>
