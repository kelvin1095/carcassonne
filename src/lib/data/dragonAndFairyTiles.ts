import type { TileDefinition } from '#lib/types/tiles.ts';

export const dragonAndFairyTiles: TileDefinition[] = [
    {
        id: 'dragonAndFairy_001',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_C.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.34453,
                    y: 0.2497,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.3164,
                    y: 0.86064,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.79609,
                    y: 0.84345,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.69765,
                    y: 0.69033,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_002',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_D.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                    'west-south',
                    'west-north',
                    'north-west',
                    'north-east',
                    'east-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.48828,
                    y: 0.32158,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.51015,
                    y: 0.85908,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'dragonAndFairy_003',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_E.jpeg',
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
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.42265,
                    y: 0.32939,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.95234,
                    y: 0.4372,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.5039,
                    y: 0.92158,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'dragonAndFairy_004',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_F.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'field',
            south: 'city',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.19609,
                    y: 0.23876,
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
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.61328,
                    y: 0.84501,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.93046,
                    y: 0.44033,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.47734,
                    y: 0.48251,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'dragonAndFairy_005',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_G.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                    x: 0.59296,
                    y: 0.3497,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.16015,
                    y: 0.80439,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.36796,
                    y: 0.57783,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_006',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_H.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                edges: ['west-north', 'north-west', 'north-east', 'east-north'],
                anchor: {
                    x: 0.23359,
                    y: 0.2372,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.7664,
                    y: 0.87783,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.17578,
                    y: 0.84033,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.87265,
                    y: 0.48408,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.46796,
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
                    x: 0.1414,
                    y: 0.52158,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'dragonAndFairy_007',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_I.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                    x: 0.49609,
                    y: 0.10595,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'east-north',
                    'east-south',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                ],
                anchor: {
                    x: 0.62734,
                    y: 0.67314,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'dragonAndFairy_008',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_J.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.29296,
                    y: 0.27626,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west'],
                anchor: {
                    x: 0.73828,
                    y: 0.67001,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'dragonAndFairy_009',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_K.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                    x: 0.52109,
                    y: 0.13251,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'west-north'],
                anchor: {
                    x: 0.70234,
                    y: 0.5747,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.16953,
                    y: 0.85283,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.40546,
                    y: 0.61064,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_010',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_L.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                    y: 0.13408,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.19453,
                    y: 0.77314,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.77421,
                    y: 0.84814,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.62109,
                    y: 0.5747,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_011',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_M.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                edges: ['west-south', 'west-north', 'east-north', 'east-south'],
                anchor: {
                    x: 0.40546,
                    y: 0.53251,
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
                    x: 0.41328,
                    y: 0.14189,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.4664,
                    y: 0.90283,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'dragonAndFairy_012',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_N.jpeg',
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
                    'west-south',
                    'west-north',
                    'north-west',
                    'north-east',
                    'east-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.24921,
                    y: 0.15908,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.68515,
                    y: 0.90283,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.47578,
                    y: 0.58876,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_013',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_O.jpeg',
        category: 'regular',
        effect: 'dragon',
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
                edges: ['west-north', 'north-west', 'north-east', 'east-north'],
                anchor: {
                    x: 0.24921,
                    y: 0.19658,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.84765,
                    y: 0.87314,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.17421,
                    y: 0.87939,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.88671,
                    y: 0.51376,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.51015,
                    y: 0.91845,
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
                    y: 0.5872,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.51796,
                    y: 0.59033,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_014',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_P.jpeg',
        category: 'regular',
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
                edges: ['west-south', 'west-north', 'east-north', 'east-south'],
                anchor: {
                    x: 0.3289,
                    y: 0.44189,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.66484,
                    y: 0.08095,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.26796,
                    y: 0.9122,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.49921,
                    y: 0.0372,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_015',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_Q.jpeg',
        category: 'regular',
        effect: 'magicPortal',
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
                edges: ['west-north', 'north-west', 'north-east', 'east-north'],
                anchor: {
                    x: 0.32578,
                    y: 0.22783,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.77109,
                    y: 0.8122,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.14609,
                    y: 0.8372,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.85859,
                    y: 0.49189,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.47578,
                    y: 0.88564,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.11015,
                    y: 0.51376,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'dragonAndFairy_016',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_R.jpeg',
        category: 'regular',
        effect: 'magicPortal',
        edges: {
            north: 'city',
            east: 'city',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.37421,
                    y: 0.8872,
                },
                adjacentCityIds: ['city_1'],
            },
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
                    x: 0.45546,
                    y: 0.31064,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_017',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_S.jpeg',
        category: 'regular',
        effect: 'magicPortal',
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
                    x: 0.46484,
                    y: 0.10283,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'west-north'],
                anchor: {
                    x: 0.72421,
                    y: 0.6247,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.1789,
                    y: 0.78408,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'west'],
                anchor: {
                    x: 0.31328,
                    y: 0.55126,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_018',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_T.jpeg',
        category: 'regular',
        effect: 'magicPortal',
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
                    x: 0.45078,
                    y: 0.15283,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.19609,
                    y: 0.67939,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.80078,
                    y: 0.81689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.50859,
                    y: 0.68251,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_019',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_U.jpeg',
        category: 'regular',
        effect: 'magicPortal',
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
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.28671,
                    y: 0.24033,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.27734,
                    y: 0.86845,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.7664,
                    y: 0.8872,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.73203,
                    y: 0.62158,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_020',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_V.jpeg',
        category: 'regular',
        effect: 'magicPortal',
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
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.13203,
                    y: 0.17314,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-west', 'west-south'],
                anchor: {
                    x: 0.42109,
                    y: 0.55439,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.79765,
                    y: 0.87158,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.66796,
                    y: 0.72314,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['north', 'west'],
                anchor: {
                    x: 0.21484,
                    y: 0.36533,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'dragonAndFairy_021',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_W.jpeg',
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
                    'east-south',
                    'south-east',
                    'west-north',
                ],
                anchor: {
                    x: 0.2539,
                    y: 0.22001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.16796,
                    y: 0.81689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'west'],
                anchor: {
                    x: 0.26484,
                    y: 0.67783,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'dragonHoard_1',
                type: 'dragonHoard',
                edges: [],
                anchor: {
                    x: 0.61796,
                    y: 0.43564,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_022',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_X.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'field',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west'],
                anchor: {
                    x: 0.40078,
                    y: 0.86376,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.48984,
                    y: 0.11064,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'west-south'],
                anchor: {
                    x: 0.11015,
                    y: 0.49501,
                },
            },
            {
                id: 'dragonHoard_1',
                type: 'dragonHoard',
                edges: [],
                anchor: {
                    x: 0.59921,
                    y: 0.58095,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_023',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_Y.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'field',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'east-north',
                    'east-south',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                ],
                anchor: {
                    x: 0.19921,
                    y: 0.51845,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.54296,
                    y: 0.16064,
                },
            },
            {
                id: 'dragonHoard_1',
                type: 'dragonHoard',
                edges: [],
                anchor: {
                    x: 0.62265,
                    y: 0.67001,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_024',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_Z.jpeg',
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
                    'east-south',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                ],
                anchor: {
                    x: 0.82734,
                    y: 0.51376,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.55546,
                    y: 0.87939,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'dragonHoard_1',
                type: 'dragonHoard',
                edges: [],
                anchor: {
                    x: 0.36328,
                    y: 0.45908,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_025',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_1.jpeg',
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
                    'east-south',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                ],
                anchor: {
                    x: 0.78046,
                    y: 0.42783,
                },
                adjacentCityIds: [],
            },
            {
                id: 'dragonHoard_1',
                type: 'dragonHoard',
                edges: [],
                anchor: {
                    x: 0.35859,
                    y: 0.50908,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_026',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_2.jpeg',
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
                    x: 0.14453125,
                    y: 0.22001953125,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'east-south', 'south-east'],
                anchor: {
                    x: 0.75703125,
                    y: 0.79970703125,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'north'],
                anchor: {
                    x: 0.19921875,
                    y: 0.50283203125,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'dragonHoard_1',
                type: 'dragonHoard',
                edges: [],
                anchor: {
                    x: 0.62890625,
                    y: 0.46845703125,
                },
            },
        ],
    },
    {
        id: 'dragonAndFairy_027',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_A.jpeg',
        category: 'river',
        role: 'riverStart',
        width: 2,
        height: 1,
        segments: [
            {
                x: 0,
                y: 0,
                edges: {
                    north: 'city',
                    east: 'river',
                    south: 'river',
                    west: 'city',
                },
                features: [
                    {
                        id: 'field_1',
                        type: 'field',
                        edges: ['east-north', 'south-west'],
                        anchor: {
                            x: 0.12109375,
                            y: 0.8681640625,
                        },
                        adjacentCityIds: ['city_1'],
                    },
                    {
                        id: 'field_2',
                        type: 'field',
                        edges: ['east-south', 'south-east'],
                        anchor: {
                            x: 0.37109375,
                            y: 0.8431640625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'city_1',
                        type: 'city',
                        edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                        anchor: {
                            x: 0.12578125,
                            y: 0.2837890625,
                        },
                    },
                    {
                        id: 'river_1',
                        type: 'river',
                        edges: ['east', 'south'],
                        anchor: {
                            x: 0.27734375,
                            y: 0.7025390625,
                        },
                    },
                ],
            },
            {
                x: 1,
                y: 0,
                edges: {
                    north: 'river',
                    east: 'field',
                    south: 'field',
                    west: 'river',
                },
                features: [
                    {
                        id: 'field_3',
                        type: 'field',
                        edges: ['north-west', 'west-north'],
                        anchor: {
                            x: 0.63671875,
                            y: 0.1525390625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'field_4',
                        type: 'field',
                        edges: [
                            'north-east',
                            'east-north',
                            'east-south',
                            'south-east',
                            'south-west',
                            'west-south',
                        ],
                        anchor: {
                            x: 0.91953125,
                            y: 0.4712890625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'river_2',
                        type: 'river',
                        edges: ['west', 'north'],
                        anchor: {
                            x: 0.74765625,
                            y: 0.3525390625,
                        },
                    },
                    {
                        id: 'monastery_1',
                        type: 'monastery',
                        edges: [],
                        anchor: {
                            x: 0.80078125,
                            y: 0.7150390625,
                        },
                    },
                ],
            },
        ],
    },
    {
        id: 'dragonAndFairy_028a',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_B_Front.jpeg',
        category: 'river',
        role: 'riverEnd',
        width: 1,
        height: 2,
        segments: [
            {
                x: 0,
                y: 0,
                edges: {
                    north: 'field',
                    east: 'field',
                    south: 'river',
                    west: 'river',
                },
                features: [
                    {
                        id: 'field_1',
                        type: 'field',
                        edges: [
                            'north-west',
                            'north-east',
                            'east-north',
                            'east-south',
                            'south-east',
                            'west-north',
                        ],
                        anchor: {
                            x: 0.68671875,
                            y: 0.133447265625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'field_2',
                        type: 'field',
                        edges: ['south-west', 'west-south'],
                        anchor: {
                            x: 0.14765625,
                            y: 0.360009765625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'river_1',
                        type: 'river',
                        edges: ['west', 'south'],
                        anchor: {
                            x: 0.35234375,
                            y: 0.225634765625,
                        },
                    },
                ],
            },
            {
                x: 0,
                y: 1,
                edges: {
                    north: 'river',
                    east: 'field',
                    south: 'field',
                    west: 'field',
                },
                features: [
                    {
                        id: 'field_3',
                        type: 'field',
                        edges: [
                            'north-west',
                            'north-east',
                            'east-north',
                            'east-south',
                            'south-east',
                            'south-west',
                            'west-south',
                            'west-north',
                        ],
                        anchor: {
                            x: 0.80390625,
                            y: 0.935009765625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'river_2',
                        type: 'river',
                        edges: ['north'],
                        anchor: {
                            x: 0.50859375,
                            y: 0.620947265625,
                        },
                    },
                    {
                        id: 'dragonHoard_1',
                        type: 'dragonHoard',
                        edges: [],
                        anchor: {
                            x: 0.30078125,
                            y: 0.792041015625,
                        },
                    },
                ],
            },
        ],
    },
    {
        id: 'dragonAndFairy_028b',
        image: '/dragonAndFairy/Dragon_And_Fairy_C31_Tile_B_Back.jpeg',
        category: 'river',
        role: 'riverEnd',
        width: 1,
        height: 2,
        segments: [
            {
                x: 0,
                y: 0,
                edges: {
                    north: 'field',
                    east: 'river',
                    south: 'river',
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
                            'south-west',
                            'west-south',
                            'west-north',
                        ],
                        anchor: {
                            x: 0.25390625,
                            y: 0.120947265625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'field_2',
                        type: 'field',
                        edges: ['east-south', 'south-east'],
                        anchor: {
                            x: 0.71796875,
                            y: 0.335791015625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'river_1',
                        type: 'river',
                        edges: ['east', 'south'],
                        anchor: {
                            x: 0.36171875,
                            y: 0.326416015625,
                        },
                    },
                ],
            },
            {
                x: 0,
                y: 1,
                edges: {
                    north: 'river',
                    east: 'field',
                    south: 'field',
                    west: 'field',
                },
                features: [
                    {
                        id: 'field_3',
                        type: 'field',
                        edges: [
                            'north-west',
                            'north-east',
                            'east-north',
                            'east-south',
                            'south-east',
                            'south-west',
                            'west-south',
                            'west-north',
                        ],
                        anchor: {
                            x: 0.15390625,
                            y: 0.917041015625,
                        },
                        adjacentCityIds: [],
                    },
                    {
                        id: 'river_2',
                        type: 'river',
                        edges: ['north'],
                        anchor: {
                            x: 0.49453125,
                            y: 0.652978515625,
                        },
                    },
                    {
                        id: 'dragonHoard_1',
                        type: 'dragonHoard',
                        edges: [],
                        anchor: {
                            x: 0.66484,
                            y: 0.82172,
                        },
                    },
                ],
            },
        ],
    },
];
