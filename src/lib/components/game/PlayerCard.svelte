<script lang="ts">
    import type { MeepleType } from '#lib/types/meeple.ts';
    import type { Player } from '#lib/types/player.ts';

    let {
        player,
        active,
        meepleCounts,
        showGoods = false,
        holdsDragon = false,
        showTownHall = false,
    }: {
        player: Player;
        active: boolean;
        meepleCounts: { type: MeepleType; count: number }[];
        showGoods?: boolean;
        holdsDragon?: boolean;
        showTownHall?: boolean;
    } = $props();
</script>

<li
    class:is-active={active}
    aria-current={active ? 'true' : undefined}
    style={`--player-color: ${player.color}`}
>
    <div class="player-heading">
        <div class="player-identity">
            <span class="player-avatar" aria-hidden="true">
                <span class="player-avatar-icon"></span>
            </span>
            <span class="player-name">{player.name}</span>
        </div>
        <div class="player-stats">
            <span class="player-score"><strong>{player.score}</strong> pts</span>
            {#if showGoods}
                <div class="goods-counts" aria-label="Goods tokens">
                    <span
                        class="goods-count"
                        role="img"
                        aria-label={`${player.goods.chicken} chicken goods tokens`}
                    >
                        <img src="/other/chicken.png" alt="" aria-hidden="true" />
                        <strong aria-hidden="true">{player.goods.chicken}</strong>
                    </span>
                    <span
                        class="goods-count"
                        role="img"
                        aria-label={`${player.goods.wheat} wheat goods tokens`}
                    >
                        <img src="/other/wheat.png" alt="" aria-hidden="true" />
                        <strong aria-hidden="true">{player.goods.wheat}</strong>
                    </span>
                    <span
                        class="goods-count"
                        role="img"
                        aria-label={`${player.goods.cloth} cloth goods tokens`}
                    >
                        <img src="/other/cloth.png" alt="" aria-hidden="true" />
                        <strong aria-hidden="true">{player.goods.cloth}</strong>
                    </span>
                </div>
            {/if}
        </div>
    </div>
    {#if holdsDragon}
        <span class="held-dragon">
            <img src="/meeple/dragon.svg" alt="" aria-hidden="true" />
            Holding dragon
        </span>
    {/if}
    {#if showTownHall}
        <span
            class="town-hall-supply"
            aria-label={`${player.townHallAvailable ? 1 : 0} Town Hall available`}
        >
            <strong>{player.townHallAvailable ? 1 : 0}</strong>
            Town Hall in supply
        </span>
    {/if}
    <div class="meeple-counts" aria-label="Available pieces">
        {#each meepleCounts as meepleCount}
            <span
                class="meeple-count"
                role="img"
                aria-label={`${meepleCount.count} ${meepleCount.type} meeples available`}
            >
                <span
                    class="meeple-icon"
                    class:meeple-large={meepleCount.type === 'large'}
                    aria-hidden="true"
                    style={`--meeple-mask: url('/meeple/${meepleCount.type === 'regular' || meepleCount.type === 'large' ? 'meeple' : meepleCount.type}.svg')`}
                ></span>
                <strong aria-hidden="true">{meepleCount.count}</strong>
            </span>
        {/each}
    </div>
</li>

<style>
    li {
        position: relative;
        display: grid;
        gap: 7px;
        overflow: hidden;
        border: 2px solid rgba(212, 175, 55, 0.25);
        border-radius: 12px;
        background: #1d2b23;
        padding: 9px 10px 9px 18px;
    }

    li::before {
        content: '';
        position: absolute;
        inset: 0 auto 0 0;
        width: 8px;
        background: var(--player-color);
    }

    li::after {
        content: '';
        position: absolute;
        inset: 0 auto 0 6px;
        width: 2px;
        background: rgba(212, 175, 55, 0.25);
    }

    li.is-active {
        border: 2px solid transparent;
        background-image:
            linear-gradient(
                color-mix(in srgb, var(--player-color) 10%, #26382d),
                color-mix(in srgb, var(--player-color) 10%, #26382d)
            ),
            linear-gradient(
                115deg,
                #8a6d1a 0%,
                #d4af37 18%,
                #fff0a6 34%,
                #b98b2e 50%,
                #f0d875 66%,
                #8a6d1a 84%,
                #d4af37 100%
            );
        background-position:
            0 50%,
            0 50%;
        background-size:
            100% 100%,
            240% 240%;
        background-origin: padding-box, border-box;
        background-clip: padding-box, border-box;
        box-shadow:
            0 0 12px rgba(212, 175, 55, 0.24),
            inset 0 0 0 1px rgba(227, 189, 112, 0.08);
        animation: goldShimmer 4.5s ease-in-out infinite;
    }

    li.is-active::after {
        background-image: linear-gradient(
            115deg,
            #8a6d1a 0%,
            #d4af37 18%,
            #fff0a6 34%,
            #b98b2e 50%,
            #f0d875 66%,
            #8a6d1a 84%,
            #d4af37 100%
        );
        background-size: 240% 240%;
        animation: separatorGoldShimmer 4.5s ease-in-out infinite;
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
    .town-hall-supply {
        color: #b6c8ba;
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

    .player-avatar {
        width: 50px;
        height: 50px;
        flex: 0 0 auto;
        display: grid;
        place-items: center;
        border: 2px solid rgba(212, 175, 55, 0.42);
        border-radius: 50%;
        background: color-mix(in srgb, var(--player-color) 18%, #17261f);
        color: var(--player-color);
        box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.08);
    }

    .player-avatar-icon {
        width: 34px;
        height: 34px;
        display: block;
        transform: translateX(-1px);
        background: var(--player-color);
        mask: url('/meeple/meeple.svg') center / contain no-repeat;
        -webkit-mask: url('/meeple/meeple.svg') center / contain no-repeat;
    }

    li.is-active .player-avatar {
        border: 2px solid transparent;
        background-image:
            linear-gradient(
                color-mix(in srgb, var(--player-color) 18%, #17261f),
                color-mix(in srgb, var(--player-color) 18%, #17261f)
            ),
            linear-gradient(
                115deg,
                #8a6d1a 0%,
                #d4af37 18%,
                #fff0a6 34%,
                #b98b2e 50%,
                #f0d875 66%,
                #8a6d1a 84%,
                #d4af37 100%
            );
        background-position:
            0 50%,
            0 50%;
        background-size:
            100% 100%,
            240% 240%;
        background-origin: padding-box, border-box;
        background-clip: padding-box, border-box;
        box-shadow:
            0 0 8px rgba(212, 175, 55, 0.18),
            0 0 0 2px rgba(212, 175, 55, 0.08);
        animation: avatarGoldShimmer 4.5s ease-in-out infinite;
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

    .player-stats {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 2px;
    }

    .meeple-counts {
        display: flex;
        align-items: center;
        justify-content: space-evenly;
        border-top: 1px solid #34483b;
        padding-top: 6px;
    }

    .goods-counts {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
        color: #9eafa2;
        font-size: 0.72rem;
    }

    .goods-count {
        display: inline-flex;
        min-height: 34px;
        align-items: center;
        justify-content: center;
        gap: 5px;
        padding: 3px 0;
    }

    .goods-count strong {
        color: #f1e8d1;
        font-size: 0.78rem;
        font-variant-numeric: tabular-nums;
    }

    .goods-count img {
        width: 20px;
        height: 20px;
        object-fit: contain;
    }

    .meeple-count {
        display: inline-flex;
        min-height: 26px;
        min-width: 0;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 3px 0;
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

    .meeple-icon.meeple-large {
        width: 16px;
        height: 19px;
    }

    @keyframes goldShimmer {
        0%,
        100% {
            background-position:
                0 50%,
                0 50%;
        }
        50% {
            background-position:
                0 50%,
                100% 50%;
        }
    }

    @keyframes avatarGoldShimmer {
        0%,
        100% {
            background-position:
                0 50%,
                0 50%;
        }
        50% {
            background-position:
                0 50%,
                100% 50%;
        }
    }

    @keyframes separatorGoldShimmer {
        0%,
        100% {
            background-position: 0 50%;
        }
        50% {
            background-position: 100% 50%;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        li.is-active,
        li.is-active .player-avatar,
        li.is-active::after {
            animation: none;
        }
    }
</style>
