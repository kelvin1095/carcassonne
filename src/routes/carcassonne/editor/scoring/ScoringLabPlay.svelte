<script lang="ts">
    import GamePlay from '../../play/GamePlay.svelte';
    import type { TileDefinition } from '#lib/types/tiles.ts';
    import type { ScoringLabState } from './ScoringLabState.svelte.ts';

    let {
        game,
        tileCatalog,
    }: {
        game: ScoringLabState;
        tileCatalog: { name: string; tiles: TileDefinition[] }[];
    } = $props();

    function selectNextTile(event: Event) {
        const tileId = (event.currentTarget as HTMLSelectElement).value;
        const tile = tileCatalog.flatMap(({ tiles }) => tiles).find(({ id }) => id === tileId);
        if (tile) game.selectNextTile(tile);
    }
</script>

{#snippet tileActions()}
    <label class="tile-picker">
        <span>Next tile</span>
        <select value={game.nextTile?.id ?? ''} onchange={selectNextTile}>
            {#each tileCatalog as group}
                <optgroup label={group.name}>
                    {#each group.tiles as tile (tile.id)}
                        <option value={tile.id}>{tile.id}</option>
                    {/each}
                </optgroup>
            {/each}
        </select>
    </label>
{/snippet}

<GamePlay {game} title="Scoring lab" {tileActions} />

<style>
    .tile-picker {
        display: grid;
        gap: 5px;
        color: #b9c6ba;
        font-size: 0.76rem;
    }

    .tile-picker select {
        width: 100%;
        border: 1px solid #657b69;
        border-radius: 6px;
        background: #25372a;
        padding: 8px 10px;
        color: #e4ecdf;
    }
</style>
