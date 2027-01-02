import { describe, expect, it } from 'vitest';
import { awardCompletedCityGoods, scoreGoodsMajorities } from './goodsScoring.ts';
import type { FeatureComponent, PlacedFeature } from './feature.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

function player(id: string, goods: Player['goods']): Player {
    return {
        id,
        name: id,
        color: '',
        townHallAvailable: false,
        score: 0,
        meeples: [],
        goods,
    };
}

function placedFeature(attributes: PlacedFeature['feature']['attributes']): PlacedFeature {
    const tile: PlacedTile = {
        tile: {
            id: 'city',
            image: '',
            category: 'regular',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [],
        },
        x: 0,
        y: 0,
        rotation: 0,
        meeplePlacements: [],
    };
    const feature = {
        id: 'city',
        type: 'city' as const,
        edges: [],
        anchor: { x: 0.5, y: 0.5 },
        attributes,
    };
    tile.tile.features = [feature];
    return { tile, feature, key: 'city', x: 0, y: 0 };
}

describe('goods scoring', () => {
    it('awards every goods attribute and quantity from a completed city', () => {
        const players = [player('one', { chicken: 1, wheat: 0, cloth: 0 })];
        const city: FeatureComponent = {
            type: 'city',
            complete: true,
            features: [
                placedFeature([
                    { type: 'chicken' },
                    { type: 'wheat', quantity: 2 },
                    { type: 'cloth' },
                    { type: 'coatOfArms' },
                ]),
            ],
        };

        const result = awardCompletedCityGoods(players, city, 'one');

        expect(result[0]?.goods).toEqual({ chicken: 2, wheat: 2, cloth: 1 });
    });

    it('does not award goods for an incomplete or non-city feature', () => {
        const players = [player('one', { chicken: 0, wheat: 0, cloth: 0 })];
        const city: FeatureComponent = {
            type: 'city',
            complete: false,
            features: [placedFeature([{ type: 'wheat' }])],
        };

        expect(awardCompletedCityGoods(players, city, 'one')).toBe(players);
        expect(
            awardCompletedCityGoods(players, { ...city, type: 'road', complete: true }, 'one'),
        ).toBe(players);
    });

    it('awards normal goods on a cathedral city without adding cathedral goods', () => {
        const players = [player('one', { chicken: 0, wheat: 0, cloth: 0 })];
        const city: FeatureComponent = {
            type: 'city',
            complete: true,
            features: [placedFeature([{ type: 'cathedral' }, { type: 'wheat' }])],
        };

        expect(awardCompletedCityGoods(players, city, 'one')[0]?.goods).toEqual({
            chicken: 0,
            wheat: 1,
            cloth: 0,
        });
    });

    it('scores every non-zero tied majority and omits zero-token ties', () => {
        const players = [
            player('one', { chicken: 1, wheat: 2, cloth: 0 }),
            player('two', { chicken: 0, wheat: 2, cloth: 3 }),
            player('three', { chicken: 0, wheat: 1, cloth: 3 }),
            player('four', { chicken: 0, wheat: 0, cloth: 0 }),
        ];

        expect(scoreGoodsMajorities(players).map(({ score }) => score)).toEqual([20, 20, 10, 0]);
    });
});
