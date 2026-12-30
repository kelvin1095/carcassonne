import type { TileDefinition } from '#lib/types/tiles.ts';

export const joustsAndCrestsTiles: TileDefinition[] = [
    {
        id: 'joustsAndCrests_001',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_A.jpeg',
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
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.39947,
                    y: 0.3096,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.94635,
                    y: 0.25179,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south'],
                anchor: {
                    x: 0.95572,
                    y: 0.64554,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.68229,
                    y: 0.87835,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.27916,
                    y: 0.87991,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.9526,
                    y: 0.48772,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.48385,
                    y: 0.8846,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_002',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_B.jpeg',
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
                    x: 0.46979,
                    y: 0.18147,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north', 'west-south', 'south-west', 'south-east', 'east-south'],
                anchor: {
                    x: 0.32291,
                    y: 0.6971,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.89479,
                    y: 0.28929,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.80104,
                    y: 0.50022,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_003',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_C.jpeg',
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
                type: 'city',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.50416,
                    y: 0.10491,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west', 'west-south'],
                anchor: {
                    x: 0.57916,
                    y: 0.7721,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.14635,
                    y: 0.29241,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.24479,
                    y: 0.49241,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_004',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_D.jpeg',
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
                    x: 0.44166,
                    y: 0.15335,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.82604,
                    y: 0.29397,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east', 'west-north'],
                anchor: {
                    x: 0.65416,
                    y: 0.7346,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-south', 'south-west'],
                anchor: {
                    x: 0.16979,
                    y: 0.85179,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.73385,
                    y: 0.48929,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.29322,
                    y: 0.66116,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_005',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_E.jpeg',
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
                    x: 0.44791,
                    y: 0.12991,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.14479,
                    y: 0.30647,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-south', 'south-west', 'east-north'],
                anchor: {
                    x: 0.61041,
                    y: 0.47835,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.85416,
                    y: 0.84241,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.2651,
                    y: 0.51272,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.58541,
                    y: 0.83772,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_006',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_F.jpeg',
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
                    x: 0.50729,
                    y: 0.11429,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [
                    'west-north',
                    'south-west',
                    'south-east',
                    'east-south',
                    'west-south',
                    'east-north',
                ],
                anchor: {
                    x: 0.73541,
                    y: 0.44241,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.31666,
                    y: 0.61741,
                },
            },
        ],
    },
    {
        id: 'joustsAndCrests_007',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_G.jpeg',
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
                edges: ['west-south', 'west-north', 'north-west', 'north-east'],
                anchor: {
                    x: 0.25729,
                    y: 0.29085,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.90104,
                    y: 0.35335,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.79166,
                    y: 0.77991,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.25104,
                    y: 0.89397,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.79791,
                    y: 0.4971,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.52447,
                    y: 0.85022,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_008',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_H.jpeg',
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
                    x: 0.49322,
                    y: 0.11897,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.84322,
                    y: 0.3346,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.80885,
                    y: 0.79866,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.19947,
                    y: 0.8221,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.15104,
                    y: 0.32835,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south', 'east'],
                anchor: {
                    x: 0.37916,
                    y: 0.64397,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_009',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_I.jpeg',
        category: 'prize',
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
                    x: 0.21041,
                    y: 0.38304,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.86822,
                    y: 0.31272,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'south-east', 'east-south'],
                anchor: {
                    x: 0.66041,
                    y: 0.77522,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.8026,
                    y: 0.49866,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_010',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_J.jpeg',
        category: 'prize',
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
                    x: 0.37447,
                    y: 0.37991,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west'],
                anchor: {
                    x: 0.71354,
                    y: 0.81272,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'joustsAndCrests_011',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_J.jpeg',
        category: 'prize',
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
                    x: 0.36979,
                    y: 0.3346,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west'],
                anchor: {
                    x: 0.65572,
                    y: 0.8221,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'joustsAndCrests_012',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_K.jpeg',
        category: 'prize',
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
                edges: ['west-south', 'west-north', 'north-east', 'north-west'],
                anchor: {
                    x: 0.25572,
                    y: 0.36272,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.31041,
                    y: 0.86897,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.81979,
                    y: 0.82835,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.81822,
                    y: 0.65022,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_013',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_L.jpeg',
        category: 'prize',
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
                    x: 0.21979,
                    y: 0.36272,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east'],
                anchor: {
                    x: 0.78385,
                    y: 0.6846,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.31041,
                    y: 0.88304,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.53385,
                    y: 0.78772,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_014',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_M.jpeg',
        category: 'prize',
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
                edges: ['north-west', 'south-west', 'north-east', 'south-east'],
                anchor: {
                    x: 0.42604,
                    y: 0.08772,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'east-north', 'west-south', 'east-south'],
                anchor: {
                    x: 0.23697,
                    y: 0.43772,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.32604,
                    y: 0.21897,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.4276,
                    y: 0.7096,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'joustsAndCrests_015',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_N.jpeg',
        category: 'prize',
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
                    'north-east',
                    'north-west',
                    'east-north',
                    'east-south',
                ],
                anchor: {
                    x: 0.44479,
                    y: 0.31429,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.69166,
                    y: 0.86897,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.32135,
                    y: 0.86897,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.5151,
                    y: 0.86272,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_016',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_O.jpeg',
        category: 'prize',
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
                anchor: {
                    x: 0.5276,
                    y: 0.35647,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.69635,
                    y: 0.8846,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.3401,
                    y: 0.8971,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.05416,
                    y: 0.4096,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.50104,
                    y: 0.85335,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_017',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_P.jpeg',
        category: 'prize',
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
                    x: 0.40416,
                    y: 0.36272,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.94322,
                    y: 0.40022,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.70885,
                    y: 0.8846,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.27916,
                    y: 0.86272,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.48697,
                    y: 0.87522,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_018',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_Q.jpeg',
        category: 'prize',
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
                    x: 0.48697,
                    y: 0.05335,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'west-south', 'east-north', 'east-south'],
                anchor: {
                    x: 0.17291,
                    y: 0.54397,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-west', 'south-east'],
                anchor: {
                    x: 0.41666,
                    y: 0.93147,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.49791,
                    y: 0.23772,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'joustsAndCrests_019',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_R.jpeg',
        category: 'prize',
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
                    'east-south',
                    'east-north',
                ],
                anchor: {
                    x: 0.42447,
                    y: 0.32054,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.46041,
                    y: 0.8346,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'joustsAndCrests_020',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_S.jpeg',
        category: 'prize',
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
                edges: ['north-west', 'north-east', 'east-north', 'east-south'],
                anchor: {
                    x: 0.5901,
                    y: 0.22366,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'west-south', 'south-west', 'south-east'],
                anchor: {
                    x: 0.20104,
                    y: 0.8096,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.4901,
                    y: 0.60335,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'joustsAndCrests_021',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_T.jpeg',
        category: 'river',
        edges: {
            north: 'road',
            east: 'river',
            south: 'road',
            west: 'river',
        },
        features: [
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north', 'north-west', 'north-east', 'east-north'],
                anchor: {
                    x: 0.17447,
                    y: 0.19293,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.7776,
                    y: 0.87418,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.11354,
                    y: 0.84606,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north'],
                anchor: {
                    x: 0.48229,
                    y: 0.06793,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.3151,
                    y: 0.78356,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_022a',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tournament_Tile_Front.jpeg',
        category: 'tournament',
        width: 3,
        height: 2,
        segments: [
            {
                x: 0,
                y: 0,
                edges: {
                    north: 'river',
                    east: 'field',
                    south: 'river',
                    west: 'city',
                },
                features: [],
            },
            {
                x: 0,
                y: 1,
                edges: {
                    north: 'river',
                    east: 'field',
                    south: 'river',
                    west: 'road',
                },
                features: [],
            },
            {
                x: 1,
                y: 0,
                edges: {
                    north: 'road',
                    east: 'field',
                    south: 'field',
                    west: 'field',
                },
                features: [],
            },
            {
                x: 1,
                y: 1,
                edges: {
                    north: 'field',
                    east: 'field',
                    south: 'road',
                    west: 'field',
                },
                features: [],
            },
            {
                x: 2,
                y: 0,
                edges: {
                    north: 'city',
                    east: 'city',
                    south: 'field',
                    west: 'field',
                },
                features: [],
            },
            {
                x: 2,
                y: 1,
                edges: {
                    north: 'field',
                    east: 'road',
                    south: 'city',
                    west: 'field',
                },
                features: [],
            },
        ],
    },
    {
        id: 'joustsAndCrests_022b',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tournament_Tile_Back.jpeg',
        category: 'tournament',
        width: 3,
        height: 2,
        segments: [
            {
                x: 0,
                y: 0,
                edges: {
                    north: 'field',
                    east: 'field',
                    south: 'field',
                    west: 'city',
                },
                features: [],
            },
            {
                x: 0,
                y: 1,
                edges: {
                    north: 'field',
                    east: 'field',
                    south: 'field',
                    west: 'road',
                },
                features: [],
            },
            {
                x: 1,
                y: 0,
                edges: {
                    north: 'road',
                    east: 'field',
                    south: 'field',
                    west: 'field',
                },
                features: [],
            },
            {
                x: 1,
                y: 1,
                edges: {
                    north: 'field',
                    east: 'field',
                    south: 'road',
                    west: 'field',
                },
                features: [],
            },
            {
                x: 2,
                y: 0,
                edges: {
                    north: 'city',
                    east: 'city',
                    south: 'field',
                    west: 'field',
                },
                features: [],
            },
            {
                x: 2,
                y: 1,
                edges: {
                    north: 'field',
                    east: 'road',
                    south: 'city',
                    west: 'field',
                },
                features: [],
            },
        ],
    },
];
