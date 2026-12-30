<script lang="ts">
    import { getTileFeatures } from '#lib/game/placement.ts';
    import { GameState } from '#lib/state/game.svelte.ts';
    import type {
        AvailableMeepleType,
        MeeplePlacementOptions,
        MeepleType,
    } from '#lib/types/meeple.ts';
    import { getMeeplePlacementTargetKey, type MeeplePlacementTarget } from '#lib/types/tiles.ts';
    import { meepleDefinitions } from '#lib/data/meeples.ts';
    import ControlPanelHeader from './ControlPanelHeader.svelte';

    let {
        game,
        playerName,
        meeplePlacementTargets,
        meeplePlacementOptions,
        selectedMeepleTargetKey,
        meeplePlacementError,
        onPlaceMeeple,
        onSkipMeeple,
        onHide,
    }: {
        game: GameState;
        playerName: string;
        meeplePlacementTargets: MeeplePlacementTarget[];
        meeplePlacementOptions: Map<string, MeeplePlacementOptions>;
        selectedMeepleTargetKey: string | null;
        meeplePlacementError: string;
        onPlaceMeeple: (target: MeeplePlacementTarget, meepleTypes: MeepleType[]) => boolean;
        onSkipMeeple: () => void;
        onHide: () => void;
    } = $props();

    let primaryType = $state<MeepleType>('regular');
    let additionalTypes = $state<MeepleType[]>([]);

    const selectedMeepleTarget = $derived(
        selectedMeepleTargetKey
            ? meeplePlacementTargets.find(
                  (target) => getMeeplePlacementTargetKey(target) === selectedMeepleTargetKey,
              )
            : undefined,
    );
    const selectedFeature = $derived.by(() => {
        if (!selectedMeepleTarget) return undefined;
        const tile = game.placedTiles.find(
            ({ x, y }) => x === selectedMeepleTarget.tileX && y === selectedMeepleTarget.tileY,
        );
        return getTileFeatures(tile?.tile ?? game.pendingMeepleTile!.tile).find(
            ({ id }) => id === selectedMeepleTarget.featureId,
        );
    });
    const selectedFeatureOptions = $derived(
        selectedMeepleTargetKey ? meeplePlacementOptions.get(selectedMeepleTargetKey) : undefined,
    );
    const availableMeepleOptions = $derived.by(() => {
        const byType = new Map<MeepleType, AvailableMeepleType>();
        for (const options of meeplePlacementOptions.values()) {
            for (const option of [...options.primary, ...options.additional]) {
                byType.set(option.type, option);
            }
        }
        if (byType.size === 0 && game.currentPlayer) {
            for (const option of game.getAvailableMeepleCounts(game.currentPlayer)) {
                if (option.count > 0) byType.set(option.type, option);
            }
        }
        const order: MeepleType[] = [
            'regular',
            'large',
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
    const bannerMeepleOption = $derived(
        availableMeepleOptions.find(({ type }) => type === 'regular') ?? availableMeepleOptions[0],
    );
    const meepleTitle = $derived(
        selectedFeature
            ? `Choose a meeple for ${selectedFeature.type}`
            : meeplePlacementTargets.length > 0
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
            selectedMeepleTarget &&
            selectedFeatureOptions?.primary.some(({ type }) => type === primaryType),
        ),
    );

    $effect(() => {
        const featureOptions = selectedMeepleTargetKey
            ? meeplePlacementOptions.get(selectedMeepleTargetKey)
            : undefined;
        primaryType = featureOptions?.primary.some(({ type }) => type === 'regular')
            ? 'regular'
            : (featureOptions?.primary[0]?.type ?? 'regular');
        additionalTypes = [];
    });

    function toggleAdditional(type: MeepleType) {
        additionalTypes = additionalTypes.includes(type)
            ? additionalTypes.filter((selectedType) => selectedType !== type)
            : [...additionalTypes, type];
    }

    function selectPrimary(type: MeepleType) {
        const selectable = selectedFeatureOptions?.primary.some((option) => option.type === type);
        if (!selectable) return;
        primaryType = type;
        if (!meepleDefinitions[type].canBePigFarmer) {
            additionalTypes = additionalTypes.filter((selectedType) => selectedType !== 'pig');
        }
    }

    function placeSelected() {
        if (!selectedMeepleTarget) return;
        onPlaceMeeple(selectedMeepleTarget, [primaryType, ...additionalTypes]);
    }
</script>

{#snippet meepleIcon(option: AvailableMeepleType)}
    <span
        class="meeple-icon"
        class:meeple-large={option.type === 'large'}
        aria-hidden="true"
        style={`--meeple-mask: url('/meeple/${option.type === 'regular' || option.type === 'large' ? 'meeple' : option.type}.svg')`}
    ></span>
{/snippet}

{#snippet meepleOption(option: AvailableMeepleType)}
    {@const isPrimary = selectedFeatureOptions?.primary.some(({ type }) => type === option.type)}
    {@const isAdditional = selectedFeatureOptions?.additional.some(
        ({ type }) => type === option.type,
    )}
    {@const enabled = Boolean(
        selectedFeatureOptions &&
        (isPrimary ||
            (isAdditional &&
                (option.type !== 'pig' || meepleDefinitions[primaryType].canBePigFarmer))),
    )}
    {@const selected = isPrimary
        ? primaryType === option.type
        : additionalTypes.includes(option.type)}
    <button
        type="button"
        class="meeple-option"
        class:selected
        aria-pressed={Boolean(selectedMeepleTarget && selected)}
        disabled={!enabled}
        onclick={() => (isPrimary ? selectPrimary(option.type) : toggleAdditional(option.type))}
    >
        {@render meepleIcon(option)}
        <span class="meeple-option-details">
            <span class="meeple-option-name">
                {option.type === 'regular'
                    ? 'Meeple'
                    : `${option.type}${option.type === 'large' ? ' meeple' : ''}`}
            </span>
            <span class="meeple-option-count">{option.count} left</span>
        </span>
    </button>
{/snippet}

<ControlPanelHeader {playerName} turnAction="place-meeple" {onHide} />

<div class="control-body" id="player-control-content">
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
            {#each availableMeepleOptions as option (option.type)}
                {@render meepleOption(option)}
            {/each}
        </div>
    </div>
    <p class="meeple-error" class:visible={Boolean(meeplePlacementError)} role="status">
        {meeplePlacementError}
    </p>
</div>

<footer class="control-footer">
    <button
        type="button"
        class="primary-action"
        disabled={!canPlaceSelectedMeeple}
        onclick={placeSelected}
    >
        Place meeple
    </button>
    <button type="button" class="secondary-action" onclick={onSkipMeeple}>Skip</button>
</footer>

<style>
    .control-body {
        min-height: 0;
        overflow: auto;
        padding: 18px;
    }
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
    .body-muted {
        margin: 0;
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
    }
    .choice-copy {
        display: grid;
        gap: 3px;
    }
    .meeple-choice-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }
    .meeple-status-banner {
        display: flex;
        justify-self: center;
        height: 68px;
        align-items: center;
        gap: 14px;
        border: 1px solid #405548;
        border-radius: 8px;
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
        border-radius: 8px;
        background: #223128;
        padding: 7px 9px;
        color: #e4ecdf;
        cursor: pointer;
        font: inherit;
        text-align: left;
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
    .meeple-icon.meeple-large {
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
    .control-footer {
        display: flex;
        height: 59px;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        border-top: 1px solid #405548;
        background: #17231c;
        padding: 10px 16px;
    }
    .primary-action,
    .secondary-action {
        min-width: 118px;
        min-height: 38px;
        border: 1px solid #657b69;
        border-radius: 8px;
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
    @media (max-width: 520px) {
        .primary-action,
        .secondary-action {
            min-width: 0;
            flex: 1 1 0;
        }
    }
</style>
