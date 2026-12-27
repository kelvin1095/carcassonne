import { scoreEndGame } from '#lib/game/endGameScoring.ts';
import { createScoreEvent, getMeeplePlacementSnapshots } from '#lib/game/scorePresentation.ts';
import { calculateEndGameWatchmanPoints, resolveThiefWatchmen } from '#lib/game/tower.ts';
import type { ExpansionId, ScoreEvent, TowerState } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

export interface FinalScoringResult {
    players: Player[];
    placedTiles: PlacedTile[];
    fairyMeepleId: null;
    towers: TowerState[];
    scoreEvent: ScoreEvent | null;
}

/** Calculates end-game scores once and builds the event used to present the result. */
export function resolveFinalScoring({
    players,
    placedTiles,
    selectedExpansionIds,
    fairyMeepleId,
    towers,
    scorecardTile,
    scoreEventCount,
}: {
    players: Player[];
    placedTiles: PlacedTile[];
    selectedExpansionIds: readonly ExpansionId[];
    fairyMeepleId: string | null;
    towers: readonly TowerState[];
    scorecardTile: TileDefinition | null;
    scoreEventCount: number;
}): FinalScoringResult {
    const beforeScores = new Map(players.map(({ id, score: playerScore }) => [id, playerScore]));
    const beforeMeepleIds = new Set(
        placedTiles.flatMap(({ meeplePlacements }) =>
            meeplePlacements.map(({ meepleId }) => meepleId),
        ),
    );
    const beforeMeeplePlacements = getMeeplePlacementSnapshots(placedTiles);
    const result = scoreEndGame(
        players,
        placedTiles,
        selectedExpansionIds.includes('farmers'),
        selectedExpansionIds.includes('traders-and-builders'),
        fairyMeepleId,
    );
    const watchmanResult = resolveThiefWatchmen({
        players: result.players,
        placedTiles: result.placedTiles,
        towers,
        watchmanPoints: calculateEndGameWatchmanPoints(scorecardTile),
        fairyMeepleId,
    });

    return {
        players: watchmanResult.players,
        placedTiles: watchmanResult.placedTiles,
        towers: watchmanResult.towers,
        fairyMeepleId: null,
        scoreEvent: createScoreEvent({
            id: `end-game-${scoreEventCount}`,
            kind: 'end-game',
            label: 'Final scoring',
            componentCells: watchmanResult.scoredTowerCells,
            players: watchmanResult.players,
            placedTiles: watchmanResult.placedTiles,
            beforeScores,
            beforeMeepleIds,
            beforeMeeplePlacements,
        }),
    };
}
