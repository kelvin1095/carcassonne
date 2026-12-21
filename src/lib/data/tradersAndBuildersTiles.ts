import type { TileDefinition } from '#lib/types/tiles.ts';

export const tradersAndBuildersTiles: TileDefinition[] = [
    {
        id: 'tradersAndBuilders_001',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_A.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'road',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.58984,
                    y: 0.16376,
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
                    x: 0.24765,
                    y: 0.61064,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.75859,
                    y: 0.71845,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_002',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_B.jpeg',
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
                    x: 0.77734,
                    y: 0.2622,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.73828,
                    y: 0.81376,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.16171,
                    y: 0.82626,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.20078,
                    y: 0.20751,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.18515,
                    y: 0.46376,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.56796,
                    y: 0.23095,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_003',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_C.jpeg',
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
                    x: 0.40234,
                    y: 0.10283,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.75546,
                    y: 0.80751,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.14453,
                    y: 0.74345,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.14921,
                    y: 0.34345,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'west'],
                anchor: {
                    x: 0.13203,
                    y: 0.48095,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.35546,
                    y: 0.69658,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_004',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_D.jpeg',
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
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                attributes: [
                    {
                        type: 'wheat',
                    },
                ],
                anchor: {
                    x: 0.75703,
                    y: 0.39189,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.09609,
                    y: 0.47158,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.64453,
                    y: 0.90751,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.27421,
                    y: 0.78876,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.48671,
                    y: 0.73251,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_005',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_E.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'city',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                attributes: [
                    {
                        type: 'wheat',
                    },
                ],
                anchor: {
                    x: 0.50703,
                    y: 0.45908,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.50234,
                    y: 0.0872,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.68984,
                    y: 0.8872,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.3289,
                    y: 0.87939,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.51171,
                    y: 0.86533,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_006',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_F.jpeg',
        category: 'regular',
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
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                attributes: [
                    {
                        type: 'wheat',
                    },
                ],
                anchor: {
                    x: 0.2789,
                    y: 0.2997,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.83828,
                    y: 0.52314,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.31484,
                    y: 0.89501,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.57578,
                    y: 0.84814,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_007',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_G.jpeg',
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
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                attributes: [
                    {
                        type: 'wheat',
                    },
                ],
                anchor: {
                    x: 0.26796,
                    y: 0.29814,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'south-west', 'east-south'],
                anchor: {
                    x: 0.57265,
                    y: 0.69345,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'tradersAndBuilders_008',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_H.jpeg',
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
                attributes: [
                    {
                        type: 'wheat',
                    },
                ],
                anchor: {
                    x: 0.51328,
                    y: 0.36689,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.50078,
                    y: 0.83564,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'tradersAndBuilders_009',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_I.jpeg',
        category: 'regular',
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
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                attributes: [
                    {
                        type: 'wheat',
                    },
                ],
                anchor: {
                    x: 0.46953,
                    y: 0.35439,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.94296,
                    y: 0.42314,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.67421,
                    y: 0.8997,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.29609,
                    y: 0.8872,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.48671,
                    y: 0.85283,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_010',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_J.jpeg',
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
                    'south-west',
                    'west-south',
                    'west-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.73671,
                    y: 0.2247,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.68984,
                    y: 0.58564,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'west'],
                anchor: {
                    x: 0.17109,
                    y: 0.47314,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.48359,
                    y: 0.89501,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_011',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_K.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'city',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                attributes: [
                    {
                        type: 'cloth',
                    },
                ],
                anchor: {
                    x: 0.56171,
                    y: 0.2247,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.70234,
                    y: 0.89345,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.16796,
                    y: 0.55908,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.53046,
                    y: 0.70126,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_012',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_L.jpeg',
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
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                attributes: [
                    {
                        type: 'cloth',
                    },
                ],
                anchor: {
                    x: 0.21796,
                    y: 0.47626,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.92734,
                    y: 0.45283,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.69921,
                    y: 0.79189,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.32421,
                    y: 0.9122,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.51328,
                    y: 0.72939,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_013',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_M.jpeg',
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
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                attributes: [
                    {
                        type: 'cloth',
                    },
                ],
                anchor: {
                    x: 0.3664,
                    y: 0.26533,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.93515,
                    y: 0.52001,
                },
            },
            {
                id: 'city_3',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.43515,
                    y: 0.92783,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [],
                adjacentCityIds: ['city_1', 'city_2', 'city_3'],
                anchor: {
                    x: 0.60078,
                    y: 0.6247,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_014',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_N.jpeg',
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.51015,
                    y: 0.06689,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                attributes: [
                    {
                        type: 'cloth',
                    },
                ],
                anchor: {
                    x: 0.25234,
                    y: 0.50908,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.47421,
                    y: 0.91533,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: [],
                adjacentCityIds: ['city_1', 'city_2'],
                anchor: {
                    x: 0.4789,
                    y: 0.23876,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_015',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_O.jpeg',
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
                attributes: [
                    {
                        type: 'cloth',
                    },
                ],
                anchor: {
                    x: 0.41171,
                    y: 0.34189,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.9414,
                    y: 0.25751,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south'],
                anchor: {
                    x: 0.96015,
                    y: 0.66533,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.67734,
                    y: 0.88876,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.28359,
                    y: 0.88564,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.93046,
                    y: 0.50439,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.4789,
                    y: 0.86064,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_016',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_P.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'city',
            south: 'city',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                attributes: [
                    {
                        type: 'chicken',
                    },
                ],
                anchor: {
                    x: 0.47265,
                    y: 0.46533,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.4789,
                    y: 0.96376,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.45234,
                    y: 0.09814,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: [],
                adjacentCityIds: ['city_1', 'city_2'],
                anchor: {
                    x: 0.47734,
                    y: 0.75751,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_017',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_Q.jpeg',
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
                attributes: [
                    {
                        type: 'chicken',
                    },
                ],
                anchor: {
                    x: 0.48046,
                    y: 0.46689,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.50234,
                    y: 0.10283,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.4539,
                    y: 0.85439,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'tradersAndBuilders_018',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_R.jpeg',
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
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                attributes: [
                    {
                        type: 'chicken',
                    },
                ],
                anchor: {
                    x: 0.48046,
                    y: 0.55439,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.3164,
                    y: 0.92783,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.68515,
                    y: 0.93408,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['north-west'],
                anchor: {
                    x: 0.2914,
                    y: 0.14501,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['north-east'],
                anchor: {
                    x: 0.62578,
                    y: 0.14658,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'north'],
                anchor: {
                    x: 0.4664,
                    y: 0.17783,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.49609,
                    y: 0.90439,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_019',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_S.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'city',
            south: 'road',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['east-north', 'west-south', 'west-north', 'east-south'],
                attributes: [
                    {
                        type: 'chicken',
                    },
                ],
                anchor: {
                    x: 0.47578,
                    y: 0.42626,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.47109,
                    y: 0.07939,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.31796,
                    y: 0.87001,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.64765,
                    y: 0.87939,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.50078,
                    y: 0.83564,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_020',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_T.jpeg',
        category: 'river',
        edges: {
            north: 'city',
            east: 'city',
            south: 'river',
            west: 'river',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                attributes: [
                    {
                        type: 'chicken',
                    },
                ],
                anchor: {
                    x: 0.7789,
                    y: 0.27001,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.18515,
                    y: 0.80908,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'west-north'],
                anchor: {
                    x: 0.21171,
                    y: 0.29814,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.43828,
                    y: 0.61064,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_021',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_U.jpeg',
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
                    x: 0.27421,
                    y: 0.37626,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.88984,
                    y: 0.32001,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.77265,
                    y: 0.80126,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.28359,
                    y: 0.8497,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.83671,
                    y: 0.50439,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.47421,
                    y: 0.80908,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_022',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_V.jpeg',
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
                attributes: [
                    {
                        type: 'chicken',
                    },
                ],
                anchor: {
                    x: 0.44765,
                    y: 0.35595,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.66953,
                    y: 0.87626,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.30546,
                    y: 0.90751,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.49765,
                    y: 0.83564,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_023',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_W.jpeg',
        category: 'regular',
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
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                attributes: [
                    {
                        type: 'chicken',
                    },
                ],
                anchor: {
                    x: 0.41953,
                    y: 0.39033,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.95078,
                    y: 0.27158,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south'],
                anchor: {
                    x: 0.96171,
                    y: 0.68876,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.42421,
                    y: 0.8622,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.92734,
                    y: 0.48876,
                },
            },
        ],
    },
    {
        id: 'tradersAndBuilders_024',
        image: '/tradersAndBuilders/Traders_And_Builders_C31_Tile_X.jpeg',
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
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                attributes: [
                    {
                        type: 'chicken',
                    },
                ],
                anchor: {
                    x: 0.23046,
                    y: 0.29658,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-north', 'south-east', 'south-west', 'east-south'],
                anchor: {
                    x: 0.76171,
                    y: 0.81064,
                },
            },
            {
                id: 'field_3',
                type: 'field',
                edges: [],
                adjacentCityIds: ['city_1', 'city_2'],
                anchor: {
                    x: 0.50703,
                    y: 0.55439,
                },
            },
        ],
    },
];
