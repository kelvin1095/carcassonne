import type { GameSnapshot } from '#lib/types/game.ts';
import {
    isFiniteNumber,
    isInteger,
    isRecord,
    isSnapshotOptions,
    isTile,
    isTileDeckEntry,
    isPlayArea,
    isPlacedTile,
    isTower,
    isPendingMessengerDecision,
    isPendingPigDecision,
    isPendingEnclosureDecision,
    isScoreEvent,
    isTurnAction,
    isMeeple,
    isPlayer,
} from '#lib/state/gameSnapshotShape.ts';
import {
    hasValidSnapshotReferences,
    isRestoredTurnActionConsistent,
} from '#lib/state/gameSnapshotSemantics.ts';

export class GameSnapshotError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'GameSnapshotError';
    }
}

export class InvalidGameSnapshotError extends GameSnapshotError {
    constructor(message = 'Invalid game snapshot') {
        super(message);
        this.name = 'InvalidGameSnapshotError';
    }
}

export class SnapshotTurnActionConsistencyError extends InvalidGameSnapshotError {
    constructor() {
        super('Snapshot turn action does not match pending state');
        this.name = 'SnapshotTurnActionConsistencyError';
    }
}

export function copyGameSnapshot(snapshot: GameSnapshot): GameSnapshot {
    try {
        return JSON.parse(JSON.stringify(snapshot)) as GameSnapshot;
    } catch {
        throw new InvalidGameSnapshotError('Invalid serializable game snapshot');
    }
}

export function parseGameSnapshot(value: unknown): GameSnapshot {
    if (!isRecord(value) || !isRecord(value.setup)) {
        throw new InvalidGameSnapshotError();
    }

    // shortcut: runtime guards validate the shape; parsed fields are not rebuilt explicitly.
    const snapshot = value as unknown as GameSnapshot;
    if (
        !Array.isArray(snapshot.setup.selectedExpansionIds) ||
        snapshot.setup.selectedExpansionIds.some((id) => typeof id !== 'string') ||
        new Set(snapshot.setup.selectedExpansionIds).size !==
            snapshot.setup.selectedExpansionIds.length ||
        !isSnapshotOptions(snapshot.setup.options) ||
        !Array.isArray(snapshot.tileDeck) ||
        snapshot.tileDeck.some((entry) => !isTileDeckEntry(entry)) ||
        !Array.isArray(snapshot.towerTileDeck) ||
        snapshot.towerTileDeck.some((tile) => !isTile(tile)) ||
        !isPlayArea(snapshot.playArea) ||
        typeof snapshot.deckReady !== 'boolean' ||
        !Array.isArray(snapshot.placedTiles) ||
        snapshot.placedTiles.some((tile) => !isPlacedTile(tile)) ||
        !Array.isArray(snapshot.towers) ||
        snapshot.towers.some((tower) => !isTower(tower)) ||
        !isInteger(snapshot.rotation) ||
        snapshot.rotation % 90 !== 0 ||
        !Array.isArray(snapshot.players) ||
        !isFiniteNumber(snapshot.currentPlayerIndex) ||
        !isTurnAction(snapshot.turnAction) ||
        typeof snapshot.pendingFairyDecision !== 'boolean' ||
        (snapshot.pendingMeepleTile !== null && !isPlacedTile(snapshot.pendingMeepleTile)) ||
        (snapshot.pendingHeldDragonHoard !== null &&
            (!isRecord(snapshot.pendingHeldDragonHoard) ||
                !isInteger(snapshot.pendingHeldDragonHoard.cellX) ||
                !isInteger(snapshot.pendingHeldDragonHoard.cellY))) ||
        !Array.isArray(snapshot.pendingMessengerDecisions) ||
        snapshot.pendingMessengerDecisions.some(
            (decision) => !isPendingMessengerDecision(decision),
        ) ||
        !Array.isArray(snapshot.pendingPigDecisions) ||
        snapshot.pendingPigDecisions.some((decision) => !isPendingPigDecision(decision)) ||
        !Array.isArray(snapshot.pendingEnclosureDecisions) ||
        snapshot.pendingEnclosureDecisions.some(
            (decision) => !isPendingEnclosureDecision(decision),
        ) ||
        typeof snapshot.builderDoubleTurnActive !== 'boolean' ||
        !Array.isArray(snapshot.scoreEvents) ||
        snapshot.scoreEvents.some((event) => !isScoreEvent(event)) ||
        typeof snapshot.gameOver !== 'boolean' ||
        typeof snapshot.endGameScoringResolved !== 'boolean' ||
        typeof snapshot.endGameTownHallPlacementActive !== 'boolean' ||
        (snapshot.pendingBuilderDoubleTurn !== null &&
            (!isRecord(snapshot.pendingBuilderDoubleTurn) ||
                typeof snapshot.pendingBuilderDoubleTurn.playerId !== 'string' ||
                !Array.isArray(snapshot.pendingBuilderDoubleTurn.meepleIds) ||
                snapshot.pendingBuilderDoubleTurn.meepleIds.some(
                    (id) => typeof id !== 'string',
                ))) ||
        (snapshot.selectedNextTileChoice !== null &&
            (!isRecord(snapshot.selectedNextTileChoice) ||
                typeof snapshot.selectedNextTileChoice.choiceId !== 'string' ||
                !isTile(snapshot.selectedNextTileChoice.tile))) ||
        (snapshot.selectedTileSource !== null &&
            snapshot.selectedTileSource !== 'draw' &&
            snapshot.selectedTileSource !== 'townHall') ||
        typeof snapshot.includeDragonSymbolsOnNextDraw !== 'boolean' ||
        (snapshot.enclosureContinuation !== 'place-meeple' &&
            snapshot.enclosureContinuation !== 'scoring')
    ) {
        throw new InvalidGameSnapshotError();
    }

    if (
        snapshot.players.length < 1 ||
        snapshot.players.length > 6 ||
        snapshot.players.some((player) => !isPlayer(player)) ||
        !Number.isInteger(snapshot.currentPlayerIndex) ||
        snapshot.currentPlayerIndex < 0 ||
        snapshot.currentPlayerIndex >= snapshot.players.length
    ) {
        throw new InvalidGameSnapshotError('Invalid game snapshot player state');
    }

    if (!hasValidSnapshotReferences(snapshot)) {
        throw new InvalidGameSnapshotError('Invalid game snapshot reference state');
    }

    if (!isRestoredTurnActionConsistent(snapshot)) {
        throw new SnapshotTurnActionConsistencyError();
    }

    return copyGameSnapshot(snapshot);
}
