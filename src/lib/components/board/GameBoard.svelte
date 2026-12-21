<script lang="ts">
    import { onMount } from 'svelte';
    import BoardCell from './BoardCell.svelte';
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import type { Player } from '#lib/types/player.ts';
    import type {
        MeeplePlacement,
        PlacedTile,
        TileDefinition,
        TileFeature,
    } from '#lib/types/tiles.ts';
    import {
        getBoardBounds,
        getBoardCoordinates,
        getBoardSize,
        TILE_SIZE,
        GRID_GAP,
    } from '#lib/game/board.ts';
    import { canPlaceTile } from '#lib/game/game.ts';
    import {
        getTileFeatures,
        getOccupiedTileCells,
        getRotatedTileDimensions,
        getRotatedTileOriginOffset,
    } from '#lib/game/placement.ts';

    type TileBorderSegment = {
        key: string;
        left: number;
        top: number;
        width: number;
        height: number;
        preview: boolean;
    };

    let {
        placedTiles,
        players,
        meeplePlacementTile = null,
        meeplePlacementFeatures = [],
        dragPosition = null,
        previewTile,
        previewRotation = 0,
        onPlace,
        onPlaceMeeple,
    }: {
        placedTiles: PlacedTile[];
        players: Player[];
        meeplePlacementTile?: PlacedTile | null;
        meeplePlacementFeatures?: TileFeature[];
        dragPosition?: { x: number; y: number } | null;
        previewTile: TileDefinition | null;
        previewRotation?: number;
        onPlace: (x: number, y: number) => void;
        onPlaceMeeple: (featureId: string) => void;
    } = $props();

    // Board viewport
    let boardViewport: HTMLDivElement;
    let boardElement: HTMLDivElement;

    // Dragging state
    let isDragging = $state(false);
    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;
    let startScrollTop = 0;

    // Zoom
    let zoom = $state(1);

    const MIN_ZOOM = 0.5;
    const MAX_ZOOM = 2;
    const ZOOM_STEP = 1.1;

    const bounds = $derived(getBoardBounds(placedTiles));
    const boardSize = $derived(getBoardSize(bounds));
    const columns = $derived(boardSize.columns);
    const rows = $derived(boardSize.rows);
    const boardWidth = $derived(boardSize.width);
    const boardHeight = $derived(boardSize.height);

    onMount(() => {
        boardViewport.scrollLeft = boardViewport.clientWidth / 2;
        boardViewport.scrollTop = boardViewport.clientHeight / 2;
    });

    const occupiedCells = $derived(placedTiles.flatMap(getOccupiedTileCells));
    const occupiedCellKeys = $derived(new Set(occupiedCells.map(({ x, y }) => `${x},${y}`)));
    const meepleColors = $derived(
        new Map(
            players.flatMap((player) =>
                player.meeples.map((meeple) => [meeple.id, player.color] as const),
            ),
        ),
    );

    function getRotatedAnchor(
        anchor: { x: number; y: number } | undefined,
        rotation: number,
    ): { x: number; y: number } | null {
        if (!anchor) return null;

        let { x, y } = anchor;
        const turns = ((Math.trunc(rotation / 90) % 4) + 4) % 4;

        for (let turn = 0; turn < turns; turn++) {
            [x, y] = [1 - y, x];
        }

        return { x, y };
    }

    function getMeepleDisplay(
        tile: PlacedTile,
        placement: MeeplePlacement,
    ): { x: number; y: number; color: string } | null {
        const anchor = getTileFeatures(tile.tile).find(
            (feature) => feature.id === placement.featureId,
        )?.anchor;
        const color = meepleColors.get(placement.meepleId);
        const rotatedAnchor = getRotatedAnchor(anchor, tile.rotation);

        return rotatedAnchor && color ? { ...rotatedAnchor, color } : null;
    }

    const candidateCells = $derived.by(() => {
        const candidates = new Map<string, { x: number; y: number }>();

        for (const cell of occupiedCells) {
            const neighbors = [
                { x: cell.x, y: cell.y - 1 },
                { x: cell.x, y: cell.y + 1 },
                { x: cell.x + 1, y: cell.y },
                { x: cell.x - 1, y: cell.y },
            ];

            for (const cell of neighbors) {
                const key = `${cell.x},${cell.y}`;

                if (!occupiedCellKeys.has(key)) {
                    candidates.set(key, cell);
                }
            }
        }

        return [...candidates.values()];
    });
    const candidateCellKeys = $derived(new Set(candidateCells.map(({ x, y }) => `${x},${y}`)));

    const boardCells = $derived.by(() => {
        const cells = new Map<string, { x: number; y: number }>();

        for (const cell of [...occupiedCells, ...candidateCells]) {
            cells.set(`${cell.x},${cell.y}`, cell);
        }

        return [...cells.values()];
    });

    /** Begins panning the board with a primary-pointer press. */
    function handlePointerDown(event: PointerEvent) {
        if (event.button !== 0) return;

        isDragging = true;

        startX = event.clientX;
        startY = event.clientY;

        startScrollLeft = boardViewport.scrollLeft;
        startScrollTop = boardViewport.scrollTop;

        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    }

    /** Moves the board viewport according to the active pointer drag. */
    function handlePointerMove(event: PointerEvent) {
        if (!isDragging) return;

        const distanceX = event.clientX - startX;
        const distanceY = event.clientY - startY;

        boardViewport.scrollLeft = startScrollLeft - distanceX;
        boardViewport.scrollTop = startScrollTop - distanceY;
    }

    /** Ends board panning. */
    function handlePointerUp() {
        isDragging = false;
    }

    /** Suppresses the browser's native image drag behavior on board tiles. */
    function preventNativeDrag(event: DragEvent) {
        event.preventDefault();
    }

    /** Zooms around a pointer position while preserving the content beneath it. */
    function zoomAt(newZoom: number, pointerX: number, pointerY: number) {
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));

        if (nextZoom === zoom) return;

        const ratio = nextZoom / zoom;
        const viewportRect = boardViewport.getBoundingClientRect();
        const boardRect = boardElement.getBoundingClientRect();
        const viewportStyle = getComputedStyle(boardViewport);
        const viewportWidth =
            boardViewport.clientWidth -
            parseFloat(viewportStyle.paddingLeft) -
            parseFloat(viewportStyle.paddingRight);
        const viewportHeight =
            boardViewport.clientHeight -
            parseFloat(viewportStyle.paddingTop) -
            parseFloat(viewportStyle.paddingBottom);
        const contentWidth = Math.max(viewportWidth, boardWidth * zoom) + viewportWidth;
        const contentHeight = Math.max(viewportHeight, boardHeight * zoom) + viewportHeight;
        const nextContentWidth = Math.max(viewportWidth, boardWidth * nextZoom) + viewportWidth;
        const nextContentHeight = Math.max(viewportHeight, boardHeight * nextZoom) + viewportHeight;
        const boardLeft =
            boardRect.left -
            viewportRect.left -
            boardViewport.clientLeft +
            boardViewport.scrollLeft;
        const boardTop =
            boardRect.top - viewportRect.top - boardViewport.clientTop + boardViewport.scrollTop;
        const nextBoardLeft =
            boardLeft +
            (nextContentWidth - contentWidth) / 2 -
            (boardWidth * (nextZoom - zoom)) / 2;
        const nextBoardTop =
            boardTop +
            (nextContentHeight - contentHeight) / 2 -
            (boardHeight * (nextZoom - zoom)) / 2;
        const contentX = boardViewport.scrollLeft + pointerX;
        const contentY = boardViewport.scrollTop + pointerY;

        zoom = nextZoom;

        boardViewport.scrollLeft = nextBoardLeft + (contentX - boardLeft) * ratio - pointerX;
        boardViewport.scrollTop = nextBoardTop + (contentY - boardTop) * ratio - pointerY;
    }

    /** Changes zoom from the mouse wheel while keeping the cursor anchored. */
    function handleWheel(event: WheelEvent) {
        event.preventDefault();

        const rect = boardViewport.getBoundingClientRect();

        const pointerX = event.clientX - rect.left - boardViewport.clientLeft;

        const pointerY = event.clientY - rect.top - boardViewport.clientTop;

        const direction = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP;

        zoomAt(zoom * direction, pointerX, pointerY);
    }

    // Zoom buttons
    /** Zooms in toward the center of the board viewport. */
    function zoomIn() {
        zoomAt(zoom * ZOOM_STEP, boardViewport.clientWidth / 2, boardViewport.clientHeight / 2);
    }

    /** Zooms out from the center of the board viewport. */
    function zoomOut() {
        zoomAt(zoom / ZOOM_STEP, boardViewport.clientWidth / 2, boardViewport.clientHeight / 2);
    }

    /** Resets the board zoom to 100 percent. */
    function resetZoom() {
        zoomAt(1, boardViewport.clientWidth / 2, boardViewport.clientHeight / 2);
    }

    // Find the board cell underneath the mouse
    const previewPosition = $derived.by(() => {
        if (!dragPosition || !boardElement) return null;
        return getBoardCoordinates(
            dragPosition.x,
            dragPosition.y,
            boardElement.getBoundingClientRect(),
            zoom,
            bounds,
        );
    });

    const previewOriginPosition = $derived.by(() => {
        if (!previewPosition || !previewTile) return null;

        const originOffset = getRotatedTileOriginOffset(previewTile, previewRotation);

        return {
            x: previewPosition.x - originOffset.x,
            y: previewPosition.y - originOffset.y,
        };
    });

    // Build the preview tile
    const previewPlacedTile = $derived.by(() => {
        if (!previewOriginPosition || !previewTile) return null;

        const tileCells = getOccupiedTileCells({
            tile: previewTile,
            x: previewOriginPosition.x,
            y: previewOriginPosition.y,
            rotation: previewRotation,
            meeples: [],
        });
        const touchesCandidateCell = tileCells.some(({ x, y }) =>
            candidateCellKeys.has(`${x},${y}`),
        );

        if (!touchesCandidateCell) return null;

        return {
            tile: previewTile,
            x: previewOriginPosition.x,
            y: previewOriginPosition.y,
            rotation: previewRotation,
            meeples: [],
        };
    });

    const tileBorderSegments = $derived.by(() => {
        const tiles = previewPlacedTile ? [...placedTiles, previewPlacedTile] : placedTiles;
        const owners = new Map<string, PlacedTile>();

        for (const tile of tiles) {
            const dimensions = getRotatedTileDimensions(tile.tile, tile.rotation);

            for (let row = 0; row < dimensions.height; row++) {
                for (let column = 0; column < dimensions.width; column++) {
                    owners.set(`${tile.x + column},${tile.y + row}`, tile);
                }
            }
        }

        const segments = new Map<string, TileBorderSegment>();
        const borderWidth = 1 / zoom;
        const pitch = TILE_SIZE + GRID_GAP;

        function addSegment(
            orientation: 'horizontal' | 'vertical',
            x: number,
            y: number,
            preview: boolean,
        ) {
            const horizontal = orientation === 'horizontal';

            const key = `${orientation}-${x}-${y}`;
            const existing = segments.get(key);
            segments.set(key, {
                key,
                left: (x - bounds.minX) * pitch,
                top: (y - bounds.minY) * pitch,
                width: horizontal ? TILE_SIZE : borderWidth,
                height: horizontal ? borderWidth : TILE_SIZE,
                preview: preview || (existing?.preview ?? false),
            });
        }

        for (const tile of tiles) {
            const dimensions = getRotatedTileDimensions(tile.tile, tile.rotation);
            const isPreview = tile === previewPlacedTile;

            for (let row = 0; row < dimensions.height; row++) {
                for (let column = 0; column < dimensions.width; column++) {
                    const x = tile.x + column;
                    const y = tile.y + row;
                    const topOwner = owners.get(`${x},${y - 1}`);
                    const leftOwner = owners.get(`${x - 1},${y}`);
                    const rightOwner = owners.get(`${x + 1},${y}`);
                    const bottomOwner = owners.get(`${x},${y + 1}`);

                    if (!topOwner) addSegment('horizontal', x, y, isPreview);
                    if (!leftOwner) addSegment('vertical', x, y, isPreview);
                    if (rightOwner !== tile) {
                        addSegment(
                            'vertical',
                            x + 1,
                            y,
                            isPreview || rightOwner === previewPlacedTile,
                        );
                    }
                    if (bottomOwner !== tile) {
                        addSegment(
                            'horizontal',
                            x,
                            y + 1,
                            isPreview || bottomOwner === previewPlacedTile,
                        );
                    }
                }
            }
        }

        return [...segments.values()];
    });

    const isValidPlacement = $derived.by(() => {
        if (!previewPlacedTile) return false;
        return canPlaceTile(
            {
                tile: previewPlacedTile.tile,
                x: previewPlacedTile.x,
                y: previewPlacedTile.y,
                rotation: previewPlacedTile.rotation,
            },
            placedTiles,
        );
    });

    /** Stops panning and places the valid preview tile on pointer release. */
    function handleBoardPointerUp() {
        handlePointerUp();

        if (!previewPlacedTile || !isValidPlacement) return;

        onPlace(previewPlacedTile.x, previewPlacedTile.y);
    }

    function tileGridPosition(x: number, y: number, tile: TileDefinition, rotation: number) {
        const dimensions = getRotatedTileDimensions(tile, rotation);

        return `grid-column: ${x - bounds.minX + 1} / span ${dimensions.width};
            grid-row: ${y - bounds.minY + 1} / span ${dimensions.height};`;
    }

    function previewTilePosition(tile: PlacedTile) {
        const dimensions = getRotatedTileDimensions(tile.tile, tile.rotation);
        const pitch = TILE_SIZE + GRID_GAP;

        return `left: ${(tile.x - bounds.minX) * pitch}px;
            top: ${(tile.y - bounds.minY) * pitch}px;
            width: ${dimensions.width * TILE_SIZE + Math.max(0, dimensions.width - 1) * GRID_GAP}px;
            height: ${dimensions.height * TILE_SIZE + Math.max(0, dimensions.height - 1) * GRID_GAP}px;`;
    }
</script>

<div class="board-panel">
    <!-- Zoom controls -->
    <div class="board-toolbar">
        <span>{Math.round(zoom * 100)}%</span>
        <button onclick={zoomOut} aria-label="Zoom out"> - </button>
        <button onclick={zoomIn} aria-label="Zoom in"> + </button>
        <button onclick={resetZoom}> Reset </button>
    </div>

    <div
        class="board-container"
        role="region"
        aria-label="Game board"
        bind:this={boardViewport}
        onwheel={handleWheel}
        onpointerdown={handlePointerDown}
        onpointermove={handlePointerMove}
        onpointerup={handleBoardPointerUp}
        onpointercancel={handlePointerUp}
        ondragstart={preventNativeDrag}
    >
        <div
            class="board-sizer"
            style={`width: calc(max(100%, ${boardWidth * zoom}px) + 100%);
                height: calc(max(100%, ${boardHeight * zoom}px) + 100%);
            `}
        >
            <div
                class="board"
                bind:this={boardElement}
                class:dragging={isDragging}
                style={`
                    grid-template-columns: repeat(${columns}, ${TILE_SIZE}px);
                    grid-template-rows: repeat(${rows}, ${TILE_SIZE}px);
                    gap: ${GRID_GAP}px;
                    transform: scale(${zoom});
                `}
            >
                {#each boardCells as cell (`${cell.x}-${cell.y}`)}
                    {#if !occupiedCellKeys.has(`${cell.x},${cell.y}`)}
                        <div
                            style={`grid-column: ${cell.x - bounds.minX + 1};
                                grid-row: ${cell.y - bounds.minY + 1};`}
                        >
                            <BoardCell />
                        </div>
                    {/if}
                {/each}
                {#each placedTiles as placedTile (`${placedTile.x}-${placedTile.y}`)}
                    <div
                        class="tile-overlay"
                        style={tileGridPosition(
                            placedTile.x,
                            placedTile.y,
                            placedTile.tile,
                            placedTile.rotation,
                        )}
                    >
                        <TileDisplay
                            tile={placedTile.tile}
                            rotation={placedTile.rotation}
                            boardCellSize={TILE_SIZE}
                            gridGap={GRID_GAP}
                        />
                        {#each placedTile.meeples as meeple (meeple.meepleId)}
                            {@const display = getMeepleDisplay(placedTile, meeple)}
                            {#if display}
                                <span
                                    class="meeple-marker"
                                    aria-hidden="true"
                                    style={`left: ${display.x * 100}%; top: ${display.y * 100}%; --meeple-color: ${display.color};`}
                                ></span>
                            {/if}
                        {/each}
                        {#if meeplePlacementTile?.x === placedTile.x && meeplePlacementTile?.y === placedTile.y}
                            {#each meeplePlacementFeatures as feature (feature.id)}
                                {@const anchor = getRotatedAnchor(
                                    feature.anchor,
                                    placedTile.rotation,
                                )}
                                {#if anchor}
                                    <button
                                        type="button"
                                        class="meeple-placement-point"
                                        aria-label={`Place meeple on ${feature.type}`}
                                        title={`Place on ${feature.type}`}
                                        style={`left: ${anchor.x * 100}%; top: ${anchor.y * 100}%;`}
                                        onpointerdown={(event) => event.stopPropagation()}
                                        onclick={() => onPlaceMeeple(feature.id)}
                                    ></button>
                                {/if}
                            {/each}
                        {/if}
                    </div>
                {/each}
                {#if previewPlacedTile}
                    <div
                        class="tile-overlay preview-overlay"
                        class:valid={isValidPlacement}
                        class:invalid={!isValidPlacement}
                        style={previewTilePosition(previewPlacedTile)}
                    >
                        <TileDisplay
                            tile={previewPlacedTile.tile}
                            rotation={previewPlacedTile.rotation}
                            boardCellSize={TILE_SIZE}
                            gridGap={GRID_GAP}
                        />
                    </div>
                {/if}
                <div class="tile-border-layer" aria-hidden="true">
                    {#each tileBorderSegments as segment (segment.key)}
                        <div
                            class="tile-border"
                            class:preview-border={segment.preview}
                            class:valid={segment.preview && isValidPlacement}
                            class:invalid={segment.preview && !isValidPlacement}
                            style={`left: ${segment.left}px; top: ${segment.top}px; width: ${segment.width}px; height: ${segment.height}px;`}
                        ></div>
                    {/each}
                </div>
            </div>
        </div>
    </div>
</div>

<style>
    .board-panel {
        width: 100%;
    }

    .board-toolbar {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        margin-bottom: 8px;
    }

    .board-toolbar button {
        padding: 6px 12px;
        border: 1px solid #657b69;
        border-radius: 6px;
        background: #25372a;
        color: #e4ecdf;
        cursor: pointer;
        font-size: 16px;
    }

    .board-toolbar button:hover {
        background: #304632;
    }

    .board-container {
        width: 100%;
        height: 600px;
        overflow: auto;
        scrollbar-width: none;
        background: #2e2a24;
        border-radius: 8px;
        padding: 12px;
        box-sizing: border-box;
    }

    .board-container::-webkit-scrollbar {
        display: none;
    }

    .board-sizer {
        display: grid;
        min-width: 100%;
        min-height: 100%;
        place-items: center;
    }

    .board {
        position: relative;
        display: grid;
        width: max-content;
        margin: auto;
        cursor: grab;
        touch-action: none;
    }

    .tile-overlay {
        position: relative;
        z-index: 1;
        min-width: 0;
        min-height: 0;
        pointer-events: none;
    }

    .meeple-marker {
        position: absolute;
        z-index: 2;
        width: 70px;
        height: 70px;
        transform: translate(-50%, -50%);
        background-color: var(--meeple-color);
        mask: url('/meeple/meeple.svg') center / contain no-repeat;
        -webkit-mask: url('/meeple/meeple.svg') center / contain no-repeat;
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
        background: #ffffff;
        border: 1px solid #222222;
        box-shadow:
            0 0 5px 2px rgb(255 255 255 / 80%),
            0 0 12px 4px rgb(255 255 255 / 45%);
        content: '';
        animation: meeple-point-pulse 1.6s ease-in-out infinite;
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

    .tile-border-layer {
        display: none;
        position: absolute;
        z-index: 3;
        inset: 0;
        pointer-events: none;
    }

    .tile-border {
        position: absolute;
        background: #2e2a24;
        pointer-events: none;
    }

    .preview-border {
        opacity: 0.25;
    }

    .preview-border.valid {
        opacity: 0.7;
    }

    .preview-border.invalid {
        opacity: 0.25;
    }

    .preview-overlay {
        position: absolute;
        z-index: 2;
        opacity: 0.25;
    }

    .preview-overlay.valid {
        opacity: 0.7;
    }

    .board.dragging {
        cursor: grabbing;
        user-select: none;
    }
</style>
