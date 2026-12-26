import type { ScoreEvent } from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

/** Captures every placed Meeple so a later score event can restore its display position. */
export function getMeeplePlacementSnapshots(
    placedTiles: PlacedTile[],
): ScoreEvent['returnedMeeplePlacements'] {
    return placedTiles.flatMap((tile) =>
        tile.meeplePlacements.map((placement) => ({
            tileX: tile.x,
            tileY: tile.y,
            placement: { ...placement },
        })),
    );
}

/** Returns score changes for players since the supplied snapshot. */
export function getScoreDeltas(players: Player[], beforeScores: Map<string, number>) {
    return players.flatMap(({ id, score }) => {
        const points = score - (beforeScores.get(id) ?? 0);
        return points === 0 ? [] : [{ playerId: id, points }];
    });
}

/** Creates a presentation event only when the scoring step changed visible game state. */
export function createScoreEvent({
    id,
    kind,
    label,
    componentCells,
    players,
    placedTiles,
    beforeScores,
    beforeMeepleIds,
    beforeMeeplePlacements,
}: {
    id: string;
    kind: ScoreEvent['kind'];
    label: string;
    componentCells: { x: number; y: number }[];
    players: Player[];
    placedTiles: PlacedTile[];
    beforeScores: Map<string, number>;
    beforeMeepleIds: Set<string>;
    beforeMeeplePlacements: ScoreEvent['returnedMeeplePlacements'];
}): ScoreEvent | null {
    const remainingMeepleIds = new Set(
        placedTiles.flatMap(({ meeplePlacements }) =>
            meeplePlacements.map(({ meepleId }) => meepleId),
        ),
    );
    const points = getScoreDeltas(players, beforeScores);
    const returnedMeepleIds = [...beforeMeepleIds].filter((id) => !remainingMeepleIds.has(id));
    if (points.length === 0 && returnedMeepleIds.length === 0) return null;

    return {
        id,
        kind,
        label,
        points,
        returnedMeepleIds,
        returnedMeeplePlacements: beforeMeeplePlacements.filter(({ placement }) =>
            returnedMeepleIds.includes(placement.meepleId),
        ),
        cells: [...new Map(componentCells.map((cell) => [`${cell.x},${cell.y}`, cell])).values()],
    };
}

/** Restores Meeples removed by pending score events for presentation on the board. */
export function getDisplayPlacedTiles(
    placedTiles: PlacedTile[],
    scoreEvents: ScoreEvent[],
): PlacedTile[] {
    if (scoreEvents.length === 0) return placedTiles;

    const pendingPlacementsByTile = new Map<string, PlacedTile['meeplePlacements']>();
    for (const event of scoreEvents) {
        for (const { tileX, tileY, placement } of event.returnedMeeplePlacements) {
            const key = `${tileX},${tileY}`;
            pendingPlacementsByTile.set(key, [
                ...(pendingPlacementsByTile.get(key) ?? []),
                placement,
            ]);
        }
    }

    return placedTiles.map((tile) => {
        const pending = pendingPlacementsByTile.get(`${tile.x},${tile.y}`);
        return pending
            ? { ...tile, meeplePlacements: [...tile.meeplePlacements, ...pending] }
            : tile;
    });
}
