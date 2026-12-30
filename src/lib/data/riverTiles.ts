import type { TileDefinition } from '#lib/types/tiles.ts';

export const riverTiles: TileDefinition[] = [
    {
        id: 'river_001',
        image: '/river/River_I_C3_Tile_A.jpeg',
        category: 'river',
        role: 'riverStart',
        edges: {
            north: 'road',
            east: 'road',
            south: 'river',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-east', 'east-north'],
                anchor: {
                    x: 0.78359,
                    y: 0.16845,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.79921,
                    y: 0.79658,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.1289,
                    y: 0.46064,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['south'],
                anchor: {
                    x: 0.50078,
                    y: 0.80908,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'east'],
                anchor: {
                    x: 0.46015,
                    y: 0.25751,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'river_002',
        image: '/river/River_I_C3_Tile_B.jpeg',
        category: 'river',
        edges: {
            north: 'city',
            east: 'river',
            south: 'road',
            west: 'river',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.57265,
                    y: 0.17626,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.91171,
                    y: 0.29814,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.14609,
                    y: 0.81533,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.11484,
                    y: 0.27626,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.87421,
                    y: 0.86845,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.2164,
                    y: 0.48095,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.38984,
                    y: 0.61376,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'river_003',
        image: '/river/River_I_C3_Tile_C.jpeg',
        category: 'river',
        edges: {
            north: 'city',
            east: 'river',
            south: 'city',
            west: 'river',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.52109,
                    y: 0.11689,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.46015,
                    y: 0.91376,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'west-north'],
                anchor: {
                    x: 0.24453,
                    y: 0.29189,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-south', 'east-south'],
                anchor: {
                    x: 0.73984,
                    y: 0.67939,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.46796,
                    y: 0.47314,
                },
            },
        ],
    },
    {
        id: 'river_004',
        image: '/river/River_I_C3_Tile_D.jpeg',
        category: 'river',
        edges: {
            north: 'river',
            east: 'field',
            south: 'river',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.8289,
                    y: 0.53564,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.16328,
                    y: 0.52783,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.47265,
                    y: 0.53251,
                },
            },
        ],
    },
    {
        id: 'river_005',
        image: '/river/River_I_C3_Tile_E.jpeg',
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
                anchor: {
                    x: 0.76171,
                    y: 0.27314,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'west-north'],
                anchor: {
                    x: 0.75234,
                    y: 0.85751,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.12109,
                    y: 0.82783,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.2539,
                    y: 0.66064,
                },
            },
        ],
    },
    {
        id: 'river_006',
        image: '/river/River_I_C3_Tile_F.jpeg',
        category: 'river',
        edges: {
            north: 'river',
            east: 'field',
            south: 'river',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.81328,
                    y: 0.79501,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-west', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.14453,
                    y: 0.6497,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.44921,
                    y: 0.39814,
                },
            },
        ],
    },
    {
        id: 'river_007',
        image: '/river/River_I_C3_Tile_G.jpeg',
        category: 'river',
        edges: {
            north: 'river',
            east: 'field',
            south: 'field',
            west: 'river',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'north-east',
                    'east-north',
                    'south-east',
                    'south-west',
                    'west-south',
                    'east-south',
                ],
                anchor: {
                    x: 0.7164,
                    y: 0.73251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.20078,
                    y: 0.25126,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['north', 'west'],
                anchor: {
                    x: 0.50859,
                    y: 0.43095,
                },
            },
        ],
    },
    {
        id: 'river_008',
        image: '/river/River_I_C3_Tile_H.jpeg',
        category: 'river',
        edges: {
            north: 'field',
            east: 'river',
            south: 'road',
            west: 'river',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east', 'east-north', 'west-north'],
                anchor: {
                    x: 0.71015,
                    y: 0.19814,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.79453,
                    y: 0.8997,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.16328,
                    y: 0.82626,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.46484,
                    y: 0.46689,
                },
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.18671,
                    y: 0.57783,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.39609,
                    y: 0.80126,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'river_009',
        image: '/river/River_I_C3_Tile_I.jpeg',
        category: 'river',
        edges: {
            north: 'road',
            east: 'river',
            south: 'river',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-east', 'east-north', 'south-west', 'west-south'],
                anchor: {
                    x: 0.75234,
                    y: 0.2122,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.86796,
                    y: 0.86064,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.16796,
                    y: 0.22158,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.61328,
                    y: 0.65126,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'west'],
                anchor: {
                    x: 0.27421,
                    y: 0.44033,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'river_010',
        image: '/river/River_I_C3_Tile_J.jpeg',
        category: 'river',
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
                    x: 0.18828,
                    y: 0.48251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.83046,
                    y: 0.86376,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.62265,
                    y: 0.68876,
                },
            },
        ],
    },
    {
        id: 'river_011',
        image: '/river/River_I_C3_Tile_K.jpeg',
        category: 'river',
        edges: {
            north: 'river',
            east: 'road',
            south: 'river',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-east', 'east-north'],
                anchor: {
                    x: 0.76484,
                    y: 0.23251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.84296,
                    y: 0.86689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.14921,
                    y: 0.8372,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.12421,
                    y: 0.17939,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.43984,
                    y: 0.22158,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.60859,
                    y: 0.58876,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'river_012',
        image: '/river/River_I_C3_Tile_L.jpeg',
        category: 'river',
        role: 'riverEnd',
        edges: {
            north: 'river',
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
                    x: 0.82734,
                    y: 0.14501,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.62578,
                    y: 0.66845,
                },
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['north'],
                anchor: {
                    x: 0.41328,
                    y: 0.37158,
                },
            },
        ],
    },
];
