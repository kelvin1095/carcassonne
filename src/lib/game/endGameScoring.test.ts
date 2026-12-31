import { describe, expect, it } from 'vitest';
import { scoreEndGame } from './endGameScoring.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileFeature } from '#lib/types/tiles.ts';

function player(id = 'player'): Player {
    return {
        id,
        name: id,
        color: '',
        townHallAvailable: false,
        score: 0,
        goods: { chicken: 0, wheat: 0, cloth: 0 },
        meeples: [{ id: `${id}-meeple`, playerId: id, type: 'regular' }],
    };
}

function placedTile(
    id: string,
    x: number,
    features: TileFeature[],
    meeplePlacements: PlacedTile['meeplePlacements'] = [],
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
        meeplePlacements,
    };
}

describe('end-game scoring', () => {
    it('scores an incomplete feature and returns its meeple', () => {
        const road: TileFeature = {
            id: 'road',
            type: 'road',
            edges: ['east'],
            anchor: { x: 0.5, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };
        const tile = placedTile(
            'road-tile',
            0,
            [road],
            [{ meepleId: 'player-meeple', featureId: 'road', cellX: 0, cellY: 0 }],
        );

        const result = scoreEndGame([player()], [tile], false);

        expect(result.players[0]?.score).toBe(1);
        expect(result.placedTiles[0]?.meeplePlacements).toEqual([]);
    });

    it('scores an incomplete cathedral city without the completed-city multiplier', () => {
        const cathedralCity: TileFeature = {
            id: 'cathedral-city',
            type: 'city',
            edges: ['east', 'west'],
            anchor: { x: 0.5, y: 0.5 },
            attributes: [{ type: 'cathedral' }, { type: 'coatOfArms', quantity: 2 }],
        };
        const cityTile = placedTile(
            'cathedral-city-tile',
            0,
            [cathedralCity],
            [{ meepleId: 'player-meeple', featureId: 'cathedral-city', cellX: 0, cellY: 0 }],
        );
        const incompleteSecondTile = placedTile('incomplete-city-tile', 1, [
            {
                id: 'second-city',
                type: 'city',
                edges: ['west'],
                anchor: { x: 0.5, y: 0.5 },
            },
        ]);

        const result = scoreEndGame([player()], [cityTile, incompleteSecondTile], false);

        expect(result.players[0]?.score).toBe(4);
        expect(result.placedTiles[0]?.meeplePlacements).toEqual([]);
    });

    it('does not rescore a completed feature without farmers enabled', () => {
        const road: TileFeature = {
            id: 'road',
            type: 'road',
            edges: [],
            anchor: { x: 0.5, y: 0.5 },
            junctionRoadIds: [],
            adjacentCityIds: [],
        };
        const tile = placedTile(
            'completed-road',
            0,
            [road],
            [{ meepleId: 'player-meeple', featureId: 'road', cellX: 0, cellY: 0 }],
        );

        const result = scoreEndGame([player()], [tile], false);

        expect(result.players[0]?.score).toBe(0);
        expect(result.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: 'player-meeple', featureId: 'road', cellX: 0, cellY: 0 },
        ]);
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
            [{ meepleId: 'player-meeple', featureId: 'field', cellX: 0, cellY: 0 }],
        );

        const included = scoreEndGame([player()], [tile], true);
        const excluded = scoreEndGame([player()], [tile], false);

        expect(included.players[0]?.score).toBe(3);
        expect(included.placedTiles[0]?.meeplePlacements).toEqual([]);
        expect(excluded.players[0]?.score).toBe(0);
        expect(excluded.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: 'player-meeple', featureId: 'field', cellX: 0, cellY: 0 },
        ]);
    });

    it('does not score or remove a standing Scarecrow as the sole field follower', () => {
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
        const scarecrowOwner = player('scarecrow-owner');
        scarecrowOwner.meeples = [
            { id: 'standing-scarecrow', playerId: scarecrowOwner.id, type: 'scarecrow' },
        ];
        const tile = placedTile(
            'standing-scarecrow-farm',
            0,
            [city, field],
            [{ meepleId: 'standing-scarecrow', featureId: 'field', cellX: 0, cellY: 0 }],
        );

        const result = scoreEndGame([scarecrowOwner], [tile], true);

        expect(result.players[0]?.score).toBe(0);
        expect(result.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: 'standing-scarecrow', featureId: 'field', cellX: 0, cellY: 0 },
        ]);
    });

    it('applies goods majorities only when Traders & Builders is enabled', () => {
        const players = [player('one'), player('two'), player('three')];
        players[0]!.goods = { chicken: 1, wheat: 2, cloth: 0 };
        players[1]!.goods = { chicken: 0, wheat: 2, cloth: 3 };
        players[2]!.goods = { chicken: 0, wheat: 1, cloth: 3 };

        expect(scoreEndGame(players, [], false, true).players.map(({ score }) => score)).toEqual([
            20, 20, 10,
        ]);
        expect(scoreEndGame(players, [], false).players.map(({ score }) => score)).toEqual([
            0, 0, 0,
        ]);
    });

    it('awards the fairy bonus independently during final scoring', () => {
        const owner = player('owner');
        const other = player('other');

        const result = scoreEndGame([owner, other], [], false, false, 'owner-meeple');

        expect(result.players.map(({ score }) => score)).toEqual([3, 0]);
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
