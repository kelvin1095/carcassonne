import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BoardTile from './BoardTile.svelte';
import { createPlacedTile, createTile } from '#lib/game/__tests__/factories.ts';
import { initializePlayers } from '#lib/game/players.ts';
import type { TowerState } from '#lib/types/game.ts';

describe('tower meeple display', () => {
    const players = initializePlayers(1, []);
    const meepleId = players[0].meeples[0].id;
    const tile = createTile('tower', {
        features: [
            { id: 'tower_1', type: 'tower', edges: [], anchor: { x: 0.25, y: 0.75 } },
            {
                id: 'road_1',
                type: 'road',
                edges: [],
                anchor: { x: 0.5, y: 0.5 },
                junctionRoadIds: [],
                adjacentCityIds: [],
            },
        ],
    });
    const tower: TowerState = {
        tileX: 2,
        tileY: 3,
        cellX: 2,
        cellY: 3,
        featureId: 'tower_1',
        height: 1,
    };

    function renderMeeple(
        featureId: string,
        towers: TowerState[],
        fairy = false,
        scoringMeepleIds = new Set<string>(),
    ) {
        return render(BoardTile, {
            props: {
                placedTile: createPlacedTile(tile, 2, 3, 90, [
                    { meepleId, featureId, cellX: 2, cellY: 3 },
                ]),
                bounds: { minX: 0, maxX: 3, minY: 0, maxY: 4 },
                players,
                towers,
                fairyMeepleId: fairy ? meepleId : null,
                scoringMeepleIds,
                onSelectTarget: () => {},
            },
        }).body;
    }

    it.each([1, 5])('lifts the meeple and fairy with a %i-floor tower', (height) => {
        const html = renderMeeple('tower_1', [{ ...tower, height }], true);
        const meeple = html.match(/<span class="meeple-marker[^>]+>/)?.[0];
        const fairy = html.match(/<img class="fairy-marker[^>]+>/)?.[0];

        expect(meeple).toContain('tower-meeple');
        expect(meeple).toContain(`left: 25%; top: 35%; --tower-height: ${height};`);
        expect(fairy).toContain('tower-meeple');
        expect(fairy).toContain(`left: 25%; top: 35%; --tower-height: ${height};`);
    });

    it('does not lift other features or a matching tower on another tile', () => {
        const road = renderMeeple('road_1', [tower], true);
        const otherTile = renderMeeple('tower_1', [{ ...tower, tileX: 1 }], true);

        expect(road).not.toContain('tower-meeple');
        expect(otherTile).not.toContain('tower-meeple');
    });

    it('adds the scoring highlight only when the meeple is in the score presentation', () => {
        const normal = renderMeeple('tower_1', [tower]);
        const scoring = renderMeeple('tower_1', [tower], false, new Set([meepleId]));

        expect(normal).not.toContain('scoring-highlight');
        expect(scoring).toContain('scoring-highlight');
    });
});
