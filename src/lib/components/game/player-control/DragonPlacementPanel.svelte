<script lang="ts">
    import type { Direction } from '#lib/types/tiles.ts';

    let {
        options,
        step,
        hoards = [],
        selectedHoard = null,
        onChooseHoard,
        onPlace,
    }: {
        options: Direction[];
        step: 'hoard' | 'held' | 'first-sweep' | 'second-sweep';
        hoards?: { x: number; y: number }[];
        selectedHoard?: { cellX: number; cellY: number } | null;
        onChooseHoard?: (x: number, y: number) => void;
        onPlace: (direction: Direction) => void;
    } = $props();

    let selectedDirection = $state<Direction | null>(null);

    $effect(() => {
        if (!selectedDirection || !options.includes(selectedDirection)) {
            selectedDirection = options[0] ?? null;
        }
    });
</script>

<div class="control-body">
    <div class="dragon-choice" role="group" aria-label="Choose dragon direction">
        <img src="/meeple/dragon.svg" alt="" aria-hidden="true" />
        <div class="choice-copy">
            <p class="body-title">
                {step === 'held' && !selectedHoard
                    ? 'Choose a hoard for the dragon'
                    : "Choose the dragon's direction"}
            </p>
            <p class="body-muted">
                {step === 'first-sweep'
                    ? 'The first sweep is complete. Choose where the dragon faces for its second sweep.'
                    : step === 'second-sweep'
                      ? 'The second sweep is complete. Choose the dragon’s direction for its next activation.'
                      : step === 'held' && !selectedHoard
                        ? 'Select a dragon hoard, then choose the direction the dragon will face.'
                        : options.length > 0
                          ? 'Face the dragon toward a visible meeple, or toward any adjacent occupied tile if none are visible.'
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
        border-radius: 8px;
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
        border-radius: 8px;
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
    @media (max-width: 520px) {
        .dragon-choice {
            grid-template-columns: 96px minmax(0, 1fr);
        }
    }
</style>
