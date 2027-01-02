import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';
import type {
    CompositeTileDefinition,
    SingleTileDefinition,
    TileDefinition,
} from '#lib/types/tiles.ts';
import { createPlacedTile, createTile } from '../game/__tests__/factories.ts';
import {
    getPendingMeeplePlacementTarget,
    mayorCityTile,
    roadTile,
} from './__tests__/gameTestHelpers.ts';

describe('dragon and fairy game turns', () => {
    it('automatically returns an enclosed Mayor and detaches its Fairy when no replacement is possible', () => {
        const center = mayorCityTile('center', ['north', 'east', 'south', 'west']);
        const game = new GameState([], center, ['messengers-and-mayors', 'dragon-and-fairy']);
        game.initializePlayers(2);
        const mayor = game.players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        const ownerRegulars = game.players[0]!.meeples.filter(({ type }) => type === 'regular');
        game.placedTiles = [
            createPlacedTile(center, 0, 0, 0, [
                { meepleId: mayor.id, featureId: 'city', cellX: 0, cellY: 0 },
                ...ownerRegulars.map((meeple) => ({
                    meepleId: meeple.id,
                    featureId: 'city',
                    cellX: 0,
                    cellY: 0,
                })),
            ]),
            createPlacedTile(mayorCityTile('north', ['south']), 0, -1),
            createPlacedTile(mayorCityTile('west', ['east']), -1, 0),
            createPlacedTile(mayorCityTile('east', ['west']), 1, 0),
        ];
        game.fairyMeepleId = mayor.id;
        game.tileDeck = [mayorCityTile('south', ['north']), roadTile('spare', [])];

        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
        expect(game.fairyMeepleId).toBeNull();
        expect(
            game.placedTiles
                .flatMap(({ meeplePlacements }) => meeplePlacements)
                .some(({ meepleId }) => meepleId === mayor.id),
        ).toBe(false);
    });

    it('detaches the Fairy when replacing the Meeple carrying it', () => {
        const center = mayorCityTile('center', ['north', 'east', 'south', 'west']);
        const game = new GameState([], center, ['messengers-and-mayors', 'dragon-and-fairy']);
        game.initializePlayers(2);
        const mayor = game.players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        const fairyTarget = game.players[1]!.meeples.find(({ type }) => type === 'regular')!;
        game.placedTiles = [
            createPlacedTile(center, 0, 0, 0, [
                { meepleId: mayor.id, featureId: 'city', cellX: 0, cellY: 0 },
            ]),
            createPlacedTile(mayorCityTile('north', ['south']), 0, -1),
            createPlacedTile(mayorCityTile('west', ['east']), -1, 0),
            createPlacedTile(mayorCityTile('east', ['west']), 1, 0, 0, [
                { meepleId: fairyTarget.id, featureId: 'city', cellX: 1, cellY: 0 },
            ]),
        ];
        game.fairyMeepleId = fairyTarget.id;
        game.tileDeck = [mayorCityTile('south', ['north']), roadTile('spare', [])];

        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction.type).toBe('resolve-mayor');
        expect(game.resolveMayorReplacement(fairyTarget.id)).toBe(true);
        expect(game.fairyMeepleId).toBeNull();
        expect(
            game.placedTiles
                .flatMap(({ meeplePlacements }) => meeplePlacements)
                .some(({ meepleId }) => meepleId === fairyTarget.id),
        ).toBe(false);
        expect(
            game.placedTiles
                .flatMap(({ meeplePlacements }) => meeplePlacements)
                .some(({ meepleId }) => meepleId === mayor.id),
        ).toBe(false);
    });

    it('encloses the active player’s Mayor and activates the interrupt', () => {
        const center = mayorCityTile('center', ['north', 'east', 'south', 'west']);
        const game = new GameState([], center, ['messengers-and-mayors']);
        game.initializePlayers(2);
        const opponentRegular = game.players[1]!.meeples.find(({ type }) => type === 'regular')!;
        const mayor = game.players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        game.placedTiles = [
            createPlacedTile(center, 0, 0, 0, [
                { meepleId: mayor.id, featureId: 'city', cellX: 0, cellY: 0 },
            ]),
            createPlacedTile(mayorCityTile('north', ['south']), 0, -1),
            createPlacedTile(mayorCityTile('west', ['east']), -1, 0),
            createPlacedTile(mayorCityTile('east', ['west']), 1, 0, 0, [
                { meepleId: opponentRegular.id, featureId: 'city', cellX: 1, cellY: 0 },
            ]),
        ];
        game.tileDeck = [mayorCityTile('south', ['north']), roadTile('spare', [])];

        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-mayor',
            mayorMeepleId: mayor.id,
            playerId: 'player_1',
            candidateMeepleIds: [opponentRegular.id],
        });

        expect(game.resolveMayorReplacement(opponentRegular.id)).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
    });

    it('resolves an enclosed existing Mayor before the active player places a Meeple', () => {
        const center = mayorCityTile('center', ['north', 'east', 'south', 'west']);
        const game = new GameState([], center, ['messengers-and-mayors']);
        game.initializePlayers(2);
        const opponentRegular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const mayor = game.players[1]!.meeples.find(({ type }) => type === 'mayor')!;
        game.placedTiles = [
            createPlacedTile(center, 0, 0, 0, [
                { meepleId: mayor.id, featureId: 'city', cellX: 0, cellY: 0 },
            ]),
            createPlacedTile(mayorCityTile('north', ['south']), 0, -1),
            createPlacedTile(mayorCityTile('west', ['east']), -1, 0),
            createPlacedTile(mayorCityTile('east', ['west']), 1, 0, 0, [
                { meepleId: opponentRegular.id, featureId: 'city', cellX: 1, cellY: 0 },
            ]),
        ];
        game.tileDeck = [mayorCityTile('south', ['north']), roadTile('spare', [])];

        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-mayor',
            mayorMeepleId: mayor.id,
            playerId: 'player_2',
            candidateMeepleIds: [opponentRegular.id],
        });

        expect(game.resolveMayorReplacement(opponentRegular.id)).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toContainEqual(
            {
                meepleId: game.players[1]!.meeples.find(({ type }) => type === 'regular')!.id,
                featureId: 'city',
                cellX: 1,
                cellY: 0,
            },
        );
        expect(
            game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements),
        ).not.toContainEqual(expect.objectContaining({ meepleId: mayor.id }));
    });

    it('activates a Mayor placed on an already enclosed tile before scoring', () => {
        const west = mayorCityTile('west', ['east']);
        const game = new GameState([], west, ['messengers-and-mayors']);
        game.initializePlayers(2);
        const opponentRegular = game.players[1]!.meeples.find(({ type }) => type === 'regular')!;
        const mayor = game.players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        game.placedTiles = [
            createPlacedTile(west, 0, 0, 0, [
                { meepleId: opponentRegular.id, featureId: 'city', cellX: 0, cellY: 0 },
            ]),
            createPlacedTile(mayorCityTile('north', ['south']), 1, -1),
            createPlacedTile(mayorCityTile('east', ['west']), 2, 0),
            createPlacedTile(mayorCityTile('south', ['north']), 1, 1),
        ];
        game.tileDeck = [
            mayorCityTile('enclosed', ['north', 'east', 'south', 'west']),
            roadTile('spare', []),
        ];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        const target = getPendingMeeplePlacementTarget(game, 'city');
        expect(game.placeMeeple(target, ['mayor'])).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-mayor',
            mayorMeepleId: mayor.id,
            playerId: 'player_1',
            candidateMeepleIds: [opponentRegular.id],
        });

        expect(game.resolveMayorReplacement(opponentRegular.id)).toBe(true);
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.scoreEvents).toHaveLength(1);
        expect(game.players[1]?.score).toBe(0);
        expect(game.players[0]?.score).toBe(10);
    });

    it('resolves multiple activated Mayors in turn order starting after the active player', () => {
        const start = createTile('queue-start');
        const game = new GameState([], start, ['messengers-and-mayors']);
        game.initializePlayers(3);
        const firstTarget = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const secondTarget = game.players[0]!.meeples.filter(({ type }) => type === 'regular')[1]!;
        const secondPlayerMayor = game.players[1]!.meeples.find(({ type }) => type === 'mayor')!;
        const thirdPlayerMayor = game.players[2]!.meeples.find(({ type }) => type === 'mayor')!;
        const isolatedCity = (id: string) => mayorCityTile(id, []);

        game.placedTiles = [
            createPlacedTile(start, 0, 0),
            createPlacedTile(isolatedCity('first-mayor'), -1, 1, 0, [
                { meepleId: firstTarget.id, featureId: 'city', cellX: -1, cellY: 1 },
                { meepleId: secondPlayerMayor.id, featureId: 'city', cellX: -1, cellY: 1 },
            ]),
            createPlacedTile(isolatedCity('second-mayor'), 1, 1, 0, [
                { meepleId: secondTarget.id, featureId: 'city', cellX: 1, cellY: 1 },
                { meepleId: thirdPlayerMayor.id, featureId: 'city', cellX: 1, cellY: 1 },
            ]),
            createPlacedTile(start, -2, 1),
            createPlacedTile(start, -1, 0),
            createPlacedTile(start, -1, 2),
            createPlacedTile(start, 2, 1),
            createPlacedTile(start, 1, 0),
            createPlacedTile(start, 1, 2),
        ];
        game.tileDeck = [createTile('queue-enclosing'), createTile('spare')];

        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-mayor',
            playerId: 'player_2',
            mayorMeepleId: secondPlayerMayor.id,
        });
        expect(game.getTurnOwner()).toBe(game.players[0]);
        expect(game.getInterruptOwner()).toBe(game.players[1]);

        expect(game.resolveMayorReplacement(firstTarget.id)).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-mayor',
            playerId: 'player_3',
            mayorMeepleId: thirdPlayerMayor.id,
        });
        expect(game.resolveMayorReplacement(secondTarget.id)).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'place-meeple',
            tileId: 'queue-enclosing',
        });
    });

    it('uses a magic portal to place on an unoccupied incomplete remote feature', () => {
        const startingTile = roadTile('portal-start', ['west']);
        const portalTile: SingleTileDefinition = {
            id: 'portal',
            image: '',
            category: 'regular',
            effect: 'magicPortal',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [],
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(1);
        game.tileDeck = [portalTile, baseGameTiles[1]!];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        const target = game
            .getMeeplePlacementTargets()
            .find(({ tileX, featureId }) => tileX === 0 && featureId === 'road');

        expect(target).toBeDefined();
        expect(game.getMeeplePlacementOptions(target!)).toEqual({
            primary: [
                {
                    type: 'regular',
                    count: 7,
                },
            ],
            additional: [],
        });
        expect(game.placeMeeple(target!, ['regular'])).toBe(true);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            {
                meepleId: 'player_1_meeple_1',
                featureId: 'road',
                cellX: 0,
                cellY: 0,
            },
        ]);
        expect(game.placedTiles[1]?.meeplePlacements).toEqual([]);
    });

    it('allows a Large Meeple and Builder through a magic portal', () => {
        const startingTile = roadTile('portal-start', ['west']);
        const portalTile: SingleTileDefinition = {
            id: 'portal',
            image: '',
            category: 'regular',
            effect: 'magicPortal',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [],
        };
        const game = new GameState([], startingTile, [
            'dragon-and-fairy',
            'inns-and-cathedrals',
            'traders-and-builders',
        ]);
        game.initializePlayers(1);
        game.tileDeck = [portalTile, baseGameTiles[1]!];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        const target = game
            .getMeeplePlacementTargets()
            .find(({ tileX, featureId }) => tileX === 0 && featureId === 'road');

        expect(target).toBeDefined();
        expect(game.getMeeplePlacementOptions(target!)).toEqual({
            primary: [
                { type: 'regular', count: 7 },
                { type: 'large', count: 1 },
            ],
            additional: [{ type: 'builder', count: 1 }],
        });
        expect(game.placeMeeple(target!, ['large', 'builder'])).toBe(true);
        const large = game.players[0]!.meeples.find(({ type }) => type === 'large')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            expect.objectContaining({
                meepleId: large.id,
                featureId: 'road',
            }),
            expect.objectContaining({
                meepleId: builder.id,
                featureId: 'road',
            }),
        ]);
    });

    it('allows a Large Meeple and Pig through a magic portal in a field', () => {
        const startingTile = roadTile('portal-start', ['west']);
        startingTile.features.push({
            id: 'field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.75 },
            adjacentCityIds: [],
        });
        const portalTile: SingleTileDefinition = {
            id: 'portal',
            image: '',
            category: 'regular',
            effect: 'magicPortal',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [],
        };
        const game = new GameState([], startingTile, [
            'dragon-and-fairy',
            'inns-and-cathedrals',
            'traders-and-builders',
            'farmers',
        ]);
        game.initializePlayers(1);
        game.tileDeck = [portalTile, baseGameTiles[1]!];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        const target = game
            .getMeeplePlacementTargets()
            .find(({ tileX, featureId }) => tileX === 0 && featureId === 'field');

        expect(target).toBeDefined();
        expect(game.getMeeplePlacementOptions(target!)).toEqual({
            primary: [
                { type: 'regular', count: 7 },
                { type: 'large', count: 1 },
            ],
            additional: [{ type: 'pig', count: 1 }],
        });
        expect(game.placeMeeple(target!, ['large', 'pig'])).toBe(true);

        const large = game.players[0]!.meeples.find(({ type }) => type === 'large')!;
        const pig = game.players[0]!.meeples.find(({ type }) => type === 'pig')!;
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            expect.objectContaining({ meepleId: large.id, featureId: 'field' }),
            expect.objectContaining({
                meepleId: pig.id,
                featureId: 'field',
                attachedMeepleId: large.id,
            }),
        ]);
    });

    it('rejects portal placement on an occupied remote component', () => {
        const startingTile = roadTile('portal-start', ['west']);
        const portalTile: SingleTileDefinition = {
            id: 'portal',
            image: '',
            category: 'regular',
            effect: 'magicPortal',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [],
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(1);
        const occupiedMeeple = game.players[0]!.meeples[0]!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: occupiedMeeple.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.currentPlayerIndex = 0;
        game.tileDeck = [portalTile, baseGameTiles[1]!];

        game.placeNextTile(1, 0);
        const occupiedTarget = {
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'road',
        };

        expect(game.getMeeplePlacementOptions(occupiedTarget)).toEqual({
            primary: [],
            additional: [],
        });
        expect(game.placeMeeple(occupiedTarget, ['regular'])).toBe(false);
    });

    it('allows a completed feature on the portal tile but not the completed remote half', () => {
        const startingTile = roadTile('portal-start', ['east']);
        const portalTile: SingleTileDefinition = {
            ...roadTile('portal-finish', ['west']),
            effect: 'magicPortal',
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(1);
        game.tileDeck = [portalTile, baseGameTiles[1]!];

        game.placeNextTile(1, 0);
        const roadTargets = game
            .getMeeplePlacementTargets()
            .filter(({ featureId }) => featureId === 'road');

        expect(roadTargets).toEqual([
            {
                tileX: 1,
                tileY: 0,
                cellX: 1,
                cellY: 0,
                featureId: 'road',
            },
        ]);
        expect(game.placeMeeple(roadTargets[0]!, ['regular'])).toBe(true);
        expect(game.players[0]?.score).toBe(2);
    });

    it('rejects only the dragon-hoard cell of a composite tile', () => {
        const startingTile: SingleTileDefinition = {
            id: 'composite-start',
            image: '',
            category: 'start',
            role: 'start',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [],
        };
        const compositeHoard: CompositeTileDefinition = {
            id: 'composite-hoard',
            image: '',
            category: 'regular',
            width: 2,
            height: 1,
            segments: [
                {
                    x: 0,
                    y: 0,
                    edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
                    features: [
                        {
                            id: 'field_1',
                            type: 'field',
                            edges: ['west-north', 'west-south'],
                            anchor: { x: 0.1, y: 0.5 },
                            adjacentCityIds: [],
                        },
                    ],
                },
                {
                    x: 1,
                    y: 0,
                    edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
                    features: [
                        {
                            id: 'field_2',
                            type: 'field',
                            edges: ['east-north', 'east-south'],
                            anchor: { x: 0.9, y: 0.5 },
                            adjacentCityIds: [],
                        },
                        {
                            id: 'hoard',
                            type: 'dragonHoard',
                            edges: [],
                            anchor: { x: 0.75, y: 0.5 },
                        },
                    ],
                },
            ],
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy', 'farmers']);
        game.initializePlayers(1);
        game.tileDeck = [compositeHoard, baseGameTiles[1]!];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'place-meeple',
            tileId: compositeHoard.id,
        });
        expect(
            game.getMeeplePlacementOptions({
                tileX: 1,
                tileY: 0,
                cellX: 1,
                cellY: 0,
                featureId: 'field_1',
            }).primary,
        ).toHaveLength(1);
        expect(
            game.getMeeplePlacementOptions({
                tileX: 1,
                tileY: 0,
                cellX: 2,
                cellY: 0,
                featureId: 'field_2',
            }),
        ).toEqual({ primary: [], additional: [] });
        game.skipMeeple();
        expect(game.turnAction.type).toBe('place-dragon-hoard');
        expect(game.placeDragon('west')).toBe(true);
    });

    it('places and orients the dragon after meeple placement on a hoard tile', () => {
        const startingTile: SingleTileDefinition = {
            id: 'dragon-start',
            image: '',
            category: 'start',
            role: 'start',
            edges: { north: 'field', east: 'road', south: 'field', west: 'field' },
            features: [
                {
                    id: 'road',
                    type: 'road',
                    edges: ['east'],
                    anchor: { x: 0.75, y: 0.5 },
                    junctionRoadIds: [],
                    adjacentCityIds: [],
                },
            ],
        };
        const hoardTile: CompositeTileDefinition = {
            id: 'dragon-hoard',
            image: '',
            category: 'regular',
            width: 2,
            height: 1,
            segments: [
                {
                    x: 0,
                    y: 0,
                    edges: { north: 'field', east: 'road', south: 'field', west: 'road' },
                    features: [
                        {
                            id: 'road-left',
                            type: 'road',
                            edges: ['west', 'east'],
                            anchor: { x: 0.5, y: 0.5 },
                            junctionRoadIds: [],
                            adjacentCityIds: [],
                        },
                    ],
                },
                {
                    x: 1,
                    y: 0,
                    edges: { north: 'field', east: 'field', south: 'field', west: 'road' },
                    features: [
                        {
                            id: 'road-right',
                            type: 'road',
                            edges: ['west'],
                            anchor: { x: 0.25, y: 0.5 },
                            junctionRoadIds: [],
                            adjacentCityIds: [],
                        },
                        {
                            id: 'hoard',
                            type: 'dragonHoard',
                            edges: [],
                            anchor: { x: 0.7, y: 0.7 },
                        },
                    ],
                },
            ],
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(1);
        game.dragon = {
            cellX: -10,
            cellY: -10,
            direction: 'north',
        };
        game.tileDeck = [hoardTile, baseGameTiles[1]!];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
        expect(game.getDragonDirectionOptions()).toEqual([]);
        expect(game.placeDragon('west')).toBe(false);
        expect(
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'road-left'), ['regular']),
        ).toBe(true);

        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.finishScoring()).toBe(true);
        expect(game.turnAction.type).toBe('place-dragon-hoard');
        expect(game.getDragonDirectionOptions()).toEqual(['west']);
        expect(game.placeDragon('east')).toBe(false);
        expect(game.placeDragon('west')).toBe(true);
        expect(game.dragon).toEqual({
            cellX: 2,
            cellY: 0,
            direction: 'west',
        });
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.dragon?.cellX).toBe(2);
    });

    it('awards a losing fairy owner and offers one surviving follower for reassignment', () => {
        const startingTile: SingleTileDefinition = {
            id: 'fairy-start',
            image: '',
            category: 'start',
            role: 'start',
            edges: { north: 'field', east: 'road', south: 'field', west: 'field' },
            features: [
                {
                    id: 'road',
                    type: 'road',
                    edges: ['east'],
                    anchor: { x: 0.75, y: 0.5 },
                    junctionRoadIds: [],
                    adjacentCityIds: [],
                },
                {
                    id: 'field',
                    type: 'field',
                    edges: [],
                    anchor: { x: 0.5, y: 0.75 },
                    adjacentCityIds: [],
                },
            ],
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy', 'inns-and-cathedrals']);
        game.initializePlayers(2);
        const fairyOwner = game.players[0]!;
        const roadMeeple = fairyOwner.meeples.find(({ type }) => type === 'regular')!;
        const survivor = fairyOwner.meeples.find(
            ({ type, id }) => type === 'regular' && id !== roadMeeple.id,
        )!;
        const largeMeeple = game.players[1]!.meeples.find(({ type }) => type === 'large')!;
        game.fairyMeepleId = roadMeeple.id;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: roadMeeple.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: survivor.id, featureId: 'field', cellX: 0, cellY: 0 },
            { meepleId: largeMeeple.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [roadTile('finish', ['west']), baseGameTiles[1]!];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.players.map(({ score }) => score)).toEqual([3, 2]);
        expect(game.fairyMeepleId).toBeNull();
        expect(game.turnAction).toEqual({
            type: 'resolve-score',
            eventId: game.activeScoreEvent?.id,
        });
        expect(game.finishScoring()).toBe(true);
        expect(game.turnAction.type).toBe('place-fairy');
        expect(game.getFairyPlacementTargets().map(({ meepleId }) => meepleId)).toEqual([
            survivor.id,
        ]);
        expect(game.placeFairy(survivor.id)).toBe(true);
        expect(game.fairyMeepleId).toBe(survivor.id);
        expect(game.currentPlayerIndex).toBe(1);
    });

    it('awakens a redeployed dragon when the following draw has a dragon symbol', () => {
        const hoardTile: SingleTileDefinition = {
            id: 'hoard-start',
            image: '',
            category: 'start',
            role: 'start',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [
                {
                    id: 'hoard',
                    type: 'dragonHoard',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        };
        const game = new GameState([], hoardTile, ['dragon-and-fairy']);
        game.initializePlayers(2);
        game.placedTiles.push({
            tile: {
                id: 'west',
                image: '',
                category: 'regular',
                edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
                features: [],
            },
            x: -1,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        });
        const symbolTile: SingleTileDefinition = {
            id: 'dragon-symbol',
            image: '',
            category: 'regular',
            effect: 'dragon',
            edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
            features: [],
        };
        game.tileDeck = [symbolTile];
        game.dragonPlayerId = 'player_2';
        game.currentPlayerIndex = 1;

        game.initializeDeck();
        game.tileDeck = [symbolTile];

        expect(game.turnAction.type).toBe('redeploy-held-dragon');
        expect(game.getTurnOwner()).toBe(game.players[1]);
        expect(game.getInterruptOwner()).toBe(game.players[1]);
        expect(game.getActiveControlPlayer()).toBe(game.players[1]);
        expect(game.dragon).toBeNull();
        expect(game.getHeldDragonHoardChoices()).toEqual([{ x: 0, y: 0 }]);
        expect(game.chooseHeldDragonHoard(0, 0)).toBe(true);
        expect(game.getDragonDirectionOptions()).toEqual(['west']);
        expect(game.placeDragon('west')).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'confirm-dragon-symbol',
            tileId: 'dragon-symbol',
        });
        expect(game.dragonPlayerId).toBeNull();
        expect(game.dragon).toEqual({ cellX: 0, cellY: 0, direction: 'west' });
    });

    it('waits for confirmation before sweeping on a dragon-symbol draw', () => {
        const startingTile = roadTile('dragon-start', ['east']);
        const symbolTile: SingleTileDefinition = {
            ...roadTile('dragon-symbol', ['west']),
            effect: 'dragon',
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(1);
        game.placedTiles.push({
            tile: roadTile('east', ['west', 'east']),
            x: 1,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        });
        game.tileDeck = [symbolTile];
        game.dragon = { cellX: 0, cellY: 0, direction: 'east' };

        game.resolveDrawInterrupt(true);

        expect(game.turnAction.type).toBe('confirm-dragon-symbol');
        expect(game.dragon).toEqual({ cellX: 0, cellY: 0, direction: 'east' });
        expect(game.placeNextTile(2, 0).placed).toBe(false);
        expect(game.confirmDragonSymbol()).toBe(true);
        expect(game.turnAction).toEqual({ type: 'orient-dragon', sweep: 'first' });
        expect(game.dragon).toEqual({ cellX: 1, cellY: 0, direction: 'east' });
    });

    it('allows a Fairy to block a dragon-symbol sweep and return to tile placement', () => {
        const startingTile = roadTile('dragon-start', ['east']);
        const symbolTile: SingleTileDefinition = {
            ...roadTile('dragon-symbol', ['west']),
            effect: 'dragon',
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(2);
        const fairyId = game.players[1]!.meeples[0]!.id;
        game.placedTiles.push({
            tile: roadTile('east', ['west', 'east']),
            x: 1,
            y: 0,
            rotation: 0,
            meeplePlacements: [{ meepleId: fairyId, featureId: 'road', cellX: 1, cellY: 0 }],
        });
        game.fairyMeepleId = fairyId;
        game.tileDeck = [symbolTile];
        game.dragon = { cellX: 0, cellY: 0, direction: 'east' };

        game.resolveDrawInterrupt(true);
        expect(game.turnAction.type).toBe('confirm-dragon-symbol');
        expect(game.confirmDragonSymbol()).toBe(true);

        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.dragon).toBeNull();
        expect(game.dragonPlayerId).toBe(game.players[1]!.id);
        expect(game.placedTiles[1]?.meeplePlacements.map(({ meepleId }) => meepleId)).toEqual([
            fairyId,
        ]);
    });

    it('allows placement after the second dragon sweep instead of repeating the effect', () => {
        const startingTile = roadTile('dragon-start', ['east']);
        const symbolTile: SingleTileDefinition = {
            ...roadTile('dragon-symbol', ['west']),
            effect: 'dragon',
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(1);
        const meepleId = game.players[0]!.meeples[0]!.id;
        game.placedTiles.push({
            tile: roadTile('east', ['west', 'east']),
            x: 1,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        });
        game.placedTiles.push({
            tile: roadTile('west', ['west', 'east']),
            x: -1,
            y: 0,
            rotation: 0,
            meeplePlacements: [{ meepleId, featureId: 'road', cellX: -1, cellY: 0 }],
        });
        game.tileDeck = [symbolTile];
        game.dragon = { cellX: 0, cellY: 0, direction: 'east' };

        game.resolveDrawInterrupt(true);
        expect(game.confirmDragonSymbol()).toBe(true);
        expect(game.placeDragon('west')).toBe(true);
        expect(game.turnAction).toEqual({ type: 'orient-dragon', sweep: 'second' });
        expect(game.placedTiles.find(({ x }) => x === -1)?.meeplePlacements).toEqual([]);
        expect(game.placeDragon('east')).toBe(true);

        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.placeNextTile(2, 0).placed).toBe(true);
    });

    it('checks placement after both dragon sweeps finish', () => {
        const startingTile = createTile('dragon-start');
        const westTile = createTile('west');
        const symbolTile: TileDefinition = {
            ...createTile('unplaceable-symbol', {
                edges: {
                    north: 'city',
                    east: 'city',
                    south: 'city',
                    west: 'city',
                },
            }),
            effect: 'dragon',
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy']);
        game.initializePlayers(1);
        game.placedTiles.push({
            tile: westTile,
            x: -1,
            y: 0,
            rotation: 0,
            meeplePlacements: [],
        });
        game.tileDeck = [symbolTile];
        game.dragon = { cellX: 0, cellY: 0, direction: 'west' };

        game.resolveDrawInterrupt(true);
        expect(game.turnAction.type).toBe('confirm-dragon-symbol');
        expect(game.confirmDragonSymbol()).toBe(true);
        expect(game.turnAction).toEqual({ type: 'orient-dragon', sweep: 'first' });
        expect(game.placeDragon('east')).toBe(true);
        expect(game.turnAction).toEqual({ type: 'orient-dragon', sweep: 'second' });
        expect(game.placeDragon('west')).toBe(true);

        expect(game.turnAction).toEqual({
            type: 'confirm-unplaceable-tile',
            tileId: symbolTile.id,
        });
    });

    it('clears a tower watchman when a Dragon sweep removes it', () => {
        const startingTile = roadTile('dragon-start', ['east']);
        const towerTile = roadTile('tower-tile', ['west']);
        towerTile.features = [
            {
                id: 'tower_1',
                type: 'tower',
                edges: [],
                anchor: { x: 0.5, y: 0.5 },
            },
        ];
        const symbolTile: TileDefinition = {
            ...roadTile('dragon-symbol', ['west']),
            effect: 'dragon',
        };
        const game = new GameState([], startingTile, ['dragon-and-fairy', 'towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles.push({
            tile: towerTile,
            x: 1,
            y: 0,
            rotation: 0,
            meeplePlacements: [{ meepleId: watchmanId, featureId: 'tower_1', cellX: 1, cellY: 0 }],
        });
        game.towers.push({
            tileX: 1,
            tileY: 0,
            cellX: 1,
            cellY: 0,
            featureId: 'tower_1',
            height: 2,
            meepleId: watchmanId,
        });
        game.dragon = { cellX: 0, cellY: 0, direction: 'east' };
        game.tileDeck = [symbolTile];

        game.resolveDrawInterrupt(true);
        expect(game.turnAction.type).toBe('confirm-dragon-symbol');
        expect(game.confirmDragonSymbol()).toBe(true);
        expect(game.turnAction).toEqual({ type: 'orient-dragon', sweep: 'first' });
        expect(game.placedTiles[1]?.meeplePlacements).toEqual([]);
        expect(game.towers[0]?.meepleId).toBeUndefined();
    });
});
