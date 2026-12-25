import type { ExpansionId } from '#lib/types/game.ts';

export interface ExpansionOption {
    id: ExpansionId;
    name: string;
    description: string;
}

/** Lists the expansion choices displayed by the game setup screen. */
export const expansionOptions: ExpansionOption[] = [
    { id: 'farmers', name: 'The Farmers', description: 'Farmers and field scoring' },
    { id: 'river', name: 'The River', description: 'River tiles and branching river layouts' },
    {
        id: 'inns-and-cathedrals',
        name: 'Inns & Cathedrals',
        description: 'Inns, cathedrals, large meeples, and extra tiles',
    },
    {
        id: 'traders-and-builders',
        name: 'Traders & Builders',
        description: 'Trade goods, builders, pigs, and extra tiles',
    },
    {
        id: 'dragon-and-fairy',
        name: 'Dragon & Fairy',
        description: 'Dragon, fairy, magic portals, and dragon hoards',
    },
    {
        id: 'towers-and-thieves',
        name: 'Towers & Thieves',
        description: 'Towers, watchmen, thieves, and extra tiles',
    },
    {
        id: 'messengers-and-mayors',
        name: 'Messengers & Mayors',
        description: 'Mayors, messengers, scarecrows, and town halls',
    },
    {
        id: 'jousts-and-crests',
        name: 'Jousts & Crests',
        description: 'Jousting tournaments, champions, prizes, and crests',
    },
    {
        id: 'siege-and-defense',
        name: 'Siege & Defense',
        description: 'Sieges, besieged cities, and defensive structures',
    },
    {
        id: 'castles-and-bridges',
        name: 'Castles & Bridges',
        description: 'Castles, bridges, barns, and extra tiles',
    },
    {
        id: 'sheep-and-shepherds',
        name: 'Sheep & Shepherds',
        description: 'Shepherds, sheep, wolves, geese, and vineyards',
    },
    {
        id: 'circus-and-artists',
        name: 'Circus & Artists',
        description: 'Circuses, acrobats, ringmasters, and artists',
    },
];
