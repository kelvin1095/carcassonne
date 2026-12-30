<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    let {
        playerName,
        tile,
        rotation,
        onConfirm,
    }: {
        playerName: string;
        tile: TileDefinition | null;
        rotation: number;
        onConfirm: () => void;
    } = $props();
</script>

<div class="control-body">
    <div class="confirmation" role="status">
        {#if tile}
            <div class="drawn-tile">
                <TileDisplay {tile} {rotation} />
            </div>
        {/if}
        <div>
            <p class="body-title">The dragon is about to move</p>
            <p class="body-muted">
                {playerName} drew a tile with a dragon symbol. Continue before the dragon's first sweep
                begins.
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
    .drawn-tile {
        width: 160px;
        height: 160px;
        flex: 0 0 auto;
    }
    .body-muted {
        max-width: 360px;
        margin: 6px 0 0;
    }
    @media (max-width: 520px) {
        .drawn-tile {
            width: 100px;
            height: 100px;
        }
    }
</style>
