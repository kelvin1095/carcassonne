<script lang="ts">
    import BuilderDoubleTurnConfirmPanel from './BuilderDoubleTurnConfirmPanel.svelte';
    import ControlPanelHeader from './ControlPanelHeader.svelte';
    import ControlPanelStatusPanel from './ControlPanelStatusPanel.svelte';
    import DragonSymbolConfirmPanel from './DragonSymbolConfirmPanel.svelte';
    import DragonPlacementPanel from './DragonPlacementPanel.svelte';
    import FairyPlacementPanel from './FairyPlacementPanel.svelte';
    import MeeplePlacementPanel from './MeeplePlacementPanel.svelte';
    import MayorReplacementPanel from './MayorReplacementPanel.svelte';
    import MessengerDecisionPanel from './MessengerDecisionPanel.svelte';
    import PigDecisionPanel from './PigDecisionPanel.svelte';
    import ScarecrowDecisionPanel from './ScarecrowDecisionPanel.svelte';
    import ScoreResolutionPanel from './ScoreResolutionPanel.svelte';
    import TilePlacementPanel from './TilePlacementPanel.svelte';
    import TileSourcePanel from './TileSourcePanel.svelte';
    import ThiefTowerFloorSelectionPanel from './ThiefTowerFloorSelectionPanel.svelte';
    import TowerEffectConfirmPanel from './TowerEffectConfirmPanel.svelte';
    import UnplaceableTilePanel from './UnplaceableTilePanel.svelte';
    import { GameState } from '#lib/state/game.svelte.ts';
    import { tick, type Snippet } from 'svelte';
    import type { MeeplePlacementOptions, MeepleType } from '#lib/types/meeple.ts';
    import type { MeeplePlacementTarget } from '#lib/types/tiles.ts';
    import './player-control.css';

    type ControlPanelMode =
        | 'dragon-symbol-confirm'
        | 'dragon'
        | 'fairy'
        | 'builder-double-turn-confirm'
        | 'tower-floor-selection'
        | 'tower-effect-confirm'
        | 'unplaceable-tile'
        | 'tile-source'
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

    const panelId = $props.id();
    let showButton = $state<HTMLButtonElement>();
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
            case 'choose-tile-source':
                return 'tile-source';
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
            case 'confirm-unplaceable-tile':
                return 'unplaceable-tile';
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
            case 'tile-source':
                return 'Choose tile source';
            case 'dragon':
                return 'Dragon placement';
            case 'fairy':
                return 'Fairy placement';
            case 'pig-decision':
                return 'Pig scoring';
            case 'mayor-replacement':
                return 'Mayor replacement';
            case 'scarecrow-decision':
                return 'Scarecrow ability';
            case 'messenger-decision':
                return 'Choose Messenger destination';
            case 'builder-double-turn-confirm':
                return 'Builder double turn';
            case 'tower-floor-selection':
                return 'Choose tower floors';
            case 'tower-effect-confirm':
                return 'Tower effect';
            case 'unplaceable-tile':
                return 'Unplaceable tile';
            case 'placing-meeple':
                return 'Meeple placement';
            case 'resolving-scores':
                return 'Scoring';
            case 'waiting':
                return 'Waiting';
        }

        return game.nextTileChoice ? 'Choose river end' : 'Tile placement';
    }

    const headerTurnAction = $derived(
        activeControlPanelMode === 'placing-tile'
            ? 'draw-or-place-tile'
            : activeControlPanelMode === 'placing-meeple'
              ? 'place-meeple'
              : activeControlPanelMode === 'messenger-decision' ||
                  activeControlPanelMode === 'pig-decision' ||
                  activeControlPanelMode === 'fairy' ||
                  activeControlPanelMode === 'resolving-scores'
                ? 'resolve-score'
                : null,
    );
    const headerTitle = $derived(
        activeControlPanelMode === 'dragon'
            ? dragonPlacementStep === 'hoard'
                ? 'Dragon placement'
                : dragonPlacementStep === 'held'
                  ? 'Return dragon'
                  : `Dragon sweep ${dragonPlacementStep === 'first-sweep' ? '1' : '2'}`
            : activeControlPanelMode === 'pig-decision'
              ? 'Pig scoring option'
              : activeControlPanelMode === 'tower-effect-confirm' &&
                  turnAction.type === 'confirm-tower-effect'
                ? turnAction.kind === 'foundation'
                    ? 'Tower foundation'
                    : 'Thief tile drawn'
                : actionTitle,
    );

    async function hideControlPanel() {
        showControlPanel = false;
        await tick();
        if (!showControlPanel) showButton?.focus();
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

<section
    id={panelId}
    class="player-control-panel"
    aria-label="Game controls"
    hidden={!showControlPanel}
    style:--player-color={activeControlPlayer?.color ?? '#e3bd70'}
>
    {#if showControlPanel}
        <ControlPanelHeader
            playerName={activeControlPlayer?.name ?? 'Player'}
            turnAction={headerTurnAction}
            title={activeControlPanelMode === 'placing-tile' ||
            activeControlPanelMode === 'placing-meeple' ||
            activeControlPanelMode === 'resolving-scores'
                ? undefined
                : headerTitle}
            {panelId}
            onHide={hideControlPanel}
        />
        {#if activeControlPanelMode === 'dragon-symbol-confirm'}
            <DragonSymbolConfirmPanel
                playerName={activeControlPlayer?.name ?? 'Player'}
                tile={game.nextTile}
                rotation={game.rotation}
                onConfirm={() => game.confirmDragonSymbol()}
            />
        {:else if activeControlPanelMode === 'unplaceable-tile'}
            <UnplaceableTilePanel
                tile={game.nextTile}
                rotation={game.rotation}
                onDiscard={() => game.discardUnplaceableTile()}
            />
        {:else if activeControlPanelMode === 'dragon'}
            <DragonPlacementPanel
                options={dragonDirectionOptions}
                step={dragonPlacementStep}
                hoards={game.getHeldDragonHoardChoices()}
                selectedHoard={game.pendingHeldDragonHoard}
                onChooseHoard={(x, y) => game.chooseHeldDragonHoard(x, y)}
                onPlace={(direction) => game.placeDragon(direction)}
            />
        {:else if activeControlPanelMode === 'fairy'}
            <FairyPlacementPanel
                targets={game.getFairyPlacementTargets()}
                onPlace={(meepleId) => game.placeFairy(meepleId)}
                onSkip={() => game.skipFairy()}
            />
        {:else if activeControlPanelMode === 'pig-decision' && pendingPigDecision}
            <PigDecisionPanel
                playerName={pendingPigPlayer?.name ?? 'Player'}
                decision={pendingPigDecision}
                onResolve={(returnFarmer) => game.resolvePigDecision(returnFarmer)}
            />
        {:else if activeControlPanelMode === 'mayor-replacement'}
            <MayorReplacementPanel
                targets={game.getMayorReplacementTargets()}
                players={game.players}
                onReplace={(meepleId) => game.resolveMayorReplacement(meepleId)}
                onSkip={() => game.skipMayorReplacement()}
            />
        {:else if activeControlPanelMode === 'scarecrow-decision'}
            <ScarecrowDecisionPanel
                canReplace={turnAction.type === 'resolve-scarecrow' && turnAction.canReplace}
                onResolve={(resolution) => game.resolveScarecrow(resolution)}
            />
        {:else if activeControlPanelMode === 'messenger-decision' && pendingMessengerDecision}
            <MessengerDecisionPanel
                decision={pendingMessengerDecision}
                onResolve={(targetKey) => game.resolveMessenger(targetKey)}
            />
        {:else if activeControlPanelMode === 'builder-double-turn-confirm'}
            <BuilderDoubleTurnConfirmPanel onConfirm={() => game.confirmBuilderDoubleTurn()} />
        {:else if activeControlPanelMode === 'tower-effect-confirm' && turnAction.type === 'confirm-tower-effect'}
            <TowerEffectConfirmPanel
                tileDefinition={turnAction.kind === 'thief'
                    ? game.nextTile
                    : (game.pendingMeepleTile?.tile ?? null)}
                rotation={turnAction.kind === 'thief'
                    ? game.rotation
                    : (game.pendingMeepleTile?.rotation ?? 0)}
                kind={turnAction.kind}
                floorsAdded={turnAction.floorsAdded}
                replaceDraw={turnAction.replaceDraw === true}
                onConfirm={() => game.confirmTowerEffect()}
            />
        {:else if activeControlPanelMode === 'tower-floor-selection' && turnAction.type === 'select-thief-tower-floors'}
            <ThiefTowerFloorSelectionPanel
                tileDefinition={game.nextTile}
                rotation={game.rotation}
                floorsToAdd={turnAction.floorsToAdd}
                towerTargets={game.getThiefTowerFloorTargets()}
                onConfirm={(towerKeys) => game.confirmThiefTowerFloorSelection(towerKeys)}
            />
        {:else if activeControlPanelMode === 'tile-source' && game.townHallTile}
            <TileSourcePanel
                playerName={activeControlPlayer?.name ?? 'Player'}
                townHallTile={game.townHallTile}
                allowDraw={!game.endGameTownHallPlacementActive}
                onSelect={(source) => game.chooseTileSource(source)}
            />
        {:else if activeControlPanelMode === 'placing-tile'}
            <TilePlacementPanel
                {game}
                {tileActions}
                {dragPosition}
                playerName={activeControlPlayer?.name ?? 'Player'}
                {onStartDragging}
            />
        {:else if activeControlPanelMode === 'placing-meeple'}
            <MeeplePlacementPanel
                {game}
                {meeplePlacementTargets}
                {meeplePlacementOptions}
                {selectedMeepleTargetKey}
                {meeplePlacementError}
                {onPlaceMeeple}
                {onSkipMeeple}
            />
        {:else if activeControlPanelMode === 'resolving-scores' && game.activeScoreEvent}
            <ScoreResolutionPanel
                event={game.activeScoreEvent}
                players={game.players}
                onContinue={() => game.continueScoring()}
                onSkipRemaining={() => game.finishScoring()}
            />
        {:else}
            <ControlPanelStatusPanel gameOver={game.gameOver} />
        {/if}
    {/if}
</section>
{#if !showControlPanel}
    <button
        bind:this={showButton}
        type="button"
        class="collapsed-control"
        style:--player-color={activeControlPlayer?.color ?? '#e3bd70'}
        aria-expanded="false"
        aria-controls={panelId}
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
    .player-control-panel[hidden] {
        display: none;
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
</style>
