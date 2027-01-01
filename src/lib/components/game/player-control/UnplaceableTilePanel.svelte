<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    let {
        tile,
        rotation,
        onDiscard,
    }: {
        tile: TileDefinition | null;
        rotation: number;
        onDiscard: () => void;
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
            <p class="body-title">This tile cannot be placed</p>
            <p class="body-muted">Discard it and continue to the next draw.</p>
        </div>
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="primary-action" onclick={onDiscard}>Discard tile</button>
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
        margin: 6px 0 0;
    }
    @media (max-width: 520px) {
        .drawn-tile {
            width: 100px;
            height: 100px;
        }
    }
</style>
