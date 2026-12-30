<script lang="ts">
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
    import type {
        Direction,
        EdgeType,
        FeatureConnection,
        FeatureType,
        CompositeTileDefinition,
        TileCategory,
        TileDefinition,
        TileFeature,
        TileRole,
    } from '#lib/types/tiles.ts';

    const tileGroups = [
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
    const templates = tileGroups.flatMap(({ name, tiles }) =>
        tiles.map((tile) => ({ name, tile })),
    );
    const directions: Direction[] = ['north', 'east', 'south', 'west'];
    const edgeTypes: EdgeType[] = ['field', 'road', 'city', 'river'];
    const categories: TileCategory[] = ['regular', 'start', 'river', 'prize', 'tower'];
    const featureTypes: FeatureType[] = [
        'field',
        'road',
        'city',
        'river',
        'monastery',
        'dragonHoard',
        'tower',
    ];
    const featureConnections: {
        value: FeatureConnection;
        label: string;
        description: string;
        position: string;
    }[] = [
        { value: 'north-west', label: 'NW', description: 'North-West corner', position: 'nw' },
        { value: 'north', label: 'N', description: 'North edge', position: 'n' },
        { value: 'north-east', label: 'NE', description: 'North-East corner', position: 'ne' },
        { value: 'east-north', label: 'E-N', description: 'East edge, north half', position: 'en' },
        { value: 'east', label: 'E', description: 'East edge', position: 'e' },
        {
            value: 'east-south',
            label: 'E-S',
            description: 'East edge, south half',
            position: 'es',
        },
        { value: 'south-east', label: 'SE', description: 'South-East corner', position: 'se' },
        { value: 'south', label: 'S', description: 'South edge', position: 's' },
        { value: 'south-west', label: 'SW', description: 'South-West corner', position: 'sw' },
        { value: 'west-south', label: 'W-S', description: 'West edge, south half', position: 'ws' },
        { value: 'west', label: 'W', description: 'West edge', position: 'w' },
        { value: 'west-north', label: 'W-N', description: 'West edge, north half', position: 'wn' },
    ];

    /** Checks whether a template uses a multi-cell composite definition. */
    function isCompositeTile(value: TileDefinition): value is CompositeTileDefinition {
        return value.segments !== undefined;
    }

    /** Deep-clones a template so editor changes do not mutate the catalog object. */
    function cloneTemplate(index: number): TileDefinition {
        const template = templates[index];
        if (!template) throw new Error(`No tile exists at catalog position ${index}.`);
        return structuredClone(template.tile);
    }

    let tile = $state<TileDefinition>(cloneTemplate(0));
    let templateKey = $state('0');
    let newFeatureType = $state<FeatureType>('field');
    let statusMessage = $state('');
    let statusIsError = $state(false);

    type TileFeaturePatch = {
        id?: string;
        type?: FeatureType;
        edges?: FeatureConnection[];
        anchor?: { x: number; y: number };
        adjacentCityIds?: string[];
        junctionRoadIds?: string[];
    };

    const exportJson = $derived.by(() => {
        const sortedTile = isCompositeTile(tile)
            ? {
                  ...tile,
                  segments: tile.segments.map((segment) => ({
                      ...segment,
                      features: [...segment.features].sort((a, b) => a.id.localeCompare(b.id)),
                  })),
              }
            : {
                  ...tile,
                  features: [...tile.features].sort((a, b) => a.id.localeCompare(b.id)),
              };

        return JSON.stringify(sortedTile, null, 2);
    });
    const validationErrors = $derived.by(() => {
        const errors: string[] = [];
        if (!tile.id.trim()) errors.push('Tile ID is required.');
        if (!tile.image.trim()) errors.push('Artwork path is required.');

        const featureGroups = isCompositeTile(tile)
            ? tile.segments.map(({ features }) => features)
            : [tile.features];
        const allFeatures = featureGroups.flat();
        const cityIds = new Set(
            allFeatures.filter(({ type }) => type === 'city').map(({ id }) => id),
        );
        for (const [groupIndex, features] of featureGroups.entries()) {
            const ids = features.map(({ id }) => id.trim());
            const roadIds = new Set(
                features.filter(({ type }) => type === 'road').map(({ id }) => id),
            );
            if (ids.some((id) => !id)) {
                errors.push(
                    'Every feature needs an ID' +
                        (isCompositeTile(tile) ? ` (segment ${groupIndex + 1}).` : '.'),
                );
            }
            if (new Set(ids).size !== ids.length) {
                errors.push(
                    'Feature IDs must be unique within each segment' +
                        (isCompositeTile(tile) ? ` (segment ${groupIndex + 1}).` : '.'),
                );
            }
            for (const feature of features) {
                if (feature.type === 'field') {
                    for (const cityId of feature.adjacentCityIds) {
                        if (!cityIds.has(cityId)) {
                            errors.push(`Field ${feature.id} references unknown city ${cityId}.`);
                        }
                    }
                }
                if (feature.type === 'road') {
                    for (const roadId of feature.junctionRoadIds) {
                        if (!roadIds.has(roadId)) {
                            errors.push(
                                `Road ${feature.id} references unknown junction road ${roadId}.`,
                            );
                        }
                    }
                    for (const cityId of feature.adjacentCityIds) {
                        if (!cityIds.has(cityId)) {
                            errors.push(`Road ${feature.id} references unknown city ${cityId}.`);
                        }
                    }
                }
            }
        }

        return errors;
    });

    /** Updates tile metadata fields without replacing unrelated template values. */
    function updateMetadata(
        patch: Partial<Pick<TileDefinition, 'id' | 'image' | 'category' | 'role' | 'effect'>>,
    ) {
        tile = { ...tile, ...patch };
    }

    /** Replaces the selected tile with a cloned template and resets feature selection. */
    function loadTemplate(key: string) {
        const index = Number(key);
        if (!Number.isInteger(index) || !templates[index]) {
            statusMessage = `Could not load tile at catalog position "${key}".`;
            statusIsError = true;
            return;
        }

        templateKey = key;
        tile = cloneTemplate(index);
        statusMessage = '';
        statusIsError = false;
    }

    /** Sets or clears an edge type on the selected segment. */
    function updateEdge(segmentIndex: number | null, direction: Direction, edge: EdgeType) {
        if (segmentIndex === null) {
            if (isCompositeTile(tile)) return;
            tile = { ...tile, edges: { ...tile.edges, [direction]: edge } };
            return;
        }

        if (!isCompositeTile(tile)) return;
        tile = {
            ...tile,
            segments: tile.segments.map((segment, index) =>
                index === segmentIndex
                    ? { ...segment, edges: { ...segment.edges, [direction]: edge } }
                    : segment,
            ),
        };
    }

    /** Updates a feature while preserving its existing values and identifiers. */
    function updateFeature(
        segmentIndex: number | null,
        featureIndex: number,
        patch: TileFeaturePatch,
    ) {
        const replaceFeature = (feature: TileFeature): TileFeature => {
            const type = patch.type ?? feature.type;
            const base = {
                id: patch.id ?? feature.id,
                edges: patch.edges ?? feature.edges,
                anchor: patch.anchor ?? feature.anchor,
                attributes: feature.attributes,
            };

            if (type === 'field') {
                return {
                    ...base,
                    type: 'field',
                    adjacentCityIds:
                        patch.adjacentCityIds ??
                        ('adjacentCityIds' in feature ? feature.adjacentCityIds : []),
                };
            }

            if (type === 'road') {
                return {
                    ...base,
                    type: 'road',
                    junctionRoadIds:
                        patch.junctionRoadIds ??
                        ('junctionRoadIds' in feature ? feature.junctionRoadIds : []),
                    adjacentCityIds:
                        patch.adjacentCityIds ??
                        ('adjacentCityIds' in feature ? feature.adjacentCityIds : []),
                };
            }

            return { ...base, type };
        };

        if (segmentIndex === null) {
            if (isCompositeTile(tile)) return;
            tile = {
                ...tile,
                features: tile.features.map((feature, index) =>
                    index === featureIndex ? replaceFeature(feature) : feature,
                ),
            };
            return;
        }

        if (!isCompositeTile(tile)) return;
        tile = {
            ...tile,
            segments: tile.segments.map((segment, index) =>
                index === segmentIndex
                    ? {
                          ...segment,
                          features: segment.features.map((feature, index) =>
                              index === featureIndex ? replaceFeature(feature) : feature,
                          ),
                      }
                    : segment,
            ),
        };
    }

    /** Adds a new feature to a segment or to the tile's single-cell feature list. */
    function addFeature(segmentIndex: number | null) {
        const allFeatures = isCompositeTile(tile)
            ? tile.segments.flatMap(({ features }) => features)
            : tile.features;
        let suffix = 1;
        while (allFeatures.some(({ id }) => id === `${newFeatureType}_${suffix}`)) suffix++;
        const baseFeature = {
            id: `${newFeatureType}_${suffix}`,
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const feature: TileFeature =
            newFeatureType === 'field'
                ? { ...baseFeature, type: 'field', adjacentCityIds: [] }
                : newFeatureType === 'road'
                  ? {
                        ...baseFeature,
                        type: 'road',
                        junctionRoadIds: [],
                        adjacentCityIds: [],
                    }
                  : { ...baseFeature, type: newFeatureType };

        if (segmentIndex === null) {
            if (isCompositeTile(tile)) return;
            tile = { ...tile, features: [...tile.features, feature] };
        } else {
            if (!isCompositeTile(tile)) return;
            tile = {
                ...tile,
                segments: tile.segments.map((segment, index) =>
                    index === segmentIndex
                        ? { ...segment, features: [...segment.features, feature] }
                        : segment,
                ),
            };
        }
        statusMessage = '';
    }

    /** Removes a feature and updates all dependent feature references. */
    function removeFeature(segmentIndex: number | null, featureIndex: number) {
        if (segmentIndex === null) {
            if (isCompositeTile(tile)) return;
            tile = {
                ...tile,
                features: tile.features.filter((_, index) => index !== featureIndex),
            };
            return;
        }

        if (!isCompositeTile(tile)) return;
        tile = {
            ...tile,
            segments: tile.segments.map((segment, index) =>
                index === segmentIndex
                    ? {
                          ...segment,
                          features: segment.features.filter((_, i) => i !== featureIndex),
                      }
                    : segment,
            ),
        };
    }

    /** Toggles a feature connection between two adjacent feature segments. */
    function toggleConnection(
        segmentIndex: number | null,
        featureIndex: number,
        feature: TileFeature,
        connection: FeatureConnection,
        checked: boolean,
    ) {
        const edges = checked
            ? [...feature.edges, connection]
            : feature.edges.filter((edge) => edge !== connection);
        updateFeature(segmentIndex, featureIndex, { edges });
    }

    /** Copies the exported tile catalog to the clipboard. */
    async function copyJson() {
        try {
            await navigator.clipboard.writeText(exportJson);
            statusMessage = 'Tile JSON copied to clipboard.';
            statusIsError = false;
        } catch (error) {
            statusMessage =
                error instanceof Error
                    ? `Could not copy JSON: ${error.message}`
                    : 'Could not copy JSON. Select the JSON below and copy it manually.';
            statusIsError = true;
        }
    }

    /** Downloads the exported tile catalog as a JSON file. */
    function downloadJson() {
        const blob = new Blob([exportJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${tile.id.trim() || 'carcassonne-tile'}.json`;
        link.click();
        URL.revokeObjectURL(url);
        statusMessage = 'Tile JSON downloaded.';
        statusIsError = false;
    }
</script>

<svelte:head>
    <title>Tile Definition Editor - Carcassonne</title>
    <meta
        name="description"
        content="Edit Carcassonne tile edges and features, then export a tile definition as JSON."
    />
</svelte:head>

{#snippet edgeEditor(edges: Record<Direction, EdgeType>, segmentIndex: number | null)}
    <div class="edge-grid" aria-label="Tile edge types">
        {#each directions as direction (direction)}
            <label>
                <span>{direction}</span>
                <select
                    value={edges[direction]}
                    onchange={(event) =>
                        updateEdge(segmentIndex, direction, event.currentTarget.value as EdgeType)}
                >
                    {#each edgeTypes as edge (edge)}
                        <option value={edge}>{edge}</option>
                    {/each}
                </select>
            </label>
        {/each}
    </div>
{/snippet}

{#snippet featureEditor(features: TileFeature[], segmentIndex: number | null)}
    <div class="feature-list">
        {#each features as feature, featureIndex (`${segmentIndex}-${featureIndex}`)}
            <fieldset class="feature-card">
                <legend>{feature.id || `Feature ${featureIndex + 1}`}</legend>
                <div class="feature-fields">
                    <label>
                        Feature ID
                        <input
                            value={feature.id}
                            aria-label="Feature ID"
                            oninput={(event) =>
                                updateFeature(segmentIndex, featureIndex, {
                                    id: event.currentTarget.value,
                                })}
                        />
                    </label>
                    <label>
                        Type
                        <select
                            value={feature.type}
                            onchange={(event) =>
                                updateFeature(segmentIndex, featureIndex, {
                                    type: event.currentTarget.value as FeatureType,
                                })}
                        >
                            {#each featureTypes as type (type)}
                                <option value={type}>{type}</option>
                            {/each}
                        </select>
                    </label>
                    <button
                        class="remove-button"
                        type="button"
                        onclick={() => removeFeature(segmentIndex, featureIndex)}
                    >
                        Remove
                    </button>
                </div>
                <span class="connection-label">Connections around the tile</span>
                <div
                    class="connection-grid"
                    role="group"
                    aria-label="Feature connections by position"
                >
                    {#each featureConnections as connection (connection.value)}
                        <label
                            class="connection-option"
                            class:checked={feature.edges.includes(connection.value)}
                            style={`grid-area: ${connection.position};`}
                            title={connection.description}
                        >
                            <input
                                type="checkbox"
                                checked={feature.edges.includes(connection.value)}
                                aria-label={`${connection.description} connection`}
                                onchange={(event) =>
                                    toggleConnection(
                                        segmentIndex,
                                        featureIndex,
                                        feature,
                                        connection.value,
                                        event.currentTarget.checked,
                                    )}
                            />
                            {connection.label}
                        </label>
                    {/each}
                </div>
                {#if feature.type === 'field'}
                    <label>
                        Adjacent city IDs
                        <input
                            value={feature.adjacentCityIds.join(', ')}
                            aria-label="Adjacent city IDs"
                            oninput={(event) =>
                                updateFeature(segmentIndex, featureIndex, {
                                    adjacentCityIds: event.currentTarget.value
                                        .split(',')
                                        .map((id) => id.trim())
                                        .filter(Boolean),
                                })}
                        />
                    </label>
                {/if}
                {#if feature.type === 'road'}
                    <div class="road-reference-fields">
                        <label>
                            Junction road IDs
                            <input
                                value={feature.junctionRoadIds.join(', ')}
                                aria-label="Junction road IDs"
                                oninput={(event) =>
                                    updateFeature(segmentIndex, featureIndex, {
                                        junctionRoadIds: event.currentTarget.value
                                            .split(',')
                                            .map((id) => id.trim())
                                            .filter(Boolean),
                                    })}
                            />
                        </label>
                        <label>
                            Adjacent city IDs
                            <input
                                value={feature.adjacentCityIds.join(', ')}
                                aria-label="Road adjacent city IDs"
                                oninput={(event) =>
                                    updateFeature(segmentIndex, featureIndex, {
                                        adjacentCityIds: event.currentTarget.value
                                            .split(',')
                                            .map((id) => id.trim())
                                            .filter(Boolean),
                                    })}
                            />
                        </label>
                    </div>
                {/if}
            </fieldset>
        {:else}
            <p class="empty-note">No features yet. Add one below.</p>
        {/each}
    </div>
    <div class="add-feature">
        <select bind:value={newFeatureType} aria-label="New feature type">
            {#each featureTypes as type (type)}
                <option value={type}>{type}</option>
            {/each}
        </select>
        <button class="secondary-button" type="button" onclick={() => addFeature(segmentIndex)}>
            Add feature
        </button>
    </div>
{/snippet}

<main class="editor-page">
    <header class="page-header">
        <div>
            <p class="eyebrow">Tile development tool</p>
            <h1>Tile definition editor</h1>
            <p class="intro">
                Review an existing tile from the catalog, adjust its edges and feature connections,
                then copy or download the updated JSON to paste back into its tile definition.
            </p>
        </div>
        <nav aria-label="Main navigation">
            <a href="/carcassonne">Home</a>
            <a href="/carcassonne/editor">Editor tools</a>
            <a href="/carcassonne/editor/meeple">Meeple anchors</a>
            <a href="/carcassonne/play">Game</a>
        </nav>
    </header>

    <section class="workspace">
        <div class="editor-panel">
            <label class="field-label" for="template-select">Tile to review</label>
            <select
                id="template-select"
                class="text-input"
                value={templateKey}
                onchange={(event) => loadTemplate(event.currentTarget.value)}
            >
                {#each tileGroups as group, groupIndex (group.name)}
                    <optgroup label={group.name}>
                        {#each group.tiles as template, tileIndex (`${groupIndex}-${tileIndex}`)}
                            {@const optionIndex =
                                tileGroups
                                    .slice(0, groupIndex)
                                    .reduce((count, item) => count + item.tiles.length, 0) +
                                tileIndex}
                            <option value={String(optionIndex)}>
                                {template.id} · {template.category}
                            </option>
                        {/each}
                    </optgroup>
                {/each}
            </select>
            <p class="hint">
                Selecting another tile reloads its catalog version and replaces current edits. Copy
                your JSON first if you want to keep them.
            </p>

            <h2>Tile details</h2>
            <div class="metadata-grid">
                <label>
                    Tile ID
                    <input
                        value={tile.id}
                        oninput={(event) => updateMetadata({ id: event.currentTarget.value })}
                    />
                </label>
                <label>
                    Artwork path
                    <input
                        value={tile.image}
                        oninput={(event) => updateMetadata({ image: event.currentTarget.value })}
                    />
                </label>
                <label>
                    Category
                    <select
                        value={tile.category}
                        onchange={(event) =>
                            updateMetadata({
                                category: event.currentTarget.value as TileCategory,
                            })}
                    >
                        {#each categories as category (category)}
                            <option value={category}>{category}</option>
                        {/each}
                    </select>
                </label>
                <label>
                    Role <small>(optional)</small>
                    <select
                        value={tile.role ?? ''}
                        onchange={(event) =>
                            updateMetadata({
                                role: (event.currentTarget.value || undefined) as
                                    TileRole | undefined,
                            })}
                    >
                        <option value="">None</option>
                        <option value="start">start</option>
                        <option value="riverStart">riverStart</option>
                        <option value="riverEnd">riverEnd</option>
                    </select>
                </label>
                <label>
                    Effect <small>(optional)</small>
                    <select
                        value={tile.effect ?? ''}
                        onchange={(event) =>
                            updateMetadata({
                                effect: (event.currentTarget.value || undefined) as
                                    'dragon' | 'magicPortal' | undefined,
                            })}
                    >
                        <option value="">None</option>
                        <option value="dragon">dragon</option>
                        <option value="magicPortal">magicPortal</option>
                    </select>
                </label>
            </div>

            {#if isCompositeTile(tile)}
                <h2>Tile segments</h2>
                <p class="hint">
                    This is a composite tile ({tile.width} × {tile.height}). Edit each segment’s
                    edges and features separately.
                </p>
                {#each tile.segments as segment, segmentIndex (`${segment.x}-${segment.y}`)}
                    <section class="segment-card">
                        <h3>Segment ({segment.x}, {segment.y})</h3>
                        {@render edgeEditor(segment.edges, segmentIndex)}
                        <h3>Features</h3>
                        {@render featureEditor(segment.features, segmentIndex)}
                    </section>
                {/each}
            {:else}
                <h2>Edges</h2>
                <p class="hint">Choose the terrain type along each side of the tile.</p>
                {@render edgeEditor(tile.edges, null)}
                <h2>Features</h2>
                <p class="hint">
                    Select the sides and corners each feature connects to. A feature can connect
                    across multiple edges.
                </p>
                {@render featureEditor(tile.features, null)}
            {/if}
        </div>

        <aside class="preview-panel">
            <h2>Artwork preview</h2>
            <img src={tile.image} alt={`Artwork preview for ${tile.id || 'tile'}`} />
            <p>Change the artwork path above to preview another tile image.</p>
        </aside>
    </section>

    <section class="export-panel" aria-labelledby="export-heading">
        <div class="export-heading">
            <div>
                <p class="eyebrow">Ready to use</p>
                <h2 id="export-heading">Tile JSON</h2>
                <p>
                    Copy or download this object, then paste it over the original in its tile
                    catalog. This editor does not change source files.
                </p>
            </div>
            <div class="export-actions">
                <button
                    class="secondary-button"
                    type="button"
                    disabled={validationErrors.length > 0}
                    onclick={copyJson}
                >
                    Copy JSON
                </button>
                <button
                    class="primary-button"
                    type="button"
                    disabled={validationErrors.length > 0}
                    onclick={downloadJson}
                >
                    Download JSON
                </button>
            </div>
        </div>

        {#if validationErrors.length > 0}
            <ul class="error-list" role="alert">
                {#each validationErrors as error (error)}
                    <li>{error}</li>
                {/each}
            </ul>
        {/if}
        {#if statusMessage}
            <p class:status-error={statusIsError} class:status-ok={!statusIsError} role="status">
                {statusMessage}
            </p>
        {/if}
        <textarea
            class="export-json"
            aria-label="Tile definition JSON"
            readonly
            value={exportJson}
            spellcheck="false"></textarea>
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
        margin-bottom: 24px;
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
    h3,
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

    h2 {
        margin: 20px 0 9px;
        color: #f5eedb;
        font-size: 1.1rem;
    }

    h3 {
        margin: 16px 0 10px;
        color: #f5eedb;
        font-size: 0.95rem;
    }

    .intro,
    .hint,
    .preview-panel p {
        max-width: 760px;
        color: #b8c5ba;
        line-height: 1.6;
    }

    .intro {
        margin-bottom: 0;
    }

    nav {
        display: flex;
        flex: 0 0 auto;
        flex-wrap: wrap;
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
        grid-template-columns: minmax(0, 1fr) minmax(240px, 360px);
        align-items: start;
        gap: 20px;
    }

    .editor-panel,
    .preview-panel,
    .export-panel {
        border: 1px solid #405b4a;
        border-radius: 16px;
        background: linear-gradient(145deg, #1d3025, #17241d 72%);
    }

    .editor-panel,
    .preview-panel,
    .export-panel {
        padding: clamp(16px, 3vw, 26px);
    }

    .preview-panel {
        position: sticky;
        top: 16px;
    }

    .preview-panel h2 {
        margin-top: 0;
    }

    .preview-panel img {
        display: block;
        width: 100%;
        border: 1px solid #536a58;
        border-radius: 6px;
        background: #d7d0b4;
    }

    .preview-panel p {
        margin: 10px 0 0;
        font-size: 0.8rem;
    }

    .field-label,
    .metadata-grid label,
    .feature-fields label {
        display: grid;
        gap: 6px;
        color: #dce6da;
        font-size: 0.82rem;
        font-weight: 650;
    }

    .metadata-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }

    .text-input,
    input,
    select {
        width: 100%;
        min-height: 38px;
        padding: 8px 10px;
        border: 1px solid #536a58;
        border-radius: 7px;
        background: #142019;
        color: #f2f4ee;
        font: inherit;
        font-size: 0.84rem;
    }

    small {
        color: #aabbab;
        font-weight: 400;
    }

    .hint,
    .empty-note {
        margin: 0 0 10px;
        font-size: 0.8rem;
    }

    .edge-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
    }

    .edge-grid label {
        display: grid;
        gap: 5px;
        color: #aabbab;
        font-size: 0.75rem;
        text-transform: capitalize;
    }

    .segment-card {
        margin-top: 14px;
        padding: 14px;
        border: 1px solid #405b4a;
        border-radius: 10px;
        background: #142019;
    }

    .segment-card h3:first-child {
        margin-top: 0;
    }

    .feature-list {
        display: grid;
        gap: 10px;
    }

    .feature-card {
        min-width: 0;
        margin: 0;
        padding: 12px;
        border: 1px solid #405b4a;
        border-radius: 9px;
        background: #142019;
    }

    .feature-card legend {
        max-width: 90%;
        padding: 0 6px;
        color: #e3bd70;
        font-size: 0.78rem;
    }

    .feature-fields {
        display: grid;
        grid-template-columns: minmax(100px, 1fr) minmax(100px, 1fr) auto;
        align-items: end;
        gap: 8px;
    }

    .feature-card > label,
    .road-reference-fields label {
        display: grid;
        gap: 6px;
        margin-top: 10px;
        color: #dce6da;
        font-size: 0.82rem;
        font-weight: 650;
    }

    .road-reference-fields {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }

    .remove-button,
    .secondary-button,
    .primary-button {
        min-height: 38px;
        padding: 8px 12px;
        border: 1px solid #657b69;
        border-radius: 7px;
        cursor: pointer;
        font: inherit;
        font-size: 0.8rem;
    }

    .remove-button {
        background: #392722;
        color: #f2c0b5;
    }

    .connection-label {
        display: block;
        margin: 12px 0 7px;
        color: #aabbab;
        font-size: 0.75rem;
    }

    .connection-grid {
        display: grid;
        grid-template-areas:
            '. nw n ne .'
            'wn . . . en'
            'w . c . e'
            'ws . . . es'
            '. sw s se .';
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 5px;
    }

    .connection-option {
        display: grid;
        min-height: 48px;
        justify-items: center;
        align-content: center;
        gap: 4px;
        padding: 4px;
        border: 1px solid #405b4a;
        border-radius: 6px;
        color: #dce6da;
        font-size: 0.72rem;
        cursor: pointer;
    }

    .connection-option.checked {
        border-color: #9caa72;
        background: #293d2d;
        color: #f5d992;
    }

    .connection-option input {
        width: 14px;
        min-height: 14px;
        margin: 0;
        accent-color: #d3b26e;
    }

    .add-feature {
        display: flex;
        gap: 8px;
        margin-top: 10px;
    }

    .add-feature select {
        max-width: 220px;
    }

    .secondary-button {
        background: #25372a;
        color: #e4ecdf;
    }

    .primary-button {
        border-color: #d3b26e;
        background: #d3b26e;
        color: #1c271e;
        font-weight: 700;
    }

    button:disabled {
        cursor: not-allowed;
        opacity: 0.5;
    }

    .export-panel {
        margin-top: 20px;
    }

    .export-heading {
        align-items: center;
    }

    .export-heading h2 {
        margin: 0 0 6px;
        font-family: Georgia, serif;
        font-size: 1.5rem;
        font-weight: 500;
    }

    .export-heading p:not(.eyebrow) {
        margin: 0;
        color: #b8c5ba;
        font-size: 0.86rem;
    }

    .export-actions {
        display: flex;
        flex: 0 0 auto;
        gap: 8px;
    }

    .export-json {
        display: block;
        width: 100%;
        min-height: 260px;
        margin-top: 16px;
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

    .error-list,
    .status-ok,
    .status-error {
        margin: 12px 0 0;
        font-size: 0.83rem;
    }

    .error-list,
    .status-error {
        color: #f2b4a9;
    }

    .status-ok {
        color: #b9d9b2;
    }

    @media (max-width: 850px) {
        .workspace {
            grid-template-columns: minmax(0, 1fr);
        }

        .preview-panel {
            position: static;
            grid-row: 1;
        }

        .preview-panel img {
            width: min(100%, 360px);
        }
    }

    @media (max-width: 560px) {
        .editor-page {
            width: min(100% - 24px, 1440px);
            padding-top: 20px;
        }

        .page-header,
        .export-heading {
            align-items: flex-start;
            flex-direction: column;
        }

        .metadata-grid,
        .feature-fields {
            grid-template-columns: minmax(0, 1fr);
        }

        .edge-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }
</style>
