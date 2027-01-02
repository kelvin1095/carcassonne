import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { createPlacedTile, createTile } from '#lib/game/__tests__/factories.ts';
import { GameState } from '#lib/state/game.svelte.ts';
import PlayerControlPanel from './PlayerControlPanel.svelte';
import ThiefTowerFloorSelectionPanel from './ThiefTowerFloorSelectionPanel.svelte';
import { townHallTile } from '#lib/data/messengersAndMayorsTiles.ts';
import type { TurnAction } from '#lib/types/game.ts';

function setTurnAction(game: GameState, action: TurnAction): void {
    if (action.type === 'place-meeple') {
        const authoritativeTile = game.placedTiles[0];
        if (authoritativeTile) {
            game.pendingMeepleTile = authoritativeTile;
            action = { ...action, tileId: authoritativeTile.tile.id };
        }
    }
    if (action.type === 'resolve-messenger') {
        const authoritativeTile = game.pendingMeepleTile ?? game.placedTiles[0];
        if (authoritativeTile) {
            authoritativeTile.meeplePlacements = [
                ...authoritativeTile.meeplePlacements,
                {
                    meepleId: action.messengerMeepleId,
                    featureId: 'road_1',
                    cellX: authoritativeTile.x,
                    cellY: authoritativeTile.y,
                },
            ];
        }
    }
    const snapshot = game.createSnapshot();
    snapshot.turnAction = action;
    game.restoreSnapshot(snapshot);
}

function renderPanel(game: GameState, showControlPanel = true) {
    return render(PlayerControlPanel, {
        props: {
            game,
            showControlPanel,
            meeplePlacementTargets: [],
            meeplePlacementOptions: new Map(),
            selectedMeepleTargetKey: null,
            dragPosition: null,
            meeplePlacementError: '',
            onStartDragging: () => {},
            onPlaceMeeple: () => true,
            onSkipMeeple: () => {},
        },
    }).body;
}

function expectScoreStepActive(html: string) {
    expect(html).toContain('Turn steps');
    expect(html).toMatch(/<li[^>]*active[^>]*>3\. Score<\/li>/);
}

describe('player control shell', () => {
    it('offers the Town Hall source before tile placement', () => {
        const game = new GameState(
            [createTile('next')],
            createTile('start'),
            ['messengers-and-mayors'],
            [],
            undefined,
            [],
            { townHallTile },
        );
        game.initializePlayers(1);
        game.initializeDeck();

        const html = renderPanel(game);

        expect(game.turnAction.type).toBe('choose-tile-source');
        expect(html).toContain('Choose this turn');
        expect(html).toContain('Place Town Hall');
        expect(html).toContain('Draw land tile');
        expect(html).not.toContain('Drag to place');
    });

    it('keeps the visibility control associated with the panel in both states', () => {
        const tile = createTile('start');
        const game = new GameState([], tile, []);
        game.initializePlayers(1);
        game.tileDeck = [createTile('next')];

        for (const visible of [true, false]) {
            const html = renderPanel(game, visible);
            const panelId = html.match(/<section id="([^"]+)"/)?.[1];
            expect(panelId).toBeTruthy();
            expect(html).toContain(`aria-controls="${panelId}"`);
            expect(html).toContain(`aria-expanded="${visible}"`);
            if (visible) {
                expect(html).toContain('Turn steps');
                expect(html).toContain('player-indicator');
            } else {
                expect(html).toMatch(/<section[^>]* hidden/);
                expect(html).toContain('Tile placement');
            }
        }
    });

    it('shows the decision owner and title for another player’s Scarecrow', () => {
        const fieldTile = (id: string) =>
            createTile(id, {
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
        const center = fieldTile('center');
        const game = new GameState([], center, ['farmers', 'messengers-and-mayors']);
        game.initializePlayers(2);
        const owner = game.players[1]!;
        const scarecrow = owner.meeples.find(({ type }) => type === 'scarecrow')!;
        game.placedTiles = [
            createPlacedTile(center, 0, 0, 0, [
                { meepleId: scarecrow.id, featureId: 'field-center', cellX: 0, cellY: 0 },
            ]),
            createPlacedTile(fieldTile('north'), 0, -1),
            createPlacedTile(fieldTile('east'), 1, 0),
            createPlacedTile(fieldTile('west'), -1, 0),
        ];
        game.tileDeck = [fieldTile('south'), createTile('spare')];
        expect(game.placeNextTile(0, 1).placed).toBe(true);
        expect(game.turnAction.type).toBe('resolve-scarecrow');
        expect(game.getTurnOwner()).toBe(game.players[0]);
        expect(game.getInterruptOwner()?.id).toBe(owner.id);
        expect(game.getActiveControlPlayer()?.id).toBe(owner.id);
        expect(game.currentPlayerIndex).toBe(0);

        const html = renderPanel(game);
        expect(html).toContain(owner.name);
        expect(html).toContain(`--player-color: ${owner.color}`);
        expect(html).toContain('player-indicator');
        expect(html).toContain('Scarecrow ability');
        expect(html).not.toContain('Turn steps');
        expect(renderPanel(game, false)).toContain(`Scarecrow ability · ${owner.name}`);
    });

    it('switches from a tower interrupt back to the Meeple step', () => {
        const game = new GameState([], createTile('start'), ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [
            createTile('tower', {
                features: [{ id: 'tower_1', type: 'tower', edges: [], anchor: { x: 0.5, y: 0.5 } }],
            }),
            createTile('spare'),
        ];

        expect(game.placeNextTile(1, 0).placed).toBe(true);
        expect(game.turnAction.type).toBe('confirm-tower-effect');
        const interrupt = renderPanel(game);
        expect(interrupt).toContain('Tower foundation');
        expect(interrupt).toContain('player-indicator');
        expect(interrupt).toContain('Continue with the turn.');
        expect(interrupt).not.toContain('Continue to meeple placement.');
        expect(interrupt).not.toContain('Turn steps');

        expect(game.confirmTowerEffect()).toBe(true);
        const meeple = renderPanel(game);
        expect(meeple).toContain('Turn steps');
        expect(meeple).toContain('2. Place Meeple');
        expect(meeple).not.toContain('Tower foundation');
    });

    it('explains that a Thief without Watchmen replaces the draw', () => {
        const game = new GameState([], createTile('start'), ['towers-and-thieves']);
        game.initializePlayers(1);
        game.tileDeck = [
            { ...createTile('thief'), effect: { type: 'thief', watchmanPoints: 2 } },
            createTile('spare'),
        ];
        game.resolveDrawEffects();

        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            floorsAdded: 0,
            replaceDraw: true,
        });
        const html = renderPanel(game);
        expect(html).toContain('No tower floors could be added.');
        expect(html).toContain('No Watchmen were on towers.');
        expect(html).toContain('Thief tile to the scorecard');
        expect(html).not.toContain('No floor tokens remained');
        expect(html.replace(/\s+/g, ' ')).not.toContain('Continue to place the drawn tile.');
    });

    it('explains that a Thief with Watchmen remains the drawn tile', () => {
        const start = createTile('start', {
            features: [{ id: 'tower_1', type: 'tower', edges: [], anchor: { x: 0.5, y: 0.5 } }],
        });
        const game = new GameState([], start, ['towers-and-thieves']);
        game.initializePlayers(1);
        const watchmanId = game.players[0]!.meeples[0]!.id;
        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: watchmanId,
            featureId: 'tower_1',
            cellX: 0,
            cellY: 0,
        });
        game.towers[0]!.meepleId = watchmanId;
        game.tileDeck = [{ ...createTile('thief'), effect: { type: 'thief', watchmanPoints: 2 } }];
        game.resolveDrawEffects();

        expect(game.turnAction).toMatchObject({
            type: 'confirm-tower-effect',
            floorsAdded: 0,
            replaceDraw: false,
        });
        const html = renderPanel(game);
        expect(html).toContain('Watchmen have scored and returned to their players.');
        expect(html.replace(/\s+/g, ' ')).toContain('Continue to place the drawn tile.');
        expect(html).not.toContain('Thief tile to the scorecard');
        expect(html).not.toContain('No floor tokens remained');
    });

    it('shows explicit waiting and game-over status without an inactive turn step', () => {
        const game = new GameState([], createTile('start'), []);
        game.initializePlayers(1);

        const waiting = renderPanel(game);
        expect(waiting).toContain('Waiting');
        expect(waiting).toContain('No action is available yet.');
        expect(waiting).toContain('No action is required.');
        expect(waiting).not.toContain('No more tiles');
        expect(waiting).not.toContain('Turn steps');

        game.gameOver = true;
        const gameOver = renderPanel(game);
        expect(gameOver).toContain('Game over');
        expect(gameOver).toContain('Final scores are shown in the player rail.');
        expect(gameOver).not.toContain('No more tiles');
        expect(gameOver).not.toContain('Turn steps');
    });

    it('keeps score dismissal secondary to continuing', () => {
        const game = new GameState([], createTile('start'), []);
        game.initializePlayers(1);
        const pendingTile = createPlacedTile(createTile('pending'), 1, 0);
        game.pendingMeepleTile = pendingTile;
        setTurnAction(game, { type: 'place-meeple', tileId: pendingTile.tile.id });
        game.scoreEvents = [
            {
                id: 'score-1',
                kind: 'completed-feature',
                label: 'Completed road',
                points: [{ playerId: game.players[0]!.id, points: 4 }],
                returnedMeepleIds: [],
                returnedMeeplePlacements: [],
                cells: [],
            },
        ];
        setTurnAction(game, { type: 'resolve-score', eventId: 'score-1' });

        const html = renderPanel(game);
        const skip = html.indexOf('Skip remaining score popups');
        const proceed = html.indexOf('Continue');
        expect(skip).toBeGreaterThan(-1);
        expect(proceed).toBeGreaterThan(skip);
        expect(html).not.toContain('Skip scoring');
    });

    it('keeps Pig and Fairy decisions in the Score phase', () => {
        const start = createTile('start', {
            features: [{ id: 'city-start', type: 'city', edges: [], anchor: { x: 0.5, y: 0.5 } }],
        });
        const game = new GameState([], start, ['dragon-and-fairy', 'traders-and-builders']);
        game.initializePlayers(1);
        const player = game.players[0]!;
        const regular = player.meeples.find(({ type }) => type === 'regular')!;
        const pig = player.meeples.find(({ type }) => type === 'pig')!;
        const pendingTile = createPlacedTile(createTile('pending'), 1, 0);
        game.pendingMeepleTile = pendingTile;
        setTurnAction(game, { type: 'place-meeple', tileId: pendingTile.tile.id });
        game.pendingPigDecisions = [
            {
                pigMeepleId: pig.id,
                farmerMeepleId: regular.id,
                playerId: player.id,
                points: 3,
            },
        ];
        setTurnAction(game, { type: 'resolve-pig', decisionId: pig.id });

        expectScoreStepActive(renderPanel(game));

        game.placedTiles[0]!.meeplePlacements.push({
            meepleId: regular.id,
            featureId: 'city-start',
            cellX: 0,
            cellY: 0,
        });
        game.pendingPigDecisions = [];
        game.pendingFairyDecision = true;
        setTurnAction(game, { type: 'place-fairy', meepleIds: [regular.id] });

        expectScoreStepActive(renderPanel(game));
    });

    it('separates the turn owner from the active Pig decision owner', () => {
        const game = new GameState([], createTile('start'), ['traders-and-builders']);
        game.initializePlayers(2);
        const owner = game.players[1]!;
        const regular = owner.meeples.find(({ type }) => type === 'regular')!;
        const pig = owner.meeples.find(({ type }) => type === 'pig')!;
        const pendingTile = createPlacedTile(createTile('pending'), 1, 0);
        game.pendingMeepleTile = pendingTile;
        setTurnAction(game, { type: 'place-meeple', tileId: pendingTile.tile.id });

        expect(game.getInterruptOwner()).toBeNull();
        expect(game.getActiveControlPlayer()).toBe(game.players[0]);

        game.pendingPigDecisions = [
            {
                pigMeepleId: pig.id,
                farmerMeepleId: regular.id,
                playerId: owner.id,
                points: 3,
            },
        ];
        setTurnAction(game, { type: 'resolve-pig', decisionId: pig.id });

        expect(game.getTurnOwner()).toBe(game.players[0]);
        expect(game.getInterruptOwner()?.id).toBe(owner.id);
        expect(game.getActiveControlPlayer()?.id).toBe(owner.id);
        expect(renderPanel(game)).toContain(owner.name);
    });

    it('uses the dedicated tower selection body without exposing feature IDs', () => {
        const tile = createTile('thief');
        const html = render(ThiefTowerFloorSelectionPanel, {
            props: {
                tileDefinition: tile,
                rotation: 0,
                floorsToAdd: 1,
                towerTargets: [
                    {
                        tileX: 2,
                        tileY: -1,
                        cellX: 0,
                        cellY: 0,
                        featureId: 'tower_internal',
                        height: 2,
                    },
                ],
                onConfirm: () => {},
            },
        }).body;

        expect(html).toContain('Choose 1 tower to receive a floor');
        expect(html).toContain('0 / 1 selected');
        expect(html).toContain('Tower at 2, -1');
        expect(html).toContain('Add tower floors');
        expect(html).not.toContain('tower_internal');
        expect(html).not.toContain('Continue</button>');
    });

    it('shows a Messenger interrupt owner and title', () => {
        const start = createTile('start', {
            features: [
                {
                    id: 'road_1',
                    type: 'road',
                    edges: [],
                    anchor: { x: 0.5, y: 0.5 },
                    adjacentCityIds: [],
                    junctionRoadIds: [],
                },
            ],
        });
        const game = new GameState([], start, ['messengers-and-mayors']);
        game.initializePlayers(2);
        const owner = game.players[1]!;
        const messenger = owner.meeples.find(({ type }) => type === 'messenger')!;
        const pendingTile = createPlacedTile(createTile('pending'), 1, 0);
        game.pendingMeepleTile = pendingTile;
        setTurnAction(game, { type: 'place-meeple', tileId: pendingTile.tile.id });
        game.scoreEvents = [
            {
                id: 'score-1',
                kind: 'completed-feature',
                label: 'Completed road',
                points: [],
                returnedMeepleIds: [],
                returnedMeeplePlacements: [],
                cells: [],
            },
        ];
        setTurnAction(game, { type: 'resolve-score', eventId: 'score-1' });
        game.pendingMessengerDecisions = [
            {
                messengerMeepleId: messenger.id,
                playerId: owner.id,
                targets: [],
            },
        ];
        setTurnAction(game, {
            type: 'resolve-messenger',
            messengerMeepleId: messenger.id,
            playerId: owner.id,
            targetKeys: [],
        });
        expect(game.getTurnOwner()).toBe(game.players[0]);
        expect(game.getInterruptOwner()?.id).toBe(owner.id);
        expect(game.getActiveControlPlayer()?.id).toBe(owner.id);

        const html = renderPanel(game);
        expect(html).toContain(owner.name);
        expect(html).toContain(`--player-color: ${owner.color}`);
        expect(html).toContain('Choose Messenger destination');
        expectScoreStepActive(html);
    });
});
