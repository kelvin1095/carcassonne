<script lang="ts">
    import type { PendingMessengerDecision } from '#lib/types/meeple.ts';
    import ControlPanelHeader from './ControlPanelHeader.svelte';

    let {
        playerName,
        decision,
        onResolve,
        onHide,
    }: {
        playerName: string;
        decision: PendingMessengerDecision;
        onResolve: (targetKey: string | null) => boolean;
        onHide: () => void;
    } = $props();

    let selectedTargetKey = $state<string | null>(null);

    $effect(() => {
        if (!decision.targets.some(({ key }) => key === selectedTargetKey)) {
            selectedTargetKey = decision.targets[0]?.key ?? null;
        }
    });
</script>

<ControlPanelHeader {playerName} turnAction="resolve-messenger" {onHide} />

<div class="control-body">
    <div>
        <p class="body-title">Move your Messenger</p>
        <p class="body-muted">
            Return it to your supply, or place it on an incomplete road or city connected to the
            completed road.
        </p>
    </div>

    <div class="targets" role="radiogroup" aria-label="Choose Messenger destination">
        {#each decision.targets as target (target.key)}
            <button
                type="button"
                role="radio"
                aria-checked={selectedTargetKey === target.key}
                class:selected={selectedTargetKey === target.key}
                onclick={() => (selectedTargetKey = target.key)}
            >
                <strong>{target.type}</strong>
                <span>Feature {target.featureId} at {target.tileX}, {target.tileY}</span>
            </button>
        {/each}
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="secondary-action" onclick={() => onResolve(null)}>
        Return to supply
    </button>
    <button
        type="button"
        class="primary-action"
        disabled={!selectedTargetKey}
        onclick={() => selectedTargetKey && onResolve(selectedTargetKey)}
    >
        Move Messenger
    </button>
</footer>

<style>
    .control-body {
        display: grid;
        min-height: 0;
        overflow: auto;
        align-content: start;
        gap: 16px;
        padding: 18px;
    }
    .body-title,
    .body-muted {
        margin: 0;
    }
    .body-title {
        margin-bottom: 5px;
        color: #f1e8d1;
        font-weight: 700;
    }
    .body-muted {
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
    }
    .targets {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }
    .targets button {
        display: grid;
        gap: 2px;
        border: 1px solid #4b6755;
        border-radius: 8px;
        background: #25382c;
        padding: 10px;
        color: #e4ecdf;
        cursor: pointer;
        text-align: left;
        text-transform: capitalize;
    }
    .targets button.selected {
        border-color: #e3bd70;
        background: #594924;
    }
    .targets span {
        color: #b6c8ba;
        font-size: 0.72rem;
        text-transform: none;
    }
    .control-footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        border-top: 1px solid #405548;
        background: #17231c;
        padding: 10px 16px;
    }
    .primary-action,
    .secondary-action {
        min-height: 38px;
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #25372a;
        padding: 8px 12px;
        color: #e4ecdf;
        cursor: pointer;
        font: inherit;
        font-size: 0.8rem;
        font-weight: 700;
    }
    .primary-action {
        border-color: #d6c179;
        background: #d6c179;
        color: #172016;
    }
    .primary-action:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
</style>
