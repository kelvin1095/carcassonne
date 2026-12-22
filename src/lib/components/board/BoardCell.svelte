<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import { TILE_SIZE } from '#lib/game/board.ts';
    import type { PlacedTile } from '#lib/types/tiles.ts';

    let {
        placedTile,
        previewTile,
        isValidPlacement = false,
    }: {
        placedTile?: PlacedTile;
        previewTile?: PlacedTile;
        isValidPlacement?: boolean;
    } = $props();
</script>

<div
    class="cell"
    class:empty={!placedTile && !previewTile}
    role="gridcell"
    style:width={`${TILE_SIZE}px`}
    style:height={`${TILE_SIZE}px`}
>
    {#if placedTile}
        <TileDisplay tile={placedTile.tile} rotation={placedTile.rotation} />
    {:else if previewTile}
        <div class="preview" class:valid={isValidPlacement} class:invalid={!isValidPlacement}>
            <TileDisplay tile={previewTile.tile} rotation={previewTile.rotation} />
        </div>
    {/if}
</div>

<style>
    .cell {
        background: rgb(233 233 233 / 15%);
        border: 1px solid #d0d0d0;
        box-sizing: border-box;
        overflow: hidden;
    }

    .cell.empty {
        border-radius: 2px;
    }

    .preview {
        width: 100%;
        height: 100%;
        opacity: 0.5;
        pointer-events: none;
    }

    .preview.valid {
        opacity: 0.75;
    }

    .preview.invalid {
        opacity: 0.25;
    }
</style>
