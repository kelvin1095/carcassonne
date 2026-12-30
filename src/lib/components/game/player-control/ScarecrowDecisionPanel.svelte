<script lang="ts">
    import type { ScarecrowResolution } from '#lib/game/scarecrow.ts';

    let {
        playerName,
        canReplace,
        onResolve,
        onHide,
    }: {
        playerName: string;
        canReplace: boolean;
        onResolve: (resolution: ScarecrowResolution) => void;
        onHide: () => void;
    } = $props();
</script>

<header class="control-header">
    <div>
        <strong>{playerName}</strong>
        <span>Scarecrow ability</span>
    </div>
    <button type="button" onclick={onHide}>Hide</button>
</header>

<div class="control-body">
    <div>
        <p class="body-title">Choose what happens to your Scarecrow</p>
        <p class="body-muted">
            Replace it with a farmer, lay it down as a farmer, or return it to your supply.
        </p>
    </div>

    <div class="choices">
        <button type="button" disabled={!canReplace} onclick={() => onResolve('replace')}>
            <strong>Replace with Meeple</strong>
            <small>Uses one available regular Meeple and returns the Scarecrow.</small>
        </button>
        <button type="button" onclick={() => onResolve('lay-down')}>
            <strong>Lay down Scarecrow</strong>
            <small>Keeps the Scarecrow on the field as a farmer with strength 1.</small>
        </button>
        <button type="button" onclick={() => onResolve('return')}>
            <strong>Return to supply</strong>
            <small>Removes the Scarecrow from the field.</small>
        </button>
    </div>
</div>

<style>
    .control-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        border-bottom: 1px solid #405548;
        background: #1d2b23;
        padding: 14px 16px;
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
    .control-header button,
    .choices button {
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #25372a;
        color: #f1e8d1;
        cursor: pointer;
    }
    .control-header button {
        padding: 6px 10px;
    }
    .control-body {
        display: grid;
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
    .choices {
        display: grid;
        gap: 8px;
    }
    .choices button {
        display: grid;
        gap: 3px;
        padding: 10px 12px;
        text-align: left;
    }
    .choices button:disabled {
        cursor: not-allowed;
        opacity: 0.5;
    }
</style>
