import { describe, expect, it } from 'vitest';
import { initializePlayers } from './players.ts';
import { resolveTownHallCrisis } from './townHall.ts';
import { townHallTile } from '#lib/data/messengersAndMayorsTiles.ts';
import { createPlacedTile, createTile } from './__tests__/factories.ts';

describe('Town Hall crisis meeting', () => {
    it('returns only adjacent Mayors and releases their Fairy', () => {
        const players = initializePlayers(2, ['messengers-and-mayors', 'dragon-and-fairy']);
        const firstMayor = players[0]!.meeples.find(({ type }) => type === 'mayor')!;
        const secondMayor = players[1]!.meeples.find(({ type }) => type === 'mayor')!;
        const regular = players[1]!.meeples.find(({ type }) => type === 'regular')!;
        const adjacent = createPlacedTile(createTile('adjacent'), 0, 0, 0, [
            { meepleId: firstMayor.id, featureId: 'first', cellX: 0, cellY: 0 },
            { meepleId: regular.id, featureId: 'regular', cellX: 0, cellY: 0 },
        ]);
        const diagonal = createPlacedTile(createTile('diagonal'), 2, 1, 0, [
            { meepleId: secondMayor.id, featureId: 'second', cellX: 2, cellY: 1 },
        ]);
        const hall = createPlacedTile(townHallTile, 1, 0);

        const result = resolveTownHallCrisis({
            placedTiles: [adjacent, diagonal, hall],
            placedTile: hall,
            players,
            fairyMeepleId: firstMayor.id,
        });

        const placements = result.placedTiles.flatMap(({ meeplePlacements }) => meeplePlacements);
        expect(placements).not.toEqual(
            expect.arrayContaining([expect.objectContaining({ meepleId: firstMayor.id })]),
        );
        expect(placements).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ meepleId: secondMayor.id }),
                expect.objectContaining({ meepleId: regular.id }),
            ]),
        );
        expect(result.fairyMeepleId).toBeNull();
    });
});
