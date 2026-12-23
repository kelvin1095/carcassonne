import { describe, expect, it } from 'vitest';
import { baseGameTiles } from './baseGameTiles.ts';
import { dragonAndFairyTiles } from './dragonAndFairyTiles.ts';
import { innsAndCathedralsTiles } from './innsAndCathedralsTiles.ts';
import { messengersAndMayorsTiles } from './messengersAndMayorsTiles.ts';
import { riverTiles } from './riverTiles.ts';
import { towersAndThievesTiles } from './towersAndThievesTiles.ts';
import { tradersAndBuildersTiles } from './tradersAndBuildersTiles.ts';
import type {
    Direction,
    FeatureConnection,
    TileDefinition,
    TileSegment,
} from '#lib/types/tiles.ts';

const directions: Direction[] = ['north', 'east', 'south', 'west'];
const connectionsByDirection: Record<Direction, FeatureConnection[]> = {
    north: ['north', 'north-west', 'north-east'],
    east: ['east', 'east-north', 'east-south'],
    south: ['south', 'south-west', 'south-east'],
    west: ['west', 'west-north', 'west-south'],
};
const catalogs = [
    ['base game', baseGameTiles],
    ['river', riverTiles],
    ['inns and cathedrals', innsAndCathedralsTiles],
    ['traders and builders', tradersAndBuildersTiles],
    ['dragon and fairy', dragonAndFairyTiles],
    ['towers and thieves', towersAndThievesTiles],
    ['messengers and mayors', messengersAndMayorsTiles],
] as const;

function getSegments(tile: TileDefinition): TileSegment[] {
    if (tile.segments !== undefined) return tile.segments;
    return [{ x: 0, y: 0, edges: tile.edges, features: tile.features }];
}

function isDirection(connection: FeatureConnection): connection is Direction {
    return directions.includes(connection as Direction);
}

describe.each(catalogs)('%s tile catalog', (_, tiles) => {
    it('connects every non-field edge to a matching feature', () => {
        const errors = tiles.flatMap((tile) =>
            getSegments(tile).flatMap((segment) =>
                directions.flatMap((direction) => {
                    const edgeType = segment.edges[direction];
                    if (edgeType === 'field') return [];

                    const hasMatchingFeature = segment.features.some(
                        (feature) =>
                            feature.type === edgeType &&
                            feature.edges.some((connection) =>
                                connectionsByDirection[direction].includes(connection),
                            ),
                    );

                    return hasMatchingFeature
                        ? []
                        : [
                              `${tile.id} (${segment.x},${segment.y}) has an unrepresented ${direction} ${edgeType} edge`,
                          ];
                }),
            ),
        );

        expect(errors).toEqual([]);
    });

    it('uses cardinal feature connections that agree with the tile edges', () => {
        const errors = tiles.flatMap((tile) =>
            getSegments(tile).flatMap((segment) =>
                segment.features.flatMap((feature) =>
                    feature.edges.flatMap((connection) => {
                        if (!isDirection(connection)) return [];

                        return segment.edges[connection] === feature.type
                            ? []
                            : [
                                  `${tile.id} (${segment.x},${segment.y}) ${feature.id} connects ${connection} as ${feature.type}, but the edge is ${segment.edges[connection]}`,
                              ];
                    }),
                ),
            ),
        );

        expect(errors).toEqual([]);
    });
});
