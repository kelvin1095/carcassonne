<script lang="ts">
    import type { TileDefinition } from '#lib/types/tiles.ts';
    import { getRotatedTileDimensions } from '#lib/game/placement.ts';

    let {
        tile,
        rotation = 0,
        onclick,
        boardCellSize,
        gridGap = 0,
    }: {
        tile: TileDefinition;
        rotation?: number;
        onclick?: () => void;
        boardCellSize?: number;
        gridGap?: number;
    } = $props();

    const boardImageStyle = $derived.by(() => {
        if (boardCellSize === undefined) return `transform: rotate(${rotation}deg)`;

        const dimensions = getRotatedTileDimensions(tile, 0);
        const width =
            dimensions.width * boardCellSize + Math.max(0, dimensions.width - 1) * gridGap;
        const height =
            dimensions.height * boardCellSize + Math.max(0, dimensions.height - 1) * gridGap;

        return `position: absolute;
            left: 50%;
            top: 50%;
            width: ${width}px;
            height: ${height}px;
            padding: 1px;
            max-width: none;
            box-sizing: border-box;
            transform: translate(-50%, -50%) rotate(${rotation}deg);`;
    });
</script>

{#if onclick}
    <button
        type="button"
        class="tile-button"
        class:board-tile={boardCellSize !== undefined}
        aria-label="Tile {tile.id}"
        {onclick}
    >
        <img
            src={tile.image}
            alt={`Tile ${tile.id}`}
            class="tile"
            class:board-tile={boardCellSize !== undefined}
            style={boardImageStyle}
        />
    </button>
{:else}
    <img
        src={tile.image}
        alt={`Tile ${tile.id}`}
        class="tile tile-static"
        class:board-tile={boardCellSize !== undefined}
        style={boardImageStyle}
    />
{/if}

<style>
    .tile-button {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
        padding: 0;
        border: none;
        background: none;
        cursor: pointer;
    }

    .tile {
        width: 100%;
        height: 100%;
        object-fit: contain;
        transition: transform 0.2s ease;
    }

    .tile-static {
        display: block;
    }

    .tile.board-tile {
        object-fit: fill;
    }
</style>
