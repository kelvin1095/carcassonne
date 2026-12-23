import type { TileDefinition } from '#lib/types/tiles.ts';

export const siegeAndDefenseTiles: TileDefinition[] = [
    {
        id: 'siegeAndDefense_001',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_A.jpeg',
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['east-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                edges: ['west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
            {
                id: 'road_2',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_002',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_B.jpeg',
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
                edges: ['north-east', 'north-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['east-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                edges: ['west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['centre', 'west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
            {
                id: 'road_2',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_003',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_C.jpeg',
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
                edges: ['east-north', 'east-south', 'west-south', 'west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['north-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['north-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                edges: ['south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                edges: ['south-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_004',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_D.jpeg',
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
                edges: ['north-east', 'north-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['east-north', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_005',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_E.jpeg',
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'city_2',
                edges: ['west-north', 'west-south', 'east-north', 'east-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: [],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
        ],
    },
    {
        id: 'siegeAndDefense_006',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_F.jpeg',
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
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'city_2',
                edges: ['south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: [],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
        ],
    },
    {
        id: 'siegeAndDefense_007',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_G.jpeg',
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
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['south-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_008',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_H.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'city',
            south: 'field',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                edges: ['north-east', 'north-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'city_2',
                edges: ['east-south', 'east-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['west-south', 'south-west', 'south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                edges: [],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['centre', 'west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_009',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_I.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'road',
            south: 'field',
            west: 'road',
        },
        features: [
            {
                id: 'field_1',
                edges: ['west-north', 'north-west', 'north-east', 'east-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['east-south', 'south-east', 'south-west', 'west-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['west', 'east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_010',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_J.jpeg',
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
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_011',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_K.jpeg',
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
                edges: [
                    'west-south',
                    'west-north',
                    'north-west',
                    'north-east',
                    'east-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['south-west', 'south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
        ],
    },
    {
        id: 'siegeAndDefense_012',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_L.jpeg',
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
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'city_2',
                edges: ['south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['north-east', 'north-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: [],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
        ],
    },
    {
        id: 'siegeAndDefense_013',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_M.jpeg',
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
                edges: ['north-east', 'east-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                edges: ['west-north', 'north-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                edges: [],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'monastery',
            },
            {
                id: 'road_1',
                edges: ['east', 'north', 'west', 'south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_014',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_N.jpeg',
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'city_2',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'city_3',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['south-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_015',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_O.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'city',
            south: 'field',
            west: 'field',
        },
        features: [
            {
                id: 'city_1',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['south-east', 'south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
        ],
    },
    {
        id: 'siegeAndDefense_016',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_P.jpeg',
        category: 'regular',
        edges: {
            north: 'city',
            east: 'field',
            south: 'field',
            west: 'road',
        },
        features: [
            {
                id: 'city_1',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'city',
            },
            {
                id: 'field_1',
                edges: [
                    'east-north',
                    'east-south',
                    'south-east',
                    'south-west',
                    'west-south',
                    'west-north',
                ],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                edges: [],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'monastery',
            },
            {
                id: 'road_1',
                edges: ['centre', 'west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_017',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_Q.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'road',
            south: 'road',
            west: 'field',
        },
        features: [
            {
                id: 'field_1',
                edges: [
                    'north-west',
                    'north-east',
                    'east-north',
                    'south-west',
                    'west-south',
                    'west-north',
                ],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                edges: [],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'monastery',
            },
            {
                id: 'road_1',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
    {
        id: 'siegeAndDefense_018',
        image: '/siegeAndDefense/Siege_And_Defense_C31_Tile_R.jpeg',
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
                edges: ['east-north', 'north-east', 'north-west', 'west-north'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                edges: ['west-south', 'south-west'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'field',
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                edges: ['west', 'east'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'river',
            },
            {
                id: 'road_1',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.5,
                    y: 0.5,
                },
                type: 'road',
            },
        ],
    },
];
