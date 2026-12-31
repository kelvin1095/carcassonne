<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    let {
        playerName,
        townHallTile,
        onSelect,
        allowDraw = true,
    }: {
        playerName: string;
        townHallTile: TileDefinition;
        onSelect: (source: 'draw' | 'townHall') => void;
        allowDraw?: boolean;
    } = $props();
</script>

<div class="control-body">
    <div class="source-choice">
        <div class="source-copy">
            <p class="body-title">Choose this turn's tile</p>
            <p class="body-muted">
                {allowDraw
                    ? `${playerName} may draw the next land tile or place their Town Hall instead.`
                    : `${playerName} must place their remaining Town Hall.`}
            </p>
        </div>
        <div class="town-hall-preview">
            <TileDisplay tile={townHallTile} />
            <span>Town Hall</span>
        </div>
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="secondary-action" onclick={() => onSelect('townHall')}>
        Place Town Hall
    </button>
    {#if allowDraw}
        <button type="button" class="primary-action" onclick={() => onSelect('draw')}>
            Draw land tile
        </button>
    {/if}
</footer>

<style>
    .source-choice {
        display: grid;
        height: 100%;
        grid-template-columns: minmax(0, 1fr) 150px;
        align-items: center;
        gap: 24px;
    }
    .source-copy {
        display: grid;
        gap: 7px;
    }
    .town-hall-preview {
        display: grid;
        gap: 5px;
        color: #b6c8ba;
        font-size: 0.75rem;
        text-align: center;
    }
    @media (max-width: 520px) {
        .source-choice {
            grid-template-columns: 1fr 100px;
            gap: 12px;
        }
    }
</style>
