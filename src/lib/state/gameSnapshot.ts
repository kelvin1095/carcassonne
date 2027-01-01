import type {
    GameSnapshot,
    GameStateOptions,
    PlayAreaState,
    ScoreEvent,
    TowerState,
    TurnAction,
} from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type {
    Meeple,
    PendingEnclosureDecision,
    PendingMessengerDecision,
    PendingPigDecision,
} from '#lib/types/meeple.ts';
import type {
    MeeplePlacement,
    PlacedTile,
    TileDefinition,
    TileDeckEntry,
    TileFeature,
} from '#lib/types/tiles.ts';
import { getFairyPlacementTargets } from '#lib/game/fairy.ts';
import { getMayorReplacementTargets } from '#lib/game/mayor.ts';
import { getAvailableMeeplesForPlacement } from '#lib/game/meeplePlacement.ts';
import { isValidTurnActionPayload } from '#lib/state/turnProgression.ts';
import { isRiverBuildingPhase } from '#lib/game/deck.ts';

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

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

function isInteger(value: unknown): value is number {
    return isFiniteNumber(value) && Number.isInteger(value);
}

const TILE_CATEGORIES = [
    'start',
    'regular',
    'river',
    'prize',
    'tower',
    'tournament',
    'townHall',
] as const;
const TILE_ROLES = ['start', 'riverStart', 'riverEnd'] as const;
const EDGE_TYPES = ['city', 'road', 'river', 'field', 'townHall'] as const;
const FEATURE_TYPES = [
    'city',
    'road',
    'river',
    'field',
    'monastery',
    'dragonHoard',
    'tower',
] as const;
const FEATURE_CONNECTIONS = [
    'north',
    'east',
    'south',
    'west',
    'north-west',
    'north-east',
    'east-north',
    'east-south',
    'south-west',
    'south-east',
    'west-north',
    'west-south',
] as const;
const FEATURE_ATTRIBUTE_TYPES = [
    'coatOfArms',
    'inn',
    'cathedral',
    'wheat',
    'cloth',
    'chicken',
] as const;

function isUniqueStringArray(value: unknown): value is string[] {
    return (
        Array.isArray(value) &&
        value.every((entry) => typeof entry === 'string') &&
        new Set(value).size === value.length
    );
}

function isFeature(value: unknown): value is TileFeature {
    if (
        !isRecord(value) ||
        typeof value.id !== 'string' ||
        value.id.length === 0 ||
        !FEATURE_TYPES.includes(value.type as (typeof FEATURE_TYPES)[number]) ||
        !Array.isArray(value.edges) ||
        value.edges.some(
            (edge) => !FEATURE_CONNECTIONS.includes(edge as (typeof FEATURE_CONNECTIONS)[number]),
        ) ||
        new Set(value.edges).size !== value.edges.length ||
        !isRecord(value.anchor) ||
        !isFiniteNumber(value.anchor.x) ||
        !isFiniteNumber(value.anchor.y)
    ) {
        return false;
    }
    if (value.attributes !== undefined) {
        if (
            !Array.isArray(value.attributes) ||
            value.attributes.some(
                (attribute) =>
                    !isRecord(attribute) ||
                    !FEATURE_ATTRIBUTE_TYPES.includes(
                        attribute.type as (typeof FEATURE_ATTRIBUTE_TYPES)[number],
                    ) ||
                    (attribute.quantity !== undefined && !isFiniteNumber(attribute.quantity)),
            )
        ) {
            return false;
        }
    }
    if (value.type === 'field' || value.type === 'road') {
        if (!isUniqueStringArray(value.adjacentCityIds)) return false;
    }
    if (value.type === 'road' && !isUniqueStringArray(value.junctionRoadIds)) return false;
    return true;
}

function areFeatureIdsUnique(features: unknown[]): boolean {
    const ids = features.map((feature) =>
        isRecord(feature) && typeof feature.id === 'string' ? feature.id : null,
    );
    return ids.every((id) => id !== null) && new Set(ids).size === ids.length;
}

function isTile(value: unknown): value is TileDefinition {
    if (
        !isRecord(value) ||
        typeof value.id !== 'string' ||
        value.id.length === 0 ||
        typeof value.image !== 'string' ||
        !TILE_CATEGORIES.includes(value.category as (typeof TILE_CATEGORIES)[number])
    ) {
        return false;
    }
    if (
        value.role !== undefined &&
        !TILE_ROLES.includes(value.role as (typeof TILE_ROLES)[number])
    ) {
        return false;
    }
    if (value.effect !== undefined) {
        const effect = value.effect;
        if (
            effect !== 'dragon' &&
            effect !== 'magicPortal' &&
            !(isRecord(effect) && effect.type === 'thief' && isFiniteNumber(effect.watchmanPoints))
        ) {
            return false;
        }
    }
    if ('segments' in value) {
        if (
            !isInteger(value.width) ||
            value.width < 1 ||
            !isInteger(value.height) ||
            value.height < 1 ||
            !Array.isArray(value.segments) ||
            value.segments.length === 0
        ) {
            return false;
        }
        const segmentCells = new Set<string>();
        const allFeatures: unknown[] = [];
        for (const segment of value.segments) {
            if (
                !isRecord(segment) ||
                !isInteger(segment.x) ||
                !isInteger(segment.y) ||
                segment.x < 0 ||
                segment.x >= value.width ||
                segment.y < 0 ||
                segment.y >= value.height ||
                !isRecord(segment.edges) ||
                !Array.isArray(segment.features)
            ) {
                return false;
            }
            const key = `${segment.x},${segment.y}`;
            if (segmentCells.has(key)) return false;
            segmentCells.add(key);
            for (const direction of ['north', 'east', 'south', 'west'] as const) {
                if (!EDGE_TYPES.includes(segment.edges[direction] as (typeof EDGE_TYPES)[number])) {
                    return false;
                }
            }
            if (segment.features.some((feature) => !isFeature(feature))) return false;
            allFeatures.push(...segment.features);
        }
        return areFeatureIdsUnique(allFeatures);
    }
    if (
        !isRecord(value.edges) ||
        !Array.isArray(value.features) ||
        value.features.some((feature) => !isFeature(feature)) ||
        !areFeatureIdsUnique(value.features)
    ) {
        return false;
    }
    for (const direction of ['north', 'east', 'south', 'west'] as const) {
        if (!EDGE_TYPES.includes(value.edges[direction] as (typeof EDGE_TYPES)[number])) {
            return false;
        }
    }
    return true;
}

function isTileDeckEntry(value: unknown): value is TileDeckEntry {
    if (isTile(value)) return true;
    return (
        isRecord(value) &&
        value.kind === 'choice' &&
        typeof value.id === 'string' &&
        typeof value.label === 'string' &&
        Array.isArray(value.choices) &&
        value.choices.every(isTile)
    );
}

function isMeeplePlacement(value: unknown): value is MeeplePlacement {
    if (!isRecord(value)) return false;
    return (
        typeof value.meepleId === 'string' &&
        value.meepleId.length > 0 &&
        typeof value.featureId === 'string' &&
        value.featureId.length > 0 &&
        isInteger(value.cellX) &&
        isInteger(value.cellY) &&
        (value.attachedMeepleId === undefined || typeof value.attachedMeepleId === 'string') &&
        (value.state === undefined || value.state === 'standing' || value.state === 'lying')
    );
}

function isPlacedTile(value: unknown): value is PlacedTile {
    return (
        isRecord(value) &&
        isTile(value.tile) &&
        isInteger(value.x) &&
        isInteger(value.y) &&
        isInteger(value.rotation) &&
        value.rotation % 90 === 0 &&
        Array.isArray(value.meeplePlacements) &&
        value.meeplePlacements.every(isMeeplePlacement)
    );
}

function isTower(value: unknown): value is TowerState {
    return (
        isRecord(value) &&
        isInteger(value.tileX) &&
        isInteger(value.tileY) &&
        isInteger(value.cellX) &&
        isInteger(value.cellY) &&
        isInteger(value.height) &&
        value.height >= 0 &&
        typeof value.featureId === 'string' &&
        value.featureId.length > 0 &&
        (value.meepleId === undefined || typeof value.meepleId === 'string')
    );
}

function isPlayArea(value: unknown): value is PlayAreaState {
    if (!isRecord(value)) return false;
    if (!isRecord(value.dragon) || !isRecord(value.fairy)) return false;
    if (!isFiniteNumber(value.towerFloorTokensRemaining)) return false;
    if (value.stolenTile !== null && !isTile(value.stolenTile)) return false;

    const dragon = value.dragon;
    if (
        dragon.type !== 'play-area' &&
        dragon.type !== 'held-by-player' &&
        dragon.type !== 'board'
    ) {
        return false;
    }
    if (dragon.type === 'held-by-player' && typeof dragon.playerId !== 'string') return false;
    if (
        dragon.type === 'board' &&
        !(
            isRecord(dragon.state) &&
            isInteger(dragon.state.cellX) &&
            isInteger(dragon.state.cellY) &&
            ['north', 'east', 'south', 'west'].includes(String(dragon.state.direction))
        )
    ) {
        return false;
    }

    if (value.fairy.type !== 'play-area' && value.fairy.type !== 'carried-by-meeple') {
        return false;
    }
    return value.fairy.type !== 'carried-by-meeple' || typeof value.fairy.meepleId === 'string';
}

const MEEPLE_TYPES = [
    'regular',
    'abbot',
    'large',
    'pig',
    'builder',
    'mayor',
    'messenger',
    'scarecrow',
    'shepherd',
    'ringmistress',
] as const;

function isMeeple(value: unknown): value is Meeple {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        value.id.length > 0 &&
        typeof value.playerId === 'string' &&
        value.playerId.length > 0 &&
        MEEPLE_TYPES.includes(value.type as (typeof MEEPLE_TYPES)[number])
    );
}

function isPlayer(value: unknown): value is Player {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        value.id.length > 0 &&
        typeof value.name === 'string' &&
        typeof value.color === 'string' &&
        typeof value.townHallAvailable === 'boolean' &&
        isInteger(value.score) &&
        Array.isArray(value.meeples) &&
        value.meeples.every(isMeeple) &&
        isRecord(value.goods) &&
        isInteger(value.goods.chicken) &&
        isInteger(value.goods.wheat) &&
        isInteger(value.goods.cloth)
    );
}

function isPendingPigDecision(value: unknown): value is PendingPigDecision {
    return (
        isRecord(value) &&
        typeof value.pigMeepleId === 'string' &&
        typeof value.farmerMeepleId === 'string' &&
        typeof value.playerId === 'string' &&
        isFiniteNumber(value.points)
    );
}

function isPendingMayorDecision(value: unknown): value is PendingEnclosureDecision {
    return (
        isRecord(value) &&
        value.type === 'mayor' &&
        typeof value.mayorMeepleId === 'string' &&
        typeof value.playerId === 'string'
    );
}

function isPendingScarecrowDecision(value: unknown): value is PendingEnclosureDecision {
    return (
        isRecord(value) &&
        value.type === 'scarecrow' &&
        typeof value.scarecrowMeepleId === 'string' &&
        typeof value.playerId === 'string'
    );
}

function isMessengerMoveTarget(value: unknown): boolean {
    return (
        isRecord(value) &&
        typeof value.key === 'string' &&
        (value.type === 'road' || value.type === 'city') &&
        isFiniteNumber(value.tileX) &&
        isFiniteNumber(value.tileY) &&
        isFiniteNumber(value.cellX) &&
        isFiniteNumber(value.cellY) &&
        typeof value.featureId === 'string'
    );
}

function isPendingMessengerDecision(value: unknown): value is PendingMessengerDecision {
    return (
        isRecord(value) &&
        typeof value.messengerMeepleId === 'string' &&
        typeof value.playerId === 'string' &&
        Array.isArray(value.targets) &&
        value.targets.every(isMessengerMoveTarget)
    );
}

function isPendingEnclosureDecision(value: unknown): value is PendingEnclosureDecision {
    return isPendingMayorDecision(value) || isPendingScarecrowDecision(value);
}

function isScoreEvent(value: unknown): value is ScoreEvent {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        ['completed-feature', 'pig', 'thief', 'end-game'].includes(String(value.kind)) &&
        typeof value.label === 'string' &&
        Array.isArray(value.points) &&
        value.points.every(
            (point) =>
                isRecord(point) &&
                typeof point.playerId === 'string' &&
                isFiniteNumber(point.points),
        ) &&
        Array.isArray(value.returnedMeepleIds) &&
        value.returnedMeepleIds.every((id) => typeof id === 'string') &&
        Array.isArray(value.returnedMeeplePlacements) &&
        value.returnedMeeplePlacements.every(
            (entry) =>
                isRecord(entry) &&
                isFiniteNumber(entry.tileX) &&
                isFiniteNumber(entry.tileY) &&
                isMeeplePlacement(entry.placement),
        ) &&
        Array.isArray(value.cells) &&
        value.cells.every(
            (cell) => isRecord(cell) && isFiniteNumber(cell.x) && isFiniteNumber(cell.y),
        )
    );
}

function isTurnAction(value: unknown): value is TurnAction {
    if (!isRecord(value) || typeof value.type !== 'string') return false;
    switch (value.type) {
        case 'draw-or-place-tile':
        case 'game-over':
            return true;
        case 'orient-dragon':
            return value.sweep === 'first' || value.sweep === 'second';
        case 'choose-tile-source':
        case 'redeploy-held-dragon':
        case 'confirm-builder-double-turn':
            return typeof value.playerId === 'string';
        case 'place-meeple':
        case 'place-dragon-hoard':
        case 'confirm-dragon-symbol':
            return typeof value.tileId === 'string';
        case 'resolve-score':
            return typeof value.eventId === 'string';
        case 'resolve-pig':
            return typeof value.decisionId === 'string';
        case 'resolve-mayor':
            return (
                typeof value.mayorMeepleId === 'string' &&
                typeof value.playerId === 'string' &&
                Array.isArray(value.candidateMeepleIds) &&
                value.candidateMeepleIds.every((id) => typeof id === 'string')
            );
        case 'resolve-scarecrow':
            return (
                typeof value.scarecrowMeepleId === 'string' &&
                typeof value.playerId === 'string' &&
                typeof value.canReplace === 'boolean'
            );
        case 'resolve-messenger':
            return (
                typeof value.messengerMeepleId === 'string' &&
                typeof value.playerId === 'string' &&
                Array.isArray(value.targetKeys) &&
                value.targetKeys.every((key) => typeof key === 'string')
            );
        case 'place-fairy':
            return (
                Array.isArray(value.meepleIds) &&
                value.meepleIds.every((id) => typeof id === 'string')
            );
        case 'confirm-tower-effect':
            return (
                typeof value.tileId === 'string' &&
                (value.kind === 'foundation' || value.kind === 'thief') &&
                isFiniteNumber(value.floorsAdded) &&
                (value.replaceDraw === undefined || typeof value.replaceDraw === 'boolean')
            );
        case 'select-thief-tower-floors':
            return (
                typeof value.tileId === 'string' &&
                isFiniteNumber(value.floorsToAdd) &&
                Array.isArray(value.towerKeys) &&
                value.towerKeys.every((key) => typeof key === 'string')
            );
        default:
            return false;
    }
}

export function isRestoredTurnActionConsistent(snapshot: GameSnapshot): boolean {
    const action = snapshot.turnAction;
    const currentPlayer = snapshot.players[snapshot.currentPlayerIndex];
    const nextTile =
        snapshot.selectedTileSource === 'townHall'
            ? (snapshot.setup.options.townHallTile ?? null)
            : (() => {
                  const entry = snapshot.tileDeck[0];
                  if (!entry) return null;
                  if (!('kind' in entry)) return entry;
                  const selected = snapshot.selectedNextTileChoice;
                  if (
                      selected?.choiceId !== entry.id ||
                      !entry.choices.some((choice) => choice.id === selected.tile.id)
                  ) {
                      return null;
                  }
                  return selected.tile;
              })();

    const mayorDecision =
        snapshot.pendingEnclosureDecisions[0]?.type === 'mayor'
            ? snapshot.pendingEnclosureDecisions[0]
            : null;
    const scarecrowDecision =
        snapshot.pendingEnclosureDecisions[0]?.type === 'scarecrow'
            ? snapshot.pendingEnclosureDecisions[0]
            : null;
    const mayorPlayer = mayorDecision
        ? (snapshot.players.find(({ id }) => id === mayorDecision.playerId) ?? null)
        : null;
    const reservedMeepleIds = snapshot.pendingBuilderDoubleTurn?.meepleIds ?? [];
    const mayorHasAvailableRegular =
        mayorPlayer !== null &&
        getAvailableMeeplesForPlacement(mayorPlayer, snapshot.placedTiles, reservedMeepleIds).some(
            ({ type }) => type === 'regular',
        );
    const mayorCandidateMeepleIds =
        mayorDecision && mayorHasAvailableRegular
            ? getMayorReplacementTargets({
                  placedTiles: snapshot.placedTiles,
                  players: snapshot.players,
                  decision: mayorDecision,
                  fairyMeepleId:
                      snapshot.playArea.fairy.type === 'carried-by-meeple'
                          ? snapshot.playArea.fairy.meepleId
                          : null,
              }).map(({ meepleId }) => meepleId)
            : [];
    const scarecrowPlayer = scarecrowDecision
        ? (snapshot.players.find(({ id }) => id === scarecrowDecision.playerId) ?? null)
        : null;
    const scarecrowCanReplace =
        scarecrowPlayer !== null &&
        getAvailableMeeplesForPlacement(
            scarecrowPlayer,
            snapshot.placedTiles,
            reservedMeepleIds,
        ).some(({ type }) => type === 'regular');
    const fairyTargetMeepleIds = snapshot.pendingFairyDecision
        ? getFairyPlacementTargets(currentPlayer ?? null, snapshot.placedTiles).map(
              ({ meepleId }) => meepleId,
          )
        : [];

    return isValidTurnActionPayload(action, {
        currentPlayerId: currentPlayer?.id ?? null,
        nextTileId: nextTile?.id ?? null,
        gameOver: snapshot.gameOver,
        dragonOnBoard: snapshot.playArea.dragon.type === 'board',
        heldDragonPlayerId:
            snapshot.playArea.dragon.type === 'held-by-player'
                ? snapshot.playArea.dragon.playerId
                : null,
        pendingMeepleTileId: snapshot.pendingMeepleTile?.tile.id ?? null,
        pendingBuilderPlayerId: snapshot.pendingBuilderDoubleTurn?.playerId ?? null,
        scoreEventIds: snapshot.scoreEvents.map(({ id }) => id),
        pigDecisionIds: snapshot.pendingPigDecisions.map(({ pigMeepleId }) => pigMeepleId),
        messengerDecision: snapshot.pendingMessengerDecisions[0] ?? null,
        fairyTargetMeepleIds,
        mayorDecision,
        mayorCandidateMeepleIds,
        scarecrowDecision,
        scarecrowCanReplace,
        townHallAvailable:
            currentPlayer?.townHallAvailable === true &&
            snapshot.setup.selectedExpansionIds.includes('messengers-and-mayors') &&
            snapshot.setup.options.townHallTile !== undefined &&
            !isRiverBuildingPhase(snapshot.tileDeck),
    });
}

function isSnapshotOptions(value: unknown): value is GameStateOptions {
    if (!isRecord(value)) return false;
    return (
        (value.repeatDrawDeck === undefined || typeof value.repeatDrawDeck === 'boolean') &&
        (value.enableEndGameScoring === undefined ||
            typeof value.enableEndGameScoring === 'boolean') &&
        (value.townHallTile === undefined || isTile(value.townHallTile))
    );
}

export function copyGameSnapshot(snapshot: GameSnapshot): GameSnapshot {
    try {
        return JSON.parse(JSON.stringify(snapshot)) as GameSnapshot;
    } catch {
        throw new InvalidGameSnapshotError('Invalid serializable game snapshot');
    }
}

function getTileFeatureIds(tile: TileDefinition): Set<string> {
    const ids = new Set<string>();
    if (tile.segments !== undefined) {
        for (const segment of tile.segments) {
            for (const feature of segment.features) ids.add(feature.id);
        }
    } else {
        for (const feature of tile.features) ids.add(feature.id);
    }
    return ids;
}

function hasValidSnapshotReferences(snapshot: GameSnapshot): boolean {
    const playerIds = new Set<string>();
    const meeples = new Map<string, Meeple>();
    for (const player of snapshot.players) {
        if (playerIds.has(player.id)) return false;
        playerIds.add(player.id);
        for (const meeple of player.meeples) {
            if (meeples.has(meeple.id) || meeple.playerId !== player.id) return false;
            meeples.set(meeple.id, meeple);
        }
    }

    const placedMeepleIds = new Set<string>();
    const placedCells = new Set<string>();
    for (const placedTile of snapshot.placedTiles) {
        const featureIds = getTileFeatureIds(placedTile.tile);
        if (placedTile.tile.segments !== undefined) {
            for (const segment of placedTile.tile.segments) {
                const cell = `${placedTile.x + segment.x},${placedTile.y + segment.y}`;
                if (placedCells.has(cell)) return false;
                placedCells.add(cell);
            }
        } else {
            const cell = `${placedTile.x},${placedTile.y}`;
            if (placedCells.has(cell)) return false;
            placedCells.add(cell);
        }
        for (const placement of placedTile.meeplePlacements) {
            if (
                placedMeepleIds.has(placement.meepleId) ||
                !meeples.has(placement.meepleId) ||
                !featureIds.has(placement.featureId) ||
                (placement.attachedMeepleId !== undefined &&
                    (!meeples.has(placement.attachedMeepleId) ||
                        placement.attachedMeepleId === placement.meepleId))
            ) {
                return false;
            }
            placedMeepleIds.add(placement.meepleId);
        }
    }

    if (snapshot.pendingMeepleTile !== null) {
        const featureIds = getTileFeatureIds(snapshot.pendingMeepleTile.tile);
        for (const placement of snapshot.pendingMeepleTile.meeplePlacements) {
            if (
                placedMeepleIds.has(placement.meepleId) ||
                !meeples.has(placement.meepleId) ||
                !featureIds.has(placement.featureId)
            ) {
                return false;
            }
            placedMeepleIds.add(placement.meepleId);
        }
    }

    const towerKeys = new Set<string>();
    for (const tower of snapshot.towers) {
        const key = `${tower.tileX},${tower.tileY}:${tower.cellX},${tower.cellY}:${tower.featureId}`;
        if (towerKeys.has(key) || !placedCells.has(`${tower.tileX},${tower.tileY}`)) return false;
        towerKeys.add(key);

        const placement = snapshot.placedTiles
            .find((tile) => tile.x === tower.tileX && tile.y === tower.tileY)
            ?.meeplePlacements.find(
                (candidate) =>
                    candidate.featureId === tower.featureId &&
                    candidate.cellX === tower.cellX &&
                    candidate.cellY === tower.cellY,
            );
        if (
            tower.meepleId !== undefined &&
            (!meeples.has(tower.meepleId) || placement?.meepleId !== tower.meepleId)
        ) {
            return false;
        }
        if (tower.meepleId === undefined && placement !== undefined) return false;
    }

    if (
        snapshot.playArea.dragon.type === 'held-by-player' &&
        !playerIds.has(snapshot.playArea.dragon.playerId)
    ) {
        return false;
    }
    if (
        snapshot.playArea.fairy.type === 'carried-by-meeple' &&
        !meeples.has(snapshot.playArea.fairy.meepleId)
    ) {
        return false;
    }
    if (
        snapshot.pendingHeldDragonHoard !== null &&
        (!Number.isInteger(snapshot.pendingHeldDragonHoard.cellX) ||
            !Number.isInteger(snapshot.pendingHeldDragonHoard.cellY))
    ) {
        return false;
    }
    for (const event of snapshot.scoreEvents) {
        if (
            event.points.some((point) => !playerIds.has(point.playerId)) ||
            event.returnedMeepleIds.some((id) => !meeples.has(id))
        ) {
            return false;
        }
    }
    return true;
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
