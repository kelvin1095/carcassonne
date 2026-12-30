<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import { getTowerKey } from '#lib/game/tower.ts';
    import type { TowerState } from '#lib/types/game.ts';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    let {
        tileDefinition,
        rotation,
        floorsToAdd,
        towerTargets,
        onConfirm,
    }: {
        tileDefinition: TileDefinition | null;
        rotation: number;
        floorsToAdd: number;
        towerTargets: TowerState[];
        onConfirm: (towerKeys: readonly string[]) => void;
    } = $props();

    let selectedTowerKeys = $state<string[]>([]);
    const targetKeySignature = $derived(towerTargets.map(getTowerKey).join('|'));
    const canConfirm = $derived(selectedTowerKeys.length === floorsToAdd);

    $effect(() => {
        targetKeySignature;
        selectedTowerKeys = [];
    });

    function toggleTower(towerKey: string) {
        if (selectedTowerKeys.includes(towerKey)) {
            selectedTowerKeys = selectedTowerKeys.filter((key) => key !== towerKey);
        } else if (selectedTowerKeys.length < floorsToAdd) {
            selectedTowerKeys = [...selectedTowerKeys, towerKey];
        }
    }
</script>

<div class="control-body">
    <div class="selection-summary">
        {#if tileDefinition}
            <div class="effect-tile">
                <TileDisplay tile={tileDefinition} {rotation} />
            </div>
        {/if}
        <div>
            <p class="body-title">
                Choose {floorsToAdd} tower{floorsToAdd === 1 ? '' : 's'} to receive a floor
            </p>
            <p class="body-muted">
                The floor supply is limited. Select exactly {floorsToAdd}; each tower can receive
                only one floor.
            </p>
        </div>
    </div>
    <div class="tower-targets" role="group" aria-label="Choose towers to grow">
        {#each towerTargets as tower, index (getTowerKey(tower))}
            {@const towerKey = getTowerKey(tower)}
            {@const selected = selectedTowerKeys.includes(towerKey)}
            <button
                type="button"
                class:selected
                aria-pressed={selected}
                disabled={!selected && selectedTowerKeys.length >= floorsToAdd}
                onclick={() => toggleTower(towerKey)}
            >
                <span class="tower-number">{index + 1}</span>
                <span>
                    <strong>Tower at {tower.tileX}, {tower.tileY}</strong>
                    <small>Height {tower.height}</small>
                </span>
            </button>
        {/each}
    </div>
</div>

<footer class="control-footer">
    <span class="selection-count">{selectedTowerKeys.length} / {floorsToAdd} selected</span>
    <button
        type="button"
        class="primary-action"
        disabled={!canConfirm}
        onclick={() => onConfirm(selectedTowerKeys)}
    >
        Add tower floors
    </button>
</footer>

<style>
    .control-body {
        display: grid;
        align-content: start;
        gap: 18px;
    }
    .selection-summary {
        display: flex;
        align-items: center;
        gap: 18px;
    }
    .tower-targets {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 8px;
    }
    .tower-targets button {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 9px;
        border: 1px solid #4b6755;
        border-radius: 8px;
        background: #25382c;
        padding: 9px;
        color: #e4ecdf;
        cursor: pointer;
        text-align: left;
    }
    .tower-targets button.selected {
        border-color: #e3bd70;
        background: #594924;
    }
    .tower-targets button:disabled {
        cursor: not-allowed;
        opacity: 0.5;
    }
    .tower-targets button > span:last-child {
        display: grid;
        min-width: 0;
        gap: 2px;
    }
    .tower-targets small {
        color: #b6c8ba;
        font-size: 0.72rem;
    }
    .tower-number {
        display: grid;
        width: 28px;
        height: 28px;
        flex: 0 0 auto;
        place-items: center;
        border: 1px solid #9c8953;
        border-radius: 4px;
        color: #e3bd70;
        font-weight: 700;
    }
    .effect-tile {
        width: 100px;
        height: 100px;
        flex: 0 0 auto;
    }
    .selection-count {
        margin-right: auto;
        color: #b6c8ba;
        font-size: 0.78rem;
    }
</style>
