import type { TileDefinition } from '#lib/types/tiles.ts';

export const towersAndThievesTiles: TileDefinition[] = [
    {
        id: 'towersAndThieves_001',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_A.jpeg',
        category: 'tower',
        edges: {
            north: 'road',
            east: 'city',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['west-north', 'west-south', 'east-north', 'east-south'],
                anchor: {
                    x: 0.78359,
                    y: 0.45908,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west'],
                anchor: {
                    x: 0.35078,
                    y: 0.04189,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east'],
                anchor: {
                    x: 0.68359,
                    y: 0.08408,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.31328,
                    y: 0.89033,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.69765,
                    y: 0.90908,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.56484,
                    y: 0.67626,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'tower_1',
                type: 'tower',
                edges: [],
                anchor: {
                    x: 0.27265,
                    y: 0.28408,
                },
            },
        ],
    },
    {
        id: 'towersAndThieves_002',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_B.jpeg',
        category: 'tower',
        edges: {
            north: 'city',
            east: 'road',
            south: 'city',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.32265,
                    y: 0.07626,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['south-west', 'south-east'],
                anchor: {
                    x: 0.48203,
                    y: 0.94033,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north', 'east-north'],
                anchor: {
                    x: 0.17265,
                    y: 0.32783,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-south', 'east-south'],
                anchor: {
                    x: 0.19453,
                    y: 0.6622,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'east'],
                anchor: {
                    x: 0.47109,
                    y: 0.61376,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'tower_1',
                type: 'tower',
                edges: [],
                anchor: {
                    x: 0.57109,
                    y: 0.2747,
                },
            },
        ],
    },
    {
        id: 'towersAndThieves_003',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_C.jpeg',
        category: 'tower',
        edges: {
            north: 'city',
            east: 'city',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: [
                    'west-south',
                    'west-north',
                    'north-west',
                    'north-east',
                    'east-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.26484,
                    y: 0.35283,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.76484,
                    y: 0.93564,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.2914,
                    y: 0.92939,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.51484,
                    y: 0.92783,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'tower_1',
                type: 'tower',
                edges: [],
                anchor: {
                    x: 0.74765,
                    y: 0.26845,
                },
            },
        ],
    },
    {
        id: 'towersAndThieves_004',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_D.jpeg',
        category: 'tower',
        edges: {
            north: 'city',
            east: 'city',
            south: 'city',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: [
                    'west-south',
                    'west-north',
                    'north-west',
                    'north-east',
                    'east-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.26015,
                    y: 0.29814,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['south-west', 'south-east'],
                anchor: {
                    x: 0.4664,
                    y: 0.94189,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.49765,
                    y: 0.76689,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'tower_1',
                type: 'tower',
                edges: [],
                anchor: {
                    x: 0.75234,
                    y: 0.26845,
                },
            },
        ],
    },
    {
        id: 'towersAndThieves_005',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_E.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 2 },
        edges: {
            north: 'city',
            east: 'city',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.28828,
                    y: 0.35751,
                },
                attributes: [
                    {
                        type: 'coatOfArms',
                    },
                ],
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-south', 'east-north'],
                anchor: {
                    x: 0.94453,
                    y: 0.57001,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-west', 'south-east'],
                anchor: {
                    x: 0.60703,
                    y: 0.74345,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'towersAndThieves_006',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_F.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 2 },
        edges: {
            north: 'road',
            east: 'city',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['west-north', 'west-south', 'east-north', 'east-south'],
                anchor: {
                    x: 0.3039,
                    y: 0.49345,
                },
                attributes: [
                    {
                        type: 'coatOfArms',
                    },
                ],
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west'],
                anchor: {
                    x: 0.30078,
                    y: 0.13095,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east'],
                anchor: {
                    x: 0.65078,
                    y: 0.14189,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.32578,
                    y: 0.93095,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.69765,
                    y: 0.93251,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north'],
                anchor: {
                    x: 0.4789,
                    y: 0.14814,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.49921,
                    y: 0.9247,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'towersAndThieves_007',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_G.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 3 },
        edges: {
            north: 'road',
            east: 'road',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north', 'north-west'],
                anchor: {
                    x: 0.16796,
                    y: 0.1747,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'east-north', 'north-east', 'west-south'],
                anchor: {
                    x: 0.48828,
                    y: 0.51533,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.80234,
                    y: 0.90595,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'north'],
                anchor: {
                    x: 0.14921,
                    y: 0.4372,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.78515,
                    y: 0.60439,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'towersAndThieves_008',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_H.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 6 },
        edges: {
            north: 'road',
            east: 'road',
            south: 'field',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north', 'north-west'],
                anchor: {
                    x: 0.18359,
                    y: 0.22314,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-north', 'north-east'],
                anchor: {
                    x: 0.7789,
                    y: 0.26533,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-south', 'south-west', 'south-east', 'east-south'],
                anchor: {
                    x: 0.35546,
                    y: 0.84189,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.48046,
                    y: 0.48095,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north'],
                anchor: {
                    x: 0.54453,
                    y: 0.1247,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.82578,
                    y: 0.60126,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.13828,
                    y: 0.51689,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'towersAndThieves_009',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_I.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 4 },
        edges: {
            north: 'city',
            east: 'field',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.51328,
                    y: 0.15595,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'west-north',
                    'west-south',
                    'south-west',
                    'south-east',
                    'east-south',
                    'east-north',
                ],
                anchor: {
                    x: 0.3539,
                    y: 0.70439,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'towersAndThieves_010',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_J.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 3 },
        edges: {
            north: 'city',
            east: 'field',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.52265,
                    y: 0.12001,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.09921,
                    y: 0.51376,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-west', 'south-east', 'east-south', 'east-north'],
                anchor: {
                    x: 0.59296,
                    y: 0.69189,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'towersAndThieves_011',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_K.jpeg',
        category: 'tower',
        edges: {
            north: 'city',
            east: 'field',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.48671,
                    y: 0.12158,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-south', 'south-west'],
                anchor: {
                    x: 0.1914,
                    y: 0.83876,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-north', 'south-east', 'east-south', 'east-north'],
                anchor: {
                    x: 0.74921,
                    y: 0.77001,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.35234,
                    y: 0.60126,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'tower_1',
                type: 'tower',
                edges: [],
                anchor: {
                    x: 0.73828,
                    y: 0.4122,
                },
            },
        ],
    },
    {
        id: 'towersAndThieves_012',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_L.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 3 },
        edges: {
            north: 'city',
            east: 'road',
            south: 'field',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.42578,
                    y: 0.14345,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.11484,
                    y: 0.31845,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.87265,
                    y: 0.28876,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-south', 'south-west', 'south-east', 'east-south'],
                anchor: {
                    x: 0.54296,
                    y: 0.71376,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'east'],
                anchor: {
                    x: 0.45234,
                    y: 0.34814,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'towersAndThieves_013',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_M.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 5 },
        edges: {
            north: 'city',
            east: 'road',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.31015,
                    y: 0.43408,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.91484,
                    y: 0.27001,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south'],
                anchor: {
                    x: 0.9039,
                    y: 0.65751,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'south-east'],
                anchor: {
                    x: 0.52265,
                    y: 0.9247,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.89609,
                    y: 0.48095,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'towersAndThieves_014',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_N.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 4 },
        edges: {
            north: 'city',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.53359,
                    y: 0.21064,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east'],
                anchor: {
                    x: 0.76796,
                    y: 0.70283,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.16171,
                    y: 0.65439,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.43046,
                    y: 0.70595,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'towersAndThieves_015',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_O.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 7 },
        edges: {
            north: 'city',
            east: 'field',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.38203,
                    y: 0.32001,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.95078,
                    y: 0.4372,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.67578,
                    y: 0.89033,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.27109,
                    y: 0.87001,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.49296,
                    y: 0.87314,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'towersAndThieves_016',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_P.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 5 },
        edges: {
            north: 'field',
            east: 'field',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'west-north',
                    'north-west',
                    'north-east',
                    'east-north',
                    'east-south',
                    'south-east',
                ],
                anchor: {
                    x: 0.60234,
                    y: 0.29501,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-south', 'south-west'],
                anchor: {
                    x: 0.24921,
                    y: 0.77939,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.3414,
                    y: 0.5747,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'towersAndThieves_017',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_Q.jpeg',
        category: 'regular',
        effect: { type: 'thief', watchmanPoints: 4 },
        edges: {
            north: 'city',
            east: 'field',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-east', 'north-west', 'west-north', 'west-south'],
                anchor: {
                    x: 0.23984,
                    y: 0.25595,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west'],
                anchor: {
                    x: 0.60234,
                    y: 0.81689,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'towersAndThieves_018',
        image: '/towersAndThieves/Towers_And_Thieves_C31_Tile_R.jpeg',
        category: 'river',
        edges: {
            north: 'city',
            east: 'river',
            south: 'river',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.43984,
                    y: 0.09501,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'west-north',
                    'west-south',
                    'south-west',
                    'south-east',
                    'east-south',
                    'east-north',
                ],
                anchor: {
                    x: 0.13359,
                    y: 0.67314,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.88359,
                    y: 0.50908,
                },
            },
            {
                id: 'tower_1',
                type: 'tower',
                edges: [],
                anchor: {
                    x: 0.36953,
                    y: 0.36376,
                },
            },
        ],
    },
];
