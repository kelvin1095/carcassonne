<script lang="ts">
    import type { MeepleType } from '#lib/types/meeple.ts';
    import type { Player } from '#lib/types/player.ts';

    let {
        player,
        active,
        meepleCounts,
        showGoods = false,
        holdsDragon = false,
    }: {
        player: Player;
        active: boolean;
        meepleCounts: { type: MeepleType; count: number }[];
        showGoods?: boolean;
        holdsDragon?: boolean;
    } = $props();
</script>

<li
    class:active
    aria-current={active ? 'true' : undefined}
    style={`--player-color: ${player.color}`}
>
    <div class="player-heading">
        <div class="player-identity">
            <span class="player-swatch" aria-hidden="true"></span>
            <span class="player-name">{player.name}</span>
            {#if active}
                <span class="active-label"><span class="turn-dot"></span>Active</span>
            {/if}
        </div>
        <span class="player-score"><strong>{player.score}</strong> pts</span>
    </div>
    {#if holdsDragon}
        <span class="held-dragon">
            <img src="/meeple/dragon.svg" alt="" aria-hidden="true" />
            Holding dragon
        </span>
    {/if}
    <div class="meeple-counts" aria-label="Available pieces">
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
            <span
                class="goods-count"
                role="img"
                aria-label={`${player.goods.chicken} chicken goods tokens`}
            >
                <strong aria-hidden="true">{player.goods.chicken}</strong>
                <img src="/other/chicken.png" alt="" aria-hidden="true" />
            </span>
            <span
                class="goods-count"
                role="img"
                aria-label={`${player.goods.wheat} wheat goods tokens`}
            >
                <strong aria-hidden="true">{player.goods.wheat}</strong>
                <img src="/other/wheat.png" alt="" aria-hidden="true" />
            </span>
            <span
                class="goods-count"
                role="img"
                aria-label={`${player.goods.cloth} cloth goods tokens`}
            >
                <strong aria-hidden="true">{player.goods.cloth}</strong>
                <img src="/other/cloth.png" alt="" aria-hidden="true" />
            </span>
        </div>
    {/if}
</li>

<style>
    li {
        position: relative;
        display: grid;
        gap: 7px;
        border: 1px solid #34483b;
        border-left: 4px solid color-mix(in srgb, var(--player-color) 58%, #19261f);
        border-radius: 9px;
        background: #1d2b23;
        padding: 9px 10px;
    }

    li.active {
        border-color: #796841;
        border-left: 5px solid var(--player-color);
        background: #26382d;
        box-shadow: inset 0 0 0 1px rgb(227 189 112 / 8%);
    }

    .player-heading {
        display: flex;
        min-width: 0;
        align-items: center;
        justify-content: space-between;
        gap: 7px;
    }
    .held-dragon {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        color: #e3bd70;
        font-size: 0.72rem;
    }
    .held-dragon img {
        width: 18px;
        height: 18px;
        filter: invert(23%) sepia(75%) saturate(2000%) hue-rotate(337deg) brightness(85%);
    }

    .player-identity {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 6px;
    }

    .player-swatch {
        width: 13px;
        height: 13px;
        flex: 0 0 auto;
        border: 2px solid rgb(255 255 255 / 25%);
        border-radius: 50%;
        background: var(--player-color);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--player-color) 14%, transparent);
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
        gap: 4px;
        color: #9eafa2;
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
    }

    .player-score strong {
        color: #f1e8d1;
        font-size: 1.08rem;
    }

    .active-label {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 5px;
        border-radius: 999px;
        background: rgb(227 189 112 / 10%);
        padding: 2px 6px;
        color: #e3bd70;
        font-size: 0.65rem;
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
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(54px, 1fr));
        gap: 4px;
        border-top: 1px solid #34483b;
        padding-top: 6px;
    }

    .goods-counts {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 4px;
        color: #9eafa2;
        font-size: 0.72rem;
    }

    .goods-count {
        display: inline-flex;
        min-height: 34px;
        align-items: center;
        justify-content: center;
        gap: 5px;
        border: 1px solid #34483b;
        border-radius: 6px;
        background: #19261f;
        padding: 3px 2px;
    }

    .goods-count strong {
        color: #f1e8d1;
        font-size: 0.78rem;
        font-variant-numeric: tabular-nums;
    }

    .goods-count img {
        width: 28px;
        height: 28px;
        object-fit: contain;
    }

    .meeple-count {
        display: inline-flex;
        min-height: 26px;
        align-items: center;
        justify-content: center;
        gap: 4px;
        border: 1px solid #34483b;
        border-radius: 6px;
        background: #19261f;
        padding: 3px 4px;
        color: #b6c8ba;
        font-size: 0.72rem;
    }

    .meeple-count strong {
        color: #f1e8d1;
        font-variant-numeric: tabular-nums;
    }

    .meeple-icon {
        width: 14px;
        height: 16px;
        background-color: var(--player-color);
        mask: var(--meeple-mask) center / contain no-repeat;
        -webkit-mask: var(--meeple-mask) center / contain no-repeat;
    }

    .meeple-icon.meeple-big {
        width: 16px;
        height: 19px;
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
