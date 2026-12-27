<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import { getTowerKey } from '#lib/game/tower.ts';
    import type { TowerState } from '#lib/types/game.ts';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    let {
        playerName,
        tileDefinition,
        rotation,
        kind,
        floorsAdded,
        floorsToAdd = 0,
        towerTargets = [],
        onConfirm,
        onHide,
    }: {
        playerName: string;
        tileDefinition: TileDefinition | null;
        rotation: number;
        kind: 'foundation' | 'thief';
        floorsAdded: number;
        floorsToAdd?: number;
        towerTargets?: TowerState[];
        onConfirm: (towerKeys: readonly string[]) => void;
        onHide: () => void;
    } = $props();

    let selectedTowerKeys = $state<string[]>([]);
    const targetKeySignature = $derived(towerTargets.map(getTowerKey).join('|'));
    const isSelectingTowers = $derived(floorsToAdd > 0);
    const canConfirm = $derived(!isSelectingTowers || selectedTowerKeys.length === floorsToAdd);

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

    const title = $derived(
        kind === 'foundation'
            ? 'Tower foundation'
            : isSelectingTowers
              ? 'Choose tower floors'
              : 'Thief tile drawn',
    );
    const effectText = $derived(
        isSelectingTowers
            ? `Choose ${floorsToAdd} tower${floorsToAdd === 1 ? '' : 's'} to receive a floor.`
            : kind === 'foundation'
              ? floorsAdded === 0
                  ? 'No tower floor could be added.'
                  : 'One tower floor was added.'
              : floorsAdded === 0
                ? 'No tower floors could be added.'
                : `${floorsAdded} tower floor${floorsAdded === 1 ? ' was' : 's were'} added.`,
    );
</script>

<header class="control-header">
    <div class="phase-heading">
        <span class="player-indicator" aria-hidden="true"></span>
        <span>
            <strong class="active-player">{playerName}</strong>
            <span class="interrupt-title">{title}</span>
        </span>
    </div>
    <button type="button" class="control-toggle" aria-expanded="true" onclick={onHide}>Hide</button>
</header>

<div class="control-body" id="player-control-content">
    <div class="confirmation">
        {#if tileDefinition}
            <div class="effect-tile">
                <TileDisplay tile={tileDefinition} {rotation} />
            </div>
        {/if}
        <div>
            <p class="body-title">{effectText}</p>
            <p class="body-muted">
                {#if isSelectingTowers}
                    The floor supply is limited. Select exactly {floorsToAdd}; each tower can
                    receive only one floor.
                {:else if kind === 'foundation'}
                    {floorsAdded > 0
                        ? 'The tower foundation received its automatic floor token.'
                        : 'No shared floor token was available for this foundation.'}
                    Continue to meeple placement.
                {:else}
                    {floorsAdded > 0
                        ? 'Each upgraded tower received exactly one floor.'
                        : 'No floor tokens remained, so no tower grew.'}
                    Any watchmen now score and return to their players. Continue to place the drawn tile.
                {/if}
            </p>
        </div>
    </div>
    {#if isSelectingTowers}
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
                        <strong>Height {tower.height}</strong>
                        <small>{tower.tileX}, {tower.tileY} · {tower.featureId}</small>
                    </span>
                </button>
            {/each}
        </div>
    {/if}
</div>

<footer class="control-footer">
    {#if isSelectingTowers}
        <span class="selection-count">{selectedTowerKeys.length} / {floorsToAdd} selected</span>
    {/if}
    <button
        type="button"
        class="primary-action"
        disabled={!canConfirm}
        onclick={() => onConfirm(selectedTowerKeys)}
    >
        {isSelectingTowers ? 'Add tower floors' : 'Continue'}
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
    .confirmation {
        display: flex;
        height: 100%;
        align-items: center;
        justify-content: center;
        gap: 18px;
    }
    .tower-targets {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 8px;
        margin-top: 18px;
    }
    .tower-targets button {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 9px;
        border: 1px solid #4b6755;
        border-radius: 7px;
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
        overflow: hidden;
        color: #b6c8ba;
        font-size: 0.72rem;
        text-overflow: ellipsis;
        white-space: nowrap;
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
        width: 160px;
        height: 160px;
        flex: 0 0 auto;
    }
    .body-title {
        margin: 0;
        color: #f1e8d1;
        font-size: 0.9rem;
        font-weight: 700;
    }
    .body-muted {
        max-width: 360px;
        margin: 6px 0 0;
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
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
    .selection-count {
        margin-right: auto;
        color: #b6c8ba;
        font-size: 0.78rem;
    }
    .primary-action {
        min-width: 190px;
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
        cursor: not-allowed;
        opacity: 0.5;
    }
    @media (max-width: 520px) {
        .primary-action {
            width: 100%;
        }
    }
</style>
