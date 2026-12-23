<script lang="ts">
    import type { MeepleType } from '#lib/types/meeple.ts';
    import type { Player } from '#lib/types/player.ts';

    let {
        player,
        active,
        meepleCounts,
        showGoods = false,
    }: {
        player: Player;
        active: boolean;
        meepleCounts: { type: MeepleType; count: number }[];
        showGoods?: boolean;
    } = $props();
</script>

<li
    class:active
    aria-current={active ? 'true' : undefined}
    style={`--player-color: ${player.color}`}
>
    <div class="player-heading">
        {#if active}
            <span class="turn-label">
                <span class="turn-dot"></span>
                {player.name}'s turn
            </span>
        {:else}
            <span class="player-name">{player.name}</span>
        {/if}
        <span class="player-score">
            <span class="stat-value">{player.score}</span>
            <span class="stat-label">points</span>
        </span>
    </div>
    <div class="meeple-counts">
        {#each meepleCounts as meepleCount}
            <span
                class="meeple-count"
                role="img"
                aria-label={`${meepleCount.count} ${meepleCount.type} meeples available`}
            >
                <strong aria-hidden="true">{meepleCount.count}</strong>
                <span
                    class="meeple-icon"
                    class:meeple-big={meepleCount.type === 'big'}
                    aria-hidden="true"
                    style={`--meeple-mask: url('/meeple/${meepleCount.type === 'normal' || meepleCount.type === 'big' ? 'meeple' : meepleCount.type}.svg')`}
                ></span>
            </span>
        {/each}
    </div>
    {#if showGoods}
        <div class="goods-counts" aria-label="Goods tokens">
            <span class="goods-count">
                <strong>{player.goods.chicken}</strong>
                <span>chicken</span>
            </span>
            <span class="goods-count">
                <strong>{player.goods.wheat}</strong>
                <span>wheat</span>
            </span>
            <span class="goods-count">
                <strong>{player.goods.cloth}</strong>
                <span>cloth</span>
            </span>
        </div>
    {/if}
</li>

<style>
    li {
        position: relative;
        display: grid;
        gap: 10px;
        border: 1px solid #34483b;
        border-left: 4px solid color-mix(in srgb, var(--player-color) 65%, #19261f);
        border-radius: 9px;
        background: #1d2b23;
        padding: 11px 12px;
    }

    li.active {
        border-color: #796841;
        border-left-color: color-mix(in srgb, var(--player-color) 65%, #19261f);
        background: #223128;
    }

    .player-heading {
        display: flex;
        min-width: 0;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }

    .player-name {
        overflow: hidden;
        color: #e4ecdf;
        font-size: 0.9rem;
        font-weight: 600;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .player-score {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: baseline;
        gap: 5px;
    }

    .stat-value {
        color: #f1e8d1;
        font-size: 1rem;
        font-variant-numeric: tabular-nums;
        font-weight: 600;
    }

    .stat-label {
        color: #9eafa2;
        font-size: 0.7rem;
    }

    .turn-label {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 5px;
        border-radius: 999px;
        background: rgb(227 189 112 / 10%);
        padding: 3px 7px;
        color: #e3bd70;
        font-size: 0.9rem;
        font-weight: 600;
    }

    .turn-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
        animation: turn-dot-pulse 3.2s ease-in-out infinite;
    }

    .meeple-counts {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 8px;
        border-top: 1px solid #34483b;
        padding-top: 8px;
    }

    .goods-counts {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 10px;
        color: #9eafa2;
        font-size: 0.72rem;
    }

    .goods-count {
        display: inline-flex;
        align-items: baseline;
        gap: 4px;
    }

    .goods-count strong {
        color: #f1e8d1;
        font-variant-numeric: tabular-nums;
    }

    .meeple-count {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: #b6c8ba;
        font-size: 0.72rem;
    }

    .meeple-count strong {
        color: #f1e8d1;
        font-variant-numeric: tabular-nums;
    }

    .meeple-icon {
        width: 15px;
        height: 18px;
        background-color: var(--player-color);
        mask: var(--meeple-mask) center / contain no-repeat;
        -webkit-mask: var(--meeple-mask) center / contain no-repeat;
    }

    .meeple-icon.meeple-big {
        width: 18px;
        height: 22px;
    }

    @keyframes turn-dot-pulse {
        0%,
        100% {
            opacity: 0.55;
            transform: scale(0.85);
        }
        50% {
            opacity: 1;
            transform: scale(1.15);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .turn-dot {
            animation: none;
        }
    }
</style>
