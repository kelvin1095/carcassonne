<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import { getRotatedAnchor } from '#lib/game/boardView.ts';
    import { getTileFeatures, getRotatedTileDimensions } from '#lib/game/placement.ts';
    import { TILE_SIZE, GRID_GAP, type BoardBounds } from '#lib/game/board.ts';
    import type { Player } from '#lib/types/player.ts';
    import type { MeepleType } from '#lib/types/meeple.ts';
    import type { MeeplePlacement, PlacedTile, TileFeature } from '#lib/types/tiles.ts';

    let {
        placedTile,
        bounds,
        players,
        placementActive = false,
        placementFeatures = [],
        selectedFeatureId = null,
        onSelectFeature,
    }: {
        placedTile: PlacedTile;
        bounds: BoardBounds;
        players: Player[];
        placementActive?: boolean;
        placementFeatures?: TileFeature[];
        selectedFeatureId?: string | null;
        onSelectFeature: (featureId: string) => void;
    } = $props();

    const meepleDisplayById = $derived(
        new Map(
            players.flatMap((player) =>
                player.meeples.map(
                    (meeple) => [meeple.id, { color: player.color, type: meeple.type }] as const,
                ),
            ),
        ),
    );

    /** Resolves a meeple placement into its anchor and player appearance. */
    function getMeepleDisplay(
        placement: MeeplePlacement,
    ): { x: number; y: number; color: string; type: MeepleType } | null {
        const anchor = getTileFeatures(placedTile.tile).find(
            (feature) => feature.id === placement.featureId,
        )?.anchor;
        const meeple = meepleDisplayById.get(placement.meepleId);
        const rotatedAnchor = getRotatedAnchor(anchor, placedTile.rotation);
        return rotatedAnchor && meeple ? { ...rotatedAnchor, ...meeple } : null;
    }

    /** Limits each special-feature tile to the special meeple markers it contains. */
    function getVisibleMeeples(): MeeplePlacement[] {
        const specialFeatureIds = new Set(
            placedTile.meeples
                .filter(({ meepleId }) => {
                    const type = meepleDisplayById.get(meepleId)?.type;
                    return type === 'builder' || type === 'pig';
                })
                .map(({ featureId }) => featureId),
        );
        return placedTile.meeples.filter(({ meepleId, featureId }) => {
            if (!specialFeatureIds.has(featureId)) return true;
            const type = meepleDisplayById.get(meepleId)?.type;
            return type === 'builder' || type === 'pig';
        });
    }

    /** Builds the grid position and span for a rotated or composite tile. */
    function tileGridPosition() {
        const dimensions = getRotatedTileDimensions(placedTile.tile, placedTile.rotation);
        return `grid-column: ${placedTile.x - bounds.minX + 1} / span ${dimensions.width};
            grid-row: ${placedTile.y - bounds.minY + 1} / span ${dimensions.height};`;
    }
</script>

<div
    class="tile-overlay"
    class:meeple-placement-active={placementActive}
    style={tileGridPosition()}
>
    <TileDisplay
        tile={placedTile.tile}
        rotation={placedTile.rotation}
        boardCellSize={TILE_SIZE}
        gridGap={GRID_GAP}
    />
    {#each getVisibleMeeples() as meeple (meeple.meepleId)}
        {@const display = getMeepleDisplay(meeple)}
        {#if display}
            <span
                class="meeple-marker"
                class:meeple-big={display.type === 'big'}
                aria-hidden="true"
                style={`left: ${display.x * 100}%; top: ${display.y * 100}%; --meeple-color: ${display.color}; --meeple-mask: url('/meeple/${display.type === 'builder' || display.type === 'pig' ? display.type : 'meeple'}.svg');`}
            ></span>
        {/if}
    {/each}
    {#if placementActive}
        {#each placementFeatures as feature (feature.id)}
            {@const anchor = getRotatedAnchor(feature.anchor, placedTile.rotation)}
            {#if anchor}
                <button
                    type="button"
                    class="meeple-placement-point"
                    class:selected={selectedFeatureId === feature.id}
                    aria-label={`Choose ${feature.type} for meeple placement`}
                    title={`Place on ${feature.type}`}
                    aria-pressed={selectedFeatureId === feature.id}
                    style={`left: ${anchor.x * 100}%; top: ${anchor.y * 100}%;`}
                    onpointerdown={(event) => event.stopPropagation()}
                    onclick={() => onSelectFeature(feature.id)}
                ></button>
            {/if}
        {/each}
    {/if}
</div>

<style>
    .tile-overlay {
        position: relative;
        min-width: 0;
        min-height: 0;
        pointer-events: none;
    }
    .tile-overlay.meeple-placement-active {
        z-index: 5;
    }
    .meeple-marker {
        position: absolute;
        z-index: 4;
        width: 66px;
        height: 66px;
        transform: translate(-50%, -50%);
        background-color: var(--meeple-color);
        mask: var(--meeple-mask) center / contain no-repeat;
        -webkit-mask: var(--meeple-mask) center / contain no-repeat;
    }
    .meeple-marker.meeple-big {
        width: 88px;
        height: 88px;
    }
    .meeple-placement-point {
        position: absolute;
        z-index: 3;
        display: grid;
        width: 36px;
        height: 36px;
        padding: 0;
        place-items: center;
        transform: translate(-50%, -50%);
        border: 0;
        border-radius: 50%;
        background: transparent;
        cursor: pointer;
        pointer-events: auto;
    }
    .meeple-placement-point::before {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #fff;
        border: 1px solid #222;
        box-shadow:
            0 0 5px 2px rgb(255 255 255 / 80%),
            0 0 12px 4px rgb(255 255 255 / 45%);
        content: '';
        animation: meeple-point-pulse 1.6s ease-in-out infinite;
    }
    .meeple-placement-point.selected::before {
        background: #e3bd70;
        box-shadow: 0 0 7px 3px rgb(227 189 112 / 90%);
    }
    .meeple-placement-point:hover::before,
    .meeple-placement-point:focus-visible::before {
        animation-duration: 0.9s;
    }
    .meeple-placement-point:focus-visible {
        outline: 2px solid #e3bd70;
        outline-offset: 4px;
    }
    @keyframes meeple-point-pulse {
        0%,
        100% {
            transform: scale(0.85);
            box-shadow:
                0 0 4px 2px rgb(255 255 255 / 65%),
                0 0 9px 3px rgb(255 255 255 / 35%);
        }
        50% {
            transform: scale(1.2);
            box-shadow:
                0 0 7px 3px rgb(255 255 255 / 95%),
                0 0 16px 7px rgb(255 255 255 / 65%);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .meeple-placement-point::before {
            animation: none;
        }
    }
</style>
