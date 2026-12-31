import { describe, expect, it } from 'vitest';
import { baseGameTiles } from './baseGameTiles.ts';
import { riverTiles } from './riverTiles.ts';
import { innsAndCathedralsTiles } from './innsAndCathedralsTiles.ts';
import { tradersAndBuildersTiles } from './tradersAndBuildersTiles.ts';
import { dragonAndFairyTiles } from './dragonAndFairyTiles.ts';
import { towersAndThievesTiles } from './towersAndThievesTiles.ts';
import { messengersAndMayorsTiles, townHallTile } from './messengersAndMayorsTiles.ts';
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
const subedgeConnections: FeatureConnection[] = [
    'north-west',
    'north-east',
    'east-north',
    'east-south',
    'south-west',
    'south-east',
    'west-north',
    'west-south',
];
const catalogs = [
    ['base game', baseGameTiles],
    ['river', riverTiles],
    ['inns and cathedrals', innsAndCathedralsTiles],
    ['traders and builders', tradersAndBuildersTiles],
    ['dragon and fairy', dragonAndFairyTiles],
    ['towers and thieves', towersAndThievesTiles],
    ['messengers and mayors', messengersAndMayorsTiles],
    ['town hall', [townHallTile]],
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
                    if (edgeType === 'field' || edgeType === 'townHall') return [];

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

    it('uses field/city subedges and cardinal road/river connections', () => {
        const errors = tiles.flatMap((tile) =>
            getSegments(tile).flatMap((segment) =>
                segment.features.flatMap((feature) =>
                    feature.edges.flatMap((connection) => {
                        if (
                            subedgeConnections.includes(connection) &&
                            feature.type !== 'field' &&
                            feature.type !== 'city'
                        ) {
                            return [
                                `${tile.id} (${segment.x},${segment.y}) ${feature.id} uses subedge ${connection} on ${feature.type}; subedges must belong to field or city features`,
                            ];
                        }

                        if (
                            (feature.type === 'road' || feature.type === 'river') &&
                            subedgeConnections.includes(connection)
                        ) {
                            return [
                                `${tile.id} (${segment.x},${segment.y}) ${feature.id} uses subedge ${connection} on ${feature.type}; roads and rivers must use cardinal connections`,
                            ];
                        }

                        return [];
                    }),
                ),
            ),
        );

        expect(errors).toEqual([]);
    });

    it('uses each subedge connection no more than once per tile segment', () => {
        const errors = tiles.flatMap((tile) =>
            getSegments(tile).flatMap((segment) => {
                const counts = new Map<FeatureConnection, number>();

                for (const feature of segment.features) {
                    for (const connection of feature.edges) {
                        if (subedgeConnections.includes(connection)) {
                            counts.set(connection, (counts.get(connection) ?? 0) + 1);
                        }
                    }
                }

                return [...counts.entries()].flatMap(([connection, count]) =>
                    count > 1
                        ? [
                              `${tile.id} (${segment.x},${segment.y}) uses subedge ${connection} ${count} times`,
                          ]
                        : [],
                );
            }),
        );

        expect(errors).toEqual([]);
    });

    it('uses sequential type-based feature IDs and valid adjacent city IDs', () => {
        const errors = tiles.flatMap((tile) => {
            const segments = getSegments(tile);
            const cityIds = new Set(
                segments.flatMap((segment) =>
                    segment.features
                        .filter((feature) => feature.type === 'city')
                        .map((feature) => feature.id),
                ),
            );
            const counts = new Map<string, number>();

            return segments.flatMap((segment) => {
                const segmentErrors: string[] = [];
                const roadIds = new Set(
                    segment.features
                        .filter((feature) => feature.type === 'road')
                        .map((feature) => feature.id),
                );

                for (const feature of segment.features) {
                    const number = (counts.get(feature.type) ?? 0) + 1;
                    counts.set(feature.type, number);
                    const expectedId = `${feature.type}_${number}`;

                    if (feature.id !== expectedId) {
                        segmentErrors.push(
                            `${tile.id} (${segment.x},${segment.y}) ${feature.type} feature has id ${feature.id}; expected ${expectedId}`,
                        );
                    }

                    if (feature.type === 'field') {
                        for (const cityId of feature.adjacentCityIds) {
                            if (!cityIds.has(cityId)) {
                                segmentErrors.push(
                                    `${tile.id} (${segment.x},${segment.y}) ${feature.id} references unknown adjacent city ${cityId}`,
                                );
                            }
                        }
                    }

                    if (feature.type === 'road') {
                        for (const roadId of feature.junctionRoadIds) {
                            if (!roadIds.has(roadId)) {
                                segmentErrors.push(
                                    `${tile.id} (${segment.x},${segment.y}) ${feature.id} references unknown junction road ${roadId}`,
                                );
                            }
                        }
                        for (const cityId of feature.adjacentCityIds) {
                            if (!cityIds.has(cityId)) {
                                segmentErrors.push(
                                    `${tile.id} (${segment.x},${segment.y}) ${feature.id} references unknown adjacent city ${cityId}`,
                                );
                            }
                        }
                    }
                }

                return segmentErrors;
            });
        });

        expect(errors).toEqual([]);
    });
});
