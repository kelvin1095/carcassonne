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
                    x: 0.3994791507720947,
                    y: 0.30960285663604736,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.9463541507720947,
                    y: 0.2517903566360474,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south'],
                anchor: {
                    x: 0.9557291507720947,
                    y: 0.6455403566360474,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.6822916507720947,
                    y: 0.8783528566360473,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.27916665077209474,
                    y: 0.8799153566360474,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.9526041507720947,
                    y: 0.48772785663604734,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.4838541507720947,
                    y: 0.8846028566360473,
                },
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
                    x: 0.4697916507720947,
                    y: 0.18147783279418944,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north', 'west-south', 'south-west', 'south-east', 'east-south'],
                anchor: {
                    x: 0.32291665077209475,
                    y: 0.6971028327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.8947916507720948,
                    y: 0.2892903327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.8010416507720948,
                    y: 0.5002278327941895,
                },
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
                    x: 0.5041666507720948,
                    y: 0.10491533279418945,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west', 'west-south'],
                anchor: {
                    x: 0.5791666507720947,
                    y: 0.7721028327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.14635415077209474,
                    y: 0.29241533279418946,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'west'],
                anchor: {
                    x: 0.24479165077209472,
                    y: 0.4924153327941895,
                },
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
                    x: 0.4416666507720947,
                    y: 0.15335283279418946,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.8260416507720947,
                    y: 0.29397783279418943,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east', 'west-north'],
                anchor: {
                    x: 0.6541666507720947,
                    y: 0.7346028327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-south', 'south-west'],
                anchor: {
                    x: 0.16979165077209474,
                    y: 0.8517903327941895,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.7338541507720947,
                    y: 0.48929033279418943,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['west', 'south'],
                anchor: {
                    x: 0.2932291507720947,
                    y: 0.6611653327941894,
                },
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
                    x: 0.44791665077209475,
                    y: 0.12991533279418946,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.14479165077209472,
                    y: 0.30647783279418944,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['west-south', 'south-west', 'east-north'],
                anchor: {
                    x: 0.6104166507720947,
                    y: 0.47835283279418944,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-east', 'east-south'],
                anchor: {
                    x: 0.8541666507720947,
                    y: 0.8424153327941895,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'west'],
                anchor: {
                    x: 0.2651041507720947,
                    y: 0.5127278327941894,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.5854166507720947,
                    y: 0.8377278327941895,
                },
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
                    x: 0.5072916507720947,
                    y: 0.11429033279418946,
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
                    x: 0.7354166507720947,
                    y: 0.44241533279418943,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'monastery_1',
                type: 'monastery',
                edges: [],
                anchor: {
                    x: 0.3166666507720947,
                    y: 0.6174153327941895,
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
                    x: 0.2572916507720947,
                    y: 0.29085283279418944,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.9010416507720947,
                    y: 0.35335283279418944,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.7916666507720947,
                    y: 0.7799153327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.2510416507720947,
                    y: 0.8939778327941894,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.7979166507720947,
                    y: 0.49710283279418943,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.5244791507720947,
                    y: 0.8502278327941895,
                },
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
                    x: 0.4932291507720947,
                    y: 0.11897783279418946,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.8432291507720947,
                    y: 0.33460283279418945,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.8088541507720948,
                    y: 0.7986653327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.19947915077209472,
                    y: 0.8221028327941895,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_4',
                type: 'field',
                edges: ['west-north'],
                anchor: {
                    x: 0.15104165077209472,
                    y: 0.3283528327941895,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['west', 'south', 'east'],
                anchor: {
                    x: 0.3791666507720947,
                    y: 0.6439778327941894,
                },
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
                    x: 0.21041665077209473,
                    y: 0.3830403327941895,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north'],
                anchor: {
                    x: 0.8682291507720947,
                    y: 0.3127278327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west', 'south-east', 'east-south'],
                anchor: {
                    x: 0.6604166507720948,
                    y: 0.7752278327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'east'],
                anchor: {
                    x: 0.8026041507720947,
                    y: 0.49866533279418945,
                },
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
                    x: 0.3744791507720947,
                    y: 0.37991533279418943,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west'],
                anchor: {
                    x: 0.7135416507720947,
                    y: 0.8127278327941895,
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
                    x: 0.36979165077209475,
                    y: 0.33460283279418945,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east', 'south-west'],
                anchor: {
                    x: 0.6557291507720947,
                    y: 0.8221028327941895,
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
                    x: 0.25572915077209474,
                    y: 0.36272783279418946,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'south-west'],
                anchor: {
                    x: 0.31041665077209474,
                    y: 0.8689778327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.8197916507720947,
                    y: 0.8283528327941895,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['south', 'east'],
                anchor: {
                    x: 0.8182291507720947,
                    y: 0.6502278327941895,
                },
            },
        ],
    },
    {
        id: 'joustsAndCrests_013',
        image: '/joustsAndCrests/Jousts_And_Crests_C31_Tile_L.jpeg',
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
                    x: 0.21979165077209473,
                    y: 0.36272783279418946,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south', 'south-east'],
                anchor: {
                    x: 0.7838541507720947,
                    y: 0.6846028327941894,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.31041665077209474,
                    y: 0.8830403327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.5338541507720947,
                    y: 0.7877278327941895,
                },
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
                    x: 0.4260416507720947,
                    y: 0.08772783279418946,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'east-north', 'west-south', 'east-south'],
                anchor: {
                    x: 0.23697915077209472,
                    y: 0.4377278327941895,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.32604165077209474,
                    y: 0.21897783279418945,
                },
                adjacentCityIds: ['city_1', 'city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.42760415077209474,
                    y: 0.7096028327941895,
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
                    x: 0.4447916507720947,
                    y: 0.31429033279418944,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.6916666507720948,
                    y: 0.8689778327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.3213541507720947,
                    y: 0.8689778327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.5151041507720947,
                    y: 0.8627278327941894,
                },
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
                    x: 0.5276041507720948,
                    y: 0.35647783279418943,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.6963541507720947,
                    y: 0.8846028327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.3401041507720947,
                    y: 0.8971028327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['west-south', 'west-north'],
                anchor: {
                    x: 0.054166650772094725,
                    y: 0.40960283279418946,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'north'],
                anchor: {
                    x: 0.5010416507720947,
                    y: 0.8533528327941895,
                },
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
                    x: 0.40416665077209474,
                    y: 0.36272783279418946,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['east-north', 'east-south'],
                anchor: {
                    x: 0.9432291507720947,
                    y: 0.40022783279418944,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['south-east'],
                anchor: {
                    x: 0.7088541507720947,
                    y: 0.8846028327941895,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west'],
                anchor: {
                    x: 0.27916665077209474,
                    y: 0.8627278327941894,
                },
                adjacentCityIds: ['city_1'],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.48697915077209475,
                    y: 0.8752278327941895,
                },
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
                    x: 0.48697915077209475,
                    y: 0.05335283279418945,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'west-south', 'east-north', 'east-south'],
                anchor: {
                    x: 0.17291665077209473,
                    y: 0.5439778327941894,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-west', 'south-east'],
                anchor: {
                    x: 0.41666665077209475,
                    y: 0.9314778327941895,
                },
                adjacentCityIds: ['city_2'],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.49791665077209474,
                    y: 0.23772783279418946,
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
                    x: 0.42447915077209475,
                    y: 0.3205403327941895,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: ['south-east', 'south-west'],
                anchor: {
                    x: 0.4604166507720947,
                    y: 0.8346028327941895,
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
                    x: 0.5901041507720948,
                    y: 0.22366533279418946,
                },
            },
            {
                id: 'city_2',
                type: 'city',
                edges: ['west-north', 'west-south', 'south-west', 'south-east'],
                anchor: {
                    x: 0.20104165077209474,
                    y: 0.8096028327941894,
                },
            },
            {
                id: 'field_1',
                type: 'field',
                edges: [],
                anchor: {
                    x: 0.49010415077209474,
                    y: 0.6033528327941895,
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
                    x: 0.17447915077209472,
                    y: 0.19293618202209473,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_2',
                type: 'field',
                edges: ['east-south', 'south-east'],
                anchor: {
                    x: 0.7776041507720948,
                    y: 0.8741861820220947,
                },
                adjacentCityIds: [],
            },
            {
                id: 'field_3',
                type: 'field',
                edges: ['south-west', 'west-south'],
                anchor: {
                    x: 0.11354165077209473,
                    y: 0.8460611820220947,
                },
                adjacentCityIds: [],
            },
            {
                id: 'road_1',
                type: 'road',
                edges: ['centre', 'north'],
                anchor: {
                    x: 0.48229165077209474,
                    y: 0.06793618202209473,
                },
            },
            {
                id: 'road_2',
                type: 'road',
                edges: ['centre', 'south'],
                anchor: {
                    x: 0.31510415077209475,
                    y: 0.7835611820220947,
                },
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
