import { describe, expect, it } from 'vitest';
import { baseGameTiles } from '#lib/data/baseGameTiles.ts';
import { GameState } from './game.svelte.ts';
import type {
    CompositeTileDefinition,
    SingleTileDefinition,
    TileChoiceDefinition,
    TileDefinition,
} from '#lib/types/tiles.ts';
import { createPlacedTile, createTile } from '../game/__tests__/factories.ts';
import { towersAndThievesTiles } from '#lib/data/towersAndThievesTiles.ts';
import { townHallTile } from '#lib/data/messengersAndMayorsTiles.ts';

describe('setup validation', () => {
    it('rejects player counts outside the supported range', () => {
        const game = new GameState([], createTile('start'));
        expect(() => game.initializePlayers(0)).toThrow(RangeError);
        expect(() => game.initializePlayers(7)).toThrow(RangeError);
        expect(() => game.initializePlayers(3)).not.toThrow();
    });

    it('rejects duplicate expansion IDs', () => {
        expect(
            () => new GameState([], createTile('start'), ['dragon-and-fairy', 'dragon-and-fairy']),
        ).toThrow(/Duplicate expansion IDs/);
    });
});

function scarecrowFieldTile(id: string): SingleTileDefinition {
    return createTile(id, {
        features: [
            {
                id: `field-${id}`,
                type: 'field',
                edges: [],
                anchor: { x: 0.5, y: 0.5 },
                adjacentCityIds: [],
            },
        ],
    });
}

describe('Town Hall turn source', () => {
    function townHallGame(startingTile = createTile('start')) {
        const game = new GameState(
            [createTile('next')],
            startingTile,
            ['messengers-and-mayors', 'traders-and-builders'],
            [],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(1);
        game.initializeDeck();
        return game;
    }

    it('forces remaining Town Halls before ending the game', () => {
        const game = new GameState(
            [createTile('next')],
            createTile('start'),
            ['messengers-and-mayors'],
            [],
            undefined,
            [],
            { townHallTile, enableEndGameScoring: false },
        );
        game.initializePlayers(2);
        game.initializeDeck();
        game.tileDeck = [];
        game.pendingMeepleTile = {
            tile: createTile('last'),
            x: 0,
            y: 1,
            rotation: 0,
            meeplePlacements: [],
        };

        game.completeTurn();

        expect(game.endGameTownHallPlacementActive).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'choose-tile-source',
            playerId: game.players[0]!.id,
        });
        expect(game.chooseTileSource('draw')).toBe(false);
        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.turnAction).toEqual({
            type: 'choose-tile-source',
            playerId: game.players[1]!.id,
        });
        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.placeNextTile(2, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.gameOver).toBe(true);
        expect(game.endGameTownHallPlacementActive).toBe(false);
        expect(game.players.every((player) => !player.townHallAvailable)).toBe(true);
    });

    it('places a Town Hall without consuming the deck or triggering a Builder', () => {
        const start = createTile('road-start', {
            edges: { east: 'road' },
            features: [
                {
                    id: 'road_1',
                    type: 'road',
                    edges: ['east'],
                    anchor: { x: 0.5, y: 0.5 },
                    adjacentCityIds: [],
                    junctionRoadIds: [],
                },
            ],
        });
        const game = townHallGame(start);
        const player = game.currentPlayer!;
        const builder = player.meeples.find(({ type }) => type === 'builder')!;
        const mayor = player.meeples.find(({ type }) => type === 'mayor')!;
        game.placedTiles[0]!.meeplePlacements.push(
            { meepleId: builder.id, featureId: 'road_1', cellX: 0, cellY: 0 },
            { meepleId: mayor.id, featureId: 'road_1', cellX: 0, cellY: 0 },
        );
        const deck = [...game.tileDeck];

        expect(game.turnAction).toEqual({
            type: 'choose-tile-source',
            playerId: player.id,
        });
        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.nextTile).toBe(townHallTile);
        expect(game.placeNextTile(0, 0).placed).toBe(false);
        expect(game.currentPlayer?.townHallAvailable).toBe(true);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.tileDeck).toEqual(deck);
        expect(game.currentPlayer?.townHallAvailable).toBe(false);
        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.placedTiles[0]!.meeplePlacements).not.toEqual(
            expect.arrayContaining([expect.objectContaining({ meepleId: mayor.id })]),
        );
        expect(game.placedTiles[0]!.meeplePlacements).toEqual(
            expect.arrayContaining([expect.objectContaining({ meepleId: builder.id })]),
        );
    });

    it('bypasses draw effects only when the Town Hall is selected', () => {
        const symbol = { ...createTile('dragon-symbol'), effect: 'dragon' as const };
        const game = townHallGame();
        game.tileDeck = [symbol];
        game.dragon = { cellX: 0, cellY: 0, direction: 'north' };

        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.nextTile).toBe(townHallTile);

        const drawGame = townHallGame();
        drawGame.tileDeck = [symbol];
        drawGame.dragon = { cellX: 0, cellY: 0, direction: 'north' };
        expect(drawGame.chooseTileSource('draw')).toBe(true);
        expect(drawGame.turnAction.type).toBe('confirm-dragon-symbol');
    });

    it('disables the Town Hall source during River building', () => {
        const riverStart = createTile('river-start', {
            edges: { west: 'river', east: 'river' },
        });
        riverStart.category = 'river';
        riverStart.role = 'riverStart';
        const riverOpening = createTile('river-opening', {
            edges: { north: 'river', south: 'river' },
        });
        riverOpening.category = 'river';
        const regular = createTile('regular');

        const game = new GameState(
            [regular],
            riverStart,
            ['river', 'messengers-and-mayors'],
            [riverOpening],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(1);
        game.initializeDeck();

        expect(game.tileDeck[0]).toEqual(riverOpening);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.chooseTileSource('townHall')).toBe(false);
        expect(game.nextTile).toEqual(riverOpening);
    });

    it('allows a Watchman target but no target on the Town Hall itself', () => {
        const start = createTile('tower-start', {
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState(
            [createTile('next')],
            start,
            ['messengers-and-mayors', 'towers-and-thieves'],
            [],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(1);
        game.initializeDeck();

        expect(game.chooseTileSource('townHall')).toBe(true);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        const targets = game.getMeeplePlacementTargets();

        expect(targets).toContainEqual({
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
        });
        expect(targets.every(({ tileX }) => tileX !== 1)).toBe(true);
    });
});

function getPendingMeeplePlacementTarget(game: GameState, featureId: string) {
    const pendingTile = game.pendingMeepleTile;
    const target = game
        .getMeeplePlacementTargets()
        .find(
            ({ tileX, tileY, featureId: targetFeatureId }) =>
                tileX === pendingTile?.x &&
                tileY === pendingTile?.y &&
                targetFeatureId === featureId,
        );
    if (!target) throw new Error(`No pending meeple placement target for ${featureId}`);
    return target;
}

function pigTriggerTiles(coatOfArms: boolean): [SingleTileDefinition, SingleTileDefinition] {
    const startingTile: SingleTileDefinition = {
        id: 'pig-start',
        image: '',
        category: 'start',
        role: 'start',
        edges: { north: 'field', east: 'city', south: 'field', west: 'field' },
        features: [
            {
                id: 'city',
                type: 'city',
                edges: ['east'],
                anchor: { x: 0.75, y: 0.5 },
                ...(coatOfArms ? { attributes: [{ type: 'coatOfArms' as const }] } : {}),
            },
        ],
    };
    const finishingTile: SingleTileDefinition = {
        id: 'pig-finish',
        image: '',
        category: 'regular',
        edges: { north: 'field', east: 'field', south: 'field', west: 'city' },
        features: [
            {
                id: 'city',
                type: 'city',
                edges: ['west'],
                anchor: { x: 0.25, y: 0.5 },
            },
            {
                id: 'field',
                type: 'field',
                edges: [],
                anchor: { x: 0.5, y: 0.75 },
                adjacentCityIds: ['city'],
            },
        ],
    };

    return [startingTile, finishingTile];
}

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

        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction.type).toBe('resolve-mayor');
        expect(game.skipMayorReplacement()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-scarecrow');
        expect(game.resolveScarecrow('return')).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
    });
});

function roadTile(id: string, roadEdges: ('east' | 'west')[]): SingleTileDefinition {
    return {
        id,
        image: '',
        category: 'regular',
        edges: {
            north: 'field',
            east: roadEdges.includes('east') ? 'road' : 'field',
            south: 'field',
            west: roadEdges.includes('west') ? 'road' : 'field',
        },
        features: [
            {
                id: 'road',
                type: 'road',
                edges: roadEdges,
                anchor: { x: 0.5, y: 0.5 },
                junctionRoadIds: [],
                adjacentCityIds: [],
            },
        ],
    };
}

function mayorCityTile(
    id: string,
    cityEdges: ('north' | 'east' | 'south' | 'west')[],
): SingleTileDefinition {
    return createTile(id, {
        edges: {
            north: cityEdges.includes('north') ? 'city' : 'field',
            east: cityEdges.includes('east') ? 'city' : 'field',
            south: cityEdges.includes('south') ? 'city' : 'field',
            west: cityEdges.includes('west') ? 'city' : 'field',
        },
        features: [
            {
                id: 'city',
                type: 'city',
                edges: cityEdges,
                anchor: { x: 0.5, y: 0.5 },
            },
        ],
    });
}

function goodsCityTiles(): [SingleTileDefinition, SingleTileDefinition] {
    return [
        {
            id: 'goods-start',
            image: '',
            category: 'start',
            role: 'start',
            edges: { north: 'field', east: 'city', south: 'field', west: 'field' },
            features: [
                {
                    id: 'city',
                    type: 'city',
                    edges: ['east'],
                    anchor: { x: 0.75, y: 0.5 },
                    attributes: [{ type: 'wheat', quantity: 2 }, { type: 'cloth' }],
                },
            ],
        },
        {
            id: 'goods-finish',
            image: '',
            category: 'regular',
            edges: { north: 'field', east: 'field', south: 'field', west: 'city' },
            features: [
                {
                    id: 'city',
                    type: 'city',
                    edges: ['west'],
                    anchor: { x: 0.25, y: 0.5 },
                    attributes: [{ type: 'chicken' }],
                },
            ],
        },
    ];
}

describe('tile rotation', () => {
    it('rotates continuously in both directions', () => {
        const game = new GameState([], baseGameTiles[0]);

        game.rotateTile('anticlockwise');
        expect(game.rotation).toBe(-90);

        game.rotateTile();
        expect(game.rotation).toBe(0);

        game.rotateTile();
        expect(game.rotation).toBe(90);

        game.rotateTile('anticlockwise');
        expect(game.rotation).toBe(0);
    });
});

describe('game turns', () => {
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

    it('requires a held dragon to be redeployed before placing a symbol tile', () => {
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
        game.tileDeck = [
            {
                id: 'dragon-symbol',
                image: '',
                category: 'regular',
                effect: 'dragon',
                edges: { north: 'field', east: 'field', south: 'field', west: 'field' },
                features: [],
            },
        ];
        game.dragonPlayerId = 'player_2';

        game.completeTurn();

        expect(game.turnAction.type).toBe('redeploy-held-dragon');
        expect(game.dragon).toBeNull();
        expect(game.getHeldDragonHoardChoices()).toEqual([{ x: 0, y: 0 }]);
        expect(game.chooseHeldDragonHoard(0, 0)).toBe(true);
        expect(game.getDragonDirectionOptions()).toEqual(['west']);
        expect(game.placeDragon('west')).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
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

        game.completeTurn();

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

        game.completeTurn();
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

        game.completeTurn();
        expect(game.confirmDragonSymbol()).toBe(true);
        expect(game.placeDragon('west')).toBe(true);
        expect(game.turnAction).toEqual({ type: 'orient-dragon', sweep: 'second' });
        expect(game.placedTiles.find(({ x }) => x === -1)?.meeplePlacements).toEqual([]);
        expect(game.placeDragon('east')).toBe(true);

        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.placeNextTile(2, 0).placed).toBe(true);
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

        game.completeTurn();
        expect(game.turnAction.type).toBe('confirm-dragon-symbol');
        expect(game.confirmDragonSymbol()).toBe(true);
        expect(game.turnAction).toEqual({ type: 'orient-dragon', sweep: 'first' });
        expect(game.placedTiles[1]?.meeplePlacements).toEqual([]);
        expect(game.towers[0]?.meepleId).toBeUndefined();
    });

    it('initializes a repeatable draw deck and exposes an empty current player before setup', () => {
        const startingTile = baseGameTiles[0]!;
        const nextTile = baseGameTiles[1]!;
        const game = new GameState([startingTile, nextTile], startingTile);

        expect(game.currentPlayer).toBeNull();
        expect(game.nextTile).toBeNull();

        game.initializeDeck();

        expect(game.deckReady).toBe(true);
        expect(game.tileDeck).toEqual([nextTile]);
        expect(game.nextTile).toBe(nextTile);
    });

    it('finishes turns in player order and wraps to the first player', () => {
        const game = new GameState([], baseGameTiles[0]!);
        game.initializePlayers(2);

        expect(game.currentPlayer?.id).toBe('player_1');
        game.completeTurn();
        expect(game.currentPlayer?.id).toBe('player_2');
        game.completeTurn();
        expect(game.currentPlayer?.id).toBe('player_1');
    });

    it('rejects meeple placement on a connected feature occupied by another tile', () => {
        const startingTile = roadTile('start', ['east']);
        const game = new GameState([], startingTile);
        game.initializePlayers(2);
        const occupiedMeeple = game.players[0]!.meeples[0]!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: occupiedMeeple.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.currentPlayerIndex = 1;
        game.tileDeck = [roadTile('extension', ['west', 'east']), roadTile('spare', [])];
        game.placeNextTile(1, 0);

        const occupiedTarget = {
            tileX: 1,
            tileY: 0,
            cellX: 1,
            cellY: 0,
            featureId: 'road',
        };
        expect(game.getMeeplePlacementOptions(occupiedTarget)).toEqual({
            primary: [],
            additional: [],
        });
        expect(game.placeMeeple(occupiedTarget, ['regular'])).toBe(false);
    });

    it('places the next tile, advances the deck, and moves to meeple placement', () => {
        const startingTile = baseGameTiles[0]!;
        const nextTile = baseGameTiles[1]!;
        const spareTile = baseGameTiles[2]!;
        const game = new GameState([], startingTile);
        game.tileDeck = [nextTile, spareTile];

        const result = game.placeNextTile(1, 0);

        expect(result.placed).toBe(true);
        expect(game.placedTiles).toHaveLength(2);
        expect(game.tileDeck).toEqual([spareTile]);
        expect(game.turnAction.type).toBe('place-meeple');
        expect(game.pendingMeepleTile).toEqual(result.placedTile);
    });

    it('places and tracks one tower floor on a tower foundation', () => {
        const startingTile = createTile('tower-start', { edges: { east: 'field' } });
        const foundationTile = createTile('tower-foundation', {
            edges: { west: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.tileDeck = [foundationTile];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.towerFloorTokensRemaining).toBe(19);
        expect(game.towers).toEqual([
            {
                tileX: 1,
                tileY: 0,
                cellX: 1,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
            },
        ]);
        expect(game.turnAction).toEqual({
            type: 'confirm-tower-effect',
            tileId: 'tower-foundation',
            kind: 'foundation',
            floorsAdded: 1,
        });
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'place-meeple',
            tileId: 'tower-foundation',
        });
    });

    it('places a tower floor on the Towers & Thieves river foundation', () => {
        const startingTile = createTile('river-start', { edges: { west: 'river' } });
        const riverFoundation = towersAndThievesTiles.find(
            ({ id }) => id === 'towersAndThieves_018',
        );
        if (!riverFoundation) throw new Error('Missing Towers & Thieves river foundation');

        const game = new GameState([], startingTile, ['river', 'towers-and-thieves']);
        game.tileDeck = [riverFoundation];

        expect(game.placeNextTile(-1, 0).placed).toBe(true);
        expect(game.towerFloorTokensRemaining).toBe(19);
        expect(game.towers).toEqual([
            {
                tileX: -1,
                tileY: 0,
                cellX: -1,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
            },
        ]);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            kind: 'foundation',
            floorsAdded: 1,
        });
    });

    it('does not consume tower inventory for an invalid tile placement', () => {
        const startingTile = createTile('tower-start');
        const foundationTile = createTile('tower-foundation', {
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.tileDeck = [foundationTile];

        expect(game.placeNextTile(0, 0).placed).toBe(false);
        expect(game.towerFloorTokensRemaining).toBe(20);
        expect(game.towers).toEqual([]);
    });

    it('supports a height-five tower occupied by a regular meeple', () => {
        const startingTile = createTile('tower-start', { edges: { east: 'field' } });
        const foundationTile = createTile('tower-foundation', {
            edges: { west: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.tileDeck = [foundationTile, createTile('spare')];
        game.initializePlayers(1);

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.addTowerFloor(1, 0, 'tower_1')).toBe(true);
        expect(game.addTowerFloor(1, 0, 'tower_1')).toBe(true);
        expect(game.addTowerFloor(1, 0, 'tower_1')).toBe(true);
        expect(game.addTowerFloor(1, 0, 'tower_1')).toBe(true);
        expect(game.towers[0]?.height).toBe(5);
        expect(game.addTowerFloor(1, 0, 'tower_1')).toBe(false);

        const target = game
            .getMeeplePlacementTargets()
            .find(({ featureId }) => featureId === 'tower_1');
        expect(target).toBeDefined();
        expect(game.getMeeplePlacementOptions(target!).primary).toEqual([
            { type: 'regular', count: 7 },
        ]);
        expect(game.placeMeeple(target!, ['regular'])).toBe(true);
        expect(game.towers[0]?.meepleId).toBe('player_1_meeple_1');
    });

    it('places a watchman on an existing tower within range of the new tile', () => {
        const startingTile = createTile('tower-start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const bridgeTile = createPlacedTile(
            createTile('bridge', { edges: { east: 'field', west: 'field' } }),
            1,
            0,
        );
        const pendingTile = createTile('pending', { edges: { west: 'field' } });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.placedTiles.push(bridgeTile);
        game.tileDeck = [pendingTile, createTile('spare')];
        game.initializePlayers(1);
        expect(game.addTowerFloor(0, 0, 'tower_1')).toBe(true);

        expect(game.placeNextTile(2, 0).placed).toBe(true);
        const target = game
            .getMeeplePlacementTargets()
            .find(({ tileX, featureId }) => tileX === 0 && featureId === 'tower_1');
        expect(target).toEqual({
            tileX: 0,
            tileY: 0,
            cellX: 0,
            cellY: 0,
            featureId: 'tower_1',
        });

        expect(game.placeMeeple(target!, ['regular'])).toBe(true);
        expect(game.towers[0]?.meepleId).toBe('player_1_meeple_1');
        expect(game.placedTiles[0]?.meeplePlacements).toContainEqual({
            meepleId: 'player_1_meeple_1',
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        expect(game.placedTiles[2]?.meeplePlacements).toEqual([]);
    });

    it('grows towers and scores watchmen before placing a drawn thief tile', () => {
        const startingTile = createTile('start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const thiefTile: TileDefinition = {
            ...createTile('thief-tile', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const game = new GameState([thiefTile], startingTile, ['towers-and-thieves']);
        game.initializePlayers(2);
        const watchmanId = game.players[1]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.fairyMeepleId = watchmanId;
        game.towers.push({
            tileX: 2,
            tileY: 0,
            cellX: 2,
            cellY: 0,
            featureId: 'tower_1',
            height: 2,
        });
        game.initializeDeck();

        expect(game.towers.map(({ height }) => height)).toEqual([1, 3]);
        expect(game.towerFloorTokensRemaining).toBe(18);
        expect(game.towers[0]?.meepleId).toBeUndefined();
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([]);
        expect(game.players[1]?.score).toBe(2);
        expect(game.fairyMeepleId).toBeNull();
        expect(game.turnAction).toEqual({
            type: 'confirm-tower-effect',
            tileId: 'thief-tile',
            kind: 'thief',
            floorsAdded: 1,
            replaceDraw: false,
        });
        expect(game.placedTiles).toHaveLength(1);
        expect(game.placeNextTile(1, 0).placed).toBe(false);
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction).toEqual({
            type: 'resolve-score',
            eventId: game.activeScoreEvent?.id,
        });
        expect(game.activeScoreEvent).toMatchObject({
            kind: 'thief',
            points: [{ playerId: 'player_2', points: 2 }],
            returnedMeepleIds: [watchmanId],
        });
        expect(game.getDisplayPlacedTiles()[0]?.meeplePlacements).toHaveLength(1);
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(
            game.getAvailableMeepleCounts(game.players[1]!).find(({ type }) => type === 'regular'),
        ).toEqual({ type: 'regular', count: 7 });
        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.turnAction.type).toBe('place-meeple');
    });

    it('adds the scorecard thief value and returns the scorecard tile when watchmen score', () => {
        const startingTile = createTile('tower-start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const scorecardTile: TileDefinition = {
            ...createTile('scorecard-thief'),
            effect: { type: 'thief', watchmanPoints: 4 },
        };
        const drawnThief: TileDefinition = {
            ...createTile('drawn-thief', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.scorecardTile = scorecardTile;
        game.tileDeck = [drawnThief];

        game.resolveDrawEffects();

        expect(game.players[0]?.score).toBe(6);
        expect(game.scorecardTile).toBeNull();
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([]);
        expect(game.activeScoreEvent?.points).toEqual([{ playerId: 'player_1', points: 6 }]);
    });

    it('lets the player assign scarce thief floors before watchmen score', () => {
        const towerTileDefinition = (id: string) =>
            createTile(id, {
                features: [
                    {
                        id: 'tower_1',
                        type: 'tower',
                        edges: [],
                        anchor: { x: 0.5, y: 0.5 },
                    },
                ],
            });
        const startingTile = towerTileDefinition('thief-selection-start');
        const thiefTile: TileDefinition = {
            ...createTile('thief-selection', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 3 },
        };
        const regularTile = createTile('regular-after-thief', { edges: { west: 'field' } });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        for (const tileX of [1, 2]) {
            game.placedTiles.push(
                createPlacedTile(towerTileDefinition(`empty-${tileX}`), tileX, 0),
            );
            game.towers.push({
                tileX,
                tileY: 0,
                cellX: tileX,
                cellY: 0,
                featureId: 'tower_1',
                height: 1,
            });
        }
        game.tileDeck = [thiefTile, regularTile];
        game.towerFloorTokensRemaining = 1;

        game.resolveDrawEffects();

        expect(game.turnAction).toEqual({
            type: 'select-thief-tower-floors',
            tileId: thiefTile.id,
            floorsToAdd: 1,
            towerKeys: ['1,0:tower_1', '2,0:tower_1'],
        });
        expect(game.towers.map(({ height }) => height)).toEqual([1, 1, 1]);
        expect(game.towerFloorTokensRemaining).toBe(1);
        expect(game.players[0]?.score).toBe(0);

        expect(game.confirmThiefTowerFloorSelection([])).toBe(false);
        expect(game.confirmThiefTowerFloorSelection(['2,0:tower_1'])).toBe(true);
        expect(game.towers.map(({ height }) => height)).toEqual([1, 1, 2]);
        expect(game.towerFloorTokensRemaining).toBe(0);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([]);
        expect(game.players[0]?.score).toBe(3);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            kind: 'thief',
            floorsAdded: 1,
            replaceDraw: false,
        });

        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-score');
    });

    it('sets aside a thief and replaces it with a tower tile when no watchman exists', () => {
        const startingTile = createTile('start', {
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const thiefTile: TileDefinition = {
            ...createTile('thief', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 4 },
        };
        const towerTile = createTile('replacement-tower', {
            edges: { west: 'field' },
            category: 'tower',
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [thiefTile];
        game.towerTileDeck = [towerTile];

        game.resolveDrawEffects();

        expect(game.towers[0]?.height).toBe(2);
        expect(game.towerFloorTokensRemaining).toBe(18);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            kind: 'thief',
            floorsAdded: 1,
            replaceDraw: true,
        });
        expect(game.nextTile).toBe(thiefTile);
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.scorecardTile).toBe(thiefTile);
        expect(game.towerTileDeck).toEqual([]);
        expect(game.tileDeck).toEqual([towerTile]);
        expect(game.nextTile).toBe(towerTile);
    });

    it('uses another regular tile when the tower supply is exhausted', () => {
        const startingTile = createTile('start', { edges: { east: 'field' } });
        const thiefTile: TileDefinition = {
            ...createTile('thief', { edges: { west: 'field' } }),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const regularTile = createTile('regular', { edges: { west: 'field' } });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [thiefTile, regularTile];

        game.resolveDrawEffects();

        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.scorecardTile).toBe(thiefTile);
        expect(game.nextTile).toBe(regularTile);
    });

    it('replaces the scorecard tile when another thief is drawn without watchmen', () => {
        const startingTile = createTile('start');
        const firstThief: TileDefinition = {
            ...createTile('first-thief'),
            effect: { type: 'thief', watchmanPoints: 2 },
        };
        const secondThief: TileDefinition = {
            ...createTile('second-thief'),
            effect: { type: 'thief', watchmanPoints: 7 },
        };
        const regularTile = createTile('regular');
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [firstThief, secondThief, regularTile];

        game.resolveDrawEffects();

        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            tileId: secondThief.id,
            replaceDraw: true,
        });
        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.scorecardTile).toBe(secondThief);
        expect(game.nextTile).toBe(regularTile);
    });

    it('starts final scoring when a sidecard thief has no replacement tile', () => {
        const startingTile = createTile('start');
        const thiefTile: TileDefinition = {
            ...createTile('last-thief'),
            effect: { type: 'thief', watchmanPoints: 6 },
        };
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [thiefTile];

        game.resolveDrawEffects();

        expect(game.confirmTowerEffect()).toBe(true);
        expect(game.scorecardTile).toBe(thiefTile);
        expect(game.tileDeck).toEqual([]);
        expect(game.gameOver).toBe(true);
    });

    it('scores 5 plus the scorecard value for each remaining watchman at game end', () => {
        const startingTile = createTile('tower-start', {
            category: 'tower',
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const finalTile = createTile('final', { edges: { west: 'field' } });
        const scorecardTile: TileDefinition = {
            ...createTile('scorecard'),
            effect: { type: 'thief', watchmanPoints: 4 },
        };
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.scorecardTile = scorecardTile;
        game.tileDeck = [finalTile];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();
        if (game.turnAction.type === 'resolve-score') game.finishScoring();

        expect(game.players[0]?.score).toBe(9);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
        expect(game.towers[0]?.meepleId).toBeUndefined();
        expect(game.gameOver).toBe(true);
    });

    it('scores the base 5 points for a remaining watchman without a scorecard tile', () => {
        const startingTile = createTile('tower-start', {
            category: 'tower',
            edges: { east: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.tileDeck = [createTile('final', { edges: { west: 'field' } })];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();
        if (game.turnAction.type === 'resolve-score') game.finishScoring();

        expect(game.players[0]?.score).toBe(5);
        expect(game.gameOver).toBe(true);
    });

    it('does not offer tower meeple placement when its foundation cannot build', () => {
        const startingTile = createTile('tower-start', { edges: { east: 'field' } });
        const foundationTile = createTile('empty-foundation', {
            edges: { west: 'field' },
            features: [
                {
                    id: 'tower_1',
                    type: 'tower',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                },
            ],
        });
        const game = new GameState([], startingTile, ['towers-and-thieves']);
        game.towerFloorTokensRemaining = 0;
        game.tileDeck = [foundationTile];
        game.initializePlayers(1);

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            kind: 'foundation',
            floorsAdded: 0,
        });
        expect(game.confirmTowerEffect()).toBe(true);
        expect(
            game.getMeeplePlacementTargets().some(({ featureId }) => featureId === 'tower_1'),
        ).toBe(false);
    });

    it('places an available meeple on an unoccupied connected feature', () => {
        const startingTile = baseGameTiles[0]!;
        const nextTile = baseGameTiles[1]!;
        const game = new GameState([], startingTile);
        game.tileDeck = [nextTile, baseGameTiles[2]!];
        game.initializePlayers(1);
        game.placeNextTile(1, 0);

        expect(game.placeMeeple(getPendingMeeplePlacementTarget(game, 'road_1'), ['regular'])).toBe(
            true,
        );
        expect(game.placedTiles[1]?.meeplePlacements).toEqual([
            {
                meepleId: 'player_1_meeple_1',
                featureId: 'road_1',
                cellX: 1,
                cellY: 0,
            },
        ]);
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
    });

    it('queues completed-feature scoring once before advancing the turn', () => {
        const game = new GameState([], roadTile('start', ['east']));
        game.initializePlayers(2);
        const follower = game.players[0]!.meeples[0]!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: follower.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [roadTile('finish', ['west']), roadTile('spare', [])];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.scoreEvents).toHaveLength(1);
        expect(game.scoreEvents[0]?.points).toEqual([{ playerId: 'player_1', points: 2 }]);
        expect(game.scoreEvents[0]?.returnedMeeplePlacements).toEqual([
            {
                tileX: 0,
                tileY: 0,
                placement: {
                    meepleId: follower.id,
                    featureId: 'road',
                    cellX: 0,
                    cellY: 0,
                },
            },
        ]);
        expect(game.players[0]?.score).toBe(2);
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
        expect(
            game.getDisplayPlacedTiles().flatMap(({ meeplePlacements }) => meeplePlacements),
        ).toEqual([
            {
                meepleId: follower.id,
                featureId: 'road',
                cellX: 0,
                cellY: 0,
            },
        ]);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'regular',
            count: 6,
        });
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.currentPlayerIndex).toBe(1);
        expect(
            game.getDisplayPlacedTiles().flatMap(({ meeplePlacements }) => meeplePlacements),
        ).toEqual([]);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'regular',
            count: 7,
        });
        expect(game.continueScoring()).toBe(false);
        expect(game.players[0]?.score).toBe(2);
    });

    it('resolves completed-road Messengers clockwise after scoring', () => {
        const start: SingleTileDefinition = {
            id: 'messenger-start',
            image: '',
            category: 'start',
            edges: { north: 'field', east: 'road', south: 'field', west: 'field' },
            features: [
                {
                    id: 'road_1',
                    type: 'road',
                    edges: ['east'],
                    anchor: { x: 0.75, y: 0.5 },
                    adjacentCityIds: [],
                    junctionRoadIds: [],
                },
            ],
        };
        const finish: SingleTileDefinition = {
            id: 'messenger-finish',
            image: '',
            category: 'regular',
            edges: { north: 'city', east: 'road', south: 'field', west: 'road' },
            features: [
                {
                    id: 'city_1',
                    type: 'city',
                    edges: ['north'],
                    anchor: { x: 0.5, y: 0.2 },
                },
                {
                    id: 'road_1',
                    type: 'road',
                    edges: ['west'],
                    anchor: { x: 0.2, y: 0.5 },
                    adjacentCityIds: ['city_1'],
                    junctionRoadIds: ['road_2'],
                },
                {
                    id: 'road_2',
                    type: 'road',
                    edges: ['east'],
                    anchor: { x: 0.8, y: 0.5 },
                    adjacentCityIds: ['city_1'],
                    junctionRoadIds: ['road_1'],
                },
            ],
        };
        const game = new GameState([], start, ['messengers-and-mayors']);
        game.tileDeck = [finish, createTile('spare')];
        game.initializePlayers(2);
        game.currentPlayerIndex = 1;
        const firstMessenger = game.players[0]!.meeples.find(({ type }) => type === 'messenger')!;
        const secondMessenger = game.players[1]!.meeples.find(({ type }) => type === 'messenger')!;
        game.placedTiles[0]!.meeplePlacements.push(
            {
                meepleId: firstMessenger.id,
                featureId: 'road_1',
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: secondMessenger.id,
                featureId: 'road_1',
                cellX: 0,
                cellY: 0,
            },
        );

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-messenger',
            messengerMeepleId: secondMessenger.id,
            playerId: 'player_2',
        });

        const cityTarget = game.pendingMessengerDecisions[0]!.targets.find(
            ({ type }) => type === 'city',
        )!;
        expect(game.resolveMessenger(cityTarget.key)).toBe(true);
        expect(game.turnAction).toMatchObject({
            type: 'resolve-messenger',
            messengerMeepleId: firstMessenger.id,
            playerId: 'player_1',
        });
        expect(game.resolveMessenger(null)).toBe(true);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([
            {
                meepleId: secondMessenger.id,
                featureId: 'city_1',
                cellX: 1,
                cellY: 0,
            },
        ]);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.currentPlayerIndex).toBe(0);
    });

    it('returns a completed-road Messenger automatically when it has no legal move', () => {
        const game = new GameState([], roadTile('start', ['east']), ['messengers-and-mayors']);
        game.tileDeck = [roadTile('finish', ['west']), roadTile('spare', [])];
        game.initializePlayers(1);
        const messenger = game.players[0]!.meeples.find(({ type }) => type === 'messenger')!;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: messenger.id,
            featureId: 'road',
            cellX: 0,
            cellY: 0,
        });

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        game.skipMeeple();

        expect(game.scoreEvents[0]?.returnedMeepleIds).toEqual([messenger.id]);
        expect(game.pendingMessengerDecisions).toEqual([]);
        expect(game.continueScoring()).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
    });

    it('places a Meeple using a complete placement target', () => {
        const startingTile = baseGameTiles[0]!;
        const game = new GameState([], startingTile);
        game.tileDeck = [baseGameTiles[1]!, baseGameTiles[2]!];
        game.initializePlayers(1);
        game.placeNextTile(1, 0);

        const target = getPendingMeeplePlacementTarget(game, 'road_1');
        expect(game.getMeeplePlacementOptions(target).primary).toHaveLength(1);
        expect(game.placeMeeple(target, ['regular'])).toBe(true);
    });

    it('reserves a builder when its owner extends the feature, then grants another turn', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        const regular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [roadTile('extension', ['west', 'east']), roadTile('spare', [])];

        expect(game.placeNextTile(1, 0).placed).toBe(true);

        expect(game.pendingBuilderDoubleTurn).toEqual({
            playerId: 'player_1',
            meepleIds: [builder.id],
        });
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
        ]);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'builder',
            count: 0,
        });

        game.skipMeeple();

        expect(game.currentPlayerIndex).toBe(0);
        expect(game.turnAction).toEqual({
            type: 'confirm-builder-double-turn',
            playerId: 'player_1',
        });
        expect(game.pendingBuilderDoubleTurn).not.toBeNull();
        expect(game.builderDoubleTurnActive).toBe(false);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'builder',
            count: 0,
        });

        expect(game.confirmBuilderDoubleTurn()).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.builderDoubleTurnActive).toBe(true);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'builder',
            count: 1,
        });
    });

    it('grants the bonus when the builder owner completes the feature', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        const regular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [roadTile('finish', ['west']), roadTile('spare', [])];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.currentPlayerIndex).toBe(0);
        expect(game.players[0]?.score).toBe(2);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'regular',
            count: 6,
        });
        expect(game.finishScoring()).toBe(true);
        expect(game.getAvailableMeepleCounts(game.players[0]!)).toContainEqual({
            type: 'regular',
            count: 7,
        });
        expect(game.turnAction.type).toBe('confirm-builder-double-turn');
        expect(game.builderDoubleTurnActive).toBe(false);

        expect(game.confirmBuilderDoubleTurn()).toBe(true);
        expect(game.builderDoubleTurnActive).toBe(true);
    });

    it('does not start a builder double turn without the matching pending phase', () => {
        const game = new GameState([], baseGameTiles[0]!);
        game.initializePlayers(1);

        expect(game.confirmBuilderDoubleTurn()).toBe(false);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.builderDoubleTurnActive).toBe(false);
    });

    it('returns a completed builder without granting another turn to a different player', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        const regular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.currentPlayerIndex = 1;
        game.tileDeck = [roadTile('finish', ['west']), roadTile('spare', [])];

        game.placeNextTile(1, 0);

        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.placedTiles[0]?.meeplePlacements).toHaveLength(2);

        game.skipMeeple();

        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.finishScoring()).toBe(true);
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.builderDoubleTurnActive).toBe(false);
        expect(game.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements)).toEqual([]);
    });

    it('awards completed-city goods to the tile placer instead of the city scorer', () => {
        const [startingTile, finishingTile] = goodsCityTiles();
        const game = new GameState([], startingTile, ['traders-and-builders']);
        game.initializePlayers(2);
        const cityMeeple = game.players[1]!.meeples.find(({ type }) => type === 'regular')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: cityMeeple.id, featureId: 'city', cellX: 0, cellY: 0 },
        ];
        game.tileDeck = [finishingTile, baseGameTiles[1]!];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.players[0]?.goods).toEqual({ chicken: 1, wheat: 2, cloth: 1 });
        expect(game.players[1]?.goods).toEqual({ chicken: 0, wheat: 0, cloth: 0 });
        expect(game.players[1]?.score).toBe(4);
    });

    it('keeps another player builder in place when the feature is extended', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        const regular = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const builder = game.players[0]!.meeples.find(({ type }) => type === 'builder')!;
        game.placedTiles[0]!.meeplePlacements = [
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ];
        game.currentPlayerIndex = 1;
        game.tileDeck = [roadTile('extension', ['west', 'east']), roadTile('spare', [])];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.currentPlayerIndex).toBe(0);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: regular.id, featureId: 'road', cellX: 0, cellY: 0 },
            { meepleId: builder.id, featureId: 'road', cellX: 0, cellY: 0 },
        ]);
    });

    it('does not trigger from a builder placed during the current meeple phase', () => {
        const game = new GameState([], roadTile('start', ['east']), ['traders-and-builders']);
        game.initializePlayers(2);
        game.tileDeck = [roadTile('extension', ['west', 'east']), roadTile('spare', [])];
        game.placeNextTile(1, 0);

        expect(
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'road'), ['regular', 'builder']),
        ).toBe(true);

        expect(game.pendingBuilderDoubleTurn).toBeNull();
        expect(game.currentPlayerIndex).toBe(1);
        expect(game.placedTiles[1]?.meeplePlacements).toHaveLength(2);
    });

    it('requires a choice before drawing a choice deck entry', () => {
        const startingTile = baseGameTiles[0]!;
        const firstChoice = baseGameTiles[1]!;
        const secondChoice = baseGameTiles[2]!;
        const choice: TileChoiceDefinition = {
            kind: 'choice',
            id: 'choice',
            label: 'Choose a tile',
            choices: [firstChoice, secondChoice],
        };
        const game = new GameState([], startingTile);
        game.tileDeck = [choice];

        expect(game.nextTile).toBeNull();
        expect(game.chooseNextTileChoice('missing')).toBe(false);
        expect(game.chooseNextTileChoice(firstChoice.id)).toBe(true);
        expect(game.nextTileChoice).toBeNull();
        expect(game.nextTile).toBe(firstChoice);
        expect(game.placeNextTile(1, 0).placed).toBe(true);
    });

    it('scores and ends the game after the final meeple phase is skipped', () => {
        const startingTile = baseGameTiles[0]!;
        const game = new GameState([], startingTile);
        game.initializePlayers(1);
        game.tileDeck = [baseGameTiles[1]!];
        game.placeNextTile(1, 0);

        game.skipMeeple();

        expect(game.gameOver).toBe(true);
        expect(game.turnAction.type).toBe('game-over');
        expect(game.pendingMeepleTile).toBeNull();
    });

    it('does not allow tile placement during the meeple phase', () => {
        const tileDeck: TileDefinition[] = [baseGameTiles[1]!, baseGameTiles[2]!];
        const game = new GameState([], baseGameTiles[0]!);
        game.tileDeck = tileDeck;
        game.placeNextTile(1, 0);

        expect(game.placeNextTile(2, 0)).toEqual({ placed: false });
        expect(game.tileDeck).toEqual([baseGameTiles[2]!]);
    });

    it('discards a drawn tile that has no valid placement and continues to the next tile', () => {
        const startingTile = createTile('field-start', {
            edges: {
                north: 'field',
                east: 'field',
                south: 'field',
                west: 'field',
            },
        });
        const unplaceableTile = createTile('city-only', {
            edges: {
                north: 'city',
                east: 'city',
                south: 'city',
                west: 'city',
            },
        });
        const replacementTile = baseGameTiles[1]!;
        const game = new GameState([], startingTile);
        game.initializePlayers(1);
        game.tileDeck = [unplaceableTile, replacementTile];

        game.resolveDrawEffects();

        expect(game.tileDeck).toEqual([replacementTile]);
        expect(game.nextTile).toBe(replacementTile);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
    });

    it('starts final scoring when the only unplaceable drawn tile is discarded', () => {
        const startingTile = createTile('field-start', {
            edges: {
                north: 'field',
                east: 'field',
                south: 'field',
                west: 'field',
            },
        });
        const unplaceableTile = createTile('city-only', {
            edges: {
                north: 'city',
                east: 'city',
                south: 'city',
                west: 'city',
            },
        });
        const game = new GameState([], startingTile);
        game.initializePlayers(1);
        game.tileDeck = [unplaceableTile];

        game.resolveDrawEffects();

        expect(game.tileDeck).toEqual([]);
        expect(game.nextTile).toBeNull();
        expect(game.gameOver).toBe(true);
        expect(game.turnAction.type).toBe('game-over');
    });

    it('scores a pig placed on the turn that completes a coat-of-arms city', () => {
        const [startingTile, finishingTile] = pigTriggerTiles(true);
        const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
        game.initializePlayers(1);
        game.tileDeck = [finishingTile];
        game.placeNextTile(1, 0);

        expect(
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'field'), ['regular', 'pig']),
        ).toBe(true);

        expect(game.players[0]?.score).toBe(3);
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.finishScoring()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-pig');
        expect(game.placedTiles[1]?.meeplePlacements).toHaveLength(1);
        expect(game.placedTiles[1]?.meeplePlacements[0]?.meepleId).toBe('player_1_meeple_1');
        expect(game.pendingPigDecisions[0]).toMatchObject({
            farmerMeepleId: 'player_1_meeple_1',
            points: 3,
        });
        expect(game.gameOver).toBe(false);
    });

    it('scores an existing pig when a coat-of-arms city completes after skipping placement', () => {
        const [startingTile, finishingTile] = pigTriggerTiles(true);
        startingTile.features.push({
            id: 'existing-field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.75 },
            adjacentCityIds: ['city'],
        });
        const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
        game.initializePlayers(1);
        const farmer = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const pig = game.players[0]!.meeples.find(({ type }) => type === 'pig')!;
        game.placedTiles[0]!.meeplePlacements = [
            {
                meepleId: farmer.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: pig.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
                attachedMeepleId: farmer.id,
            },
        ];
        game.tileDeck = [finishingTile];
        game.placeNextTile(1, 0);

        game.skipMeeple();

        expect(game.players[0]?.score).toBe(3);
        expect(game.turnAction.type).toBe('resolve-score');
        expect(game.finishScoring()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-pig');
        expect(game.pendingPigDecisions).toHaveLength(1);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: farmer.id, featureId: 'existing-field', cellX: 0, cellY: 0 },
        ]);
    });

    it.each([
        { returnFarmer: true, finalScore: 3 },
        { returnFarmer: false, finalScore: 6 },
    ])(
        'applies the farmer return choice before final field scoring',
        ({ returnFarmer, finalScore }) => {
            const [startingTile, finishingTile] = pigTriggerTiles(true);
            const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
            game.initializePlayers(1);
            game.tileDeck = [finishingTile];
            game.placeNextTile(1, 0);
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'field'), ['regular', 'pig']);

            expect(game.finishScoring()).toBe(true);
            expect(game.resolvePigDecision(returnFarmer)).toBe(true);
            if (game.turnAction.type === 'resolve-score') {
                expect(game.finishScoring()).toBe(true);
            }
            expect(game.players[0]?.score).toBe(finalScore);
            expect(game.gameOver).toBe(true);
            expect(game.turnAction.type).toBe('game-over');
            expect(
                game.placedTiles.every(({ meeplePlacements }) => meeplePlacements.length === 0),
            ).toBe(true);
        },
    );

    it.each([
        { returnFarmer: true, expectedFairyMeepleId: null },
        { returnFarmer: false, expectedFairyMeepleId: 'farmer' },
    ])(
        'detaches the Fairy only when the Pig farmer is returned',
        ({ returnFarmer, expectedFairyMeepleId }) => {
            const [startingTile, finishingTile] = pigTriggerTiles(true);
            const game = new GameState([], startingTile, [
                'farmers',
                'traders-and-builders',
                'dragon-and-fairy',
            ]);
            game.initializePlayers(1);
            game.tileDeck = [finishingTile, baseGameTiles[1]!];
            game.placeNextTile(1, 0);
            game.placeMeeple(getPendingMeeplePlacementTarget(game, 'field'), ['regular', 'pig']);
            const farmer = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
            game.fairyMeepleId = farmer.id;
            game.finishScoring();

            expect(game.resolvePigDecision(returnFarmer)).toBe(true);
            expect(game.fairyMeepleId).toBe(expectedFairyMeepleId === 'farmer' ? farmer.id : null);
        },
    );

    it('does not trigger a pig for a city without a coat of arms', () => {
        const [startingTile, finishingTile] = pigTriggerTiles(false);
        const spareTile = baseGameTiles[1]!;
        const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
        game.initializePlayers(1);
        game.tileDeck = [finishingTile, spareTile];
        game.placeNextTile(1, 0);

        game.placeMeeple(getPendingMeeplePlacementTarget(game, 'field'), ['regular', 'pig']);

        expect(game.players[0]?.score).toBe(0);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.pendingPigDecisions).toEqual([]);
        expect(game.placedTiles[1]?.meeplePlacements).toHaveLength(2);
    });

    it('waits for every queued farmer decision before advancing the turn', () => {
        const [startingTile, finishingTile] = pigTriggerTiles(true);
        startingTile.features.push({
            id: 'existing-field',
            type: 'field',
            edges: [],
            anchor: { x: 0.5, y: 0.75 },
            adjacentCityIds: ['city'],
        });
        const game = new GameState([], startingTile, ['farmers', 'traders-and-builders']);
        game.initializePlayers(2);
        const firstFarmer = game.players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const secondFarmer = game.players[1]!.meeples.find(({ type }) => type === 'regular')!;
        const firstPig = game.players[0]!.meeples.find(({ type }) => type === 'pig')!;
        const secondPig = game.players[1]!.meeples.find(({ type }) => type === 'pig')!;
        game.placedTiles[0]!.meeplePlacements = [
            {
                meepleId: firstFarmer.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: firstPig.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
                attachedMeepleId: firstFarmer.id,
            },
            {
                meepleId: secondFarmer.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
            },
            {
                meepleId: secondPig.id,
                featureId: 'existing-field',
                cellX: 0,
                cellY: 0,
                attachedMeepleId: secondFarmer.id,
            },
        ];
        game.tileDeck = [finishingTile, baseGameTiles[1]!];

        game.placeNextTile(1, 0);
        game.skipMeeple();

        expect(game.pendingPigDecisions).toHaveLength(2);
        expect(game.finishScoring()).toBe(true);
        expect(game.turnAction.type).toBe('resolve-pig');
        expect(game.currentPlayerIndex).toBe(0);

        expect(game.resolvePigDecision(false)).toBe(true);
        expect(game.turnAction.type).toBe('resolve-pig');
        expect(game.pendingPigDecisions).toHaveLength(1);
        expect(game.placeNextTile(1, 0)).toEqual({ placed: false });

        expect(game.resolvePigDecision(true)).toBe(true);
        expect(game.turnAction.type).toBe('draw-or-place-tile');
        expect(game.currentPlayerIndex).toBe(1);
        expect(game.placedTiles[0]?.meeplePlacements).toEqual([
            { meepleId: firstFarmer.id, featureId: 'existing-field', cellX: 0, cellY: 0 },
        ]);
    });
});
