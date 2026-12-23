import type { ExpansionId } from '#lib/types/game.ts';

export interface ExpansionOption {
    id: ExpansionId;
    name: string;
    description: string;
}

/** Lists the expansion choices displayed by the game setup screen. */
export const expansionOptions: ExpansionOption[] = [
    { id: 'farmers', name: 'The Farmer', description: 'Farmers and field scoring' },
    { id: 'river', name: 'The River', description: 'River tiles and branching river layouts' },
    {
        id: 'inns-and-cathedrals',
        name: 'Inns & Cathedrals',
        description: 'Inns, cathedrals, large meeples, and extra tiles',
    },
    {
        id: 'traders-and-builders',
        name: 'Traders & Builders',
        description: 'Goods, builders, pigs, and extra tiles',
    },
    {
        id: 'dragon-and-fairy',
        name: 'Dragon & Fairy',
        description: 'Dragons, fairies, dragons eating meeple, and extra tiles',
    },
    {
        id: 'towers-and-thieves',
        name: 'Towers & Thieves',
        description: 'Towers, thieves, and capturing meeples, and extra tiles',
    },
    {
        id: 'messengers-and-mayors',
        name: 'Messengers & Mayors',
        description: 'Mayors, scarecrow, barns, and messengers, and extra tiles',
    },
    {
        id: 'jousts-and-crests',
        name: 'Jousts & Crests',
        description: 'Knights, jousting tournaments, and coats of arms',
    },
    {
        id: 'siege-and-defense',
        name: 'Siege & Defense',
        description: 'Sieges, besieged cities, and defensive actions',
    },
    {
        id: 'castles-and-bridges',
        name: 'Castles & Bridges',
        description: 'Castles, bridges, and new building opportunities',
    },
    {
        id: 'sheep-and-shepherds',
        name: 'Sheep & Shepherds',
        description: 'Shepherds, sheep flocks, and wolves',
    },
    {
        id: 'circus-and-artists',
        name: 'Circus & Artists',
        description: 'Circuses, acrobats, and performing artists',
    },
];
