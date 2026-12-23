<script lang="ts">
    import type {
        AvailableMeepleType,
        MeeplePlacementOptions,
        MeepleType,
    } from '#lib/types/meeple.ts';
    import type { TileFeature } from '#lib/types/tiles.ts';
    let {
        features,
        options,
        playerColor,
        selectedFeatureId,
        onBack,
        onPlace,
        onSkip,
    }: {
        features: TileFeature[];
        options: Map<string, MeeplePlacementOptions>;
        playerColor: string | undefined;
        selectedFeatureId: string | null;
        onBack: () => void;
        onPlace: (featureId: string, meepleTypes: MeepleType[]) => boolean;
        onSkip: () => void;
    } = $props();

    let primaryType = $state<MeepleType>('normal');
    let additionalTypes = $state<MeepleType[]>([]);

    $effect(() => {
        const featureOptions = selectedFeatureId ? options.get(selectedFeatureId) : undefined;
        primaryType = featureOptions?.primary.some(({ type }) => type === 'normal')
            ? 'normal'
            : (featureOptions?.primary[0]?.type ?? 'normal');
        additionalTypes = [];
    });

    /** Toggles an additional special meeple for the selected feature. */
    function toggleAdditional(type: MeepleType) {
        additionalTypes = additionalTypes.includes(type)
            ? additionalTypes.filter((selectedType) => selectedType !== type)
            : [...additionalTypes, type];
    }

    /** Attempts to place the selected primary and additional meeples. */
    function placeSelected() {
        if (!selectedFeatureId) return;
        onPlace(selectedFeatureId, [primaryType, ...additionalTypes]);
    }

    /** Clears selection and skips meeple placement for the turn. */
    function skip() {
        onSkip();
    }
</script>

{#snippet meepleOption(option: AvailableMeepleType)}
    <span
        class="meeple-icon"
        class:meeple-big={option.type === 'big'}
        aria-hidden="true"
        style={`--meeple-mask: url('/meeple/${option.type === 'normal' || option.type === 'big' ? 'meeple' : option.type}.svg')`}
    ></span>
    <span class="meeple-option-details">
        <span class="meeple-option-name">
            {option.type}{option.type === 'normal' || option.type === 'big' ? ' meeple' : ''}
        </span>
        <span class="meeple-option-count">{option.count} remaining</span>
    </span>
{/snippet}

<div
    class="meeple-action-panel"
    role="group"
    aria-label="Meeple placement"
    style:--player-color={playerColor}
>
    {#if selectedFeatureId}
        {@const selectedFeature = features.find((feature) => feature.id === selectedFeatureId)}
        {@const featureOptions = options.get(selectedFeatureId)}
        {#if selectedFeature && featureOptions}
            <p class="meeple-action-label">
                Choose meeple for {selectedFeature.type} or skip placement.
            </p>
            <div class="meeple-choice-group" role="group" aria-label="Choose meeple">
                {#each featureOptions.primary as option (option.type)}
                    <button
                        type="button"
                        class="meeple-option"
                        class:selected={primaryType === option.type}
                        aria-pressed={primaryType === option.type}
                        onclick={() => (primaryType = option.type)}
                    >
                        {@render meepleOption(option)}
                    </button>
                {/each}
            </div>
            {#if featureOptions.additional.length > 0}
                <span class="meeple-action-label">Also place</span>
                <div class="meeple-choice-group" role="group" aria-label="Add a special meeple">
                    {#each featureOptions.additional as option (option.type)}
                        <button
                            type="button"
                            class="meeple-option"
                            class:selected={additionalTypes.includes(option.type)}
                            aria-pressed={additionalTypes.includes(option.type)}
                            onclick={() => toggleAdditional(option.type)}
                        >
                            {@render meepleOption(option)}
                        </button>
                    {/each}
                </div>
            {/if}
            <div class="meeple-action-buttons">
                <button type="button" class="place-meeples-button" onclick={placeSelected}>
                    Place meeple
                </button>
                <button type="button" onclick={skip}>Skip / Don't Place</button>
            </div>
        {/if}
    {:else}
        <p class="meeple-action-label">
            {features.length > 0
                ? 'Select a highlighted feature on the board.'
                : 'No features available for meeple placement.'}
        </p>
        <button type="button" class="skip-meeple-button" onclick={skip}>
            Skip meeple placement
        </button>
    {/if}
</div>

<style>
    .meeple-action-panel {
        display: grid;
        gap: 10px;
        color: #f1e8d1;
        font-size: 13px;
    }
    .meeple-action-label {
        margin: 0;
        color: #b6c8ba;
        font-size: 0.8rem;
        line-height: 1.4;
    }
    .meeple-choice-group {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
        gap: 8px;
    }
    .meeple-action-panel button {
        min-height: 42px;
        border: 1px solid #405548;
        border-radius: 6px;
        background: #223128;
        padding: 8px;
        color: #e4ecdf;
        cursor: pointer;
        font: inherit;
    }
    .meeple-action-panel button:hover,
    .meeple-action-panel button:focus-visible,
    .meeple-action-panel button.selected {
        border-color: #e3bd70;
        color: #f1e8d1;
    }
    .meeple-action-panel button:focus-visible {
        outline: 2px solid #e3bd70;
        outline-offset: 2px;
    }
    .meeple-action-panel .meeple-option {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 8px;
        text-align: left;
    }
    .meeple-option.selected {
        box-shadow: inset 0 0 0 1px #e3bd70;
    }
    .meeple-icon {
        width: 26px;
        height: 30px;
        flex: none;
        background-color: var(--player-color, #e3bd70);
        mask: var(--meeple-mask) center / contain no-repeat;
        -webkit-mask: var(--meeple-mask) center / contain no-repeat;
    }
    .meeple-icon.meeple-big {
        width: 32px;
        height: 36px;
    }
    .meeple-option-details {
        display: grid;
        min-width: 0;
        gap: 4px;
    }
    .meeple-option-name {
        font-weight: 700;
        overflow-wrap: anywhere;
        text-transform: capitalize;
    }
    .meeple-option-count {
        color: #b6c8ba;
        font-size: 0.7rem;
    }
    .meeple-action-buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }
    .meeple-action-buttons button {
        flex: 1 1 140px;
    }
    .meeple-action-panel .place-meeples-button {
        background: #d6c179;
        color: #172016;
        font-weight: 700;
    }
    .skip-meeple-button {
        justify-self: start;
        font-weight: 700;
    }
</style>
