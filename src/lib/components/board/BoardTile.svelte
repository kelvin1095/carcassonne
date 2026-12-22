<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import MeeplePlacementPanel from './MeeplePlacementPanel.svelte';
    import { getRotatedAnchor } from '#lib/game/boardView.ts';
    import { getTileFeatures, getRotatedTileDimensions } from '#lib/game/placement.ts';
    import { TILE_SIZE, GRID_GAP, type BoardBounds } from '#lib/game/board.ts';
    import type { Player } from '#lib/types/player.ts';
    import type { MeeplePlacementOptions, MeepleType } from '#lib/types/meeple.ts';
    import type { MeeplePlacement, PlacedTile, TileFeature } from '#lib/types/tiles.ts';

    let {
        placedTile,
        bounds,
        players,
        placementActive = false,
        placementFeatures = [],
        placementOptions = new Map(),
        onPlaceMeeple,
        onSkipMeeple,
    }: {
        placedTile: PlacedTile;
        bounds: BoardBounds;
        players: Player[];
        placementActive?: boolean;
        placementFeatures?: TileFeature[];
        placementOptions?: Map<string, MeeplePlacementOptions>;
        onPlaceMeeple: (featureId: string, meepleTypes: MeepleType[]) => boolean;
        onSkipMeeple: () => void;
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
        <MeeplePlacementPanel
            features={placementFeatures}
            options={placementOptions}
            rotation={placedTile.rotation}
            onPlace={onPlaceMeeple}
            onSkip={onSkipMeeple}
        />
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
</style>
