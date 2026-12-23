<script lang="ts">
    import TileDisplay from '#lib/components/tiles/TileDisplay.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import type {
        AvailableMeepleType,
        MeeplePlacementOptions,
        MeepleType,
    } from '#lib/types/meeple.ts';
    import type { TileDefinition, TileFeature } from '#lib/types/tiles.ts';

    let {
        game,
        tileCatalog,
        meeplePlacementFeatures,
        meeplePlacementOptions,
        selectedMeepleFeatureId,
        dragPosition,
        meeplePlacementError,
        showControls = $bindable(true),
        onStartDragging,
        onStopDragging,
        onPlaceMeeple,
        onSkipMeeple,
    }: {
        game: GameState;
        tileCatalog: { name: string; tiles: TileDefinition[] }[];
        meeplePlacementFeatures: TileFeature[];
        meeplePlacementOptions: Map<string, MeeplePlacementOptions>;
        selectedMeepleFeatureId: string | null;
        dragPosition: { x: number; y: number } | null;
        meeplePlacementError: string;
        showControls?: boolean;
        onStartDragging: (event: PointerEvent) => void;
        onStopDragging: () => void;
        onPlaceMeeple: (featureId: string, meepleTypes: MeepleType[]) => boolean;
        onSkipMeeple: () => void;
    } = $props();

    let primaryType = $state<MeepleType>('normal');
    let additionalTypes = $state<MeepleType[]>([]);
    const pendingPigDecision = $derived(game.pendingPigDecisions[0] ?? null);
    const pendingPigPlayer = $derived(
        pendingPigDecision
            ? game.players.find(({ id }) => id === pendingPigDecision.playerId)
            : null,
    );
    const controlPlayer = $derived(
        game.turnPhase === 'resolving-pigs' ? pendingPigPlayer : game.currentPlayer,
    );
    const pendingBuilderPlayer = $derived(
        game.pendingBuilderTurn
            ? game.players.find(({ id }) => id === game.pendingBuilderTurn?.playerId)
            : null,
    );
    const isScoringLab = $derived(tileCatalog.length > 0);
    const phaseTitle = $derived(
        game.gameOver
            ? 'Game over'
            : game.turnPhase === 'placing-meeple'
              ? 'Meeple placement'
              : game.turnPhase === 'resolving-pigs'
                ? 'Pig scoring'
                : game.nextTileChoice
                  ? 'Choose river end'
                  : 'Tile placement',
    );
    const stepNumber = $derived(
        game.turnPhase === 'placing-meeple' || game.turnPhase === 'resolving-pigs' ? 2 : 1,
    );
    const selectedFeature = $derived(
        selectedMeepleFeatureId
            ? meeplePlacementFeatures.find(({ id }) => id === selectedMeepleFeatureId)
            : undefined,
    );
    const selectedFeatureOptions = $derived(
        selectedMeepleFeatureId ? meeplePlacementOptions.get(selectedMeepleFeatureId) : undefined,
    );
    const availableMeepleOptions = $derived.by(() => {
        const byType = new Map<MeepleType, AvailableMeepleType>();
        for (const options of meeplePlacementOptions.values()) {
            for (const option of [...options.primary, ...options.additional]) {
                byType.set(option.type, option);
            }
        }
        if (byType.size === 0 && controlPlayer) {
            for (const option of game.getAvailableMeepleCounts(controlPlayer)) {
                if (option.count > 0) byType.set(option.type, option);
            }
        }
        const order: MeepleType[] = [
            'normal',
            'big',
            'builder',
            'pig',
            'abbot',
            'mayor',
            'messenger',
            'scarecrow',
            'shepherd',
            'ringmistress',
        ];
        return order.flatMap((type) => {
            const option = byType.get(type);
            return option ? [option] : [];
        });
    });
    const tokenOptions = $derived(availableMeepleOptions);
    const bannerMeepleOption = $derived(
        availableMeepleOptions.find(({ type }) => type === 'normal') ?? availableMeepleOptions[0],
    );
    const meepleTitle = $derived(
        selectedFeature
            ? `Choose a meeple for ${selectedFeature.type}`
            : meeplePlacementFeatures.length > 0
              ? 'Select a highlighted feature'
              : 'No features available',
    );
    const meepleSubtitle = $derived(
        selectedFeature
            ? 'Select one primary token and any extras shown.'
            : 'Choose a highlighted feature on the board, or skip placement.',
    );
    const canPlaceSelectedMeeple = $derived(
        Boolean(
            selectedMeepleFeatureId &&
            selectedFeatureOptions?.primary.some(({ type }) => type === primaryType),
        ),
    );

    $effect(() => {
        const featureOptions = selectedMeepleFeatureId
            ? meeplePlacementOptions.get(selectedMeepleFeatureId)
            : undefined;
        primaryType = featureOptions?.primary.some(({ type }) => type === 'normal')
            ? 'normal'
            : (featureOptions?.primary[0]?.type ?? 'normal');
        additionalTypes = [];
    });

    function toggleAdditional(type: MeepleType) {
        additionalTypes = additionalTypes.includes(type)
            ? additionalTypes.filter((selectedType) => selectedType !== type)
            : [...additionalTypes, type];
    }

    function selectPrimary(type: MeepleType) {
        const selectable = selectedFeatureOptions?.primary.some((option) => option.type === type);
        if (selectable) primaryType = type;
    }

    function placeSelected() {
        if (!selectedMeepleFeatureId) return;
        onPlaceMeeple(selectedMeepleFeatureId, [primaryType, ...additionalTypes]);
    }

    function chooseRiverEnd(tileId: string) {
        game.chooseNextTileChoice(tileId);
    }

    function selectNextTile(event: Event) {
        onStopDragging();
        const tileId = (event.currentTarget as HTMLSelectElement).value;
        const tile = tileCatalog.flatMap(({ tiles }) => tiles).find(({ id }) => id === tileId);
        if (tile) game.selectNextTile(tile);
    }

    function handleRotationShortcut(event: KeyboardEvent) {
        if (
            game.turnPhase !== 'placing-tile' ||
            !game.nextTile ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        ) {
            return;
        }
        const target = event.target as HTMLElement | null;
        if (target?.matches('input, select, textarea, button') || target?.isContentEditable) {
            return;
        }
        const key = event.key.toLowerCase();
        if (key === 'q') {
            event.preventDefault();
            game.rotateTile('anticlockwise');
        } else if (key === 'e') {
            event.preventDefault();
            game.rotateTile();
        }
    }
</script>

<svelte:window onkeydown={handleRotationShortcut} />

{#snippet meepleIcon(option: AvailableMeepleType)}
    <span
        class="meeple-icon"
        class:meeple-big={option.type === 'big'}
        aria-hidden="true"
        style={`--meeple-mask: url('/meeple/${option.type === 'normal' || option.type === 'big' ? 'meeple' : option.type}.svg')`}
    ></span>
{/snippet}

{#snippet meepleOption(option: AvailableMeepleType)}
    {@const isPrimary = selectedFeatureOptions?.primary.some(({ type }) => type === option.type)}
    {@const isAdditional = selectedFeatureOptions?.additional.some(
        ({ type }) => type === option.type,
    )}
    {@const enabled = Boolean(selectedFeatureOptions && (isPrimary || isAdditional))}
    {@const selected = isPrimary
        ? primaryType === option.type
        : additionalTypes.includes(option.type)}
    <button
        type="button"
        class="meeple-option"
        class:selected
        aria-pressed={Boolean(selectedMeepleFeatureId && selected)}
        disabled={!enabled}
        onclick={() => (isPrimary ? selectPrimary(option.type) : toggleAdditional(option.type))}
    >
        {@render meepleIcon(option)}
        <span class="meeple-option-details">
            <span class="meeple-option-name">
                {option.type}{option.type === 'normal' || option.type === 'big' ? ' meeple' : ''}
            </span>
            <span class="meeple-option-count">{option.count} left</span>
        </span>
    </button>
{/snippet}

{#if showControls}
    <section
        class="player-control-panel"
        aria-label="Game controls"
        style:--player-color={controlPlayer?.color ?? '#e3bd70'}
    >
        <header class="control-header">
            <div class="phase-heading">
                <span class="player-indicator" aria-hidden="true"></span>
                <span class="active-player">{controlPlayer?.name ?? 'Player'}</span>
            </div>
            <div class="header-actions">
                <button
                    type="button"
                    class="control-toggle"
                    aria-expanded="true"
                    aria-controls="player-control-content"
                    onclick={() => (showControls = false)}
                >
                    Hide
                </button>
            </div>
            <ol class="step-indicator" aria-label="Turn steps">
                <li class:active={stepNumber === 1}>1. Tile</li>
                <li class:active={stepNumber === 2}>2. Meeple</li>
            </ol>
        </header>

        <div class="control-body" id="player-control-content">
            {#if game.turnPhase === 'placing-meeple' && game.pendingMeepleTile}
                <div class="meeple-layout">
                    <div class="meeple-choice-area">
                        <div class="meeple-status-banner" role="status">
                            <span class="banner-meeple">
                                {#if bannerMeepleOption}
                                    {@render meepleIcon(bannerMeepleOption)}
                                {/if}
                                <span>{bannerMeepleOption?.count ?? 0} left</span>
                            </span>
                            <div class="choice-copy">
                                <p class="body-title">{meepleTitle}</p>
                                <p class="body-muted">{meepleSubtitle}</p>
                            </div>
                        </div>
                        <div
                            class="meeple-choice-grid"
                            role="group"
                            aria-label={selectedFeature
                                ? `Choose meeple for ${selectedFeature.type}`
                                : 'Available tokens'}
                        >
                            {#each tokenOptions as option (option.type)}
                                {@render meepleOption(option)}
                            {/each}
                        </div>
                    </div>
                </div>
                <p class="meeple-error" class:visible={Boolean(meeplePlacementError)} role="status">
                    {meeplePlacementError}
                </p>
            {:else if game.turnPhase === 'resolving-pigs' && pendingPigDecision}
                <div class="pig-resolution" role="group" aria-label="Pig scoring choice">
                    <span class="resolution-icon" aria-hidden="true">
                        +{pendingPigDecision.points}
                    </span>
                    <div>
                        <p class="body-title">
                            {pendingPigPlayer?.name ?? 'Player'} scores
                            {pendingPigDecision.points} points
                        </p>
                        <p class="body-muted">Return the attached farmer meeple to supply?</p>
                    </div>
                </div>
            {:else if game.nextTileChoice}
                <div class="river-end-layout">
                    <div class="choice-copy">
                        <p class="body-title">Choose a river-end design</p>
                        <p class="body-muted">Pick the design that best continues the river.</p>
                    </div>
                    <div class="river-end-options">
                        {#each game.nextTileChoice.choices as choice, index (choice.id)}
                            <button
                                type="button"
                                class="river-end-option"
                                class:selected={game.nextTile?.id === choice.id}
                                aria-label={`Choose river-end design ${index + 1}`}
                                aria-pressed={game.nextTile?.id === choice.id}
                                onclick={() => chooseRiverEnd(choice.id)}
                            >
                                <TileDisplay tile={choice} />
                                <span>Design {index + 1}</span>
                            </button>
                        {/each}
                    </div>
                </div>
            {:else if game.turnPhase === 'placing-tile' && game.nextTile}
                <div class="tile-layout">
                    <div
                        class="next-tile"
                        role="group"
                        class:dragging={dragPosition !== null}
                        onpointerdown={onStartDragging}
                    >
                        <TileDisplay tile={game.nextTile} rotation={game.rotation} />
                    </div>
                    <div class="tile-actions">
                        {#if game.pendingBuilderTurn}
                            <p class="builder-turn-status" role="status">
                                Builder moved next to the deck.
                                {pendingBuilderPlayer?.name ?? 'The player'} will take another turn.
                            </p>
                        {:else if game.builderBonusTurnActive}
                            <p class="builder-turn-status" role="status">
                                {controlPlayer?.name ?? 'The player'} is taking their builder bonus turn.
                            </p>
                        {/if}
                        {#if isScoringLab}
                            <label class="tile-picker">
                                <span>Next tile</span>
                                <select value={game.nextTile?.id ?? ''} onchange={selectNextTile}>
                                    {#each tileCatalog as group}
                                        <optgroup label={group.name}>
                                            {#each group.tiles as tile (tile.id)}
                                                <option value={tile.id}>{tile.id}</option>
                                            {/each}
                                        </optgroup>
                                    {/each}
                                </select>
                            </label>
                        {/if}
                        <div class="rotate-controls">
                            <button
                                class="rotate-button"
                                onclick={() => game.rotateTile('anticlockwise')}
                            >
                                <kbd>Q</kbd>
                                <span class="rotate-icon" aria-hidden="true">↺</span>
                                <span>Rotate left</span>
                            </button>
                            <button class="rotate-button" onclick={() => game.rotateTile()}>
                                <kbd>E</kbd>
                                <span class="rotate-icon" aria-hidden="true">↻</span>
                                <span>Rotate right</span>
                            </button>
                        </div>
                        <p class="tile-instruction">
                            Drag the tile to a highlighted board space. Press Q or E to rotate.
                        </p>
                    </div>
                </div>
            {:else}
                <div class="empty-state">
                    <p class="body-title">No more tiles</p>
                    <p class="body-muted">The draw deck has been exhausted.</p>
                </div>
            {/if}
        </div>

        <footer class="control-footer">
            {#if game.turnPhase === 'placing-meeple' && game.pendingMeepleTile}
                <button
                    type="button"
                    class="primary-action"
                    disabled={!canPlaceSelectedMeeple}
                    onclick={placeSelected}
                >
                    Place meeple
                </button>
                <button type="button" class="secondary-action" onclick={onSkipMeeple}>
                    Skip
                </button>
            {:else if game.turnPhase === 'resolving-pigs' && pendingPigDecision}
                <button
                    type="button"
                    class="secondary-action"
                    onclick={() => game.resolvePigDecision(false)}
                >
                    Keep farmer
                </button>
                <button
                    type="button"
                    class="primary-action"
                    onclick={() => game.resolvePigDecision(true)}
                >
                    Return farmer
                </button>
            {:else}
                <span class="footer-hint">
                    {game.gameOver
                        ? 'Final scores are shown in the player rail.'
                        : game.nextTileChoice && !game.nextTile
                          ? 'Choose one river-end design to continue.'
                          : 'Drag the preview onto a valid board space to continue.'}
                </span>
            {/if}
        </footer>
    </section>
{:else}
    <button
        type="button"
        class="collapsed-control"
        style:--player-color={controlPlayer?.color ?? '#e3bd70'}
        aria-expanded="false"
        aria-controls="player-control-content"
        onclick={() => (showControls = true)}
    >
        <span class="player-indicator" aria-hidden="true"></span>
        <span>{phaseTitle} · {controlPlayer?.name ?? 'Player'}</span>
        <strong>Show</strong>
    </button>
{/if}

<style>
    .player-control-panel {
        position: absolute;
        z-index: 4;
        bottom: 32px;
        left: 32px;
        box-sizing: border-box;
        display: grid;
        width: min(640px, calc(100% - 64px));
        height: 400px;
        min-height: 400px;
        max-height: calc(100% - 72px);
        grid-template-rows: auto minmax(0, 1fr) auto;
        overflow: hidden;
        border: 1px solid #9c8953;
        border-radius: 14px;
        background: #19261f;
        box-shadow: 0 8px 24px rgb(0 0 0 / 35%);
    }
    .control-header {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 10px 16px;
        border-bottom: 1px solid #405548;
        background: #1d2b23;
        padding: 14px 16px 12px;
    }
    .phase-heading,
    .header-actions {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 9px;
    }
    .player-indicator {
        width: 13px;
        height: 13px;
        flex: 0 0 auto;
        border: 2px solid rgb(255 255 255 / 25%);
        border-radius: 50%;
        background: var(--player-color);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--player-color) 18%, transparent);
    }
    .active-player {
        overflow: hidden;
        color: #f1e8d1;
        font-family: Georgia, serif;
        font-size: 0.95rem;
        font-weight: 700;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .header-actions {
        justify-content: flex-end;
    }
    .control-toggle,
    .collapsed-control {
        border: 1px solid color-mix(in srgb, var(--player-color) 55%, #657b69);
        background: color-mix(in srgb, var(--player-color) 12%, #25372a);
        color: #f1e8d1;
        cursor: pointer;
        font: inherit;
    }
    .control-toggle {
        border-radius: 6px;
        padding: 6px 10px;
        font-size: 0.78rem;
    }
    .control-toggle:hover,
    .collapsed-control:hover {
        border-color: var(--player-color);
        background: color-mix(in srgb, var(--player-color) 20%, #25372a);
    }
    .step-indicator {
        display: grid;
        grid-column: 1 / -1;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0;
        margin: 0;
        padding: 0;
        color: #76877a;
        font-size: 0.68rem;
        list-style: none;
        text-align: center;
    }
    .step-indicator li {
        border-bottom: 2px solid #34483b;
        padding-bottom: 5px;
    }
    .step-indicator li.active {
        border-color: var(--player-color);
        color: #f1e8d1;
        font-weight: 700;
    }
    .control-body {
        min-height: 0;
        overflow: auto;
        padding: 18px;
    }
    .tile-layout {
        display: grid;
        height: 100%;
        grid-template-columns: 180px minmax(0, 1fr);
        gap: 18px;
        align-items: center;
    }
    .meeple-layout {
        height: 100%;
    }
    .next-tile {
        aspect-ratio: 1;
        cursor: grab;
        touch-action: none;
    }
    .next-tile.dragging {
        cursor: grabbing;
    }
    .tile-actions,
    .meeple-choice-area {
        display: grid;
        min-width: 0;
        gap: 12px;
    }
    .body-title {
        margin: 0;
        color: #f1e8d1;
        font-size: 0.9rem;
        font-weight: 700;
    }
    .body-muted,
    .tile-instruction,
    .builder-turn-status,
    .footer-hint {
        margin: 0;
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
    }
    .choice-copy {
        display: grid;
        gap: 3px;
    }
    .rotate-controls {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }
    .rotate-button {
        position: relative;
        display: grid;
        min-height: 84px;
        place-content: center;
        gap: 3px;
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #25372a;
        color: #e4ecdf;
        cursor: pointer;
        font-size: 0.78rem;
    }
    .rotate-button:hover,
    .rotate-button:focus-visible {
        border-color: #e3bd70;
        background: #304632;
    }
    .rotate-icon {
        color: #e3bd70;
        font-size: 1.8rem;
        line-height: 1;
    }
    kbd {
        position: absolute;
        top: 6px;
        right: 7px;
        border: 1px solid #657b69;
        border-radius: 4px;
        background: #17251d;
        padding: 1px 4px;
        color: #b6c8ba;
        font-family: inherit;
        font-size: 0.62rem;
    }
    .tile-picker {
        display: grid;
        gap: 5px;
        color: #b9c6ba;
        font-size: 0.76rem;
    }
    .tile-picker select {
        width: 100%;
        border: 1px solid #657b69;
        border-radius: 6px;
        background: #25372a;
        padding: 8px 10px;
        color: #e4ecdf;
    }
    .builder-turn-status {
        border-left: 3px solid #e3bd70;
        border-radius: 4px;
        background: rgb(227 189 112 / 8%);
        padding: 8px 10px;
    }
    .meeple-choice-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }
    .meeple-status-banner {
        display: flex;
        box-sizing: border-box;
        height: 68px;
        align-items: center;
        gap: 14px;
        border: 1px solid #405548;
        border-radius: 9px;
        background: #1d2b23;
        padding: 11px 13px;
    }
    .banner-meeple {
        display: grid;
        min-width: 52px;
        place-items: center;
        gap: 2px;
        color: #b6c8ba;
        font-size: 0.68rem;
        font-variant-numeric: tabular-nums;
    }
    .meeple-option {
        display: flex;
        min-width: 0;
        min-height: 54px;
        align-items: center;
        gap: 8px;
        border: 1px solid #405548;
        border-radius: 7px;
        background: #223128;
        padding: 7px 9px;
        color: #e4ecdf;
        text-align: left;
    }
    .meeple-option {
        cursor: pointer;
        font: inherit;
    }
    .meeple-option:hover:not(:disabled),
    .meeple-option:focus-visible:not(:disabled),
    .meeple-option.selected {
        border-color: #e3bd70;
        background: #2a3b2e;
    }
    .meeple-option:focus-visible {
        outline: 2px solid #e3bd70;
        outline-offset: 2px;
    }
    .meeple-option.selected {
        box-shadow: inset 0 0 0 1px #e3bd70;
    }
    .meeple-option:disabled {
        cursor: default;
        opacity: 0.48;
    }
    .meeple-icon {
        width: 24px;
        height: 28px;
        flex: none;
        background-color: var(--player-color);
        mask: var(--meeple-mask) center / contain no-repeat;
        -webkit-mask: var(--meeple-mask) center / contain no-repeat;
    }
    .meeple-icon.meeple-big {
        width: 29px;
        height: 33px;
    }
    .meeple-option-details {
        display: grid;
        min-width: 0;
        gap: 2px;
    }
    .meeple-option-name {
        overflow: hidden;
        font-size: 0.76rem;
        font-weight: 700;
        text-overflow: ellipsis;
        text-transform: capitalize;
        white-space: nowrap;
    }
    .meeple-option-count {
        color: #b6c8ba;
        font-size: 0.67rem;
        font-variant-numeric: tabular-nums;
    }
    .meeple-error {
        min-height: 18px;
        margin: 6px 0 0;
        opacity: 0;
        color: #ffb8a8;
        font-size: 0.78rem;
        text-align: center;
    }
    .meeple-error.visible {
        opacity: 1;
    }
    .pig-resolution,
    .empty-state {
        display: flex;
        height: 100%;
        align-items: center;
        justify-content: center;
        gap: 16px;
        text-align: left;
    }
    .empty-state {
        flex-direction: column;
        gap: 4px;
        text-align: center;
    }
    .resolution-icon {
        display: grid;
        width: 56px;
        height: 56px;
        place-items: center;
        border: 1px solid #9c8953;
        border-radius: 50%;
        color: #e3bd70;
        font-family: Georgia, serif;
        font-size: 1.3rem;
        font-weight: 700;
    }
    .river-end-layout {
        display: grid;
        height: 100%;
        grid-template-columns: minmax(120px, 0.7fr) minmax(0, 1.3fr);
        align-items: center;
        gap: 18px;
    }
    .river-end-options {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 120px));
        justify-content: end;
        gap: 8px;
    }
    .river-end-option {
        display: grid;
        min-width: 0;
        grid-template-rows: minmax(0, 1fr) auto;
        gap: 4px;
        border: 1px solid #405548;
        border-radius: 8px;
        background: #111b16;
        padding: 7px;
        color: #b6c8ba;
        cursor: pointer;
        font-size: 0.7rem;
    }
    .river-end-option.selected,
    .river-end-option:hover,
    .river-end-option:focus-visible {
        border-color: #e3bd70;
        color: #f1e8d1;
    }
    .river-end-option:focus-visible {
        outline: 2px solid #e3bd70;
        outline-offset: 2px;
    }
    .control-footer {
        display: flex;
        min-height: 48px;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        border-top: 1px solid #405548;
        background: #17231c;
        padding: 10px 16px;
    }
    .control-footer .footer-hint {
        margin-right: auto;
    }
    .primary-action,
    .secondary-action {
        min-width: 118px;
        min-height: 38px;
        border: 1px solid #657b69;
        border-radius: 7px;
        background: #25372a;
        padding: 8px 12px;
        color: #e4ecdf;
        cursor: pointer;
        font: inherit;
        font-size: 0.8rem;
        font-weight: 700;
    }
    .primary-action {
        border-color: #d6c179;
        background: #d6c179;
        color: #172016;
    }
    .primary-action:disabled {
        border-color: #657b69;
        background: #25372a;
        color: #849489;
        cursor: not-allowed;
        opacity: 0.72;
    }
    .secondary-action:hover,
    .secondary-action:focus-visible {
        border-color: #e3bd70;
    }
    .collapsed-control {
        position: absolute;
        z-index: 4;
        bottom: 32px;
        left: 32px;
        display: flex;
        max-width: calc(100% - 64px);
        align-items: center;
        gap: 9px;
        border-radius: 999px;
        padding: 9px 12px;
        box-shadow: 0 6px 18px rgb(0 0 0 / 30%);
        font-size: 0.78rem;
    }
    .collapsed-control span:not(.player-indicator) {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .collapsed-control strong {
        color: #e3bd70;
    }
    @media (max-width: 700px) {
        .player-control-panel {
            bottom: 28px;
            left: 28px;
            width: calc(100% - 56px);
            height: 420px;
            min-height: 420px;
            max-height: calc(100% - 56px);
        }
        .tile-layout {
            grid-template-columns: 128px minmax(0, 1fr);
            gap: 12px;
        }
        .collapsed-control {
            bottom: 28px;
            left: 28px;
            max-width: calc(100% - 56px);
        }
    }
    @media (max-width: 520px) {
        .control-header {
            grid-template-columns: 1fr;
        }
        .header-actions {
            justify-content: space-between;
        }
        .tile-layout {
            grid-template-columns: 1fr;
        }
        .next-tile {
            width: 128px;
            justify-self: center;
        }
        .control-footer {
            flex-wrap: wrap;
        }
        .control-footer .footer-hint {
            width: 100%;
        }
    }
</style>
