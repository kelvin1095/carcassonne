<script lang="ts">
    import type { ExpansionId, GameSetupOptions } from '#lib/types/game.ts';
    import { expansionOptions } from '#lib/data/gameSetup.ts';

    type Props = {
        onStart: (options: GameSetupOptions) => void;
    };

    const baseExpansionOptions = expansionOptions.filter(
        (expansion) => expansion.id === 'river' || expansion.id === 'farmers',
    );
    const majorExpansionOptions = expansionOptions.filter(
        (expansion) => expansion.id !== 'river' && expansion.id !== 'farmers',
    );

    let baseExpansionCount = $derived(
        baseExpansionOptions.filter(({ id }) => selectedExpansions.includes(id)).length,
    );
    let majorExpansionCount = $derived(
        majorExpansionOptions.filter(({ id }) => selectedExpansions.includes(id)).length,
    );

    let { onStart }: Props = $props();
    let playerCount = $state(2);
    let selectedExpansions = $state<ExpansionId[]>([]);
</script>

<section class="setup-screen" aria-labelledby="setup-title">
    <div class="setup-card">
        <div class="settings-columns">
            <div class="primary-settings">
                <div class="setup-intro">
                    <p class="eyebrow">A new kingdom awaits</p>
                    <h1 id="setup-title">Game setup</h1>
                    <p class="intro">
                        Gather your fellow builders, choose how many are playing, and let the
                        countryside take shape.
                    </p>
                </div>

                <fieldset>
                    <legend>How many players?</legend>
                    <div class="player-options">
                        {#each [1, 2, 3, 4, 5, 6] as count}
                            <button
                                type="button"
                                class:selected={playerCount === count}
                                aria-pressed={playerCount === count}
                                onclick={() => (playerCount = count)}
                            >
                                <span class="player-number">
                                    {count === 1 ? 'Solo' : count}
                                </span>
                                <span class="player-label">
                                    {count === 1 ? 'player' : 'players'}
                                </span>
                            </button>
                        {/each}
                    </div>
                </fieldset>

                <fieldset class="expansion-fieldset base-expansions">
                    <legend>
                        Base Game expansions <span>Optional - {baseExpansionCount} selected</span>
                    </legend>
                    {#each baseExpansionOptions as expansion}
                        <label
                            class="expansion-option"
                            class:enabled={selectedExpansions.includes(expansion.id)}
                        >
                            <input
                                type="checkbox"
                                value={expansion.id}
                                bind:group={selectedExpansions}
                            />
                            <span class="expansion-copy">
                                <span class="expansion-name">{expansion.name}</span>
                                <span class="expansion-description">
                                    {expansion.description}
                                </span>
                            </span>
                        </label>
                    {/each}
                </fieldset>
            </div>

            <fieldset class="expansion-fieldset main-expansions">
                <legend>Expansions <span>Optional - {majorExpansionCount} selected</span></legend>
                {#each majorExpansionOptions as expansion}
                    <label
                        class="expansion-option"
                        class:enabled={selectedExpansions.includes(expansion.id)}
                    >
                        <input
                            type="checkbox"
                            value={expansion.id}
                            bind:group={selectedExpansions}
                        />
                        <span class="expansion-copy">
                            <span class="expansion-name">{expansion.name}</span>
                            <span class="expansion-description">{expansion.description}</span>
                        </span>
                    </label>
                {/each}
                <p class="expansion-note">
                    Your selections are saved with the game setup. Expansion tiles and rules are not
                    active yet.
                </p>
            </fieldset>
        </div>

        <p class="meeple-note">
            Each player starts with 7 meeples. You can adjust your plans as the map grows.
        </p>

        <button
            class="start-button"
            onclick={() => onStart({ playerCount, expansions: [...selectedExpansions] })}
        >
            Start game <span aria-hidden="true">→</span>
        </button>
    </div>
</section>

<style>
    .setup-screen {
        display: grid;
        min-height: calc(100vh - clamp(40px, 8vw, 96px));
        place-items: center;
        position: relative;
    }

    .setup-card {
        width: min(100%, 1180px);
        padding: clamp(28px, 6vw, 56px);
        border: 1px solid #405b4a;
        border-radius: 20px;
        background: linear-gradient(145deg, #1d3025, #17241d 72%);
        box-shadow: 0 28px 80px rgb(0 0 0 / 28%);
    }

    .eyebrow {
        margin: 0 0 10px;
        color: #e3bd70;
        font-size: 0.8rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
    }

    h1 {
        margin: 0;
        color: #f5eedb;
        font-family: Georgia, serif;
        font-size: clamp(2.2rem, 6vw, 3.4rem);
        font-weight: 500;
    }

    .intro {
        max-width: 680px;
        margin: 14px 0 0;
        color: #b8c5ba;
        line-height: 1.65;
    }

    .settings-columns {
        display: grid;
        grid-template-columns: minmax(220px, 1.25fr) minmax(0, 0.75fr);
        align-items: start;
        gap: 32px;
    }

    .primary-settings {
        display: grid;
        align-content: start;
        gap: 50px;
    }

    fieldset {
        margin: 0;
        padding: 0;
        border: 0;
    }

    legend {
        margin-bottom: 14px;
        color: #f5eedb;
        font-size: 1.05rem;
        font-weight: 650;
    }

    .player-options {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
    }

    .player-options button {
        display: grid;
        min-height: 92px;
        place-content: center;
        gap: 2px;
        border: 1px solid #43594a;
        border-radius: 12px;
        background: #19271f;
        color: #d6e0d7;
        cursor: pointer;
        transition:
            border-color 140ms ease,
            background 140ms ease,
            transform 140ms ease;
    }

    .player-options button:hover {
        transform: translateY(-2px);
        border-color: #b99c62;
    }

    .player-options button.selected {
        border-color: #e3bd70;
        background: #354631;
        box-shadow: inset 0 0 0 1px #e3bd70;
        color: #fff3d3;
    }

    .player-number {
        font-family: Georgia, serif;
        font-size: 1.8rem;
    }

    .player-label {
        color: #adbaae;
        font-size: 0.76rem;
    }

    .expansion-fieldset {
        min-width: 0;
    }

    .base-expansions {
        display: grid;
        gap: 6px;
    }

    .main-expansions {
        margin: 0;
    }

    .expansion-fieldset legend {
        display: flex;
        width: 100%;
        align-items: center;
        justify-content: space-between;
    }

    .expansion-fieldset legend span {
        color: #9eafa2;
        font-size: 0.75rem;
        font-weight: 500;
    }

    .expansion-option {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 9px 12px;
        border: 1px solid #43594a;
        border-radius: 10px;
        background: #19271f;
        cursor: pointer;
    }

    .expansion-option.enabled {
        border-color: #e3bd70;
        background: #2c3b2b;
    }

    .expansion-option input {
        width: 18px;
        height: 18px;
        flex: 0 0 auto;
        accent-color: #d9b469;
    }

    .expansion-copy {
        display: grid;
        gap: 4px;
    }

    .expansion-name {
        color: #e4ecdf;
        font-size: 0.92rem;
        font-weight: 650;
    }

    .expansion-description {
        color: #9eafa2;
        font-size: 0.8rem;
    }

    .expansion-note {
        margin: 12px 0 0;
        color: #9eafa2;
        font-size: 0.78rem;
        line-height: 1.5;
    }

    .meeple-note {
        margin: 22px 0 28px;
        color: #9eafa2;
        font-size: 0.88rem;
        line-height: 1.5;
    }

    .start-button {
        display: flex;
        width: 100%;
        min-height: 58px;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 0 20px;
        border: 0;
        border-radius: 10px;
        background: #d9b469;
        color: #1d281f;
        font-size: 1.1rem;
        font-weight: 750;
        cursor: pointer;
    }

    .start-button:hover {
        background: #edcc83;
    }

    .start-button span {
        font-size: 1.3rem;
    }

    @media (max-width: 760px) {
        .settings-columns {
            grid-template-columns: minmax(0, 1fr);
        }
    }
</style>
