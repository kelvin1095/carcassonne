import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';
import { createPlacedTile, createTile } from '../game/__tests__/factories.ts';
import {
    getPendingMeeplePlacementTarget,
    scarecrowFieldTile,
} from './__tests__/gameTestHelpers.ts';

describe('shared play area', () => {
    it('stores the Dragon, Fairy, tower floors, and stolen tile in one location', () => {
        const game = new GameState([], baseGameTiles[0], [
            'dragon-and-fairy',
            'towers-and-thieves',
        ]);
        game.initializePlayers(2);

        expect(game.playArea).toEqual({
            dragon: { type: 'play-area' },
            fairy: { type: 'play-area' },
            towerFloorTokensRemaining: 20,
            stolenTile: null,
        });

        game.dragonPlayerId = game.players[1]!.id;
        expect(game.playArea.dragon).toEqual({
            type: 'held-by-player',
            playerId: game.players[1]!.id,
        });

        game.dragon = { cellX: 0, cellY: 0, direction: 'east' };
        expect(game.playArea.dragon).toEqual({
            type: 'board',
            state: { cellX: 0, cellY: 0, direction: 'east' },
        });

        const fairyId = game.players[0]!.meeples[0]!.id;
        game.fairyMeepleId = fairyId;
        expect(game.playArea.fairy).toEqual({
            type: 'carried-by-meeple',
            meepleId: fairyId,
        });

        game.fairyMeepleId = null;
        game.towerFloorTokensRemaining = 17;
        game.scorecardTile = baseGameTiles[0];
        expect(game.playArea).toEqual({
            dragon: {
                type: 'board',
                state: { cellX: 0, cellY: 0, direction: 'east' },
            },
            fairy: { type: 'play-area' },
            towerFloorTokensRemaining: 17,
            stolenTile: baseGameTiles[0],
        });
    });

    it('resolves a Scarecrow enclosed by the newly placed tile before Meeple placement', () => {
        const center = scarecrowFieldTile('center');
        const game = new GameState([], center, ['farmers', 'messengers-and-mayors']);
        game.initializePlayers(1);
        const scarecrow = game.players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        game.placedTiles = [
            createPlacedTile(center, 0, 0, 0, [
                {
                    meepleId: scarecrow.id,
                    featureId: 'field-center',
                    cellX: 0,
                    cellY: 0,
                },
            ]),
            createPlacedTile(scarecrowFieldTile('north'), 0, -1),
            createPlacedTile(scarecrowFieldTile('east'), 1, 0),
            createPlacedTile(scarecrowFieldTile('west'), -1, 0),
        ];
        game.tileDeck = [scarecrowFieldTile('south'), createTile('spare')];

        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'resolve-scarecrow',
            scarecrowMeepleId: scarecrow.id,
            playerId: 'player_1',
            canReplace: true,
        });

        expect(game.resolveScarecrow('lay-down')).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            {
                meepleId: scarecrow.id,
                featureId: 'field-center',
                cellX: 0,
                cellY: 0,
                state: 'lying',
            },
        ]);
    });

    it('resolves a Scarecrow placed on an already enclosed field before scoring', () => {
        const west = scarecrowFieldTile('west');
        const game = new GameState([], west, ['farmers', 'messengers-and-mayors']);
        game.initializePlayers(1);
        const scarecrow = game.players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        game.placedTiles = [
            createPlacedTile(west, -1, 0),
            createPlacedTile(scarecrowFieldTile('north'), 0, -1),
            createPlacedTile(scarecrowFieldTile('east'), 1, 0),
            createPlacedTile(scarecrowFieldTile('south'), 0, 1),
        ];
        game.tileDeck = [scarecrowFieldTile('center'), createTile('spare')];

        expect(game.placeNextTile(0, 0).placed).toBe(true);
        const target = getPendingMeeplePlacementTarget(game, 'field-center');
        expect(game.placeMeeple(target, ['scarecrow'])).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-scarecrow',
            scarecrowMeepleId: scarecrow.id,
        });

        expect(game.resolveScarecrow('return')).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(
            game.placedTiles
                .flatMap(({ meeplePlacements }) => meeplePlacements)
                .some(({ meepleId }) => meepleId === scarecrow.id),
        ).toBe(false);
    });

    it('resolves one player Mayor decisions before Scarecrow decisions', () => {
        const cityTile = (id: string) =>
            createTile(id, {
                edges: { north: 'city', east: 'city', south: 'city', west: 'city' },
                features: [
                    {
                        id: 'city',
                        type: 'city',
                        edges: ['north', 'east', 'south', 'west'],
                        anchor: { x: 0.5, y: 0.5 },
                    },
                ],
            });
        const finalTile = createTile('scarecrow-queue-final', {
            edges: { north: 'city', east: 'field', south: 'field', west: 'field' },
            features: [
                {
                    id: 'city',
                    type: 'city',
                    edges: ['north'],
                    anchor: { x: 0.5, y: 0.2 },
                },
                {
                    id: 'field',
                    type: 'field',
                    edges: ['west-south', 'south-west', 'south-east', 'east-south'],
                    anchor: { x: 0.5, y: 0.8 },
                    adjacentCityIds: ['city'],
                },
            ],
        });
        const mayorCenter = cityTile('mayor-center');
        const scarecrowCenter = scarecrowFieldTile('scarecrow-center');
        const game = new GameState([], mayorCenter, ['farmers', 'messengers-and-mayors']);
        game.initializePlayers(2);
        const mayor = game.players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        const scarecrow = game.players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const opponentFarmer = game.players[1]!.meeples.find(({ type }) => type === 'regular')!;
        game.placedTiles = [
            createPlacedTile(mayorCenter, 0, 0, 0, [
                { meepleId: mayor.id, featureId: 'city', cellX: 0, cellY: 0 },
                { meepleId: opponentFarmer.id, featureId: 'city', cellX: 0, cellY: 0 },
            ]),
            createPlacedTile(cityTile('mayor-north'), 0, -1),
            createPlacedTile(cityTile('mayor-east'), 1, 0),
            createPlacedTile(cityTile('mayor-west'), -1, 0),
            createPlacedTile(scarecrowCenter, 0, 2, 0, [
                {
                    meepleId: scarecrow.id,
                    featureId: 'field-scarecrow-center',
                    cellX: 0,
                    cellY: 2,
                },
            ]),
            createPlacedTile(scarecrowFieldTile('scarecrow-south'), 0, 3),
            createPlacedTile(scarecrowFieldTile('scarecrow-east'), 1, 2),
            createPlacedTile(scarecrowFieldTile('scarecrow-west'), -1, 2),
        ];
        game.tileDeck = [finalTile, createTile('spare')];
        game.fairyMeepleId = mayor.id;

        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction.type).toBe('resolve-mayor');
        expect(game.skipMayorReplacement()).toBe(true);
        expect(
            game.placedTiles
                .flatMap(({ meeplePlacements }) => meeplePlacements)
                .some(({ meepleId }) => meepleId === mayor.id),
        ).toBe(false);
        expect(game.fairyMeepleId).toBeNull();
        expect(game.turnAction.type).toBe('resolve-scarecrow');
        expect(game.resolveScarecrow('return')).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
    });
});
