import { describe, expect, it } from 'vitest';
import { initializePlayers } from './players.ts';
import {
    applyScarecrowResolution,
    getScarecrowDecisionForPlacement,
    getScarecrowsActivatedByTilePlacement,
} from './scarecrow.ts';
import { createPlacedTile, createTile } from './__tests__/factories.ts';
import type { PendingScarecrowDecision } from '#lib/types/meeple.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

function fieldTile(id: string) {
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

function enclosedFieldBoard(): PlacedTile[] {
    return [
        createPlacedTile(fieldTile('center'), 0, 0),
        createPlacedTile(fieldTile('north'), 0, -1),
        createPlacedTile(fieldTile('east'), 1, 0),
        createPlacedTile(fieldTile('south'), 0, 1),
        createPlacedTile(fieldTile('west'), -1, 0),
    ];
}

describe('Scarecrow rules', () => {
    it('activates only on the open-to-enclosed transition', () => {
        const players = initializePlayers(2, ['messengers-and-mayors']);
        const scarecrow = players[1]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const before = enclosedFieldBoard().slice(0, 4);
        before[0]!.meeplePlacements.push({
            meepleId: scarecrow.id,
            featureId: 'field-center',
            cellX: 0,
            cellY: 0,
        });
        const after = [...before, enclosedFieldBoard()[4]!];

        expect(
            getScarecrowsActivatedByTilePlacement({
                beforePlacedTiles: before,
                placedTiles: after,
                players,
            }),
        ).toEqual([{ scarecrowMeepleId: scarecrow.id, playerId: players[1]!.id }]);
        expect(
            getScarecrowsActivatedByTilePlacement({
                beforePlacedTiles: after,
                placedTiles: after,
                players,
            }),
        ).toEqual([]);
    });

    it('activates a Scarecrow placed on an already enclosed segment', () => {
        const players = initializePlayers(1, ['messengers-and-mayors']);
        const scarecrow = players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const board = enclosedFieldBoard();
        board[0]!.meeplePlacements.push({
            meepleId: scarecrow.id,
            featureId: 'field-center',
            cellX: 0,
            cellY: 0,
        });

        expect(
            getScarecrowDecisionForPlacement({
                placedTiles: board,
                scarecrowMeepleId: scarecrow.id,
                players,
            }),
        ).toEqual({ scarecrowMeepleId: scarecrow.id, playerId: players[0]!.id });
    });

    it('does not reactivate a lying Scarecrow', () => {
        const players = initializePlayers(1, ['messengers-and-mayors']);
        const scarecrow = players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const board = enclosedFieldBoard();
        board[0]!.meeplePlacements.push({
            meepleId: scarecrow.id,
            featureId: 'field-center',
            cellX: 0,
            cellY: 0,
            state: 'lying',
        });

        expect(
            getScarecrowDecisionForPlacement({
                placedTiles: board,
                scarecrowMeepleId: scarecrow.id,
                players,
            }),
        ).toBeNull();
    });

    it('lays down a Scarecrow and retains its Fairy', () => {
        const players = initializePlayers(1, ['messengers-and-mayors']);
        const scarecrow = players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const board = enclosedFieldBoard();
        board[0]!.meeplePlacements.push({
            meepleId: scarecrow.id,
            featureId: 'field-center',
            cellX: 0,
            cellY: 0,
        });
        const decision: PendingScarecrowDecision = {
            scarecrowMeepleId: scarecrow.id,
            playerId: players[0]!.id,
        };

        const result = applyScarecrowResolution({
            placedTiles: board,
            players,
            decision,
            resolution: 'lay-down',
            fairyMeepleId: scarecrow.id,
        });

        expect(result?.fairyMeepleId).toBe(scarecrow.id);
        expect(result?.placedTiles[0]?.meeplePlacements).toEqual([
            {
                meepleId: scarecrow.id,
                featureId: 'field-center',
                cellX: 0,
                cellY: 0,
                state: 'lying',
            },
        ]);
    });

    it('replaces a Scarecrow with an available lying farmer and detaches its Fairy', () => {
        const players = initializePlayers(1, ['messengers-and-mayors']);
        const scarecrow = players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const replacement = players[0]!.meeples.find(({ type }) => type === 'regular')!;
        const board = enclosedFieldBoard();
        board[0]!.meeplePlacements.push({
            meepleId: scarecrow.id,
            featureId: 'field-center',
            cellX: 0,
            cellY: 0,
        });
        const decision: PendingScarecrowDecision = {
            scarecrowMeepleId: scarecrow.id,
            playerId: players[0]!.id,
        };

        const result = applyScarecrowResolution({
            placedTiles: board,
            players,
            decision,
            resolution: 'replace',
            fairyMeepleId: scarecrow.id,
        });

        expect(result?.fairyMeepleId).toBeNull();
        expect(result?.placedTiles[0]?.meeplePlacements).toEqual([
            {
                meepleId: replacement.id,
                featureId: 'field-center',
                cellX: 0,
                cellY: 0,
                state: 'lying',
            },
        ]);
    });

    it('does not replace a Scarecrow with a Large Meeple', () => {
        const players = initializePlayers(1, ['inns-and-cathedrals', 'messengers-and-mayors']);
        const scarecrow = players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const large = players[0]!.meeples.find(({ type }) => type === 'large')!;
        const board = enclosedFieldBoard();
        board[0]!.meeplePlacements.push({
            meepleId: scarecrow.id,
            featureId: 'field-center',
            cellX: 0,
            cellY: 0,
        });

        const result = applyScarecrowResolution({
            placedTiles: board,
            players,
            decision: {
                scarecrowMeepleId: scarecrow.id,
                playerId: players[0]!.id,
            },
            resolution: 'replace',
            fairyMeepleId: null,
        });

        expect(result?.placedTiles[0]?.meeplePlacements[0]?.meepleId).not.toBe(large.id);
        expect(result?.placedTiles[0]?.meeplePlacements[0]?.meepleId).toMatch(/^player_1_meeple_/);
    });

    it('returns a Scarecrow directly and rejects replacement without available supply', () => {
        const players = initializePlayers(1, ['messengers-and-mayors']);
        const scarecrow = players[0]!.meeples.find(({ type }) => type === 'scarecrow')!;
        const board = enclosedFieldBoard();
        board[0]!.meeplePlacements.push({
            meepleId: scarecrow.id,
            featureId: 'field-center',
            cellX: 0,
            cellY: 0,
        });
        const decision: PendingScarecrowDecision = {
            scarecrowMeepleId: scarecrow.id,
            playerId: players[0]!.id,
        };
        const reserved = players[0]!.meeples
            .filter(({ type }) => type === 'regular')
            .map(({ id }) => id);

        expect(
            applyScarecrowResolution({
                placedTiles: board,
                players,
                decision,
                resolution: 'replace',
                fairyMeepleId: scarecrow.id,
                reservedMeepleIds: reserved,
            }),
        ).toBeNull();
        expect(
            applyScarecrowResolution({
                placedTiles: board,
                players,
                decision,
                resolution: 'return',
                fairyMeepleId: scarecrow.id,
            })?.placedTiles[0]?.meeplePlacements,
        ).toEqual([]);
    });
});
