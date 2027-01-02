import type { GameSnapshot } from '#lib/types/game.ts';
import type { Meeple } from '#lib/types/meeple.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';
import { getFairyPlacementTargets } from '#lib/game/fairy.ts';
import { getMayorReplacementTargets } from '#lib/game/mayor.ts';
import { getAvailableMeeplesForPlacement } from '#lib/game/meeplePlacement.ts';
import { isValidTurnActionPayload } from '#lib/state/turnProgression.ts';
import { isRiverBuildingPhase } from '#lib/game/deck.ts';
import { getThiefTowerFloorTargets, getTowerKey } from '#lib/game/tower.ts';
import { getFeatureComponent } from '#lib/game/feature.ts';
import { getMessengerMoveTargets } from '#lib/game/messenger.ts';
import type { MessengerMoveTarget } from '#lib/types/meeple.ts';

/** Checks whether the restored turn action matches the snapshot state. */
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
        thiefTowerKeys: getThiefTowerFloorTargets({
            towers: snapshot.towers,
            placedTiles: snapshot.placedTiles,
        }).map(getTowerKey),
        thiefFloorsToAdd: snapshot.playArea.towerFloorTokensRemaining,
    });
}

/** Returns tile feature ids. */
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

/** Checks whether snapshot references remain valid after restoration. */
export function hasValidSnapshotReferences(snapshot: GameSnapshot): boolean {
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
        const authoritativeTile = snapshot.placedTiles.find(
            (placedTile) =>
                placedTile.x === snapshot.pendingMeepleTile?.x &&
                placedTile.y === snapshot.pendingMeepleTile?.y &&
                placedTile.rotation === snapshot.pendingMeepleTile?.rotation &&
                placedTile.tile.id === snapshot.pendingMeepleTile?.tile.id,
        );
        if (!authoritativeTile) {
            return false;
        }
        /** Creates canonical keys for tile meeple placements. */
        const canonicalPlacements = (tile: (typeof snapshot.placedTiles)[number]) =>
            [...tile.meeplePlacements]
                .map((placement) =>
                    JSON.stringify({
                        meepleId: placement.meepleId,
                        featureId: placement.featureId,
                        cellX: placement.cellX,
                        cellY: placement.cellY,
                        attachedMeepleId: placement.attachedMeepleId,
                        state: placement.state,
                    }),
                )
                .sort();
        if (
            JSON.stringify(canonicalPlacements(authoritativeTile)) !==
            JSON.stringify(canonicalPlacements(snapshot.pendingMeepleTile))
        ) {
            return false;
        }
        if (
            JSON.stringify(authoritativeTile.tile) !==
            JSON.stringify(snapshot.pendingMeepleTile.tile)
        ) {
            return false;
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
        !placedMeepleIds.has(snapshot.playArea.fairy.meepleId)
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
    for (const decision of snapshot.pendingPigDecisions) {
        const pig = meeples.get(decision.pigMeepleId);
        const farmer = meeples.get(decision.farmerMeepleId);
        if (
            pig?.type !== 'pig' ||
            pig.playerId !== decision.playerId ||
            farmer?.playerId !== decision.playerId
        ) {
            return false;
        }
    }
    for (const decision of snapshot.pendingMessengerDecisions) {
        const messenger = meeples.get(decision.messengerMeepleId);
        if (messenger?.type !== 'messenger' || messenger.playerId !== decision.playerId)
            return false;

        const messengerTile = snapshot.placedTiles.find((tile) =>
            tile.meeplePlacements.some(
                (placement) => placement.meepleId === decision.messengerMeepleId,
            ),
        );
        const messengerPlacement = messengerTile?.meeplePlacements.find(
            (placement) => placement.meepleId === decision.messengerMeepleId,
        );
        if (!messengerTile || !messengerPlacement) return false;

        const completedRoad = getFeatureComponent(
            snapshot.placedTiles,
            messengerPlacement.cellX,
            messengerPlacement.cellY,
            messengerPlacement.featureId,
        );
        const legalTargets = completedRoad
            ? getMessengerMoveTargets(snapshot.placedTiles, completedRoad)
            : [];
        /** Creates a canonical key for a Messenger move target. */
        const canonicalTarget = (target: MessengerMoveTarget) =>
            JSON.stringify({
                tileX: target.tileX,
                tileY: target.tileY,
                cellX: target.cellX,
                cellY: target.cellY,
                featureId: target.featureId,
                key: target.key,
                type: target.type,
            });
        const savedTargets = [...decision.targets].map(canonicalTarget).sort();
        const expectedTargets = [...legalTargets].map(canonicalTarget).sort();
        if (JSON.stringify(savedTargets) !== JSON.stringify(expectedTargets)) return false;
    }
    for (const decision of snapshot.pendingEnclosureDecisions) {
        const meeple =
            decision.type === 'mayor'
                ? meeples.get(decision.mayorMeepleId)
                : meeples.get(decision.scarecrowMeepleId);
        if (
            meeple?.playerId !== decision.playerId ||
            meeple.type !== (decision.type === 'mayor' ? 'mayor' : 'scarecrow')
        ) {
            return false;
        }
    }
    if (
        snapshot.pendingBuilderDoubleTurn !== null &&
        snapshot.pendingBuilderDoubleTurn.meepleIds.some((id) => {
            const meeple = meeples.get(id);
            return (
                meeple?.playerId !== snapshot.pendingBuilderDoubleTurn?.playerId ||
                meeple?.type !== 'builder'
            );
        })
    ) {
        return false;
    }
    return true;
}
