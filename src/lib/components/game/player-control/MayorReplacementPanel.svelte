<script lang="ts">
    import type { MayorReplacementTarget } from '#lib/game/mayor.ts';
    import type { Player } from '#lib/types/player.ts';

    let {
        playerName,
        targets,
        players,
        onReplace,
        onSkip,
        onHide,
    }: {
        playerName: string;
        targets: MayorReplacementTarget[];
        players: Player[];
        onReplace: (meepleId: string) => void;
        onSkip: () => void;
        onHide: () => void;
    } = $props();

    let selectedMeepleId = $state<string | null>(null);

    $effect(() => {
        if (!selectedMeepleId || !targets.some(({ meepleId }) => meepleId === selectedMeepleId)) {
            selectedMeepleId = targets[0]?.meepleId ?? null;
        }
    });

    function getPlayerName(playerId: string): string {
        return players.find(({ id }) => id === playerId)?.name ?? 'Player';
    }
</script>

<header class="control-header">
    <div>
        <strong>{playerName}</strong>
        <span>Mayor ability</span>
    </div>
    <button type="button" onclick={onHide}>Hide</button>
</header>

<div class="control-body">
    <div>
        <p class="body-title">Replace an opponent's Meeple</p>
        <p class="body-muted">
            Return your Mayor and an opponent's regular Meeple, then place one of your regular
            Meeples in its place. An attached Builder is returned; an attached Fairy is detached.
        </p>
    </div>

    <div class="targets" role="radiogroup" aria-label="Choose opponent Meeple">
        {#each targets as target (target.meepleId)}
            <button
                type="button"
                role="radio"
                aria-checked={selectedMeepleId === target.meepleId}
                class:selected={selectedMeepleId === target.meepleId}
                onclick={() => (selectedMeepleId = target.meepleId)}
            >
                <span
                    class="meeple-icon"
                    aria-hidden="true"
                    style={`--meeple-color: ${players.find(({ id }) => id === target.playerId)?.color ?? '#e3bd70'}`}
                ></span>
                <span>
                    <strong>{getPlayerName(target.playerId)}</strong>
                    <small>{target.featureId} at {target.tileX}, {target.tileY}</small>
                    {#if target.attachedMeepleIds.length > 0 || target.carriesFairy}
                        <small>Includes an attached follower</small>
                    {/if}
                </span>
            </button>
        {/each}
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="secondary" onclick={onSkip}>Skip</button>
    <button
        type="button"
        class="primary"
        disabled={!selectedMeepleId}
        onclick={() => selectedMeepleId && onReplace(selectedMeepleId)}
    >
        Replace Meeple
    </button>
</footer>

<style>
    .control-header,
    .control-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: #1d2b23;
        padding: 14px 16px;
    }
    .control-header {
        border-bottom: 1px solid #405548;
    }
    .control-header > div {
        display: grid;
        gap: 2px;
        color: #f1e8d1;
    }
    .control-header span,
    .body-muted,
    small {
        color: #b6c8ba;
        font-size: 0.75rem;
    }
    .control-header button {
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #25372a;
        padding: 6px 10px;
        color: #f1e8d1;
        cursor: pointer;
    }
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
    .targets {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }
    .targets button {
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
    .targets button.selected {
        border-color: #e3bd70;
        background: #594924;
    }
    .targets button > span:last-child {
        display: grid;
        min-width: 0;
        gap: 2px;
    }
    .targets strong,
    .targets small {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .meeple-icon {
        width: 24px;
        height: 28px;
        flex: 0 0 auto;
        background: var(--meeple-color);
        mask: url('/meeple/meeple.svg') center / contain no-repeat;
    }
    .control-footer {
        border-top: 1px solid #405548;
    }
    .control-footer button {
        min-height: 38px;
        border-radius: 8px;
        padding: 8px 12px;
        cursor: pointer;
        font: inherit;
        font-weight: 700;
    }
    .primary {
        border: 1px solid #d6c179;
        background: #d6c179;
        color: #172016;
    }
    .secondary {
        border: 1px solid #657b69;
        background: #25372a;
        color: #f1e8d1;
    }
    @media (max-width: 520px) {
        .targets {
            grid-template-columns: minmax(0, 1fr);
        }
    }
</style>
