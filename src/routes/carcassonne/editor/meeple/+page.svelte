<script lang="ts">
    import { onMount } from 'svelte';
    import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
    import { riverTiles } from '#lib/data/riverTiles.ts';
    import { innsAndCathedralsTiles } from '#lib/data/innsAndCathedralsTiles.ts';
    import { tradersAndBuildersTiles } from '#lib/data/tradersAndBuildersTiles.ts';
    import { dragonAndFairyTiles } from '#lib/data/dragonAndFairyTiles.ts';
    import { towersAndThievesTiles } from '#lib/data/towersAndThievesTiles.ts';
    import { messengersAndMayorsTiles } from '#lib/data/messengersAndMayorsTiles.ts';
    import { joustsAndCrestsTiles } from '#lib/data/joustsAndCrestsTiles.ts';
    import { siegeAndDefenseTiles } from '#lib/data/siegeAndDefenseTiles.ts';
    import { castlesAndBridgesTiles } from '#lib/data/castlesAndBridgesTiles.ts';
    import { sheepAndShepherdsTiles } from '#lib/data/sheepAndShepherdsTiles.ts';
    import { circusAndArtistsTiles } from '#lib/data/circusAndArtistsTiles.ts';
    import { getTileFeatures } from '#lib/game/placement.ts';
    import type { TileDefinition } from '#lib/types/tiles.ts';

    type AnchorPoint = { x: number; y: number };
    type AnchorMap = Record<string, Record<string, AnchorPoint>>;
    type TileGroup = { name: string; tiles: TileDefinition[] };

    const storageKey = 'carcassonne-feature-anchors-v1';
    const tileGroups: TileGroup[] = [
        { name: 'Base game', tiles: baseGameTiles },
        { name: 'The River', tiles: riverTiles },
        { name: 'Inns & Cathedrals', tiles: innsAndCathedralsTiles },
        { name: 'Traders & Builders', tiles: tradersAndBuildersTiles },
        { name: 'Dragon & Fairy', tiles: dragonAndFairyTiles },
        { name: 'Towers & Thieves', tiles: towersAndThievesTiles },
        { name: 'Messengers & Mayors', tiles: messengersAndMayorsTiles },
        { name: 'Jousts & Crests', tiles: joustsAndCrestsTiles },
        { name: 'Siege & Defense', tiles: siegeAndDefenseTiles },
        { name: 'Castles & Bridges', tiles: castlesAndBridgesTiles },
        { name: 'Sheep & Shepherds', tiles: sheepAndShepherdsTiles },
        { name: 'Circus & Artists', tiles: circusAndArtistsTiles },
    ];
    const tiles = tileGroups.flatMap(({ tiles }) => tiles);
    const featureIdsByTileId = new Map(
        tiles.map((tile) => [tile.id, new Set(getTileFeatures(tile).map(({ id }) => id))]),
    );
    const initialTile = tiles.find((tile) => getTileFeatures(tile).length > 0) ?? tiles[0];

    let selectedTileId = $state(initialTile?.id ?? '');
    let selectedFeatureId = $state(initialTile ? (getTileFeatures(initialTile)[0]?.id ?? '') : '');
    let tileFilter = $state('');
    let anchors = $state<AnchorMap>({});
    let storageMessage = $state('');
    let copyMessage = $state('');
    let importMessage = $state('');
    let importFailed = $state(false);
    let imageError = $state(false);
    let tileImage = $state<HTMLImageElement>();

    const selectedTile = $derived(tiles.find(({ id }) => id === selectedTileId) ?? null);
    const features = $derived(selectedTile ? getTileFeatures(selectedTile) : []);
    const selectedFeature = $derived(features.find(({ id }) => id === selectedFeatureId) ?? null);
    const selectedAnchor = $derived(
        selectedTile && selectedFeatureId
            ? (anchors[selectedTile.id]?.[selectedFeatureId] ?? null)
            : null,
    );
    const tileAnchorEntries = $derived(
        selectedTile ? Object.entries(anchors[selectedTile.id] ?? {}) : [],
    );
    const savedAnchorCount = $derived(
        Object.values(anchors).reduce(
            (count, tileAnchors) => count + Object.keys(tileAnchors).length,
            0,
        ),
    );
    const filteredTileGroups = $derived.by(() => {
        const filter = tileFilter.trim().toLowerCase();

        return tileGroups
            .map((group) => ({
                ...group,
                tiles: group.tiles.filter(
                    (tile) =>
                        !filter ||
                        tile.id.toLowerCase().includes(filter) ||
                        tile.category.toLowerCase().includes(filter),
                ),
            }))
            .filter(({ tiles }) => tiles.length > 0);
    });
    const exportJson = $derived.by(() => {
        const sortedAnchors = Object.fromEntries(
            Object.entries(anchors)
                .sort(([leftTileId], [rightTileId]) => leftTileId.localeCompare(rightTileId))
                .map(([tileId, tileAnchors]) => [
                    tileId,
                    Object.fromEntries(
                        Object.entries(tileAnchors).sort(([leftFeatureId], [rightFeatureId]) =>
                            leftFeatureId.localeCompare(rightFeatureId),
                        ),
                    ),
                ]),
        );

        return JSON.stringify(sortedAnchors, null, 2);
    });
    const anchorCode = $derived(
        selectedAnchor
            ? `anchor: { x: ${formatCoordinate(selectedAnchor.x)}, y: ${formatCoordinate(selectedAnchor.y)} },`
            : '',
    );

    onMount(() => {
        try {
            const stored = localStorage.getItem(storageKey);
            if (!stored) return;

            const parsed: unknown = JSON.parse(stored);
            if (!isAnchorMap(parsed)) {
                throw new Error('Saved anchor data has an invalid format.');
            }

            anchors = parsed;
        } catch (error) {
            storageMessage =
                error instanceof Error
                    ? `Could not load saved anchors: ${error.message}`
                    : 'Could not load saved anchors.';
        }
    });

    /** Checks whether an unknown value is a plain record. */
    function isRecord(value: unknown): value is Record<string, unknown> {
        return typeof value === 'object' && value !== null && !Array.isArray(value);
    }

    /** Checks whether an unknown value is a normalized anchor point. */
    function isAnchorPoint(value: unknown): value is AnchorPoint {
        return (
            isRecord(value) &&
            typeof value.x === 'number' &&
            Number.isFinite(value.x) &&
            value.x >= 0 &&
            value.x <= 1 &&
            typeof value.y === 'number' &&
            Number.isFinite(value.y) &&
            value.y >= 0 &&
            value.y <= 1
        );
    }

    /** Checks whether an unknown value is a valid anchor map. */
    function isAnchorMap(value: unknown): value is AnchorMap {
        if (!isRecord(value)) return false;

        return Object.values(value).every(
            (tileAnchors) =>
                isRecord(tileAnchors) && Object.values(tileAnchors).every(isAnchorPoint),
        );
    }

    /** Parses imported JSON and rejects unsupported anchor data. */
    function parseImport(value: unknown): AnchorMap {
        if (!isRecord(value)) {
            throw new Error('Expected a JSON object keyed by tile ID.');
        }

        const imported: AnchorMap = {};

        for (const [tileId, rawTileAnchors] of Object.entries(value)) {
            const featureIds = featureIdsByTileId.get(tileId);
            if (!featureIds) {
                throw new Error(`Unknown tile ID "${tileId}".`);
            }
            if (!isRecord(rawTileAnchors)) {
                throw new Error(`Anchors for tile "${tileId}" must be an object.`);
            }

            const tileAnchors: Record<string, AnchorPoint> = {};
            for (const [featureId, point] of Object.entries(rawTileAnchors)) {
                if (!featureIds.has(featureId)) {
                    throw new Error(`Unknown feature ID "${featureId}" on tile "${tileId}".`);
                }
                if (!isAnchorPoint(point)) {
                    throw new Error(
                        `Anchor for "${tileId}.${featureId}" must have x and y values from 0 to 1.`,
                    );
                }

                tileAnchors[featureId] = point;
            }

            imported[tileId] = tileAnchors;
        }

        return imported;
    }

    /** Formats a decimal coordinate for compact display. */
    function formatCoordinate(value: number): string {
        return Number(value.toFixed(4)).toString();
    }

    /** Stores and persists the current anchor map. */
    function saveAnchors(nextAnchors: AnchorMap) {
        anchors = nextAnchors;

        try {
            localStorage.setItem(storageKey, JSON.stringify(nextAnchors));
            storageMessage = '';
        } catch (error) {
            storageMessage =
                error instanceof Error
                    ? `Could not save anchors: ${error.message}`
                    : 'Could not save anchors.';
        }
    }

    /** Selects a tile and resets its feature selection. */
    function selectTile(tileId: string) {
        selectedTileId = tileId;
        const tile = tiles.find(({ id }) => id === tileId);
        selectedFeatureId = tile ? (getTileFeatures(tile)[0]?.id ?? '') : '';
        imageError = false;
    }

    /** Places or moves an anchor at the pointer position on the selected tile. */
    function placeAnchor(event: MouseEvent) {
        if (!selectedTile || !selectedFeatureId || !tileImage) return;

        const rect = tileImage.getBoundingClientRect();
        const point = {
            x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
            y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
        };
        const nextAnchors = {
            ...anchors,
            [selectedTile.id]: {
                ...anchors[selectedTile.id],
                [selectedFeatureId]: point,
            },
        };

        copyMessage = '';
        saveAnchors(nextAnchors);
    }

    /** Removes the currently selected feature anchor. */
    function clearSelectedAnchor() {
        if (!selectedTile || !selectedFeatureId || !selectedAnchor) return;

        const tileAnchors = { ...anchors[selectedTile.id] };
        delete tileAnchors[selectedFeatureId];
        const nextAnchors = { ...anchors };

        if (Object.keys(tileAnchors).length > 0) {
            nextAnchors[selectedTile.id] = tileAnchors;
        } else {
            delete nextAnchors[selectedTile.id];
        }

        copyMessage = '';
        saveAnchors(nextAnchors);
    }

    /** Copies text and reports the result through the local status message. */
    async function copyText(text: string, message: string) {
        try {
            await navigator.clipboard.writeText(text);
            copyMessage = message;
        } catch {
            copyMessage = 'Clipboard access failed. Select the text below and copy it manually.';
        }
    }

    /** Imports an anchor JSON file or pasted JSON value. */
    async function importAnchors(event: Event) {
        const input = event.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;

        try {
            const parsed: unknown = JSON.parse(await file.text());
            const imported = parseImport(parsed);
            const merged: AnchorMap = { ...anchors };

            for (const [tileId, tileAnchors] of Object.entries(imported)) {
                merged[tileId] = {
                    ...anchors[tileId],
                    ...tileAnchors,
                };
            }

            const importedCount = Object.values(imported).reduce(
                (count, tileAnchors) => count + Object.keys(tileAnchors).length,
                0,
            );

            saveAnchors(merged);
            copyMessage = '';
            importFailed = false;
            importMessage = `Merged ${importedCount} anchors from ${file.name}. Imported values replace matching anchors.`;
        } catch (error) {
            importFailed = true;
            importMessage =
                error instanceof Error ? `Import failed: ${error.message}` : 'Import failed.';
        }
    }

    /** Downloads the anchor map as a JSON file. */
    function downloadJson() {
        const blob = new Blob([exportJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'carcassonne-feature-anchors.json';
        link.click();
        URL.revokeObjectURL(url);
    }

    // // Order features code
    // const edgeOrder = [
    //     'centre',
    //     'north-west',
    //     'north',
    //     'north-east',
    //     'east-north',
    //     'east',
    //     'south-east',
    //     'south-west',
    //     'west-south',
    //     'west-north',
    //     'west',
    // ];
    // const edgeRank = new Map(edgeOrder.map((edge, index) => [edge, index]));

    // tradersAndBuildersTiles.forEach((tile) => {
    //     if (!tile.features) return;

    //     tile.features.sort((a, b) => a.id.localeCompare(b.id));

    //     tile.features.forEach((feature) => {
    //         feature.edges.sort(
    //             (a, b) => (edgeRank.get(a) ?? Infinity) - (edgeRank.get(b) ?? Infinity),
    //         );
    //     });
    // });
    // console.log(tradersAndBuildersTiles);

    // // Merge anchors to tiles code
    // import anchorsByTile from '#lib/data/meepleLocation.json';

    // const meepleAnchors = anchorsByTile as Record<string, Record<string, { x: number; y: number }>>;

    // const tilesWithAnchors = joustsAndCrestsTiles.map((tile) => {
    //     if (!('features' in tile)) return tile;

    //     return {
    //         ...tile,
    //         features: tile.features.map((feature) => ({
    //             ...feature,
    //             anchor: meepleAnchors[tile.id]?.[feature.id] ?? feature.anchor,
    //         })),
    //     };
    // });
    // console.log(tilesWithAnchors);
</script>

<svelte:head>
    <title>Meeple Anchor Editor - Carcassonne</title>
    <meta
        name="description"
        content="Click tile artwork to record normalized meeple anchor coordinates for each feature."
    />
</svelte:head>

<main class="editor-page">
    <header class="page-header">
        <div>
            <p class="eyebrow">Tile development tool</p>
            <h1>Meeple anchor editor</h1>
            <p class="intro">
                Choose a tile and feature, then click the artwork to mark where its meeple should
                appear. Anchors are saved in this browser as normalized coordinates from 0 to 1.
            </p>
        </div>
        <nav aria-label="Main navigation">
            <a href="/carcassonne">Home</a>
            <a href="/carcassonne/editor">Editor tools</a>
            <a href="/carcassonne/editor/definition">Tile definition editor</a>
            <a href="/carcassonne/play">Game</a>
        </nav>
    </header>

    <div class="workspace">
        <aside class="controls">
            <label class="field-label" for="tile-filter">Find a tile</label>
            <input
                id="tile-filter"
                class="text-input"
                type="search"
                placeholder="Filter by tile ID or category"
                bind:value={tileFilter}
            />

            <label class="field-label" for="tile-select">Tile</label>
            <select
                id="tile-select"
                class="select-input"
                value={selectedTileId}
                onchange={(event) => selectTile(event.currentTarget.value)}
            >
                {#each filteredTileGroups as group (group.name)}
                    <optgroup label={group.name}>
                        {#each group.tiles as tile (tile.id)}
                            <option value={tile.id}>{tile.id} · {tile.category}</option>
                        {/each}
                    </optgroup>
                {/each}
            </select>

            {#if selectedTile}
                <section class="feature-section" aria-labelledby="features-heading">
                    <div class="section-heading">
                        <h2 id="features-heading">Features</h2>
                        <span>{features.length}</span>
                    </div>

                    {#if features.length > 0}
                        <div class="feature-list">
                            {#each features as feature, index (feature.id)}
                                {@const point = anchors[selectedTile.id]?.[feature.id]}
                                <button
                                    type="button"
                                    class="feature-button"
                                    class:selected={selectedFeatureId === feature.id}
                                    aria-pressed={selectedFeatureId === feature.id}
                                    onclick={() => {
                                        selectedFeatureId = feature.id;
                                        copyMessage = '';
                                    }}
                                >
                                    <span class="feature-number">{index + 1}</span>
                                    <span class="feature-name">
                                        <strong>{feature.id}</strong>
                                        <small>{feature.type}</small>
                                    </span>
                                    <span class="feature-status">
                                        {point
                                            ? `${(point.x * 100).toFixed(1)}%, ${(point.y * 100).toFixed(1)}%`
                                            : 'Not set'}
                                    </span>
                                </button>
                            {/each}
                        </div>
                    {:else}
                        <p class="empty-note">This tile has no feature definitions yet.</p>
                    {/if}
                </section>

                {#if selectedFeature}
                    <section class="selection-summary" aria-live="polite">
                        <p>Selected feature</p>
                        <strong>{selectedFeature.id}</strong>
                        <span>{selectedFeature.type}</span>
                        <div class="edge-list">
                            <span>Edges</span>
                            <div>
                                {#each selectedFeature.edges as edge (`${selectedFeature.id}-${edge}`)}
                                    <code>{edge}</code>
                                {/each}
                            </div>
                        </div>
                        {#if selectedAnchor}
                            <div class="coordinate-fields">
                                <label>
                                    <span>X</span>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        value={(selectedAnchor.x * 100).toFixed(1)}
                                        aria-label="Anchor X coordinate in percent"
                                        onchange={(event) => {
                                            const value = Number(event.currentTarget.value);
                                            if (!Number.isFinite(value)) return;
                                            const point = {
                                                ...selectedAnchor,
                                                x: Math.max(0, Math.min(100, value)) / 100,
                                            };
                                            saveAnchors({
                                                ...anchors,
                                                [selectedTile.id]: {
                                                    ...anchors[selectedTile.id],
                                                    [selectedFeature.id]: point,
                                                },
                                            });
                                        }}
                                    />
                                    <span>%</span>
                                </label>
                                <label>
                                    <span>Y</span>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        value={(selectedAnchor.y * 100).toFixed(1)}
                                        aria-label="Anchor Y coordinate in percent"
                                        onchange={(event) => {
                                            const value = Number(event.currentTarget.value);
                                            if (!Number.isFinite(value)) return;
                                            const point = {
                                                ...selectedAnchor,
                                                y: Math.max(0, Math.min(100, value)) / 100,
                                            };
                                            saveAnchors({
                                                ...anchors,
                                                [selectedTile.id]: {
                                                    ...anchors[selectedTile.id],
                                                    [selectedFeature.id]: point,
                                                },
                                            });
                                        }}
                                    />
                                    <span>%</span>
                                </label>
                            </div>
                            <button class="text-button" type="button" onclick={clearSelectedAnchor}>
                                Clear this anchor
                            </button>
                        {:else}
                            <span class="hint">Click the artwork to place its anchor.</span>
                        {/if}
                    </section>
                {/if}
            {/if}
        </aside>

        <section class="canvas-panel" aria-label="Tile anchor canvas">
            {#if selectedTile}
                <div class="canvas-heading">
                    <div>
                        <h2>{selectedTile.id}</h2>
                        <p>
                            {selectedTile.category}
                            {#if selectedFeature}
                                · placing {selectedFeature.id}
                            {/if}
                        </p>
                    </div>
                    <span class="click-hint">Click to place or move anchor</span>
                </div>

                <div class="image-stage">
                    {#if imageError}
                        <p class="image-error">Could not load tile artwork: {selectedTile.image}</p>
                    {:else}
                        <button
                            type="button"
                            class="image-canvas"
                            aria-label="Click to set the selected feature's meeple anchor"
                            onclick={placeAnchor}
                            disabled={!selectedFeature}
                        >
                            <img
                                bind:this={tileImage}
                                src={selectedTile.image}
                                alt={`Tile artwork for ${selectedTile.id}`}
                                draggable="false"
                                onerror={() => (imageError = true)}
                            />
                            {#each features as feature, index (feature.id)}
                                {@const point = anchors[selectedTile.id]?.[feature.id]}
                                {#if point}
                                    <span
                                        class="anchor-marker"
                                        class:active={feature.id === selectedFeatureId}
                                        style={`left: ${point.x * 100}%; top: ${point.y * 100}%;`}
                                        title={`${feature.id} (${(point.x * 100).toFixed(1)}%, ${(point.y * 100).toFixed(1)}%)`}
                                    >
                                        {index + 1}
                                    </span>
                                {/if}
                            {/each}
                        </button>
                    {/if}
                </div>

                <div class="canvas-footer">
                    <span>
                        {tileAnchorEntries.length} of {features.length} features have anchors on this
                        tile
                    </span>
                    <span>Anchors are relative to the unrotated image.</span>
                </div>
            {:else}
                <p class="empty-note">No tile matches that filter.</p>
            {/if}
        </section>
    </div>

    <section class="export-panel" aria-labelledby="export-heading">
        <div class="export-heading">
            <div>
                <p class="eyebrow">Progress saved locally</p>
                <h2 id="export-heading">Export anchors</h2>
                <p>
                    {savedAnchorCount} anchors saved. Export the JSON as a backup, or copy a selected
                    feature’s property into its tile definition.
                </p>
                <p class="import-note">
                    Import merges anchors: incoming values replace matching tile/features while
                    other saved anchors are kept.
                </p>
            </div>
            <div class="export-actions">
                <label class="import-button">
                    Import JSON
                    <input type="file" accept=".json,application/json" onchange={importAnchors} />
                </label>
                <button
                    type="button"
                    class="secondary-button"
                    onclick={() => copyText(exportJson, 'JSON copied.')}
                >
                    Copy JSON
                </button>
                <button type="button" class="secondary-button" onclick={downloadJson}>
                    Download JSON
                </button>
                {#if anchorCode}
                    <button
                        type="button"
                        class="primary-button"
                        onclick={() => copyText(anchorCode, 'Feature anchor property copied.')}
                    >
                        Copy selected property
                    </button>
                {/if}
            </div>
        </div>

        {#if selectedAnchor && selectedTile && selectedFeature}
            <p class="code-preview">
                In <code>{selectedTile.id}</code> → <code>{selectedFeature.id}</code>:
                <code>{anchorCode}</code>
            </p>
        {/if}

        <textarea
            class="export-json"
            aria-label="Feature anchor JSON export"
            readonly
            value={exportJson}
            spellcheck="false"></textarea>
        {#if copyMessage}
            <p class="status-message" role="status">{copyMessage}</p>
        {/if}
        {#if importMessage}
            <p
                class:error-message={importFailed}
                class:status-message={!importFailed}
                role={importFailed ? 'alert' : 'status'}
            >
                {importMessage}
            </p>
        {/if}
        {#if storageMessage}
            <p class="error-message" role="alert">{storageMessage}</p>
        {/if}
    </section>
</main>

<style>
    .editor-page {
        width: min(1440px, calc(100% - 40px));
        margin: 0 auto;
        padding: 32px 0 64px;
        color: #e8eee8;
    }

    .page-header,
    .export-heading {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 24px;
    }

    .page-header {
        margin-bottom: 28px;
    }

    .eyebrow {
        margin: 0 0 8px;
        color: #e3bd70;
        font-size: 0.76rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
    }

    h1,
    h2,
    p {
        margin-top: 0;
    }

    h1 {
        margin-bottom: 10px;
        color: #f5eedb;
        font-family: Georgia, serif;
        font-size: clamp(2rem, 5vw, 3rem);
        font-weight: 500;
    }

    .intro,
    .export-heading p {
        max-width: 760px;
        margin-bottom: 0;
        color: #b8c5ba;
        line-height: 1.6;
    }

    nav {
        display: flex;
        flex: 0 0 auto;
        gap: 16px;
        padding-top: 8px;
    }

    nav a {
        color: #e3bd70;
        text-decoration: none;
    }

    nav a:hover {
        text-decoration: underline;
    }

    .workspace {
        display: grid;
        grid-template-columns: minmax(270px, 360px) minmax(0, 1fr);
        align-items: start;
        gap: 20px;
    }

    .controls,
    .canvas-panel,
    .export-panel {
        border: 1px solid #405b4a;
        border-radius: 16px;
        background: linear-gradient(145deg, #1d3025, #17241d 72%);
    }

    .controls {
        display: grid;
        gap: 10px;
        padding: 20px;
    }

    .field-label {
        margin-top: 4px;
        color: #dce6da;
        font-size: 0.88rem;
        font-weight: 650;
    }

    .text-input,
    .select-input {
        width: 100%;
        min-height: 42px;
        padding: 9px 11px;
        border: 1px solid #536a58;
        border-radius: 8px;
        background: #142019;
        color: #f2f4ee;
        font: inherit;
    }

    .feature-section {
        margin-top: 14px;
    }

    .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
    }

    .section-heading h2,
    .canvas-heading h2,
    .export-heading h2 {
        margin: 0;
        color: #f5eedb;
        font-size: 1.15rem;
    }

    .section-heading > span {
        color: #aabbab;
        font-size: 0.82rem;
    }

    .feature-list {
        display: grid;
        max-height: 350px;
        gap: 6px;
        overflow-y: auto;
    }

    .feature-button {
        display: grid;
        grid-template-columns: 28px minmax(0, 1fr) auto;
        align-items: center;
        gap: 9px;
        padding: 9px;
        border: 1px solid transparent;
        border-radius: 9px;
        background: #1b2b20;
        color: #e8eee8;
        cursor: pointer;
        text-align: left;
    }

    .feature-button:hover,
    .feature-button.selected {
        border-color: #9db58b;
        background: #293d2d;
    }

    .feature-number {
        display: grid;
        width: 24px;
        height: 24px;
        place-items: center;
        border: 1px solid #748b70;
        border-radius: 50%;
        color: #e3bd70;
        font-size: 0.78rem;
        font-weight: 700;
    }

    .feature-name {
        display: grid;
        min-width: 0;
        gap: 2px;
    }

    .feature-name strong {
        overflow: hidden;
        font-size: 0.83rem;
        text-overflow: ellipsis;
    }

    .feature-name small,
    .feature-status {
        color: #aabbab;
        font-size: 0.72rem;
    }

    .feature-status {
        text-align: right;
    }

    .selection-summary {
        display: grid;
        gap: 4px;
        margin-top: 8px;
        padding: 12px;
        border-radius: 10px;
        background: #142019;
    }

    .selection-summary p,
    .selection-summary > span {
        margin: 0;
        color: #aabbab;
        font-size: 0.8rem;
    }

    .edge-list {
        display: grid;
        gap: 6px;
        margin-top: 6px;
        color: #aabbab;
        font-size: 0.8rem;
    }

    .edge-list > div {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
    }

    .edge-list code {
        padding: 3px 6px;
        border: 1px solid #405b4a;
        border-radius: 5px;
        background: #1d3025;
        color: #e3bd70;
        font-size: 0.75rem;
    }

    .selection-summary strong {
        color: #f5eedb;
    }

    .coordinate-fields {
        display: flex;
        gap: 10px;
        margin-top: 8px;
    }

    .coordinate-fields label {
        display: flex;
        align-items: center;
        gap: 5px;
        color: #c8d3c7;
        font-size: 0.82rem;
    }

    .coordinate-fields input {
        width: 82px;
        padding: 5px 7px;
        border: 1px solid #536a58;
        border-radius: 6px;
        background: #1d3025;
        color: #f2f4ee;
        font: inherit;
    }

    .hint,
    .empty-note {
        color: #aabbab;
        font-size: 0.83rem;
        line-height: 1.5;
    }

    .empty-note {
        margin: 8px 0 0;
    }

    .text-button {
        justify-self: start;
        margin-top: 4px;
        padding: 4px 0;
        border: 0;
        background: none;
        color: #e3bd70;
        cursor: pointer;
        font: inherit;
        font-size: 0.8rem;
    }

    .canvas-panel {
        min-height: 520px;
        padding: clamp(16px, 3vw, 28px);
    }

    .canvas-heading {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
    }

    .canvas-heading p {
        margin: 5px 0 0;
        color: #aabbab;
        font-size: 0.84rem;
    }

    .click-hint {
        padding: 7px 10px;
        border-radius: 999px;
        background: #293d2d;
        color: #dce6da;
        font-size: 0.76rem;
        text-align: center;
    }

    .image-stage {
        display: grid;
        min-height: 420px;
        place-items: center;
        padding: 24px 0;
    }

    .image-canvas {
        position: relative;
        display: block;
        width: min(100%, 640px);
        margin: 0 auto;
        padding: 0;
        overflow: visible;
        border: 0;
        background: transparent;
        cursor: crosshair;
        line-height: 0;
    }

    .image-canvas:disabled {
        cursor: not-allowed;
    }

    .image-canvas img {
        display: block;
        width: 100%;
        height: auto;
        user-select: none;
    }

    .anchor-marker {
        position: absolute;
        display: grid;
        width: 26px;
        height: 26px;
        place-items: center;
        transform: translate(-50%, -50%);
        border: 2px solid #f5eedb;
        border-radius: 50%;
        background: #324d38;
        box-shadow: 0 1px 5px rgb(0 0 0 / 80%);
        color: #fff;
        font-size: 0.72rem;
        font-weight: 700;
        line-height: 1;
        pointer-events: none;
    }

    .anchor-marker.active {
        z-index: 1;
        width: 34px;
        height: 34px;
        border-color: #fff1b7;
        background: #a25736;
        box-shadow:
            0 0 0 3px rgb(255 241 183 / 35%),
            0 2px 8px rgb(0 0 0 / 80%);
    }

    .image-error {
        color: #f2b4a9;
        text-align: center;
    }

    .canvas-footer {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        color: #aabbab;
        font-size: 0.78rem;
    }

    .export-panel {
        margin-top: 20px;
        padding: clamp(18px, 3vw, 28px);
    }

    .export-heading {
        align-items: center;
    }

    .export-heading h2 {
        margin-bottom: 6px;
        font-family: Georgia, serif;
        font-size: 1.55rem;
        font-weight: 500;
    }

    .export-heading p:not(.eyebrow) {
        font-size: 0.88rem;
    }

    .export-heading .import-note {
        margin-top: 8px;
        font-size: 0.78rem !important;
    }

    .export-actions {
        display: flex;
        flex: 0 0 auto;
        flex-wrap: wrap;
        gap: 8px;
    }

    .export-actions button,
    .export-actions .import-button {
        position: relative;
        display: inline-flex;
        align-items: center;
        min-height: 38px;
        padding: 8px 12px;
        border: 1px solid #657b69;
        border-radius: 7px;
        cursor: pointer;
        font: inherit;
        font-size: 0.8rem;
    }

    .import-button {
        overflow: hidden;
        background: #25372a;
        color: #e4ecdf;
    }

    .import-button input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        cursor: pointer;
    }

    .secondary-button {
        background: #25372a;
        color: #e4ecdf;
    }

    .primary-button {
        border-color: #d3b26e !important;
        background: #d3b26e;
        color: #1c271e;
        font-weight: 700 !important;
    }

    .code-preview {
        margin: 18px 0 8px;
        color: #b8c5ba;
        font-size: 0.86rem;
    }

    .code-preview code {
        color: #f5d992;
    }

    .export-json {
        display: block;
        width: 100%;
        min-height: 180px;
        margin-top: 14px;
        padding: 12px;
        resize: vertical;
        border: 1px solid #405b4a;
        border-radius: 8px;
        background: #101a14;
        color: #dce6da;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.8rem;
        line-height: 1.5;
    }

    .status-message,
    .error-message {
        margin: 8px 0 0;
        font-size: 0.83rem;
    }

    .status-message {
        color: #b9d9b2;
    }

    .error-message {
        color: #f2b4a9;
    }

    @media (max-width: 850px) {
        .workspace {
            grid-template-columns: minmax(0, 1fr);
        }

        .controls {
            order: 1;
        }

        .canvas-panel {
            order: 0;
            min-height: 0;
        }

        .image-stage {
            min-height: 0;
        }

        .export-heading {
            align-items: flex-start;
            flex-direction: column;
        }
    }

    @media (max-width: 560px) {
        .editor-page {
            width: min(100% - 24px, 1440px);
            padding-top: 20px;
        }

        .page-header {
            flex-direction: column;
        }

        .page-header nav {
            padding-top: 0;
        }

        .canvas-heading,
        .canvas-footer {
            flex-direction: column;
        }

        .click-hint {
            align-self: flex-start;
        }
    }
</style>
