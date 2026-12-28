<script lang="ts">
    import { onMount, tick } from 'svelte';
    import type { Snippet } from 'svelte';
    import BoardCell from './BoardCell.svelte';
    import BoardTile from './BoardTile.svelte';
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import type { Player } from '#lib/types/player.ts';
    import type { DragonState, TowerState } from '#lib/types/game.ts';
    import type { MeeplePlacementTarget, PlacedTile, TileDefinition } from '#lib/types/tiles.ts';
    import { getBoardBounds, getBoardSize } from '#lib/game/board.ts';
    import { GRID_GAP, TILE_SIZE } from '#lib/game/config.ts';
    import { getRotatedTileDimensions } from '#lib/game/placement.ts';
    import { getBoardViewCells } from '#lib/game/boardView.ts';
    import { getTilePlacementPreview, isTilePreviewValid } from '#lib/game/tilePreview.ts';
    import {
        BOARD_ZOOM_INITIAL,
        BOARD_ZOOM_MAX,
        BOARD_ZOOM_MIN,
        BOARD_ZOOM_STEP,
    } from '#lib/game/config.ts';

    let {
        placedTiles,
        players,
        scoringMeepleIds = new Set(),
        meeplePlacementTile = null,
        meeplePlacementTargets = [],
        selectedMeepleTargetKey = null,
        dragPosition = null,
        previewTileDefinition,
        previewRotation = 0,
        dragon = null,
        fairyMeepleId = null,
        towers = [],
        onPlace,
        onSelectMeepleTarget,
        overlay,
    }: {
        placedTiles: PlacedTile[];
        players: Player[];
        scoringMeepleIds?: Set<string>;
        meeplePlacementTile?: PlacedTile | null;
        meeplePlacementTargets?: MeeplePlacementTarget[];
        selectedMeepleTargetKey?: string | null;
        dragPosition?: { x: number; y: number } | null;
        previewTileDefinition: TileDefinition | null;
        previewRotation?: number;
        dragon?: DragonState | null;
        fairyMeepleId?: string | null;
        towers?: TowerState[];
        onPlace: (x: number, y: number) => void;
        onSelectMeepleTarget: (target: MeeplePlacementTarget) => void;
        overlay?: Snippet;
    } = $props();

    // Board viewport
    let boardViewport: HTMLDivElement;
    let boardElement: HTMLDivElement | undefined;

    // Dragging state
    let isDragging = $state(false);
    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;
    let startScrollTop = 0;

    // Zoom
    let zoom = $state(BOARD_ZOOM_INITIAL);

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

    const boardView = $derived(getBoardViewCells(placedTiles));
    const candidateCells = $derived(boardView.candidates);
    const candidateCellKeys = $derived(new Set(candidateCells.map(({ x, y }) => `${x},${y}`)));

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
        const nextZoom = Math.max(BOARD_ZOOM_MIN, Math.min(BOARD_ZOOM_MAX, newZoom));

        if (nextZoom === zoom || !boardViewport || !boardElement) return;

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

        const direction = event.deltaY < 0 ? BOARD_ZOOM_STEP : 1 / BOARD_ZOOM_STEP;

        zoomAt(zoom * direction, pointerX, pointerY);
    }

    // Zoom buttons
    /** Zooms in toward the center of the board viewport. */
    function zoomIn() {
        zoomAt(
            zoom * BOARD_ZOOM_STEP,
            boardViewport.clientWidth / 2,
            boardViewport.clientHeight / 2,
        );
    }

    /** Zooms out from the center of the board viewport. */
    function zoomOut() {
        zoomAt(
            zoom / BOARD_ZOOM_STEP,
            boardViewport.clientWidth / 2,
            boardViewport.clientHeight / 2,
        );
    }

    /** Resets the board zoom to 100 percent. */
    function resetZoom() {
        zoomAt(1, boardViewport.clientWidth / 2, boardViewport.clientHeight / 2);
    }

    let cachedPreviewPlacement: PlacedTile | null = null;
    const previewPlacement = $derived.by(() => {
        const nextPreview = getTilePlacementPreview(
            dragPosition,
            boardElement?.getBoundingClientRect() ?? null,
            bounds,
            zoom,
            previewTileDefinition,
            previewRotation,
            candidateCellKeys,
        );
        if (
            nextPreview?.tile === cachedPreviewPlacement?.tile &&
            nextPreview?.x === cachedPreviewPlacement?.x &&
            nextPreview?.y === cachedPreviewPlacement?.y &&
            nextPreview?.rotation === cachedPreviewPlacement?.rotation
        ) {
            return cachedPreviewPlacement;
        }
        cachedPreviewPlacement = nextPreview;
        return nextPreview;
    });

    const isValidPlacement = $derived(isTilePreviewValid(previewPlacement, placedTiles));

    /** Stops panning and places the valid preview tile on pointer release. */
    async function handleBoardPointerUp() {
        handlePointerUp();

        if (!previewPlacement || !isValidPlacement || !boardElement) return;

        const previousBounds = bounds;
        const previousRect = boardElement.getBoundingClientRect();
        const previousOrigin = {
            x: previousRect.left - previousBounds.minX * (TILE_SIZE + GRID_GAP) * zoom,
            y: previousRect.top - previousBounds.minY * (TILE_SIZE + GRID_GAP) * zoom,
        };
        onPlace(previewPlacement.x, previewPlacement.y);
        await tick();

        const nextRect = boardElement.getBoundingClientRect();
        const nextOrigin = {
            x: nextRect.left - bounds.minX * (TILE_SIZE + GRID_GAP) * zoom,
            y: nextRect.top - bounds.minY * (TILE_SIZE + GRID_GAP) * zoom,
        };

        boardViewport.scrollLeft += nextOrigin.x - previousOrigin.x;
        boardViewport.scrollTop += nextOrigin.y - previousOrigin.y;
    }

    /** Calculates a preview tile's grid position and rendered dimensions. */
    function previewPlacementPosition(placement: PlacedTile) {
        const dimensions = getRotatedTileDimensions(placement.tile, placement.rotation);
        const pitch = TILE_SIZE + GRID_GAP;

        return `left: ${(placement.x - bounds.minX) * pitch}px;
            top: ${(placement.y - bounds.minY) * pitch}px;
            width: ${dimensions.width * TILE_SIZE + Math.max(0, dimensions.width - 1) * GRID_GAP}px;
            height: ${dimensions.height * TILE_SIZE + Math.max(0, dimensions.height - 1) * GRID_GAP}px;`;
    }
</script>

<div class="board-panel">
    <div class="board-canvas">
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
                    {#each candidateCells as cell (`${cell.x}-${cell.y}`)}
                        <div
                            style={`grid-column: ${cell.x - bounds.minX + 1};
                                grid-row: ${cell.y - bounds.minY + 1};`}
                        >
                            <BoardCell />
                        </div>
                    {/each}
                    {#each placedTiles as placedTile (`${placedTile.x}-${placedTile.y}`)}
                        {@const tileTargets = meeplePlacementTargets.filter(
                            ({ tileX, tileY }) => tileX === placedTile.x && tileY === placedTile.y,
                        )}
                        <BoardTile
                            {placedTile}
                            {bounds}
                            {players}
                            {scoringMeepleIds}
                            placementActive={Boolean(meeplePlacementTile && tileTargets.length > 0)}
                            placementTargets={tileTargets}
                            selectedTargetKey={selectedMeepleTargetKey}
                            {dragon}
                            {fairyMeepleId}
                            {towers}
                            onSelectTarget={onSelectMeepleTarget}
                        />
                    {/each}
                    {#if previewPlacement}
                        <div
                            class="tile-overlay preview-overlay"
                            class:valid={isValidPlacement}
                            class:invalid={!isValidPlacement}
                            style={previewPlacementPosition(previewPlacement)}
                        >
                            <TileDisplay
                                tile={previewPlacement.tile}
                                rotation={previewPlacement.rotation}
                                boardCellSize={TILE_SIZE}
                                gridGap={GRID_GAP}
                            />
                        </div>
                    {/if}
                </div>
            </div>
        </div>
        {@render overlay?.()}
        <div class="board-toolbar">
            <button onclick={zoomOut} aria-label="Zoom out"> - </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button onclick={zoomIn} aria-label="Zoom in"> + </button>
            <button onclick={resetZoom}> Reset </button>
        </div>
    </div>
</div>

<style>
    .board-panel {
        position: relative;
        width: 100%;
        min-height: 0;
        flex: 1;
    }

    .board-canvas {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 0;
    }

    .board-toolbar {
        position: absolute;
        z-index: 10;
        right: 16px;
        bottom: 16px;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        border: 1px solid #405548;
        border-radius: 8px;
        background: rgb(25 38 31 / 65%);
        padding: 6px;
        backdrop-filter: blur(4px);
    }

    .board-toolbar button {
        padding: 6px 12px;
        border: 1px solid #657b69;
        border-radius: 8px;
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
        height: 100%;
        overflow: auto;
        scrollbar-width: none;
        background: #2e2a24;
        border-radius: 12px;
        padding: 16px;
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

    .preview-overlay {
        position: absolute;
        z-index: 2;
        opacity: 0.25;
    }

    .preview-overlay.valid {
        opacity: 0.75;
    }

    .preview-overlay.invalid {
        opacity: 0.25;
    }

    .board.dragging {
        cursor: grabbing;
        user-select: none;
    }
</style>
