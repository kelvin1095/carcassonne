export {
    calculateCompletedFeatureScore,
    calculateIncompleteFeatureScore,
} from '#lib/game/featureScoring.ts';
export {
    awardFeaturePoints,
    getFeatureScoringPlayerIds,
    returnCompletedFeatureMeeples,
} from '#lib/game/majorityScoring.ts';
export { scoreEndGame } from '#lib/game/endGameScoring.ts';
export { scoreTriggeredPigs } from '#lib/game/pigScoring.ts';
export { awardCompletedCityGoods, scoreGoodsMajorities } from '#lib/game/goodsScoring.ts';
export { awardFairyBonus, canCarryFairy, getMeepleOwner } from '#lib/game/fairy.ts';
