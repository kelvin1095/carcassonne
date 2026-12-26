<script lang="ts">
    import type { Direction } from '#lib/types/tiles.ts';

    let {
        playerName,
        options,
        step,
        hoards = [],
        selectedHoard = null,
        onChooseHoard,
        onPlace,
        onHide,
    }: {
        playerName: string;
        options: Direction[];
        step: 'hoard' | 'held' | 'first-sweep' | 'second-sweep';
        hoards?: { x: number; y: number }[];
        selectedHoard?: { cellX: number; cellY: number } | null;
        onChooseHoard?: (x: number, y: number) => void;
        onPlace: (direction: Direction) => void;
        onHide: () => void;
    } = $props();

    let selectedDirection = $state<Direction | null>(null);

    $effect(() => {
        if (!selectedDirection || !options.includes(selectedDirection)) {
            selectedDirection = options[0] ?? null;
        }
    });
</script>

<header class="control-header">
    <div class="phase-heading">
        <span class="player-indicator" aria-hidden="true"></span>
        <span>
            <strong class="active-player">{playerName}</strong>
            <span class="interrupt-title">
                {step === 'hoard'
                    ? 'Dragon placement'
                    : `Dragon sweep ${step === 'first-sweep' ? '1' : '2'}`}
            </span>
        </span>
    </div>
    <button type="button" class="control-toggle" aria-expanded="true" onclick={onHide}>
        Hide
    </button>
</header>

<div class="control-body" id="player-control-content">
    <div class="dragon-choice" role="group" aria-label="Choose dragon direction">
        <img src="/meeple/dragon.svg" alt="" aria-hidden="true" />
        <div class="choice-copy">
            <p class="body-title">Choose the dragon's direction</p>
            <p class="body-muted">
                {step === 'first-sweep'
                    ? 'The first sweep is complete. Choose where the dragon faces for its second sweep.'
                    : step === 'second-sweep'
                      ? 'The second sweep is complete. Choose the dragon’s direction for its next activation.'
                      : options.length > 0
                        ? 'Face the dragon toward a visible meeple, or toward any connected tile if none are visible.'
                        : 'No valid direction is available.'}
            </p>
        </div>
        {#if step === 'held'}
            <div class="dragon-hoards" role="group" aria-label="Choose dragon hoard">
                {#each hoards as hoard}
                    <button
                        type="button"
                        class:selected={selectedHoard?.cellX === hoard.x &&
                            selectedHoard?.cellY === hoard.y}
                        onclick={() => onChooseHoard?.(hoard.x, hoard.y)}
                    >
                        Hoard {hoard.x}, {hoard.y}
                    </button>
                {/each}
            </div>
        {/if}
        <div class="dragon-directions">
            {#each ['north', 'east', 'south', 'west'] as direction}
                {@const value = direction as Direction}
                <button
                    type="button"
                    class:selected={selectedDirection === value}
                    disabled={!options.includes(value)}
                    aria-pressed={selectedDirection === value}
                    onclick={() => (selectedDirection = value)}
                >
                    <span aria-hidden="true">
                        {value === 'north'
                            ? '↑'
                            : value === 'east'
                              ? '→'
                              : value === 'south'
                                ? '↓'
                                : '←'}
                    </span>
                    {value}
                </button>
            {/each}
        </div>
    </div>
</div>

<footer class="control-footer">
    <button
        type="button"
        class="primary-action"
        disabled={!selectedDirection}
        onclick={() => selectedDirection && onPlace(selectedDirection)}
    >
        {step === 'hoard'
            ? 'Place dragon'
            : step === 'held'
              ? 'Return dragon'
              : step === 'first-sweep'
                ? 'Start second sweep'
                : 'Continue turn'}
    </button>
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
    .dragon-choice {
        display: grid;
        height: 100%;
        grid-template-columns: 150px minmax(0, 1fr);
        align-content: center;
        align-items: center;
        gap: 18px;
    }
    .dragon-choice > img {
        width: 100%;
        max-height: 100px;
        object-fit: contain;
        filter: invert(23%) sepia(75%) saturate(2000%) hue-rotate(337deg) brightness(85%);
    }
    .choice-copy {
        display: grid;
        gap: 3px;
    }
    .body-title {
        margin: 0;
        color: #f1e8d1;
        font-size: 0.9rem;
        font-weight: 700;
    }
    .body-muted {
        margin: 0;
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
    }
    .dragon-directions {
        display: grid;
        grid-column: 1 / -1;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
    }
    .dragon-hoards {
        display: flex;
        grid-column: 1 / -1;
        flex-wrap: wrap;
        gap: 8px;
    }
    .dragon-hoards button {
        border: 1px solid #4b6755;
        border-radius: 7px;
        background: #25382c;
        padding: 8px 10px;
        color: #e4ecdf;
        cursor: pointer;
    }
    .dragon-hoards button.selected {
        border-color: #e3bd70;
        background: #594924;
    }
    .dragon-directions button {
        display: grid;
        gap: 4px;
        padding: 10px 8px;
        place-items: center;
        border: 1px solid #4b6755;
        border-radius: 7px;
        background: #25382c;
        color: #e4ecdf;
        cursor: pointer;
        font: inherit;
        text-transform: capitalize;
    }
    .dragon-directions button span {
        font-size: 1.25rem;
    }
    .dragon-directions button.selected {
        border-color: #e3bd70;
        background: #594924;
    }
    .dragon-directions button:disabled {
        cursor: not-allowed;
        opacity: 0.35;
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
        min-width: 118px;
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
    .primary-action:disabled {
        border-color: #657b69;
        background: #25372a;
        color: #849489;
        cursor: not-allowed;
        opacity: 0.72;
    }
    @media (max-width: 520px) {
        .dragon-choice {
            grid-template-columns: 96px minmax(0, 1fr);
        }
        .primary-action {
            width: 100%;
        }
    }
</style>
