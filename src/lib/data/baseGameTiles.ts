import type { TileDefinition } from '#lib/types/tiles.ts';

export const baseGameTiles: TileDefinition[] = [
    {
        id: 'baseGame_001',
        image: '/baseGame/Base_Game_C3_Tile_D.jpeg',
        category: 'start',
        role: 'start',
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
                    x: 0.52265,
                    y: 0.0747,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-north'],
                anchor: {
                    x: 0.31484,
                    y: 0.35595,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'east-south'],
                anchor: {
                    x: 0.52109,
                    y: 0.7872,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.46328,
                    y: 0.50126,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_002',
        image: '/baseGame/Base_Game_C3_Tile_D.jpeg',
        category: 'regular',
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
                    x: 0.50546,
                    y: 0.10126,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-north'],
                anchor: {
                    x: 0.25234,
                    y: 0.35126,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'east-south'],
                anchor: {
                    x: 0.47578,
                    y: 0.7747,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.33828,
                    y: 0.54189,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_003',
        image: '/baseGame/Base_Game_C3_Tile_D.jpeg',
        category: 'regular',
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
                    x: 0.48671,
                    y: 0.12626,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-north'],
                anchor: {
                    x: 0.21796,
                    y: 0.33876,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'east-south'],
                anchor: {
                    x: 0.40859,
                    y: 0.79501,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.4039,
                    y: 0.5247,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_004',
        image: '/baseGame/Base_Game_C3_Tile_D.jpeg',
        category: 'regular',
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
                    x: 0.50703,
                    y: 0.12626,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-north'],
                anchor: {
                    x: 0.22421,
                    y: 0.35908,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'east-south'],
                anchor: {
                    x: 0.47578,
                    y: 0.77001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.43359,
                    y: 0.51689,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_005',
        image: '/baseGame/Base_Game_C3_Tile_E.jpeg',
        category: 'regular',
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
                    x: 0.51953,
                    y: 0.20751,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.52421,
                    y: 0.73251,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_006',
        image: '/baseGame/Base_Game_C3_Tile_E.jpeg',
        category: 'regular',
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
                    x: 0.49296,
                    y: 0.24345,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.52734,
                    y: 0.74033,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_007',
        image: '/baseGame/Base_Game_C3_Tile_E.jpeg',
        category: 'regular',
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
                    x: 0.4914,
                    y: 0.23564,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.54765,
                    y: 0.71845,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_008',
        image: '/baseGame/Base_Game_C3_Tile_E.jpeg',
        category: 'regular',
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
                    x: 0.47265,
                    y: 0.22001,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.50703,
                    y: 0.7247,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_009',
        image: '/baseGame/Base_Game_C3_Tile_E.jpeg',
        category: 'regular',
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
                    x: 0.48984,
                    y: 0.22783,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.56796,
                    y: 0.72939,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_010',
        image: '/baseGame/Base_Game_C3_Tile_F.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'city',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                anchor: {
                    x: 0.45234,
                    y: 0.54658,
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.45234,
                    y: 0.16845,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.4789,
                    y: 0.91845,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_011',
        image: '/baseGame/Base_Game_C3_Tile_F.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'city',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                anchor: {
                    x: 0.43828,
                    y: 0.56689,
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.49765,
                    y: 0.17158,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.46328,
                    y: 0.90439,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_012',
        image: '/baseGame/Base_Game_C3_Tile_G.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'city',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                anchor: {
                    x: 0.4289,
                    y: 0.54658,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.46796,
                    y: 0.16064,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.45859,
                    y: 0.91064,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_013',
        image: '/baseGame/Base_Game_C3_Tile_H.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'field',
            south: 'city',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.47421,
                    y: 0.93095,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.44296,
                    y: 0.13876,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                anchor: {
                    x: 0.37734,
                    y: 0.54658,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'baseGame_014',
        image: '/baseGame/Base_Game_C3_Tile_H.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'field',
            south: 'city',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.46953,
                    y: 0.93408,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.45078,
                    y: 0.15751,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                anchor: {
                    x: 0.31328,
                    y: 0.54345,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'baseGame_015',
        image: '/baseGame/Base_Game_C3_Tile_H.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'field',
            south: 'city',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.42421,
                    y: 0.91376,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.40078,
                    y: 0.17626,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                anchor: {
                    x: 0.38984,
                    y: 0.5372,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'baseGame_016',
        image: '/baseGame/Base_Game_C3_Tile_I.jpeg',
        category: 'regular',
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
                    x: 0.50703,
                    y: 0.09189,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.1039,
                    y: 0.5247,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'south-west', 'east-south'],
                anchor: {
                    x: 0.65859,
                    y: 0.72626,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'baseGame_017',
        image: '/baseGame/Base_Game_C3_Tile_I.jpeg',
        category: 'regular',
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
                    x: 0.47578,
                    y: 0.10283,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.12421,
                    y: 0.49033,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'south-west', 'east-south'],
                anchor: {
                    x: 0.61171,
                    y: 0.6247,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'baseGame_018',
        image: '/baseGame/Base_Game_C3_Tile_J.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.4414,
                    y: 0.14189,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.24765,
                    y: 0.56064,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.81015,
                    y: 0.83408,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.51953,
                    y: 0.64189,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_019',
        image: '/baseGame/Base_Game_C3_Tile_J.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.43203,
                    y: 0.14033,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.21484,
                    y: 0.47626,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.77578,
                    y: 0.85751,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.51484,
                    y: 0.6747,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_020',
        image: '/baseGame/Base_Game_C3_Tile_J.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.45234,
                    y: 0.15283,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.24765,
                    y: 0.50439,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.78203,
                    y: 0.81064,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.51015,
                    y: 0.65751,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_021',
        image: '/baseGame/Base_Game_C3_Tile_K.jpeg',
        category: 'regular',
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
                    x: 0.5414,
                    y: 0.17314,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'west-north', 'east-south'],
                anchor: {
                    x: 0.81953,
                    y: 0.59814,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.21796,
                    y: 0.74189,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.50078,
                    y: 0.50595,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_022',
        image: '/baseGame/Base_Game_C3_Tile_K.jpeg',
        category: 'regular',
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
                    x: 0.55703,
                    y: 0.18564,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'west-north', 'east-south'],
                anchor: {
                    x: 0.80859,
                    y: 0.54658,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.24765,
                    y: 0.76689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.43828,
                    y: 0.48408,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_023',
        image: '/baseGame/Base_Game_C3_Tile_K.jpeg',
        category: 'regular',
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
                    x: 0.52734,
                    y: 0.1372,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'west-north', 'east-south'],
                anchor: {
                    x: 0.83203,
                    y: 0.6372,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.22734,
                    y: 0.79658,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.47734,
                    y: 0.50283,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_024',
        image: '/baseGame/Base_Game_C3_Tile_L.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.48828,
                    y: 0.1497,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-north'],
                anchor: {
                    x: 0.16015,
                    y: 0.32626,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.16328,
                    y: 0.87783,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.82578,
                    y: 0.83251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.86484,
                    y: 0.5122,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.52578,
                    y: 0.87001,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.18515,
                    y: 0.54501,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'baseGame_025',
        image: '/baseGame/Base_Game_C3_Tile_L.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.49453,
                    y: 0.12783,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-north'],
                anchor: {
                    x: 0.20078,
                    y: 0.32626,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.19609,
                    y: 0.86689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.85546,
                    y: 0.83251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.8789,
                    y: 0.50751,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.52578,
                    y: 0.87314,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.18515,
                    y: 0.53251,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'baseGame_026',
        image: '/baseGame/Base_Game_C3_Tile_L.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.48359,
                    y: 0.11376,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-north'],
                anchor: {
                    x: 0.16171,
                    y: 0.31064,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.81328,
                    y: 0.84345,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.20546,
                    y: 0.80751,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.88515,
                    y: 0.52158,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.53046,
                    y: 0.87939,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.12734,
                    y: 0.53095,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'baseGame_027',
        image: '/baseGame/Base_Game_C3_Tile_M.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'city',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                anchor: {
                    x: 0.58359,
                    y: 0.21689,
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
                edges: ['south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.29296,
                    y: 0.69345,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_028',
        image: '/baseGame/Base_Game_C3_Tile_M.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'city',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                anchor: {
                    x: 0.54765,
                    y: 0.20439,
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
                edges: ['south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.26015,
                    y: 0.69033,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_029',
        image: '/baseGame/Base_Game_C3_Tile_N.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'city',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                anchor: {
                    x: 0.68671,
                    y: 0.25908,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.27578,
                    y: 0.73408,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_030',
        image: '/baseGame/Base_Game_C3_Tile_N.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'city',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                anchor: {
                    x: 0.65234,
                    y: 0.2622,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.22265,
                    y: 0.72939,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_031',
        image: '/baseGame/Base_Game_C3_Tile_N.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'city',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                anchor: {
                    x: 0.69453,
                    y: 0.25283,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.2414,
                    y: 0.78876,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_032',
        image: '/baseGame/Base_Game_C3_Tile_O.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                anchor: {
                    x: 0.35546,
                    y: 0.2872,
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
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.29296,
                    y: 0.85439,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.86171,
                    y: 0.76689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.65546,
                    y: 0.71533,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_033',
        image: '/baseGame/Base_Game_C3_Tile_O.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                anchor: {
                    x: 0.3164,
                    y: 0.2872,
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
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.2664,
                    y: 0.8872,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.8164,
                    y: 0.85908,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.70859,
                    y: 0.6372,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_034',
        image: '/baseGame/Base_Game_C3_Tile_P.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                anchor: {
                    x: 0.2789,
                    y: 0.28251,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.24609,
                    y: 0.88251,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.78046,
                    y: 0.8622,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.68984,
                    y: 0.6747,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_035',
        image: '/baseGame/Base_Game_C3_Tile_P.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                anchor: {
                    x: 0.26015,
                    y: 0.27158,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.2789,
                    y: 0.84033,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.81171,
                    y: 0.82001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.63828,
                    y: 0.72314,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_036',
        image: '/baseGame/Base_Game_C3_Tile_P.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                anchor: {
                    x: 0.29296,
                    y: 0.27158,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.28359,
                    y: 0.86845,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.81484,
                    y: 0.84658,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.7164,
                    y: 0.64345,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_037',
        image: '/baseGame/Base_Game_C3_Tile_Q.jpeg',
        category: 'regular',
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
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.44609,
                    y: 0.3622,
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
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.4914,
                    y: 0.85283,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_038',
        image: '/baseGame/Base_Game_C3_Tile_R.jpeg',
        category: 'regular',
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
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.46328,
                    y: 0.37001,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.46015,
                    y: 0.87939,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_039',
        image: '/baseGame/Base_Game_C3_Tile_R.jpeg',
        category: 'regular',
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
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.50078,
                    y: 0.36064,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.47734,
                    y: 0.8622,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_040',
        image: '/baseGame/Base_Game_C3_Tile_R.jpeg',
        category: 'regular',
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
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.45703,
                    y: 0.33095,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.4664,
                    y: 0.8497,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'baseGame_041',
        image: '/baseGame/Base_Game_C3_Tile_S.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.49765,
                    y: 0.34814,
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
                edges: ['south-east'],
                anchor: {
                    x: 0.67578,
                    y: 0.88251,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.28203,
                    y: 0.88876,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.49296,
                    y: 0.8122,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_042',
        image: '/baseGame/Base_Game_C3_Tile_S.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.52578,
                    y: 0.37626,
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
                edges: ['south-east'],
                anchor: {
                    x: 0.69296,
                    y: 0.87939,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.29453,
                    y: 0.86689,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.5039,
                    y: 0.87158,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_043',
        image: '/baseGame/Base_Game_C3_Tile_T.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.49609,
                    y: 0.36689,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.68828,
                    y: 0.87626,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.29921,
                    y: 0.89345,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.50859,
                    y: 0.85126,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_044',
        image: '/baseGame/Base_Game_C3_Tile_U.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.19921,
                    y: 0.52001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.76953,
                    y: 0.43408,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.42109,
                    y: 0.55595,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_045',
        image: '/baseGame/Base_Game_C3_Tile_U.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.20234,
                    y: 0.53564,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.70703,
                    y: 0.41376,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.43046,
                    y: 0.48251,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_046',
        image: '/baseGame/Base_Game_C3_Tile_U.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.16328,
                    y: 0.52626,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.73671,
                    y: 0.59814,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.41171,
                    y: 0.53095,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_047',
        image: '/baseGame/Base_Game_C3_Tile_U.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.17578,
                    y: 0.51845,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.74453,
                    y: 0.51689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.4289,
                    y: 0.47626,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_048',
        image: '/baseGame/Base_Game_C3_Tile_U.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.17734,
                    y: 0.55439,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.73046,
                    y: 0.5372,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.4164,
                    y: 0.50595,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_049',
        image: '/baseGame/Base_Game_C3_Tile_U.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.20546,
                    y: 0.54189,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.78203,
                    y: 0.42314,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.43515,
                    y: 0.49501,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_050',
        image: '/baseGame/Base_Game_C3_Tile_U.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.16484,
                    y: 0.51376,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.77109,
                    y: 0.38564,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.44296,
                    y: 0.43408,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_051',
        image: '/baseGame/Base_Game_C3_Tile_U.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.1914,
                    y: 0.52939,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.78671,
                    y: 0.45439,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.42734,
                    y: 0.47626,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_052',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.61171,
                    y: 0.3247,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.22109,
                    y: 0.82314,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.41015,
                    y: 0.63408,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_053',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.65859,
                    y: 0.35126,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.21328,
                    y: 0.78251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.4289,
                    y: 0.67314,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_054',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.64453,
                    y: 0.34033,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.17265,
                    y: 0.79501,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.41328,
                    y: 0.64658,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_055',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.69609,
                    y: 0.42626,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.20546,
                    y: 0.83251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.43046,
                    y: 0.6622,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_056',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.67109,
                    y: 0.41689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.18828,
                    y: 0.82626,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.43828,
                    y: 0.68876,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_057',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.63359,
                    y: 0.34658,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.18984,
                    y: 0.81689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.39921,
                    y: 0.64189,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_058',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.61484,
                    y: 0.32626,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.18515,
                    y: 0.79814,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.34765,
                    y: 0.5122,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_059',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.62109,
                    y: 0.38408,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.18984,
                    y: 0.77001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.28671,
                    y: 0.47939,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_060',
        image: '/baseGame/Base_Game_C3_Tile_V.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.68984,
                    y: 0.34345,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.21328,
                    y: 0.77939,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.42109,
                    y: 0.64658,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_061',
        image: '/baseGame/Base_Game_C3_Tile_W.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'road',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east', 'east-north', 'west-north'],
                anchor: {
                    x: 0.21171,
                    y: 0.19033,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.77421,
                    y: 0.8372,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.15859,
                    y: 0.77158,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.13984,
                    y: 0.47314,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.83359,
                    y: 0.51845,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.41015,
                    y: 0.81533,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'baseGame_062',
        image: '/baseGame/Base_Game_C3_Tile_W.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'road',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east', 'east-north', 'west-north'],
                anchor: {
                    x: 0.25078,
                    y: 0.20439,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.81328,
                    y: 0.84658,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.17109,
                    y: 0.84189,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.1289,
                    y: 0.47939,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.83671,
                    y: 0.51689,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.38984,
                    y: 0.80126,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'baseGame_063',
        image: '/baseGame/Base_Game_C3_Tile_W.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'road',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east', 'east-north', 'west-north'],
                anchor: {
                    x: 0.20546,
                    y: 0.19033,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.80546,
                    y: 0.83251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.15234,
                    y: 0.8497,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.13984,
                    y: 0.47001,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.83828,
                    y: 0.51533,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.39921,
                    y: 0.79345,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'baseGame_064',
        image: '/baseGame/Base_Game_C3_Tile_W.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'road',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east', 'east-north', 'west-north'],
                anchor: {
                    x: 0.21328,
                    y: 0.17314,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.79609,
                    y: 0.8247,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.1414,
                    y: 0.84814,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.13984,
                    y: 0.4622,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.84921,
                    y: 0.52001,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.40546,
                    y: 0.81376,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'baseGame_065',
        image: '/baseGame/Base_Game_C3_Tile_X.jpeg',
        category: 'regular',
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
                edges: ['north-east', 'east-north'],
                anchor: {
                    x: 0.78828,
                    y: 0.20126,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.79296,
                    y: 0.84814,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.21015,
                    y: 0.77939,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.19453,
                    y: 0.22783,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north'],
                anchor: {
                    x: 0.55078,
                    y: 0.22314,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3', 'road_4'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.85546,
                    y: 0.47783,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3', 'road_4'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.45859,
                    y: 0.8247,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2', 'road_4'],
            },
            {
                id: 'road_4',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.13515,
                    y: 0.51845,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2', 'road_3'],
            },
        ],
    },
    {
        id: 'baseGame_066',
        image: '/baseGame/Base_Game_C3_Tile_A.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.75234,
                    y: 0.2122,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.47109,
                    y: 0.4622,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.63515,
                    y: 0.86533,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_067',
        image: '/baseGame/Base_Game_C3_Tile_A.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'field',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.77578,
                    y: 0.19814,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.43984,
                    y: 0.45126,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.66328,
                    y: 0.85283,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'baseGame_068',
        image: '/baseGame/Base_Game_C3_Tile_B.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'field',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.72421,
                    y: 0.23564,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.43203,
                    y: 0.52001,
                },
            },
        ],
    },
    {
        id: 'baseGame_069',
        image: '/baseGame/Base_Game_C3_Tile_B.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'field',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.7289,
                    y: 0.22158,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.4414,
                    y: 0.55439,
                },
            },
        ],
    },
    {
        id: 'baseGame_070',
        image: '/baseGame/Base_Game_C3_Tile_B.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'field',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.74921,
                    y: 0.24814,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.43203,
                    y: 0.54189,
                },
            },
        ],
    },
    {
        id: 'baseGame_071',
        image: '/baseGame/Base_Game_C3_Tile_B.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'field',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.7539,
                    y: 0.22939,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.44921,
                    y: 0.53876,
                },
            },
        ],
    },
    {
        id: 'baseGame_072',
        image: '/baseGame/Base_Game_C3_Tile_C.jpeg',
        category: 'regular',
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
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.42734,
                    y: 0.54501,
                },
                attributes: [
                    {
                        type: 'coatOfArms',
                    },
                ],
            },
        ],
    },
];
