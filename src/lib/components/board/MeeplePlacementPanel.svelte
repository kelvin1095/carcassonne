<script lang="ts">
    import type { MeeplePlacementOptions, MeepleType } from '#lib/types/meeple.ts';
    import type { TileFeature } from '#lib/types/tiles.ts';
    import { getRotatedAnchor } from '#lib/game/boardView.ts';

    let {
        features,
        options,
        rotation = 0,
        onPlace,
        onSkip,
    }: {
        features: TileFeature[];
        options: Map<string, MeeplePlacementOptions>;
        rotation?: number;
        onPlace: (featureId: string, meepleTypes: MeepleType[]) => boolean;
        onSkip: () => void;
    } = $props();

    let selectedFeatureId = $state<string | null>(null);
    let primaryType = $state<MeepleType>('normal');
    let additionalTypes = $state<MeepleType[]>([]);

    /** Selects a feature and initializes its available primary meeple choice. */
    function selectFeature(featureId: string) {
        const featureOptions = options.get(featureId);
        if (!featureOptions) return;
        selectedFeatureId = featureId;
        primaryType = featureOptions.primary.some(({ type }) => type === 'normal')
            ? 'normal'
            : (featureOptions.primary[0]?.type ?? 'normal');
        additionalTypes = [];
    }

    /** Toggles an additional special meeple for the selected feature. */
    function toggleAdditional(type: MeepleType) {
        additionalTypes = additionalTypes.includes(type)
            ? additionalTypes.filter((selectedType) => selectedType !== type)
            : [...additionalTypes, type];
    }

    /** Attempts to place the selected primary and additional meeples. */
    function placeSelected() {
        if (!selectedFeatureId) return;
        if (onPlace(selectedFeatureId, [primaryType, ...additionalTypes])) {
            selectedFeatureId = null;
            additionalTypes = [];
        }
    }

    /** Clears selection and skips meeple placement for the turn. */
    function skip() {
        selectedFeatureId = null;
        additionalTypes = [];
        onSkip();
    }
</script>

{#each features as feature (feature.id)}
    {@const anchor = getRotatedAnchor(feature.anchor, rotation)}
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
            onclick={() => selectFeature(feature.id)}
        ></button>
    {/if}
{/each}

<div
    class="meeple-action-panel"
    role="group"
    aria-label="Meeple placement"
    onpointerdown={(event) => event.stopPropagation()}
>
    {#if selectedFeatureId}
        {@const selectedFeature = features.find((feature) => feature.id === selectedFeatureId)}
        {@const featureOptions = options.get(selectedFeatureId)}
        {#if selectedFeature && featureOptions}
            <span class="meeple-action-heading">Place on {selectedFeature.type}</span>
            <div class="meeple-choice-group" role="group" aria-label="Choose meeple">
                {#each featureOptions.primary as option (option.type)}
                    <button
                        type="button"
                        class:selected={primaryType === option.type}
                        aria-pressed={primaryType === option.type}
                        onclick={() => (primaryType = option.type)}
                    >
                        {option.type} <span>({option.count})</span>
                    </button>
                {/each}
            </div>
            {#if featureOptions.additional.length > 0}
                <span class="meeple-action-label">Also place</span>
                <div class="meeple-choice-group" role="group" aria-label="Add a special meeple">
                    {#each featureOptions.additional as option (option.type)}
                        <button
                            type="button"
                            class:selected={additionalTypes.includes(option.type)}
                            aria-pressed={additionalTypes.includes(option.type)}
                            onclick={() => toggleAdditional(option.type)}
                        >
                            {option.type} <span>({option.count})</span>
                        </button>
                    {/each}
                </div>
            {/if}
            <div class="meeple-action-buttons">
                <button type="button" class="place-meeples-button" onclick={placeSelected}>
                    Place meeple
                </button>
                <button type="button" onclick={() => (selectedFeatureId = null)}>Back</button>
                <button type="button" onclick={skip}>Skip</button>
            </div>
        {/if}
    {:else}
        <button type="button" class="skip-meeple-button" onclick={skip}>
            Skip meeple placement
        </button>
    {/if}
</div>

<style>
    .meeple-action-panel {
        position: absolute;
        z-index: 6;
        top: calc(100% + 8px);
        left: 50%;
        display: flex;
        width: max-content;
        max-width: min(320px, 85vw);
        flex-direction: column;
        align-items: center;
        gap: 7px;
        transform: translateX(-50%);
        border: 1px solid #657b69;
        border-radius: 8px;
        background: #19261f;
        padding: 9px;
        box-shadow: 0 4px 12px rgb(0 0 0 / 40%);
        color: #f1e8d1;
        font-size: 13px;
        pointer-events: auto;
    }
    .meeple-action-heading {
        font-weight: 700;
        text-transform: capitalize;
    }
    .meeple-action-label {
        color: #b6c8ba;
        font-size: 11px;
    }
    .meeple-choice-group,
    .meeple-action-buttons {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 5px;
    }
    .meeple-action-panel button {
        min-height: 32px;
        border: 1px solid #405548;
        border-radius: 6px;
        background: #223128;
        padding: 5px 8px;
        color: #e4ecdf;
        cursor: pointer;
        font: inherit;
        text-transform: capitalize;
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
    .meeple-action-panel button span {
        color: #b6c8ba;
        font-size: 11px;
    }
    .meeple-action-panel .place-meeples-button {
        background: #d6c179;
        color: #172016;
        font-weight: 700;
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
    .skip-meeple-button {
        font-weight: 700 !important;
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
