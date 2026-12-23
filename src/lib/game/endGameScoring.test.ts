import { describe, expect, it } from 'vitest';
import { scoreEndGame } from './endGameScoring.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileFeature } from '#lib/types/tiles.ts';

function player(): Player {
    return {
        id: 'player',
        name: 'Player',
        color: '',
        score: 0,
        meeples: [{ id: 'meeple', playerId: 'player', type: 'normal' }],
    };
}

function placedTile(
    id: string,
    x: number,
    features: TileFeature[],
    meeples: PlacedTile['meeples'] = [],
): PlacedTile {
    return {
        tile: {
            id,
            image: '',
            category: 'regular',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features,
        },
        x,
        y: 0,
        rotation: 0,
        meeples,
    };
}

describe('end-game scoring', () => {
    it('scores an incomplete feature and returns its meeple', () => {
        const road: TileFeature = {
            id: 'road',
            type: 'road',
            edges: ['east'],
            anchor: { x: 0.5, y: 0.5 },
        };
        const tile = placedTile(
            'road-tile',
            0,
            [road],
            [{ meepleId: 'meeple', featureId: 'road' }],
        );

        const result = scoreEndGame([player()], [tile], false);

        expect(result.players[0]?.score).toBe(1);
        expect(result.placedTiles[0]?.meeples).toEqual([]);
    });

    it('does not rescore a completed feature without farmers enabled', () => {
        const road: TileFeature = {
            id: 'road',
            type: 'road',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
        };
        const tile = placedTile(
            'completed-road',
            0,
            [road],
            [{ meepleId: 'meeple', featureId: 'road' }],
        );

        const result = scoreEndGame([player()], [tile], false);

        expect(result.players[0]?.score).toBe(0);
        expect(result.placedTiles[0]?.meeples).toEqual([{ meepleId: 'meeple', featureId: 'road' }]);
    });

    it('scores a farmer for one completed adjacent city', () => {
        const city: TileFeature = {
            id: 'city',
            type: 'city',
            edges: [],
            anchor: { x: 0.5, y: 0.25 },
        };
        const field: TileFeature = {
            id: 'field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.75 },
            adjacentCityIds: ['city'],
        };
        const tile = placedTile(
            'farm',
            0,
            [city, field],
            [{ meepleId: 'meeple', featureId: 'field' }],
        );

        const included = scoreEndGame([player()], [tile], true);
        const excluded = scoreEndGame([player()], [tile], false);

        expect(included.players[0]?.score).toBe(3);
        expect(included.placedTiles[0]?.meeples).toEqual([]);
        expect(excluded.players[0]?.score).toBe(0);
        expect(excluded.placedTiles[0]?.meeples).toEqual([
            { meepleId: 'meeple', featureId: 'field' },
        ]);
    });

    it('rejects a field that references a missing city on its tile', () => {
        const field: TileFeature = {
            id: 'field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            adjacentCityIds: ['missing-city'],
        };
        const tile = placedTile('invalid-farm', 0, [field]);

        expect(() => scoreEndGame([player()], [tile], true)).toThrow(
            'references unknown city missing-city',
        );
    });
});
