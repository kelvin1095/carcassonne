<script lang="ts">
    import { TILE_SIZE } from '#lib/game/config.ts';
</script>

<div
    class="cell empty"
    role="gridcell"
    style:width={`${TILE_SIZE}px`}
    style:height={`${TILE_SIZE}px`}
></div>

<style>
    .cell {
        background: rgb(122 99 41 / 40%);
        border: 1px dashed rgb(184 150 70 / 60%);
        box-sizing: border-box;
        overflow: hidden;
    }

    .cell.empty {
        position: relative;
        background: transparent;
        border: 0;
        overflow: visible;
    }

    .cell.empty::before {
        position: absolute;
        inset: 3px;
        border: 1px dashed rgb(184 150 70 / 90%);
        border-radius: 12px;
        background: radial-gradient(
            circle at 50% 50%,
            rgb(212 175 90 / 14%),
            rgb(122 99 41 / 36%) 75%
        );
        box-shadow:
            inset 0 0 18px rgb(212 175 90 / 16%),
            0 0 10px 0 rgb(184 150 70 / 28%);
        content: '';
        pointer-events: none;
    }

    .cell.empty:hover::before {
        border-color: rgb(245 217 138 / 95%);
        box-shadow:
            inset 0 0 14px rgb(245 217 138 / 32%),
            0 0 16px rgb(229 194 108 / 45%);
    }
</style>
