<script lang="ts">
    import type { PendingPigDecision } from '#lib/types/meeple.ts';

    let {
        playerName,
        decision,
        onResolve,
        onHide,
    }: {
        playerName: string;
        decision: PendingPigDecision;
        onResolve: (returnFarmer: boolean) => void;
        onHide: () => void;
    } = $props();
</script>

<header class="control-header">
    <div class="phase-heading">
        <span class="player-indicator" aria-hidden="true"></span>
        <span>
            <strong class="active-player">{playerName}</strong>
            <span class="interrupt-title">Pig scoring option</span>
        </span>
    </div>
    <button type="button" class="control-toggle" aria-expanded="true" onclick={onHide}>
        Hide
    </button>
</header>

<div class="control-body" id="player-control-content">
    <div class="pig-resolution" role="group" aria-label="Pig scoring choice">
        <span class="resolution-icon" aria-hidden="true">+{decision.points}</span>
        <div>
            <p class="body-title">{playerName} scores {decision.points} points</p>
            <p class="body-muted">Return the attached farmer meeple to supply?</p>
        </div>
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="secondary-action" onclick={() => onResolve(false)}>
        Keep farmer
    </button>
    <button type="button" class="primary-action" onclick={() => onResolve(true)}>
        Return farmer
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
    .pig-resolution {
        display: flex;
        height: 100%;
        align-items: center;
        justify-content: center;
        gap: 16px;
    }
    .resolution-icon {
        display: grid;
        width: 56px;
        height: 56px;
        flex: 0 0 auto;
        place-items: center;
        border: 1px solid #9c8953;
        border-radius: 50%;
        color: #e3bd70;
        font-family: Georgia, serif;
        font-size: 1.3rem;
        font-weight: 700;
    }
    .body-title {
        margin: 0;
        color: #f1e8d1;
        font-size: 0.9rem;
        font-weight: 700;
    }
    .body-muted {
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
        gap: 8px;
        border-top: 1px solid #405548;
        background: #17231c;
        padding: 10px 16px;
    }
    .primary-action,
    .secondary-action {
        min-width: 118px;
        min-height: 38px;
        border: 1px solid #657b69;
        border-radius: 7px;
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
    @media (max-width: 520px) {
        .primary-action,
        .secondary-action {
            min-width: 0;
            flex: 1 1 0;
        }
    }
</style>
