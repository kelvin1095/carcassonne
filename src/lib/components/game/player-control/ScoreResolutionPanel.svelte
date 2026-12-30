<script lang="ts">
    import type { ScoreEvent } from '#lib/types/game.ts';
    import type { Player } from '#lib/types/player.ts';

    let {
        event,
        players,
        onContinue,
        onSkipRemaining,
    }: {
        event: ScoreEvent;
        players: Player[];
        onContinue: () => void;
        onSkipRemaining: () => void;
    } = $props();
</script>

<div class="control-body">
    <div class="score-event" role="status" aria-live="polite">
        <p class="body-title">{event.label}</p>
        <div class="score-deltas">
            {#each event.points as score}
                {@const player = players.find(({ id }) => id === score.playerId)}
                <p>
                    <span class="score-player">{player?.name ?? 'Player'}</span>
                    <strong>+{score.points}</strong>
                </p>
            {/each}
        </div>
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="secondary-action" onclick={onSkipRemaining}>
        Skip remaining score popups
    </button>
    <button type="button" class="primary-action" onclick={onContinue}>Continue</button>
</footer>

<style>
    .score-event {
        display: grid;
        height: 100%;
        align-content: center;
        justify-items: center;
        gap: 16px;
        text-align: center;
    }
    .score-deltas {
        display: grid;
        gap: 8px;
    }
    .score-deltas p {
        display: flex;
        min-width: 180px;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin: 0;
        color: #f1e8d1;
    }
    .score-player {
        color: #b6c8ba;
    }
</style>
