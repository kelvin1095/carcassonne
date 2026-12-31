import { describe, expect, it } from 'vitest';
import { resolveTurnInterrupt } from './turnInterruptCoordinator.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';

function tile(id: string, effect?: TileDefinition['effect']): TileDefinition {
    return {
        id,
        image: '',
        category: 'regular',
        edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
        features: [],
        ...(effect ? { effect } : {}),
    };
}

describe('turn interrupt coordinator', () => {
    it('redeploys a held Dragon before draw-time interrupts', () => {
        expect(
            resolveTurnInterrupt({
                phase: 'turn-start',
                currentPlayerId: 'player-1',
                dragonPlayerId: 'player-1',
                nextTile: tile('thief', { type: 'thief', watchmanPoints: 3 }),
                dragonIsPlaced: true,
                townHallAvailable: false,
            }),
        ).toEqual({
            kind: 'turn-action',
            action: { type: 'redeploy-held-dragon', playerId: 'player-1' },
        });
    });

    it('offers the Town Hall before draw-time interrupts', () => {
        expect(
            resolveTurnInterrupt({
                phase: 'turn-start',
                currentPlayerId: 'player-1',
                dragonPlayerId: null,
                nextTile: tile('thief', { type: 'thief', watchmanPoints: 3 }),
                dragonIsPlaced: true,
                townHallAvailable: true,
            }),
        ).toEqual({
            kind: 'turn-action',
            action: { type: 'choose-tile-source', playerId: 'player-1' },
        });
    });

    it('prioritizes post-placement scores before Pig, Fairy, and Dragon Hoard actions', () => {
        expect(
            resolveTurnInterrupt({
                phase: 'post-placement',
                scoreEvents: [
                    {
                        id: 'score-1',
                        kind: 'completed-feature',
                        label: 'Completed road',
                        points: [{ playerId: 'player-1', points: 2 }],
                        returnedMeepleIds: [],
                        returnedMeeplePlacements: [],
                        cells: [],
                    },
                ],
                endGameScoringResolved: false,
                pendingPigDecisions: [
                    {
                        pigMeepleId: 'pig-1',
                        farmerMeepleId: 'farmer-1',
                        playerId: 'player-1',
                        points: 3,
                    },
                ],
                pendingFairyDecision: true,
                fairyTargetMeepleIds: ['fairy-1'],
                pendingMeepleTile: null,
            }),
        ).toEqual({
            kind: 'turn-action',
            action: { type: 'resolve-score', eventId: 'score-1' },
        });
    });

    it('prioritizes Messenger decisions before Pig and Fairy actions', () => {
        expect(
            resolveTurnInterrupt({
                phase: 'post-placement',
                scoreEvents: [],
                endGameScoringResolved: false,
                pendingMessengerDecisions: [
                    {
                        messengerMeepleId: 'messenger-1',
                        playerId: 'player-1',
                        targets: [
                            {
                                key: '1,0:1,0:road_2',
                                type: 'road',
                                tileX: 1,
                                tileY: 0,
                                cellX: 1,
                                cellY: 0,
                                featureId: 'road_2',
                            },
                        ],
                    },
                ],
                pendingPigDecisions: [
                    {
                        pigMeepleId: 'pig-1',
                        farmerMeepleId: 'farmer-1',
                        playerId: 'player-1',
                        points: 3,
                    },
                ],
                pendingFairyDecision: true,
                fairyTargetMeepleIds: ['fairy-1'],
                pendingMeepleTile: null,
            }),
        ).toEqual({
            kind: 'turn-action',
            action: {
                type: 'resolve-messenger',
                messengerMeepleId: 'messenger-1',
                playerId: 'player-1',
                targetKeys: ['1,0:1,0:road_2'],
            },
        });
    });

    it('prioritizes Thief draw effects over Dragon symbols', () => {
        expect(
            resolveTurnInterrupt({
                phase: 'draw',
                nextTile: tile('thief', { type: 'thief', watchmanPoints: 5 }),
                dragonIsPlaced: true,
                heldDragonPlayerId: null,
                currentPlayerId: 'player-1',
            }),
        ).toEqual({
            kind: 'thief',
            tile: tile('thief', { type: 'thief', watchmanPoints: 5 }),
            watchmanPoints: 5,
        });
    });

    it('returns a Dragon-symbol confirmation only while the Dragon is on the board', () => {
        const symbol = tile('dragon', 'dragon');

        expect(
            resolveTurnInterrupt({
                phase: 'draw',
                nextTile: symbol,
                dragonIsPlaced: false,
                heldDragonPlayerId: null,
                currentPlayerId: 'player-1',
            }),
        ).toBeNull();
        expect(
            resolveTurnInterrupt({
                phase: 'draw',
                nextTile: symbol,
                dragonIsPlaced: true,
                heldDragonPlayerId: null,
                currentPlayerId: 'player-1',
            }),
        ).toEqual({
            kind: 'turn-action',
            action: { type: 'confirm-dragon-symbol', tileId: 'dragon' },
        });
    });

    it('does not start draw-time interrupts while the current player holds the Dragon', () => {
        expect(
            resolveTurnInterrupt({
                phase: 'draw',
                nextTile: tile('thief', { type: 'thief', watchmanPoints: 5 }),
                dragonIsPlaced: false,
                heldDragonPlayerId: 'player-1',
                currentPlayerId: 'player-1',
            }),
        ).toBeNull();
    });
});
