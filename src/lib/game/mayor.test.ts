import { describe, expect, it } from 'vitest';
import { initializePlayers } from './players.ts';
import {
    applyMayorReplacement,
    getMayorDecisionForPlacement,
    getMayorReplacementTargets,
    getMayorsActivatedByTilePlacement,
    isMayorPlacementEnclosed,
} from './mayor.ts';
import { createPlacedTile, createTile, fieldEdges } from './__tests__/factories.ts';
import type { PendingMayorDecision } from '#lib/types/meeple.ts';
import type { PlacedTile, TileFeature } from '#lib/types/tiles.ts';
import type { TileDefinition } from '#lib/types/tiles.ts';

function cityTile(id: string, edges: TileFeature['edges']) {
    return createTile(id, {
        edges: {
            north: edges.includes('north') ? 'city' : 'field',
            east: edges.includes('east') ? 'city' : 'field',
            south: edges.includes('south') ? 'city' : 'field',
            west: edges.includes('west') ? 'city' : 'field',
        },
        features: [
            {
                id: `city-${id}`,
                type: 'city',
                edges,
                anchor: { x: 0.5, y: 0.5 },
            },
        ],
    });
}

function enclosedCityBoard(): PlacedTile[] {
    return [
        createPlacedTile(cityTile('center', ['north', 'east', 'south', 'west']), 0, 0),
        createPlacedTile(cityTile('north', ['south']), 0, -1),
        createPlacedTile(cityTile('east', ['west']), 1, 0),
        createPlacedTile(cityTile('south', ['north']), 0, 1),
        createPlacedTile(cityTile('west', ['east']), -1, 0),
    ];
}

describe('Mayor rules', () => {
    it('requires all four orthogonal board cells to be occupied', () => {
        const board = enclosedCityBoard();
        expect(isMayorPlacementEnclosed(board.slice(0, 4), 0, 0)).toBe(false);
        expect(isMayorPlacementEnclosed(board, 0, 0)).toBe(true);
    });

    it('counts neighboring segments of a composite tile as occupied', () => {
        const composite: TileDefinition = {
            id: 'composite-mayor',
            image: '',
            category: 'regular',
            width: 2,
            height: 1,
            segments: [
                {
                    x: 0,
                    y: 0,
                    edges: { ...fieldEdges, east: 'city' },
                    features: [
                        {
                            id: 'city-left',
                            type: 'city',
                            edges: ['east'],
                            anchor: { x: 0.5, y: 0.5 },
                        },
                    ],
                },
                {
                    x: 1,
                    y: 0,
                    edges: { ...fieldEdges, west: 'city' },
                    features: [
                        {
                            id: 'city-right',
                            type: 'city',
                            edges: ['west'],
                            anchor: { x: 0.5, y: 0.5 },
                        },
                    ],
                },
            ],
        };
        const compositeTile = createPlacedTile(composite, 0, 0);
        const board = [
            compositeTile,
            createPlacedTile(createTile('north'), 0, -1),
            createPlacedTile(createTile('south'), 0, 1),
            createPlacedTile(createTile('west'), -1, 0),
        ];

        expect(isMayorPlacementEnclosed(board, 0, 0)).toBe(true);
    });

    it('activates when an opponent places the final enclosing tile', () => {
        const players = initializePlayers(2, ['messengers-and-mayors']);
        const before = enclosedCityBoard().slice(0, 4);
        const mayor = players[1]!.meeples.find(({ type }) => type === 'mayor')!;
        before[0]!.meeplePlacements.push({
            meepleId: mayor.id,
            featureId: 'city-center',
            cellX: 0,
            cellY: 0,
        });
        const after = [...before, enclosedCityBoard()[4]!];

        expect(
            getMayorsActivatedByTilePlacement({
                beforePlacedTiles: before,
                placedTiles: after,
                players,
            }),
        ).toEqual([{ mayorMeepleId: mayor.id, playerId: players[1]!.id }]);
        expect(
            getMayorsActivatedByTilePlacement({
                beforePlacedTiles: before,
                placedTiles: after,
                players,
            }),
        ).toEqual([{ mayorMeepleId: mayor.id, playerId: players[1]!.id }]);
    });

    it('activates a Mayor placed on an already enclosed tile', () => {
        const players = initializePlayers(2, ['messengers-and-mayors']);
        const board = enclosedCityBoard();
        const mayor = players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        board[0]!.meeplePlacements.push({
            meepleId: mayor.id,
            featureId: 'city-center',
            cellX: 0,
            cellY: 0,
        });

        expect(
            getMayorDecisionForPlacement({
                placedTiles: board,
                mayorMeepleId: mayor.id,
                players,
            }),
        ).toEqual({ mayorMeepleId: mayor.id, playerId: players[0]!.id });
    });

    it('detaches the Fairy when the Mayor being returned carries it', () => {
        const players = initializePlayers(2, ['messengers-and-mayors', 'dragon-and-fairy']);
        const board = enclosedCityBoard();
        const mayor = players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        const opponentRegular = players[1]!.meeples.find(({ type }) => type === 'regular')!;
        board[0]!.meeplePlacements.push({
            meepleId: mayor.id,
            featureId: 'city-center',
            cellX: 0,
            cellY: 0,
        });
        board[2]!.meeplePlacements.push({
            meepleId: opponentRegular.id,
            featureId: 'city-east',
            cellX: 1,
            cellY: 0,
        });
        const decision: PendingMayorDecision = {
            mayorMeepleId: mayor.id,
            playerId: players[0]!.id,
        };

        const result = applyMayorReplacement({
            placedTiles: board,
            players,
            decision,
            targetMeepleId: opponentRegular.id,
            fairyMeepleId: mayor.id,
        });

        expect(result?.fairyMeepleId).toBeNull();
        expect(result?.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).not.toEqual(
            expect.arrayContaining([expect.objectContaining({ meepleId: mayor.id })]),
        );
    });

    it('does not replace a Large Meeple with the Mayor ability', () => {
        const players = initializePlayers(2, ['inns-and-cathedrals', 'messengers-and-mayors']);
        const board = enclosedCityBoard();
        const mayor = players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        const opponentLarge = players[1]!.meeples.find(({ type }) => type === 'large')!;
        board[0]!.meeplePlacements.push({
            meepleId: mayor.id,
            featureId: 'city-center',
            cellX: 0,
            cellY: 0,
        });
        board[2]!.meeplePlacements.push({
            meepleId: opponentLarge.id,
            featureId: 'city-east',
            cellX: 1,
            cellY: 0,
        });

        expect(
            getMayorReplacementTargets({
                placedTiles: board,
                players,
                decision: {
                    mayorMeepleId: mayor.id,
                    playerId: players[0]!.id,
                },
                fairyMeepleId: null,
            }),
        ).toEqual([]);
    });

    it('replaces an opponent regular Meeple and its attached Builder and Fairy', () => {
        const players = initializePlayers(2, [
            'messengers-and-mayors',
            'traders-and-builders',
            'dragon-and-fairy',
        ]);
        const board = enclosedCityBoard();
        const mayor = players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        const opponentRegular = players[1]!.meeples.find(({ type }) => type === 'regular')!;
        const opponentBuilder = players[1]!.meeples.find(({ type }) => type === 'builder')!;
        board[0]!.meeplePlacements.push({
            meepleId: mayor.id,
            featureId: 'city-center',
            cellX: 0,
            cellY: 0,
        });
        board[2]!.meeplePlacements.push(
            {
                meepleId: opponentRegular.id,
                featureId: 'city-east',
                cellX: 1,
                cellY: 0,
            },
            {
                meepleId: opponentBuilder.id,
                featureId: 'city-east',
                cellX: 1,
                cellY: 0,
            },
        );
        const decision: PendingMayorDecision = {
            mayorMeepleId: mayor.id,
            playerId: players[0]!.id,
        };

        expect(
            getMayorReplacementTargets({
                placedTiles: board,
                players,
                decision,
                fairyMeepleId: opponentRegular.id,
            }),
        ).toEqual([
            expect.objectContaining({
                meepleId: opponentRegular.id,
                attachedMeepleIds: [opponentBuilder.id],
                carriesFairy: true,
            }),
        ]);

        const result = applyMayorReplacement({
            placedTiles: board,
            players,
            decision,
            targetMeepleId: opponentRegular.id,
            fairyMeepleId: opponentRegular.id,
        });
        expect(result?.fairyMeepleId).toBeNull();
        expect(
            result?.placedTiles
                .flatMap(({ meeplePlacements }) => meeplePlacements)
                .filter(({ meepleId }) =>
                    [mayor.id, opponentRegular.id, opponentBuilder.id].includes(meepleId),
                ),
        ).toEqual([]);
        expect(result?.placedTiles[2]?.meeplePlacements).toEqual([
            {
                meepleId: players[0]!.meeples.find(({ type }) => type === 'regular')!.id,
                featureId: 'city-east',
                cellX: 1,
                cellY: 0,
            },
        ]);
    });
});
