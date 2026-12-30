import type { TileDefinition } from '#lib/types/tiles.ts';

export const innsAndCathedralsTiles: TileDefinition[] = [
    {
        id: 'innsAndCathedrals_001',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_A.jpeg',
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
                    x: 0.35546,
                    y: 0.25908,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.24453,
                    y: 0.7122,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.63203,
                    y: 0.6247,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_002',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_B.jpeg',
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
                type: 'field',
                edges: ['north-west', 'north-east', 'east-north', 'west-north'],
                anchor: {
                    x: 0.23203,
                    y: 0.19033,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'east-south'],
                anchor: {
                    x: 0.31953,
                    y: 0.82001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.47578,
                    y: 0.58095,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_003',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_C.jpeg',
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
                    x: 0.23046,
                    y: 0.18095,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.79921,
                    y: 0.83251,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.22578,
                    y: 0.80751,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.84921,
                    y: 0.52626,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.50546,
                    y: 0.8372,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_3'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.16953,
                    y: 0.47001,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2'],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_004',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_D.jpeg',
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
                type: 'field',
                edges: ['north-west', 'north-east', 'east-north', 'west-north'],
                anchor: {
                    x: 0.30078,
                    y: 0.22314,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west', 'west-south', 'east-south'],
                anchor: {
                    x: 0.78359,
                    y: 0.87001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.56015,
                    y: 0.60283,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.85703,
                    y: 0.51533,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.1664,
                    y: 0.62626,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1'],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_005',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_E.jpeg',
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
                edges: ['north-east', 'east-north', 'south-west', 'west-south'],
                anchor: {
                    x: 0.61171,
                    y: 0.38564,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.81171,
                    y: 0.86533,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.15859,
                    y: 0.16376,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'west'],
                anchor: {
                    x: 0.28046,
                    y: 0.32783,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.68359,
                    y: 0.72939,
                },
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_006',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_F.jpeg',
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
                anchor: {
                    x: 0.28828,
                    y: 0.28251,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.86796,
                    y: 0.35439,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'south-west', 'east-south'],
                anchor: {
                    x: 0.51015,
                    y: 0.85439,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.68203,
                    y: 0.60908,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_007',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_G.jpeg',
        category: 'regular',
        edges: {
            north: 'field',
            east: 'field',
            south: 'field',
            west: 'city',
        },
        features: [
            {
                id: 'city_1',
                type: 'city',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.16015,
                    y: 0.42783,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.42421,
                    y: 0.09658,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-north', 'south-east', 'south-west', 'east-south'],
                anchor: {
                    x: 0.72734,
                    y: 0.72314,
                },
                adjacentCityIds: ['city_1'],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_008',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_H.jpeg',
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.48046,
                    y: 0.10126,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.91328,
                    y: 0.5372,
                },
            },
            {
                id: 'city_3',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.55078,
                    y: 0.89814,
                },
            },
            {
                id: 'city_4',
                type: 'city',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.09453,
                    y: 0.50908,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.51171,
                    y: 0.48408,
                },
                adjacentCityIds: ['city_1', 'city_2', 'city_3', 'city_4'],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_009',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_I.jpeg',
        category: 'regular',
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
                    x: 0.47734,
                    y: 0.1372,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.53359,
                    y: 0.91845,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.84296,
                    y: 0.32314,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south'],
                anchor: {
                    x: 0.82421,
                    y: 0.69658,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-south'],
                anchor: {
                    x: 0.13671,
                    y: 0.68876,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.1539,
                    y: 0.32158,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.8664,
                    y: 0.48251,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_2', 'road_3', 'road_4'],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: [],
                anchor: {
                    x: 0.47734,
                    y: 0.32314,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: ['road_1', 'road_3', 'road_4'],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.16328,
                    y: 0.5247,
                },
                adjacentCityIds: [],
                junctionRoadIds: ['road_1', 'road_2', 'road_4'],
            },
            {
                id: 'road_4',
                type: 'road',
                edges: [],
                anchor: {
                    x: 0.53359,
                    y: 0.69658,
                },
                adjacentCityIds: ['city_2'],
                junctionRoadIds: ['road_1', 'road_2', 'road_3'],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_010',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_J.jpeg',
        category: 'regular',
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
                    x: 0.4289,
                    y: 0.09814,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.8039,
                    y: 0.53564,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.24765,
                    y: 0.59189,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.49453,
                    y: 0.53251,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_011',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_Ka.jpeg',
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
                    x: 0.50546,
                    y: 0.49658,
                },
                attributes: [
                    {
                        type: 'cathedral',
                    },
                ],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_012',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_Kb.jpeg',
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
                    x: 0.4914,
                    y: 0.45126,
                },
                attributes: [
                    {
                        type: 'cathedral',
                    },
                ],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_013',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_L.jpeg',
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
                    x: 0.21953,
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
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.8164,
                    y: 0.82001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.2664,
                    y: 0.87158,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east', 'south'],
                anchor: {
                    x: 0.49921,
                    y: 0.7372,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_014',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_M.jpeg',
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
                    x: 0.52265,
                    y: 0.15595,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'west-north', 'east-south'],
                anchor: {
                    x: 0.58984,
                    y: 0.5247,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.21328,
                    y: 0.80283,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.42578,
                    y: 0.67001,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_015',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_N.jpeg',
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
                anchor: {
                    x: 0.26328,
                    y: 0.25439,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.28203,
                    y: 0.90126,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.8289,
                    y: 0.43408,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.51796,
                    y: 0.85595,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_016',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_O.jpeg',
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
                    x: 0.4914,
                    y: 0.07001,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.91953,
                    y: 0.49658,
                },
            },
            {
                id: 'city_3',
                type: 'city',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.12421,
                    y: 0.50595,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.50703,
                    y: 0.62939,
                },
                adjacentCityIds: ['city_1', 'city_2', 'city_3'],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_017',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_P.jpeg',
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
                edges: ['north-west', 'north-east', 'west-south', 'west-north'],
                anchor: {
                    x: 0.31015,
                    y: 0.24658,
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
                    x: 0.47578,
                    y: 0.93408,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.68359,
                    y: 0.57158,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_018',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_Q.jpeg',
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
                anchor: {
                    x: 0.36953,
                    y: 0.56376,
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
                edges: ['south-west'],
                anchor: {
                    x: 0.31171,
                    y: 0.92939,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.70703,
                    y: 0.92314,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['north-west'],
                anchor: {
                    x: 0.3039,
                    y: 0.12001,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['north-east'],
                anchor: {
                    x: 0.65546,
                    y: 0.11689,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north'],
                anchor: {
                    x: 0.46953,
                    y: 0.17783,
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
                    y: 0.92626,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_019',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_R.jpeg',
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.41953,
                    y: 0.09501,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.90078,
                    y: 0.50439,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-west', 'west-south', 'west-north'],
                anchor: {
                    x: 0.21015,
                    y: 0.48876,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.64765,
                    y: 0.77939,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.38046,
                    y: 0.66533,
                },
                adjacentCityIds: ['city_2'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_020',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_S.jpeg',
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
                edges: ['north-west', 'north-east'],
                anchor: {
                    x: 0.50859,
                    y: 0.09345,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.07421,
                    y: 0.50283,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-east', 'east-south'],
                anchor: {
                    x: 0.78046,
                    y: 0.49189,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.31171,
                    y: 0.79501,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.58984,
                    y: 0.70283,
                },
                adjacentCityIds: ['city_2'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_021',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_T.jpeg',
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
                edges: ['north-east', 'east-north'],
                anchor: {
                    x: 0.77265,
                    y: 0.2372,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.77734,
                    y: 0.87001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.16484,
                    y: 0.8247,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.17421,
                    y: 0.19658,
                },
                adjacentCityIds: [],
            },
            {
                id: 'river_1',
                type: 'river',
                edges: ['east', 'west'],
                anchor: {
                    x: 0.22578,
                    y: 0.47939,
                },
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'south'],
                anchor: {
                    x: 0.34609,
                    y: 0.66376,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_022',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_U.jpeg',
        category: 'regular',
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
                    x: 0.47109,
                    y: 0.10751,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.48046,
                    y: 0.92783,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.81953,
                    y: 0.30751,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-north', 'east-south'],
                anchor: {
                    x: 0.22734,
                    y: 0.3372,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-south'],
                anchor: {
                    x: 0.13046,
                    y: 0.68564,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.72109,
                    y: 0.48408,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.28984,
                    y: 0.54345,
                },
                adjacentCityIds: ['city_2'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_023',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_V.jpeg',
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
                    x: 0.43515,
                    y: 0.14501,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.91484,
                    y: 0.24189,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.77109,
                    y: 0.77314,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.20546,
                    y: 0.78251,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.08359,
                    y: 0.26845,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['east'],
                anchor: {
                    x: 0.84296,
                    y: 0.45908,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south'],
                anchor: {
                    x: 0.4414,
                    y: 0.73251,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
            {
                id: 'road_3',
                type: 'road',
                edges: ['west'],
                anchor: {
                    x: 0.12578,
                    y: 0.49658,
                },
                adjacentCityIds: ['city_1'],
                junctionRoadIds: [],
            },
        ],
    },
    {
        id: 'innsAndCathedrals_024',
        image: '/innsAndCathedrals/Inns_And_Cathedrals_C31_Tile_W.jpeg',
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
                    x: 0.82578,
                    y: 0.17001,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.81171,
                    y: 0.85439,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.13671,
                    y: 0.84345,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['north-west', 'west-north'],
                anchor: {
                    x: 0.12265,
                    y: 0.16689,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_5',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.49609,
                    y: 0.47626,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['north', 'east', 'west', 'south'],
                anchor: {
                    x: 0.27421,
                    y: 0.66064,
                },
                attributes: [
                    {
                        type: 'inn',
                    },
                ],
                adjacentCityIds: [],
                junctionRoadIds: [],
            },
        ],
    },
];
