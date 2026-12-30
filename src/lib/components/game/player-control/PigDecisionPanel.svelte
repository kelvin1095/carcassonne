<script lang="ts">
    import type { PendingPigDecision } from '#lib/types/meeple.ts';

    let {
        playerName,
        decision,
        onResolve,
    }: {
        playerName: string;
        decision: PendingPigDecision;
        onResolve: (returnFarmer: boolean) => void;
    } = $props();
</script>

<div class="control-body">
    <div class="pig-resolution" role="group" aria-label="Pig scoring choice">
        <span class="resolution-icon" aria-hidden="true">+{decision.points}</span>
        <div>
            <p class="body-title">Choose whether to return the farmer</p>
            <p class="body-muted">
                {playerName}'s Pig scores {decision.points} points.
            </p>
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
    .body-muted {
        margin-top: 6px;
    }
</style>
