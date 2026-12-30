<script lang="ts">
    let { gameOver }: { gameOver: boolean } = $props();
</script>

<div class="control-body">
    <div class="status-state">
        <p class="body-title">{gameOver ? 'Game over' : 'Waiting'}</p>
        <p class="body-muted">
            {gameOver
                ? 'Final scores are shown in the player rail.'
                : 'Waiting for the next game action.'}
        </p>
    </div>
</div>

<footer class="control-footer">
    <span class="footer-hint">
        {gameOver ? 'The board and scores remain available to review.' : 'No action is required.'}
    </span>
</footer>

<style>
    .status-state {
        display: flex;
        height: 100%;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        text-align: center;
    }
</style>
