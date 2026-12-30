<script lang="ts">
    let {
        onConfirm,
    }: {
        onConfirm: () => void;
    } = $props();
</script>

<div class="control-body">
    <div class="confirmation" role="status">
        <span class="builder-icon" aria-hidden="true"></span>
        <div>
            <p class="body-title">The Builder grants a double turn</p>
            <p class="body-muted">The next tile will resolve normally in the second turn.</p>
        </div>
    </div>
</div>

<footer class="control-footer">
    <button type="button" class="primary-action" onclick={onConfirm}> Continue </button>
</footer>

<style>
    .confirmation {
        display: flex;
        height: 100%;
        align-items: center;
        justify-content: center;
        gap: 18px;
    }
    .builder-icon {
        width: 52px;
        height: 64px;
        flex: 0 0 auto;
        background: var(--player-color);
        mask: url('/meeple/builder.svg') center / contain no-repeat;
        -webkit-mask: url('/meeple/builder.svg') center / contain no-repeat;
    }
    .body-muted {
        max-width: 360px;
        margin: 6px 0 0;
    }
</style>
