import { scoreEndGame } from '#lib/game/endGameScoring.ts';
import { createScoreEvent, getMeeplePlacementSnapshots } from '#lib/game/scorePresentation.ts';
import type { ExpansionId, ScoreEvent } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

export interface FinalScoringResult {
    players: Player[];
    placedTiles: PlacedTile[];
    fairyMeepleId: null;
    scoreEvent: ScoreEvent | null;
}

/** Calculates end-game scores once and builds the event used to present the result. */
export function resolveFinalScoring({
    players,
    placedTiles,
    selectedExpansionIds,
    fairyMeepleId,
    scoreEventCount,
}: {
    players: Player[];
    placedTiles: PlacedTile[];
    selectedExpansionIds: readonly ExpansionId[];
    fairyMeepleId: string | null;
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

    return {
        ...result,
        fairyMeepleId: null,
        scoreEvent: createScoreEvent({
            id: `end-game-${scoreEventCount}`,
            kind: 'end-game',
            label: 'Final scoring',
            componentCells: [],
            players: result.players,
            placedTiles: result.placedTiles,
            beforeScores,
            beforeMeepleIds,
            beforeMeeplePlacements,
        }),
    };
}
