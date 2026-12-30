<script lang="ts">
    import BuilderDoubleTurnConfirmPanel from './BuilderDoubleTurnConfirmPanel.svelte';
    import ControlPanelHeader from './ControlPanelHeader.svelte';
    import DragonSymbolConfirmPanel from './DragonSymbolConfirmPanel.svelte';
    import DragonPlacementPanel from './DragonPlacementPanel.svelte';
    import FairyPlacementPanel from './FairyPlacementPanel.svelte';
    import MeeplePlacementPanel from './MeeplePlacementPanel.svelte';
    import MayorReplacementPanel from './MayorReplacementPanel.svelte';
    import MessengerDecisionPanel from './MessengerDecisionPanel.svelte';
    import PigDecisionPanel from './PigDecisionPanel.svelte';
    import ScarecrowDecisionPanel from './ScarecrowDecisionPanel.svelte';
    import TilePlacementPanel from './TilePlacementPanel.svelte';
    import TowerEffectConfirmPanel from './TowerEffectConfirmPanel.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import type { Snippet } from 'svelte';
    import type { MeeplePlacementOptions, MeepleType } from '#lib/types/meeple.ts';
    import type { MeeplePlacementTarget } from '#lib/types/tiles.ts';

    type ControlPanelMode =
        | 'dragon-symbol-confirm'
        | 'dragon'
        | 'fairy'
        | 'builder-double-turn-confirm'
        | 'tower-floor-selection'
        | 'tower-effect-confirm'
        | 'pig-decision'
        | 'mayor-replacement'
        | 'scarecrow-decision'
        | 'messenger-decision'
        | 'placing-tile'
        | 'placing-meeple'
        | 'resolving-scores'
        | 'waiting';

    let {
        game,
        tileActions,
        meeplePlacementTargets,
        meeplePlacementOptions,
        selectedMeepleTargetKey,
        dragPosition,
        meeplePlacementError,
        showControlPanel = $bindable(true),
        onStartDragging,
        onPlaceMeeple,
        onSkipMeeple,
    }: {
        game: GameState;
        tileActions?: Snippet;
        meeplePlacementTargets: MeeplePlacementTarget[];
        meeplePlacementOptions: Map<string, MeeplePlacementOptions>;
        selectedMeepleTargetKey: string | null;
        dragPosition: { x: number; y: number } | null;
        meeplePlacementError: string;
        showControlPanel?: boolean;
        onStartDragging: (event: PointerEvent) => void;
        onPlaceMeeple: (target: MeeplePlacementTarget, meepleTypes: MeepleType[]) => boolean;
        onSkipMeeple: () => void;
    } = $props();

    const turnAction = $derived(game.turnAction);
    const pendingPigDecision = $derived(
        turnAction.type === 'resolve-pig'
            ? (game.pendingPigDecisions.find(
                  ({ pigMeepleId }) => pigMeepleId === turnAction.decisionId,
              ) ?? null)
            : null,
    );
    const pendingPigPlayer = $derived(
        pendingPigDecision
            ? game.players.find(({ id }) => id === pendingPigDecision.playerId)
            : null,
    );
    const pendingMayorPlayer = $derived(
        turnAction.type === 'resolve-mayor'
            ? (game.players.find(({ id }) => id === turnAction.playerId) ?? null)
            : null,
    );
    const pendingScarecrowPlayer = $derived(
        turnAction.type === 'resolve-scarecrow'
            ? (game.players.find(({ id }) => id === turnAction.playerId) ?? null)
            : null,
    );
    const pendingMessengerDecision = $derived(
        turnAction.type === 'resolve-messenger'
            ? (game.pendingMessengerDecisions.find(
                  ({ messengerMeepleId }) => messengerMeepleId === turnAction.messengerMeepleId,
              ) ?? null)
            : null,
    );
    const pendingMessengerPlayer = $derived(
        pendingMessengerDecision
            ? (game.players.find(({ id }) => id === pendingMessengerDecision.playerId) ?? null)
            : null,
    );
    const activeControlPlayer = $derived(
        turnAction.type === 'resolve-pig'
            ? pendingPigPlayer
            : turnAction.type === 'resolve-mayor'
              ? pendingMayorPlayer
              : turnAction.type === 'resolve-scarecrow'
                ? pendingScarecrowPlayer
                : turnAction.type === 'resolve-messenger'
                  ? pendingMessengerPlayer
                  : game.currentPlayer,
    );
    const dragonDirectionOptions = $derived(game.getDragonDirectionOptions());
    const dragonPlacementStep = $derived(
        turnAction.type === 'redeploy-held-dragon'
            ? 'held'
            : turnAction.type === 'place-dragon-hoard'
              ? 'hoard'
              : turnAction.type === 'orient-dragon' && turnAction.sweep === 'first'
                ? 'first-sweep'
                : 'second-sweep',
    );
    const activeControlPanelMode = $derived(resolveActiveControlPanelMode());

    function resolveActiveControlPanelMode(): ControlPanelMode {
        switch (turnAction.type) {
            case 'confirm-dragon-symbol':
                return 'dragon-symbol-confirm';
            case 'resolve-score':
                return 'resolving-scores';
            case 'place-fairy':
                return 'fairy';
            case 'resolve-pig':
                return pendingPigDecision ? 'pig-decision' : 'waiting';
            case 'resolve-mayor':
                return 'mayor-replacement';
            case 'resolve-scarecrow':
                return 'scarecrow-decision';
            case 'resolve-messenger':
                return pendingMessengerDecision ? 'messenger-decision' : 'waiting';
            case 'confirm-builder-double-turn':
                return 'builder-double-turn-confirm';
            case 'confirm-tower-effect':
                return 'tower-effect-confirm';
            case 'select-thief-tower-floors':
                return 'tower-floor-selection';
            case 'place-meeple':
                return game.pendingMeepleTile ? 'placing-meeple' : 'waiting';
            case 'redeploy-held-dragon':
            case 'place-dragon-hoard':
            case 'orient-dragon':
                return 'dragon';
            case 'draw-or-place-tile':
                return game.nextTile || game.nextTileChoice ? 'placing-tile' : 'waiting';
            case 'game-over':
                return 'waiting';
        }
    }

    const actionTitle = $derived(resolveActionTitle());

    function resolveActionTitle(): string {
        if (game.gameOver) return 'Game over';

        switch (activeControlPanelMode) {
            case 'dragon-symbol-confirm':
                return 'Dragon symbol drawn';
            case 'dragon':
                return 'Dragon placement';
            case 'fairy':
                return 'Fairy placement';
            case 'pig-decision':
                return 'Pig scoring';
            case 'mayor-replacement':
                return 'Mayor ability';
            case 'messenger-decision':
                return 'Messenger move';
            case 'builder-double-turn-confirm':
                return 'Builder double turn';
            case 'tower-floor-selection':
                return 'Choose tower floors';
            case 'tower-effect-confirm':
                return 'Tower effect';
            case 'placing-meeple':
                return 'Meeple placement';
            case 'resolving-scores':
                return 'Scoring';
            case 'waiting':
                return 'Waiting';
        }

        return game.nextTileChoice ? 'Choose river end' : 'Tile placement';
    }

    function handleRotationShortcut(event: KeyboardEvent) {
        if (
            turnAction.type !== 'draw-or-place-tile' ||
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

{#if showControlPanel}
    <section
        class="player-control-panel"
        aria-label="Game controls"
        style:--player-color={activeControlPlayer?.color ?? '#e3bd70'}
    >
        {#if activeControlPanelMode === 'dragon-symbol-confirm'}
            <DragonSymbolConfirmPanel
                playerName={activeControlPlayer?.name ?? 'Player'}
                tile={game.nextTile}
                rotation={game.rotation}
                onConfirm={() => game.confirmDragonSymbol()}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'dragon'}
            <DragonPlacementPanel
                playerName={activeControlPlayer?.name ?? 'Player'}
                options={dragonDirectionOptions}
                step={dragonPlacementStep}
                hoards={game.getHeldDragonHoardChoices()}
                selectedHoard={game.pendingHeldDragonHoard}
                onChooseHoard={(x, y) => game.chooseHeldDragonHoard(x, y)}
                onPlace={(direction) => game.placeDragon(direction)}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'fairy'}
            <FairyPlacementPanel
                playerName={activeControlPlayer?.name ?? 'Player'}
                targets={game.getFairyPlacementTargets()}
                onPlace={(meepleId) => game.placeFairy(meepleId)}
                onSkip={() => game.skipFairy()}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'pig-decision' && pendingPigDecision}
            <PigDecisionPanel
                playerName={pendingPigPlayer?.name ?? 'Player'}
                decision={pendingPigDecision}
                onResolve={(returnFarmer) => game.resolvePigDecision(returnFarmer)}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'mayor-replacement'}
            <MayorReplacementPanel
                playerName={pendingMayorPlayer?.name ?? 'Player'}
                targets={game.getMayorReplacementTargets()}
                players={game.players}
                onReplace={(meepleId) => game.resolveMayorReplacement(meepleId)}
                onSkip={() => game.skipMayorReplacement()}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'scarecrow-decision'}
            <ScarecrowDecisionPanel
                playerName={pendingScarecrowPlayer?.name ?? 'Player'}
                canReplace={turnAction.type === 'resolve-scarecrow' && turnAction.canReplace}
                onResolve={(resolution) => game.resolveScarecrow(resolution)}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'messenger-decision' && pendingMessengerDecision}
            <MessengerDecisionPanel
                playerName={pendingMessengerPlayer?.name ?? 'Player'}
                decision={pendingMessengerDecision}
                onResolve={(targetKey) => game.resolveMessenger(targetKey)}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'builder-double-turn-confirm'}
            <BuilderDoubleTurnConfirmPanel
                playerName={activeControlPlayer?.name ?? 'Player'}
                onConfirm={() => game.confirmBuilderDoubleTurn()}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'tower-effect-confirm' && turnAction.type === 'confirm-tower-effect'}
            <TowerEffectConfirmPanel
                playerName={activeControlPlayer?.name ?? 'Player'}
                tileDefinition={turnAction.kind === 'thief'
                    ? game.nextTile
                    : (game.pendingMeepleTile?.tile ?? null)}
                rotation={turnAction.kind === 'thief'
                    ? game.rotation
                    : (game.pendingMeepleTile?.rotation ?? 0)}
                kind={turnAction.kind}
                floorsAdded={turnAction.floorsAdded}
                onConfirm={() => game.confirmTowerEffect()}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'tower-floor-selection' && turnAction.type === 'select-thief-tower-floors'}
            <TowerEffectConfirmPanel
                playerName={activeControlPlayer?.name ?? 'Player'}
                tileDefinition={game.nextTile}
                rotation={game.rotation}
                kind="thief"
                floorsAdded={0}
                floorsToAdd={turnAction.floorsToAdd}
                towerTargets={game.getThiefTowerFloorTargets()}
                onConfirm={(towerKeys) => game.confirmThiefTowerFloorSelection(towerKeys)}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'placing-tile'}
            <TilePlacementPanel
                {game}
                {tileActions}
                {dragPosition}
                playerName={activeControlPlayer?.name ?? 'Player'}
                {onStartDragging}
                onHide={() => (showControlPanel = false)}
            />
        {:else if activeControlPanelMode === 'placing-meeple'}
            <MeeplePlacementPanel
                {game}
                {meeplePlacementTargets}
                {meeplePlacementOptions}
                {selectedMeepleTargetKey}
                {meeplePlacementError}
                playerName={activeControlPlayer?.name ?? 'Player'}
                {onPlaceMeeple}
                {onSkipMeeple}
                onHide={() => (showControlPanel = false)}
            />
        {:else}
            <ControlPanelHeader
                playerName={activeControlPlayer?.name ?? 'Player'}
                turnAction={activeControlPanelMode === 'resolving-scores'
                    ? 'resolve-score'
                    : 'waiting'}
                onHide={() => (showControlPanel = false)}
            />
            <div class="control-body" id="player-control-content">
                {#if activeControlPanelMode === 'resolving-scores' && game.activeScoreEvent}
                    <div class="score-event" role="status" aria-live="polite">
                        <p class="body-title">{game.activeScoreEvent.label}</p>
                        <div class="score-deltas">
                            {#each game.activeScoreEvent.points as score}
                                {@const player = game.players.find(
                                    ({ id }) => id === score.playerId,
                                )}
                                <p>
                                    <span class="score-player">{player?.name ?? 'Player'}</span>
                                    <strong>+{score.points}</strong>
                                </p>
                            {/each}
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
                {#if activeControlPanelMode === 'resolving-scores'}
                    <button
                        type="button"
                        class="primary-action"
                        onclick={() => game.continueScoring()}
                    >
                        Continue
                    </button>
                    <button
                        type="button"
                        class="secondary-action"
                        onclick={() => game.finishScoring()}
                    >
                        Skip scoring
                    </button>
                {:else}
                    <span class="footer-hint">
                        {game.gameOver
                            ? 'Final scores are shown in the player rail.'
                            : 'Waiting for the next game action.'}
                    </span>
                {/if}
            </footer>
        {/if}
    </section>
{:else}
    <button
        type="button"
        class="collapsed-control"
        style:--player-color={activeControlPlayer?.color ?? '#e3bd70'}
        aria-expanded="false"
        aria-controls="player-control-content"
        onclick={() => (showControlPanel = true)}
    >
        <span class="player-indicator" aria-hidden="true"></span>
        <span>{actionTitle} · {activeControlPlayer?.name ?? 'Player'}</span>
        <strong>Show</strong>
    </button>
{/if}

<style>
    .player-control-panel {
        position: absolute;
        z-index: 10;
        bottom: 16px;
        left: 16px;
        display: grid;
        width: min(640px, calc(100% - 32px));
        height: 400px;
        max-height: calc(100% - 32px);
        grid-template-rows: auto minmax(0, 1fr) auto;
        overflow: hidden;
        border: 1px solid #9c8953;
        border-radius: 12px;
        background: #19261f;
        box-shadow: 0 8px 24px rgb(0 0 0 / 35%);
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
    .collapsed-control {
        border: 1px solid color-mix(in srgb, var(--player-color) 55%, #657b69);
        background: color-mix(in srgb, var(--player-color) 12%, #25372a);
        color: #f1e8d1;
        cursor: pointer;
        font: inherit;
    }
    .collapsed-control:hover {
        border-color: var(--player-color);
        background: color-mix(in srgb, var(--player-color) 20%, #25372a);
    }
    .control-body {
        min-height: 0;
        overflow: auto;
        padding: 18px;
    }
    .body-title {
        margin: 0;
        color: #f1e8d1;
        font-size: 0.9rem;
        font-weight: 700;
    }
    .score-event {
        display: grid;
        height: 100%;
        align-content: center;
        justify-items: center;
        gap: 16px;
        text-align: center;
    }
    .score-deltas {
        display: grid;
        gap: 8px;
    }
    .score-deltas p {
        display: flex;
        min-width: 180px;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin: 0;
        color: #f1e8d1;
    }
    .score-player {
        color: #b6c8ba;
    }
    .body-muted,
    .footer-hint {
        margin: 0;
        color: #b6c8ba;
        font-size: 0.78rem;
        line-height: 1.45;
    }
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
    .control-footer .footer-hint {
        margin-right: auto;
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
    .collapsed-control {
        position: absolute;
        z-index: 10;
        bottom: 16px;
        left: 16px;
        display: flex;
        max-width: calc(100% - 32px);
        align-items: center;
        gap: 9px;
        border-radius: 8px;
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
            bottom: 16px;
            left: 16px;
            width: calc(100% - 32px);
            height: 420px;
            max-height: calc(100% - 32px);
        }
        .collapsed-control {
            bottom: 16px;
            left: 16px;
            max-width: calc(100% - 32px);
        }
    }
    @media (max-width: 520px) {
        .control-footer .primary-action,
        .control-footer .secondary-action {
            min-width: 0;
            flex: 1 1 0;
        }
    }
</style>
