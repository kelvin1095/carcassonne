<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import { getRotatedAnchor } from '#lib/game/boardView.ts';
    import {
        getRotatedTileSegments,
        getTileFeatures,
        getRotatedTileDimensions,
    } from '#lib/game/placement.ts';
    import { type BoardBounds } from '#lib/game/board.ts';
    import { GRID_GAP, TILE_SIZE } from '#lib/game/config.ts';
    import type { Player } from '#lib/types/player.ts';
    import type { MeepleType } from '#lib/types/meeple.ts';
    import type { DragonState, TowerState } from '#lib/types/game.ts';
    import {
        getMeeplePlacementTargetKey,
        type MeeplePlacement,
        type MeeplePlacementTarget,
        type PlacedTile,
    } from '#lib/types/tiles.ts';

    let {
        placedTile,
        bounds,
        players,
        scoringMeepleIds = new Set(),
        placementActive = false,
        placementTargets = [],
        selectedTargetKey = null,
        dragon = null,
        fairyMeepleId = null,
        towers = [],
        onSelectTarget,
    }: {
        placedTile: PlacedTile;
        bounds: BoardBounds;
        players: Player[];
        scoringMeepleIds?: Set<string>;
        placementActive?: boolean;
        placementTargets?: MeeplePlacementTarget[];
        selectedTargetKey?: string | null;
        dragon?: DragonState | null;
        fairyMeepleId?: string | null;
        towers?: TowerState[];
        onSelectTarget: (target: MeeplePlacementTarget) => void;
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
    const featuresById = $derived(
        new Map(getTileFeatures(placedTile.tile).map((feature) => [feature.id, feature])),
    );
    const dragonRotation = $derived(
        dragon?.direction === 'north'
            ? 270
            : dragon?.direction === 'east'
              ? 0
              : dragon?.direction === 'south'
                ? 90
                : 180,
    );
    const towerDisplays = $derived(
        towers.flatMap((tower) => {
            if (tower.tileX !== placedTile.x || tower.tileY !== placedTile.y) return [];
            const anchor = featuresById.get(tower.featureId)?.anchor;
            const rotatedAnchor = getRotatedAnchor(anchor, placedTile.rotation);
            return rotatedAnchor ? [{ tower, x: rotatedAnchor.x, y: rotatedAnchor.y + 0.1 }] : [];
        }),
    );
    const dragonAnchor = $derived.by(() => {
        if (!dragon) return null;
        const dimensions = getRotatedTileDimensions(placedTile.tile, placedTile.rotation);
        const relativeX = dragon.cellX - placedTile.x;
        const relativeY = dragon.cellY - placedTile.y;
        const containsCell = getRotatedTileSegments(placedTile.tile, placedTile.rotation).some(
            (segment) => segment.x === relativeX && segment.y === relativeY,
        );
        if (!containsCell) {
            return null;
        }
        const width = dimensions.width * TILE_SIZE + (dimensions.width - 1) * GRID_GAP;
        const height = dimensions.height * TILE_SIZE + (dimensions.height - 1) * GRID_GAP;
        return {
            x: (relativeX * (TILE_SIZE + GRID_GAP) + TILE_SIZE / 2) / width,
            y: (relativeY * (TILE_SIZE + GRID_GAP) + TILE_SIZE / 2) / height,
        };
    });

    /** Resolves a meeple placement into its anchor and player appearance. */
    function getMeepleDisplay(
        placement: MeeplePlacement,
    ): { x: number; y: number; color: string; type: MeepleType; towerHeight?: number } | null {
        const anchor = featuresById.get(placement.featureId)?.anchor;
        const meeple = meepleDisplayById.get(placement.meepleId);
        const rotatedAnchor = getRotatedAnchor(anchor, placedTile.rotation);
        const tower = towerDisplays.find(({ tower }) => tower.featureId === placement.featureId);
        return rotatedAnchor && meeple
            ? {
                  ...rotatedAnchor,
                  y: rotatedAnchor.y + (tower ? 0.1 : 0),
                  ...meeple,
                  towerHeight: tower?.tower.height,
              }
            : null;
    }

    /** Limits each special-feature tile to the special meeple markers it contains. */
    function getVisibleMeeplePlacements(): MeeplePlacement[] {
        const specialFeatureIds = new Set(
            placedTile.meeplePlacements
                .filter(({ meepleId }) => {
                    const type = meepleDisplayById.get(meepleId)?.type;
                    return type === 'builder' || type === 'pig';
                })
                .map(({ featureId }) => featureId),
        );
        return placedTile.meeplePlacements.filter(({ meepleId, featureId }) => {
            if (meepleId === fairyMeepleId) return true;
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
    {#if dragonAnchor && dragon}
        <span
            class="dragon-marker"
            role="img"
            aria-label={`Dragon facing ${dragon.direction}`}
            style={`left: ${dragonAnchor.x * 100}%; top: ${dragonAnchor.y * 100}%; --dragon-rotation: ${dragonRotation}deg; --dragon-arrow-rotation: ${dragonRotation}deg;`}
        >
            <span class="dragon-icon" aria-hidden="true"></span>
            <span class="dragon-direction" aria-hidden="true"></span>
        </span>
    {/if}
    {#each towerDisplays as towerDisplay (towerDisplay.tower.featureId)}
        <span
            class="tower-marker"
            role="img"
            aria-label={`Tower height ${towerDisplay.tower.height}`}
            style={`left: ${towerDisplay.x * 100}%; top: ${towerDisplay.y * 100}%;`}
        >
            {#each Array(towerDisplay.tower.height) as _, floorIndex}
                <span class="tower-floor" style={`--floor-index: ${floorIndex}`}></span>
            {/each}
        </span>
    {/each}
    {#each getVisibleMeeplePlacements() as placement (placement.meepleId)}
        {@const display = getMeepleDisplay(placement)}
        {#if display}
            <span
                class="meeple-marker"
                class:meeple-large={display.type === 'large'}
                class:meeple-lying={placement.state === 'lying'}
                class:tower-meeple={display.towerHeight !== undefined}
                class:scoring-highlight={scoringMeepleIds.has(placement.meepleId)}
                aria-hidden="true"
                style={`left: ${display.x * 100}%; top: ${display.y * 100}%; --tower-height: ${display.towerHeight ?? 0}; --meeple-color: ${display.color}; --meeple-mask: url('/meeple/${display.type === 'regular' || display.type === 'large' ? 'meeple' : display.type}.svg');`}
            ></span>
            {#if placement.meepleId === fairyMeepleId}
                <img
                    class="fairy-marker"
                    class:tower-meeple={display.towerHeight !== undefined}
                    src="/meeple/fairy.svg"
                    alt="Fairy"
                    style={`left: ${display.x * 100}%; top: ${display.y * 100}%; --tower-height: ${display.towerHeight ?? 0};`}
                />
            {/if}
        {/if}
    {/each}
    {#if placementActive}
        {#each placementTargets as target (getMeeplePlacementTargetKey(target))}
            {@const feature = featuresById.get(target.featureId)}
            {@const anchor = getRotatedAnchor(feature?.anchor, placedTile.rotation)}
            {#if feature && anchor}
                <button
                    type="button"
                    class="meeple-placement-point"
                    class:selected={selectedTargetKey === getMeeplePlacementTargetKey(target)}
                    aria-label={`Choose ${feature.type} for meeple placement`}
                    title={`Place on ${feature.type}`}
                    aria-pressed={selectedTargetKey === getMeeplePlacementTargetKey(target)}
                    style={`left: ${anchor.x * 100}%; top: ${anchor.y * 100}%;`}
                    onpointerdown={(event) => event.stopPropagation()}
                    onclick={() => onSelectTarget(target)}
                ></button>
            {/if}
        {/each}
    {/if}
</div>

<style>
    .tile-overlay {
        --tower-floor-height: 12px;
        --meeple-size: 66px;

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
        width: var(--meeple-size);
        height: var(--meeple-size);
        transform: translate(-50%, -50%);
        background-color: var(--meeple-color);
        mask: var(--meeple-mask) center / contain no-repeat;
        -webkit-mask: var(--meeple-mask) center / contain no-repeat;
    }
    .meeple-marker.meeple-large {
        width: 88px;
        height: 88px;
    }
    .meeple-marker.meeple-lying {
        transform: translate(-50%, -50%) rotate(90deg);
    }
    .meeple-marker.scoring-highlight {
        animation: scoring-meeple-fade 3s ease-in-out infinite;
        filter: drop-shadow(0 0 3px rgb(255 255 255 / 100%))
            drop-shadow(0 0 9px rgb(227 189 112 / 95%));
    }
    .fairy-marker {
        position: absolute;
        z-index: 6;
        width: 42px;
        height: 42px;
        transform: translate(0, -70%);
        object-fit: contain;
        filter: drop-shadow(0 2px 2px rgb(0 0 0 / 45%));
    }
    .tower-meeple {
        /* The meeple SVG's feet sit about 35% of its height below its center. */
        --watchman-lift: calc(
            (var(--tower-height) - 0.5) * var(--tower-floor-height) + 0.35 * var(--meeple-size)
        );
    }
    .meeple-marker.tower-meeple {
        transform: translate(-50%, calc(-50% - var(--watchman-lift)));
    }
    .fairy-marker.tower-meeple {
        transform: translate(0, calc(-70% - var(--watchman-lift)));
    }
    .dragon-marker {
        position: absolute;
        z-index: 5;
        width: 92px;
        height: 54px;
        transform: translate(-50%, -50%);
        filter: drop-shadow(0 3px 2px rgb(0 0 0 / 45%));
    }
    .dragon-icon {
        display: block;
        width: 100%;
        height: 100%;
        transform: rotate(var(--dragon-rotation));
        background: #be2f2f;
        mask: url('/meeple/dragon.svg') center / contain no-repeat;
        -webkit-mask: url('/meeple/dragon.svg') center / contain no-repeat;
    }
    .dragon-direction {
        position: absolute;
        top: 50%;
        right: -10px;
        width: 0;
        height: 0;
        transform: translateY(-50%) rotate(var(--dragon-arrow-rotation));
        border-top: 6px solid transparent;
        border-bottom: 6px solid transparent;
        border-left: 10px solid #f5eedb;
        transform-origin: -36px 50%;
    }
    .tower-marker {
        position: absolute;
        z-index: 3;
        width: 40px;
        height: var(--tower-floor-height);
        transform: translate(-50%, -50%);
    }
    .tower-floor {
        position: absolute;
        left: 0;
        width: 40px;
        height: var(--tower-floor-height);
        bottom: calc(var(--floor-index) * var(--tower-floor-height));
        border: 1px solid rgb(35 35 35 / 70%);
        border-radius: 3px;
        background: #888;
        box-shadow: 0 2px 3px rgb(0 0 0 / 35%);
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
    @keyframes scoring-meeple-fade {
        0%,
        100% {
            opacity: 0.75;
        }
        50% {
            opacity: 1;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .meeple-placement-point::before {
            animation: none;
        }
        .meeple-marker.scoring-highlight {
            animation: none;
        }
    }
</style>
