<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    let {
        tileDefinition,
        rotation,
        kind,
        floorsAdded,
        replaceDraw,
        onConfirm,
    }: {
        tileDefinition: TileDefinition | null;
        rotation: number;
        kind: 'foundation' | 'thief';
        floorsAdded: number;
        replaceDraw: boolean;
        onConfirm: () => void;
    } = $props();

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

<div class="control-body">
    <div class="confirmation">
        {#if tileDefinition}
            <div class="effect-tile">
                <TileDisplay tile={tileDefinition} {rotation} />
            </div>
        {/if}
        <div>
            <p class="body-title">{effectText}</p>
            <p class="body-muted">
                {#if kind === 'foundation'}
                    {floorsAdded > 0
                        ? 'The tower foundation received its automatic floor token.'
                        : 'No shared floor token was available for this foundation.'}
                    Continue with the turn.
                {:else}
                    {#if floorsAdded > 0}
                        Each upgraded tower received exactly one floor.
                    {/if}
                    {#if replaceDraw}
                        No Watchmen were on towers. Continue to move the Thief tile to the scorecard
                        and draw a replacement, if available.
                    {:else}
                        Watchmen have scored and returned to their players. Continue to place the
                        drawn tile.
                    {/if}
                {/if}
            </p>
        </div>
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="primary-action" onclick={onConfirm}>Continue</button>
</footer>

<style>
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
    .body-muted {
        max-width: 360px;
        margin: 6px 0 0;
    }
</style>
