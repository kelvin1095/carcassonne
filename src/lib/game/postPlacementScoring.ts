import type { FeatureComponent } from '#lib/game/feature.ts';
import { getCompletedFeatureComponentsForTile } from '#lib/game/feature.ts';
import { calculateCompletedFeatureScore } from '#lib/game/featureScoring.ts';
import {
    awardFeaturePoints,
    getFeatureScoringPlayerIds,
    returnCompletedFeatureMeeples,
} from '#lib/game/majorityScoring.ts';
import { awardCompletedCityGoods } from '#lib/game/goodsScoring.ts';
import { awardFairyBonus } from '#lib/game/fairy.ts';
import { scoreTriggeredPigs } from '#lib/game/pigScoring.ts';
import { createScoreEvent, getMeeplePlacementSnapshots } from '#lib/game/scorePresentation.ts';
import type { ExpansionId, ScoreEvent } from '#lib/types/game.ts';
import type { PendingMessengerDecision, PendingPigDecision } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';
import { getMessengerDecisionsForRoad } from '#lib/game/messenger.ts';

export interface PostPlacementScoringResult {
    players: Player[];
    placedTiles: PlacedTile[];
    scoreEvents: ScoreEvent[];
    pendingMessengerDecisions: PendingMessengerDecision[];
    pendingPigDecisions: PendingPigDecision[];
    fairyMeepleId: string | null;
    pendingFairyDecision: boolean;
}

/** Checks whether a feature contains a Coat of Arms. */
function hasCoatOfArms(component: FeatureComponent): boolean {
    return (
        component.type === 'city' &&
        component.features.some(({ feature }) =>
            feature.attributes?.some(({ type }) => type === 'coatOfArms'),
        )
    );
}

/** Resolves post placement scoring. */
export function resolvePostPlacementScoring({
    players,
    placedTiles,
    placedTile,
    currentPlayerId,
    selectedExpansionIds,
    fairyMeepleId,
    scoreEventCount,
}: {
    players: Player[];
    placedTiles: PlacedTile[];
    placedTile: PlacedTile;
    currentPlayerId: string | null;
    selectedExpansionIds: readonly ExpansionId[];
    fairyMeepleId: string | null;
    scoreEventCount: number;
}): PostPlacementScoringResult {
    const completedFeatureComponents = getCompletedFeatureComponentsForTile(
        placedTiles,
        placedTile,
    );
    const includeGoods = selectedExpansionIds.includes('traders-and-builders');
    const scoreEvents: ScoreEvent[] = [];
    const pendingMessengerDecisions: PendingMessengerDecision[] = [];
    let scoredPlayers = players;
    let scoredTiles = placedTiles;
    let remainingFairyMeepleId = fairyMeepleId;
    let mayPlaceFairy = false;

    for (const component of completedFeatureComponents) {
        const score = calculateCompletedFeatureScore(placedTiles, component);
        if (score !== null) {
            const beforeScores = new Map(
                scoredPlayers.map(({ id, score: playerScore }) => [id, playerScore]),
            );
            const beforeMeepleIds = new Set(
                scoredTiles.flatMap(({ meeplePlacements }) =>
                    meeplePlacements.map(({ meepleId }) => meepleId),
                ),
            );
            const beforeMeeplePlacements = getMeeplePlacementSnapshots(scoredTiles);
            const scoringPlayerIds = getFeatureScoringPlayerIds(scoredPlayers, component);

            if (
                currentPlayerId &&
                (component.type === 'road' || component.type === 'city') &&
                !scoringPlayerIds.has(currentPlayerId)
            ) {
                mayPlaceFairy = true;
            }
            if (
                remainingFairyMeepleId &&
                component.features.some(({ tile, feature }) =>
                    tile.meeplePlacements.some(
                        ({ meepleId, featureId }) =>
                            meepleId === remainingFairyMeepleId && featureId === feature.id,
                    ),
                )
            ) {
                scoredPlayers = awardFairyBonus(scoredPlayers, remainingFairyMeepleId);
                remainingFairyMeepleId = null;
            }

            const messengerDecisions =
                selectedExpansionIds.includes('messengers-and-mayors') && component.type === 'road'
                    ? getMessengerDecisionsForRoad(scoredPlayers, placedTiles, component)
                    : [];
            const activeMessengerDecisions = messengerDecisions.filter(
                ({ targets }) => targets.length > 0,
            );
            pendingMessengerDecisions.push(...activeMessengerDecisions);
            const retainedMessengerIds = new Set(
                activeMessengerDecisions.map(({ messengerMeepleId }) => messengerMeepleId),
            );

            scoredPlayers = awardFeaturePoints(scoredPlayers, component, score);
            scoredTiles = returnCompletedFeatureMeeples(
                scoredTiles,
                component,
                retainedMessengerIds,
            );
            const event = createScoreEvent({
                id: `completed-feature-${scoreEventCount + scoreEvents.length}`,
                kind: 'completed-feature',
                label: `Completed ${component.type}`,
                componentCells: component.features.map(({ x, y }) => ({ x, y })),
                players: scoredPlayers,
                placedTiles: scoredTiles,
                beforeScores,
                beforeMeepleIds,
                beforeMeeplePlacements,
            });
            if (event) scoreEvents.push(event);
        }

        if (includeGoods && currentPlayerId) {
            scoredPlayers = awardCompletedCityGoods(scoredPlayers, component, currentPlayerId);
        }
    }

    const coatOfArmsCityCompleted = includeGoods && completedFeatureComponents.some(hasCoatOfArms);
    if (!coatOfArmsCityCompleted) {
        return {
            players: scoredPlayers,
            placedTiles: scoredTiles,
            scoreEvents,
            pendingMessengerDecisions,
            pendingPigDecisions: [],
            fairyMeepleId: remainingFairyMeepleId,
            pendingFairyDecision:
                mayPlaceFairy && selectedExpansionIds.includes('dragon-and-fairy'),
        };
    }

    const beforePigScores = new Map(
        scoredPlayers.map(({ id, score: playerScore }) => [id, playerScore]),
    );
    const beforePigMeeplePlacements = getMeeplePlacementSnapshots(scoredTiles);
    const result = scoreTriggeredPigs(scoredPlayers, scoredTiles, currentPlayerId);
    scoredPlayers = result.players;
    scoredTiles = result.placedTiles;

    for (const decision of result.decisions) {
        const beforeScore = beforePigScores.get(decision.playerId) ?? 0;
        const points =
            (scoredPlayers.find(({ id }) => id === decision.playerId)?.score ?? beforeScore) -
            beforeScore;
        if (points <= 0) continue;

        scoreEvents.push({
            id: `pig-${scoreEventCount + scoreEvents.length}-${decision.pigMeepleId}`,
            kind: 'pig',
            label: 'Pig scoring',
            points: [{ playerId: decision.playerId, points: decision.points }],
            returnedMeepleIds: [decision.pigMeepleId],
            returnedMeeplePlacements: beforePigMeeplePlacements.filter(
                ({ placement }) => placement.meepleId === decision.pigMeepleId,
            ),
            cells: [],
        });
    }

    return {
        players: scoredPlayers,
        placedTiles: scoredTiles,
        scoreEvents,
        pendingMessengerDecisions,
        pendingPigDecisions: result.decisions,
        fairyMeepleId: remainingFairyMeepleId,
        pendingFairyDecision: mayPlaceFairy && selectedExpansionIds.includes('dragon-and-fairy'),
    };
}
