import type { FeatureComponent } from '#lib/game/feature.ts';
import type { GoodsType, Player } from '#lib/types/player.ts';
import { GOODS_MAJORITY_POINTS } from '#lib/game/config.ts';

const goodsTypes: GoodsType[] = ['chicken', 'wheat', 'cloth'];

/** Checks whether a goods category is supported. */
function isGoodsType(type: string): type is GoodsType {
    return goodsTypes.some((goodsType) => goodsType === type);
}

/** Awards goods to the player who completes a city. */
export function awardCompletedCityGoods(
    players: Player[],
    component: FeatureComponent,
    playerId: string,
): Player[] {
    if (component.type !== 'city' || !component.complete) return players;

    const awardedGoods = component.features.reduce<Record<GoodsType, number>>(
        (goods, { feature }) => {
            for (const attribute of feature.attributes ?? []) {
                if (isGoodsType(attribute.type)) {
                    goods[attribute.type] += attribute.quantity ?? 1;
                }
            }
            return goods;
        },
        { chicken: 0, wheat: 0, cloth: 0 },
    );

    return players.map((player) =>
        player.id === playerId
            ? {
                  ...player,
                  goods: {
                      chicken: player.goods.chicken + awardedGoods.chicken,
                      wheat: player.goods.wheat + awardedGoods.wheat,
                      cloth: player.goods.cloth + awardedGoods.cloth,
                  },
              }
            : player,
    );
}

/** Awards goods-majority points to eligible players. */
export function scoreGoodsMajorities(players: Player[]): Player[] {
    const leadersByType = goodsTypes.map((type) => {
        const maximum = Math.max(0, ...players.map((player) => player.goods[type]));
        return {
            type,
            leaders: new Set(
                maximum === 0
                    ? []
                    : players
                          .filter((player) => player.goods[type] === maximum)
                          .map((player) => player.id),
            ),
        };
    });

    return players.map((player) => ({
        ...player,
        score:
            player.score +
            leadersByType.reduce(
                (points, { leaders }) =>
                    points + (leaders.has(player.id) ? GOODS_MAJORITY_POINTS : 0),
                0,
            ),
    }));
}
