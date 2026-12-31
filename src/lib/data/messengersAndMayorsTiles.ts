import type { TileDefinition } from '#lib/types/tiles.ts';

export const townHallTile: TileDefinition = {
    id: 'messengersAndMayors_townHall',
    image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_A.jpeg',
    category: 'townHall',
    edges: {
        north: 'townHall',
        east: 'townHall',
        south: 'townHall',
        west: 'townHall',
    },
    features: [],
};

export const messengersAndMayorsTiles: TileDefinition[] = [
    {
        id: 'messengersAndMayors_001',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_B.jpeg',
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
                edges: ['west-north', 'north-west'],
                anchor: {
                    x: 0.21328,
                    y: 0.22783,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north'],
                anchor: {
                    x: 0.75703,
                    y: 0.23251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.82578,
                    y: 0.82314,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.24765,
                    y: 0.7872,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.48671,
                    y: 0.53251,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north'],
                anchor: {
                    x: 0.53984,
                    y: 0.19501,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3', 'road_4'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.83359,
                    y: 0.47158,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3', 'road_4'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.52734,
                    y: 0.89345,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2', 'road_4'],
            },
            {
                id: 'road_4',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.14609,
                    y: 0.51689,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2', 'road_3'],
            },
        ],
    },
    {
        id: 'messengersAndMayors_002',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_C.jpeg',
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
                edges: ['north-west', 'north-east', 'south-west', 'south-east'],
                anchor: {
                    x: 0.48828,
                    y: 0.06376,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'west-south', 'east-north', 'east-south'],
                anchor: {
                    x: 0.1289,
                    y: 0.47783,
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
                edges: [],
                anchor: {
                    x: 0.2914,
                    y: 0.22001,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.37578,
                    y: 0.71064,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'messengersAndMayors_003',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_D.jpeg',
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
                    'west-north',
                    'west-south',
                    'north-west',
                    'north-east',
                    'east-north',
                    'east-south',
                    'south-east',
                    'south-west',
                ],
                anchor: {
                    x: 0.36015,
                    y: 0.47626,
                },
                attributes: [
                    {
                        type: 'coatOfArms',
                        quantity: 2,
                    },
                ],
            },
        ],
    },
    {
        id: 'messengersAndMayors_004',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_E.jpeg',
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.49609,
                    y: 0.07783,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'west-south', 'east-north', 'east-south'],
                anchor: {
                    x: 0.80546,
                    y: 0.49814,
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
                edges: [],
                anchor: {
                    x: 0.4914,
                    y: 0.24658,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.65078,
                    y: 0.87626,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.31171,
                    y: 0.87158,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.48984,
                    y: 0.81064,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'messengersAndMayors_005',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_F.jpeg',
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
                    x: 0.44453,
                    y: 0.14814,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.84453,
                    y: 0.34345,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.26796,
                    y: 0.79658,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.69921,
                    y: 0.55439,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'messengersAndMayors_006',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_G.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'city',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.44296,
                    y: 0.12158,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-south', 'east-north'],
                anchor: {
                    x: 0.8414,
                    y: 0.54501,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.68046,
                    y: 0.90908,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-south', 'south-west'],
                anchor: {
                    x: 0.19609,
                    y: 0.78408,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.11015,
                    y: 0.2497,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.49921,
                    y: 0.8997,
                },
                adjacentCityIds: ['city_2'],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.13359,
                    y: 0.4872,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'messengersAndMayors_007',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_H.jpeg',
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
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.35859,
                    y: 0.29814,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-south', 'east-north'],
                anchor: {
                    x: 0.94453,
                    y: 0.39033,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.68984,
                    y: 0.90439,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.29609,
                    y: 0.86064,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.49453,
                    y: 0.86845,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'messengersAndMayors_008',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_I.jpeg',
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
                    x: 0.44453,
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
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.94296,
                    y: 0.41064,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.46953,
                    y: 0.86376,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-north', 'west-south'],
                anchor: {
                    x: 0.06953,
                    y: 0.45595,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'messengersAndMayors_009',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_J.jpeg',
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
                    x: 0.51953,
                    y: 0.13408,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'east-south', 'east-north'],
                anchor: {
                    x: 0.75859,
                    y: 0.60751,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-south', 'south-west'],
                anchor: {
                    x: 0.21015,
                    y: 0.82939,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.16953,
                    y: 0.30283,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.33515,
                    y: 0.54501,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'messengersAndMayors_010',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_K.jpeg',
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
                    x: 0.47578,
                    y: 0.13564,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.82421,
                    y: 0.32626,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.8039,
                    y: 0.84189,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.20234,
                    y: 0.61376,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.44765,
                    y: 0.67939,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'messengersAndMayors_011',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_L.jpeg',
        category: 'river',
        edges: {
            north: 'river',
            east: 'city',
            south: 'river',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['west-north', 'west-south', 'east-north', 'east-south'],
                anchor: {
                    x: 0.28359,
                    y: 0.47158,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.26953,
                    y: 0.14501,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.76171,
                    y: 0.90595,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.25859,
                    y: 0.87001,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.52265,
                    y: 0.88408,
                },
            },
        ],
    },
    {
        id: 'messengersAndMayors_012',
        image: '/messengersAndMayors/Messengers_And_Mayors_C31_Tile_M.jpeg',
        category: 'regular',
        edges: {
            north: 'road',
            east: 'field',
            south: 'road',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north', 'north-west'],
                anchor: {
                    x: 0.18984,
                    y: 0.19658,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['north-east', 'east-north', 'east-south', 'south-east'],
                anchor: {
                    x: 0.8164,
                    y: 0.74189,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.21953,
                    y: 0.76689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'west', 'north'],
                anchor: {
                    x: 0.48046,
                    y: 0.35126,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
];
