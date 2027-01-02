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
import { TOWER_FLOOR_LIMIT, TOWER_HEIGHT_LIMIT } from '#lib/game/config.ts';

/** Checks whether a value is a plain object record. */
export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

/** Checks whether a value has the complete serializable game snapshot shape. */
export function isGameSnapshot(value: unknown): value is GameSnapshot {
    if (!isRecord(value) || !isRecord(value.setup)) return false;

    const setup = value.setup;
    if (
        !Array.isArray(setup.selectedExpansionIds) ||
        setup.selectedExpansionIds.some((id) => typeof id !== 'string') ||
        new Set(setup.selectedExpansionIds).size !== setup.selectedExpansionIds.length ||
        !isSnapshotOptions(setup.options)
    ) {
        return false;
    }

    if (
        !Array.isArray(value.tileDeck) ||
        value.tileDeck.some((entry) => !isTileDeckEntry(entry)) ||
        !Array.isArray(value.towerTileDeck) ||
        value.towerTileDeck.some((tile) => !isTile(tile)) ||
        !isPlayArea(value.playArea) ||
        typeof value.deckReady !== 'boolean' ||
        !Array.isArray(value.placedTiles) ||
        value.placedTiles.some((tile) => !isPlacedTile(tile)) ||
        !Array.isArray(value.towers) ||
        value.towers.some((tower) => !isTower(tower)) ||
        !isInteger(value.rotation) ||
        value.rotation % 90 !== 0 ||
        !Array.isArray(value.players) ||
        value.players.length < 1 ||
        value.players.length > 6 ||
        value.players.some((player) => !isPlayer(player)) ||
        !isFiniteNumber(value.currentPlayerIndex) ||
        !Number.isInteger(value.currentPlayerIndex) ||
        value.currentPlayerIndex < 0 ||
        value.currentPlayerIndex >= value.players.length ||
        !isTurnAction(value.turnAction) ||
        typeof value.pendingFairyDecision !== 'boolean'
    ) {
        return false;
    }

    if (
        (value.pendingMeepleTile !== null && !isPlacedTile(value.pendingMeepleTile)) ||
        (value.pendingHeldDragonHoard !== null &&
            (!isRecord(value.pendingHeldDragonHoard) ||
                !isInteger(value.pendingHeldDragonHoard.cellX) ||
                !isInteger(value.pendingHeldDragonHoard.cellY))) ||
        !Array.isArray(value.pendingMessengerDecisions) ||
        value.pendingMessengerDecisions.some((decision) => !isPendingMessengerDecision(decision)) ||
        !Array.isArray(value.pendingPigDecisions) ||
        value.pendingPigDecisions.some((decision) => !isPendingPigDecision(decision)) ||
        !Array.isArray(value.pendingEnclosureDecisions) ||
        value.pendingEnclosureDecisions.some((decision) => !isPendingEnclosureDecision(decision)) ||
        typeof value.builderDoubleTurnActive !== 'boolean' ||
        !Array.isArray(value.scoreEvents) ||
        value.scoreEvents.some((event) => !isScoreEvent(event)) ||
        typeof value.gameOver !== 'boolean' ||
        typeof value.endGameScoringResolved !== 'boolean' ||
        typeof value.endGameTownHallPlacementActive !== 'boolean'
    ) {
        return false;
    }

    if (
        (value.pendingBuilderDoubleTurn !== null &&
            (!isRecord(value.pendingBuilderDoubleTurn) ||
                typeof value.pendingBuilderDoubleTurn.playerId !== 'string' ||
                !Array.isArray(value.pendingBuilderDoubleTurn.meepleIds) ||
                value.pendingBuilderDoubleTurn.meepleIds.some((id) => typeof id !== 'string'))) ||
        (value.selectedNextTileChoice !== null &&
            (!isRecord(value.selectedNextTileChoice) ||
                typeof value.selectedNextTileChoice.choiceId !== 'string' ||
                !isTile(value.selectedNextTileChoice.tile))) ||
        (value.selectedTileSource !== null &&
            value.selectedTileSource !== 'draw' &&
            value.selectedTileSource !== 'townHall') ||
        typeof value.includeDragonSymbolsOnNextDraw !== 'boolean' ||
        (value.enclosureContinuation !== 'place-meeple' &&
            value.enclosureContinuation !== 'scoring')
    ) {
        return false;
    }

    return true;
}

/** Checks whether a value is a finite number. */
export function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

/** Checks whether a value is an integer. */
export function isInteger(value: unknown): value is number {
    return isFiniteNumber(value) && Number.isInteger(value);
}

/** Checks whether a value is a valid snapshot options object. */
export function isSnapshotOptions(value: unknown): value is GameStateOptions {
    if (!isRecord(value)) return false;
    return (
        (value.repeatDrawDeck === undefined || typeof value.repeatDrawDeck === 'boolean') &&
        (value.enableEndGameScoring === undefined ||
            typeof value.enableEndGameScoring === 'boolean') &&
        (value.townHallTile === undefined || isTile(value.townHallTile))
    );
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

/** Checks whether a value contains unique strings. */
export function isUniqueStringArray(value: unknown): value is string[] {
    return (
        Array.isArray(value) &&
        value.every((entry) => typeof entry === 'string') &&
        new Set(value).size === value.length
    );
}

/** Checks whether a value is a valid tile feature. */
export function isFeature(value: unknown): value is TileFeature {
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

/** Checks whether feature IDs within a tile are unique. */
export function areFeatureIdsUnique(features: unknown[]): boolean {
    const ids = features.map((feature) =>
        isRecord(feature) && typeof feature.id === 'string' ? feature.id : null,
    );
    return ids.every((id) => id !== null) && new Set(ids).size === ids.length;
}

/** Checks whether a value is a valid tile definition. */
export function isTile(value: unknown): value is TileDefinition {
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

/** Checks whether a value is a valid tile deck entry. */
export function isTileDeckEntry(value: unknown): value is TileDeckEntry {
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

/** Checks whether a value is a valid Meeple placement. */
export function isMeeplePlacement(value: unknown): value is MeeplePlacement {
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

/** Checks whether a value is a valid placed tile. */
export function isPlacedTile(value: unknown): value is PlacedTile {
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

/** Checks whether a value is a valid tower. */
export function isTower(value: unknown): value is TowerState {
    return (
        isRecord(value) &&
        isInteger(value.tileX) &&
        isInteger(value.tileY) &&
        isInteger(value.cellX) &&
        isInteger(value.cellY) &&
        isInteger(value.height) &&
        value.height >= 0 &&
        value.height <= TOWER_HEIGHT_LIMIT &&
        typeof value.featureId === 'string' &&
        value.featureId.length > 0 &&
        (value.meepleId === undefined || typeof value.meepleId === 'string')
    );
}

/** Checks whether a value is a valid play-area state. */
export function isPlayArea(value: unknown): value is PlayAreaState {
    if (!isRecord(value)) return false;
    if (!isRecord(value.dragon) || !isRecord(value.fairy)) return false;
    if (
        !isInteger(value.towerFloorTokensRemaining) ||
        value.towerFloorTokensRemaining < 0 ||
        value.towerFloorTokensRemaining > TOWER_FLOOR_LIMIT
    ) {
        return false;
    }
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

/** Checks whether a value is a valid Meeple. */
export function isMeeple(value: unknown): value is Meeple {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        value.id.length > 0 &&
        typeof value.playerId === 'string' &&
        value.playerId.length > 0 &&
        MEEPLE_TYPES.includes(value.type as (typeof MEEPLE_TYPES)[number])
    );
}

/** Checks whether a value is a valid player. */
export function isPlayer(value: unknown): value is Player {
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

/** Checks whether a value is a valid pig decision. */
export function isPendingPigDecision(value: unknown): value is PendingPigDecision {
    return (
        isRecord(value) &&
        typeof value.pigMeepleId === 'string' &&
        typeof value.farmerMeepleId === 'string' &&
        typeof value.playerId === 'string' &&
        isFiniteNumber(value.points)
    );
}

/** Checks whether a value is a valid Mayor decision. */
export function isPendingMayorDecision(value: unknown): value is PendingEnclosureDecision {
    return (
        isRecord(value) &&
        value.type === 'mayor' &&
        typeof value.mayorMeepleId === 'string' &&
        typeof value.playerId === 'string'
    );
}

/** Checks whether a value is a valid Scarecrow decision. */
export function isPendingScarecrowDecision(value: unknown): value is PendingEnclosureDecision {
    return (
        isRecord(value) &&
        value.type === 'scarecrow' &&
        typeof value.scarecrowMeepleId === 'string' &&
        typeof value.playerId === 'string'
    );
}

/** Checks whether a value is a valid Messenger move target. */
function isMessengerMoveTarget(value: unknown): boolean {
    return (
        isRecord(value) &&
        typeof value.key === 'string' &&
        (value.type === 'road' || value.type === 'city') &&
        isInteger(value.tileX) &&
        isInteger(value.tileY) &&
        isInteger(value.cellX) &&
        isInteger(value.cellY) &&
        typeof value.featureId === 'string'
    );
}

/** Checks whether a value is a valid Messenger decision. */
export function isPendingMessengerDecision(value: unknown): value is PendingMessengerDecision {
    return (
        isRecord(value) &&
        typeof value.messengerMeepleId === 'string' &&
        typeof value.playerId === 'string' &&
        Array.isArray(value.targets) &&
        value.targets.every(isMessengerMoveTarget)
    );
}

/** Checks whether a value is a valid enclosure decision. */
export function isPendingEnclosureDecision(value: unknown): value is PendingEnclosureDecision {
    return isPendingMayorDecision(value) || isPendingScarecrowDecision(value);
}

/** Checks whether a value is a valid score event. */
export function isScoreEvent(value: unknown): value is ScoreEvent {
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

/** Checks whether a value is a valid turn action. */
export function isTurnAction(value: unknown): value is TurnAction {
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
        case 'confirm-unplaceable-tile':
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
