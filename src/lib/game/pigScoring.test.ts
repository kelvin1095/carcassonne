import { describe, expect, it } from 'vitest';
import { scoreTriggeredPigs } from './pigScoring.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile, TileFeature } from '#lib/types/tiles.ts';

function player(id: string): Player {
    return {
        id,
        name: id,
        color: '',
        townHallAvailable: false,
        score: 0,
        goods: { chicken: 0, wheat: 0, cloth: 0 },
        meeples: [
            { id: `${id}-farmer`, playerId: id, type: 'regular' },
            { id: `${id}-pig`, playerId: id, type: 'pig' },
        ],
    };
}

function farmTile(
    id: string,
    x: number,
    playerId: string,
    adjacentCityIds: string[] = [`city-${id}`],
): PlacedTile {
    const cityFeatures: TileFeature[] = adjacentCityIds.map((cityId) => ({
        id: cityId,
        type: 'city',
        edges: [],
        anchor: { x: 0.5, y: 0.25 },
    }));
    const field: TileFeature = {
        id: `field-${id}`,
        type: 'field',
        edges: [],
        anchor: { x: 0.5, y: 0.75 },
        adjacentCityIds,
    };

    return {
        tile: {
            id,
            image: '',
            category: 'regular',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [...cityFeatures, field],
        },
        x,
        y: 0,
        rotation: 0,
        meeplePlacements: [
            {
                meepleId: `${playerId}-farmer`,
                featureId: field.id,
                cellX: x,
                cellY: 0,
            },
            {
                meepleId: `${playerId}-pig`,
                featureId: field.id,
                cellX: x,
                cellY: 0,
                attachedMeepleId: `${playerId}-farmer`,
            },
        ],
    };
}

describe('pig scoring', () => {
    it('scores every pig owner and returns only the pigs', () => {
        const players = [player('one'), player('two')];
        const tiles = [
            farmTile('first', 0, 'one'),
            farmTile('second', 1, 'two', ['city-second-a', 'city-second-b']),
        ];

        const result = scoreTriggeredPigs(players, tiles);

        expect(result.players.map(({ score }) => score)).toEqual([3, 6]);
        expect(result.decisions).toEqual([
            {
                pigMeepleId: 'one-pig',
                farmerMeepleId: 'one-farmer',
                playerId: 'one',
                points: 3,
            },
            {
                pigMeepleId: 'two-pig',
                farmerMeepleId: 'two-farmer',
                playerId: 'two',
                points: 6,
            },
        ]);
        expect(result.placedTiles.map(({ meeplePlacements }) => meeplePlacements)).toEqual([
            [{ meepleId: 'one-farmer', featureId: 'field-first', cellX: 0, cellY: 0 }],
            [{ meepleId: 'two-farmer', featureId: 'field-second', cellX: 1, cellY: 0 }],
        ]);
    });

    it('rejects a pig without a valid attached farmer', () => {
        const owner = player('owner');
        const tile = farmTile('invalid', 0, owner.id);
        delete tile.meeplePlacements[1]?.attachedMeepleId;

        expect(() => scoreTriggeredPigs([owner], [tile])).toThrow(
            'Pig owner-pig has no attached farmer',
        );
    });

    it('orders farmer decisions from the current player in turn order', () => {
        const players = [player('one'), player('two'), player('three')];
        const tiles = [
            farmTile('first', 0, 'one'),
            farmTile('second', 1, 'two'),
            farmTile('third', 2, 'three'),
        ];

        const result = scoreTriggeredPigs(players, tiles, 'two');

        expect(result.decisions.map(({ playerId }) => playerId)).toEqual(['two', 'three', 'one']);
    });
});
