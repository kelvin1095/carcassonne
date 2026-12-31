import { resolveTriggeredBuilderDoubleTurn } from '#lib/game/builder.ts';
import { getTileFeatures } from '#lib/game/placement.ts';
import { placeTile } from '#lib/game/tilePlacement.ts';
import { resolveTowerPlacement } from '#lib/game/tower.ts';
import type {
    ExpansionId,
    PlacementRequest,
    PlacementResult,
    TowerState,
} from '#lib/types/game.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

export interface TilePlacementWorkflowResult {
    result: PlacementResult;
    placedTiles: PlacedTile[];
    towerFloorTokensRemaining: number;
    towers: TowerState[];
    pendingBuilderDoubleTurn: { playerId: string; meepleIds: string[] } | null;
    towerEffect: {
        kind: 'foundation';
        floorsAdded: number;
    } | null;
}

/** Resolves one tile placement and all immediate domain effects. */
export function resolveTilePlacementWorkflow({
    request,
    placedTiles,
    towerFloorTokensRemaining,
    towers,
    selectedExpansionIds,
    currentPlayer,
}: {
    request: PlacementRequest;
    placedTiles: readonly PlacedTile[];
    towerFloorTokensRemaining: number;
    towers: readonly TowerState[];
    selectedExpansionIds: readonly ExpansionId[];
    currentPlayer: Player | null;
}): TilePlacementWorkflowResult {
    const result = placeTile(request, [...placedTiles]);
    if (!result.placed || !result.placedTile) {
        return {
            result,
            placedTiles: [...placedTiles],
            towerFloorTokensRemaining,
            towers: [...towers],
            pendingBuilderDoubleTurn: null,
            towerEffect: null,
        };
    }

    const placedTile = result.placedTile;
    const nextPlacedTiles = [...placedTiles, placedTile];
    const towerResult = resolveTowerPlacement({
        floorTokensRemaining: towerFloorTokensRemaining,
        towers: [...towers],
        placedTile,
        selectedExpansionIds,
    });
    const towerEffect =
        selectedExpansionIds.includes('towers-and-thieves') &&
        getTileFeatures(placedTile.tile).some(({ type }) => type === 'tower')
            ? {
                  kind: 'foundation' as const,
                  floorsAdded: towerResult.floorsAdded ?? 0,
              }
            : null;
    const builderResult =
        placedTile.tile.category === 'townHall'
            ? null
            : resolveTriggeredBuilderDoubleTurn(currentPlayer, nextPlacedTiles, placedTile);

    return {
        result,
        placedTiles: builderResult?.placedTiles ?? nextPlacedTiles,
        towerFloorTokensRemaining: towerResult.floorTokensRemaining,
        towers: towerResult.towers,
        pendingBuilderDoubleTurn: builderResult?.pending ?? null,
        towerEffect,
    };
}
