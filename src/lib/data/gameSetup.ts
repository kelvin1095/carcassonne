import type { ExpansionId } from '#lib/types/game.ts';

export interface ExpansionOption {
    id: ExpansionId;
    name: string;
    description: string;
    status: 'implemented' | 'preview' | 'catalog';
}

/** Lists the expansion choices displayed by the game setup screen. */
export const expansionOptions: ExpansionOption[] = [
    {
        id: 'farmers',
        name: 'The Farmers',
        description: 'Farmers and field scoring',
        status: 'implemented',
    },
    {
        id: 'river',
        name: 'The River',
        description: 'River tiles and branching river layouts',
        status: 'implemented',
    },
    {
        id: 'inns-and-cathedrals',
        name: 'Inns & Cathedrals',
        description: 'Inns, cathedrals, large meeples, and extra tiles',
        status: 'implemented',
    },
    {
        id: 'traders-and-builders',
        name: 'Traders & Builders',
        description: 'Trade goods, builders, pigs, and extra tiles',
        status: 'implemented',
    },
    {
        id: 'dragon-and-fairy',
        name: 'Dragon & Fairy',
        description: 'Dragon, fairy, magic portals, and dragon hoards',
        status: 'implemented',
    },
    {
        id: 'towers-and-thieves',
        name: 'Towers & Thieves',
        description: 'Towers, watchmen, thieves, and extra tiles',
        status: 'implemented',
    },
    {
        id: 'messengers-and-mayors',
        name: 'Messengers & Mayors',
        description: 'Mayors, messengers, scarecrows, and town halls',
        status: 'implemented',
    },
    {
        id: 'jousts-and-crests',
        name: 'Jousts & Crests',
        description: 'Jousting tournaments, champions, prizes, and crests',
        status: 'catalog',
    },
    {
        id: 'siege-and-defense',
        name: 'Siege & Defense',
        description: 'Sieges, besieged cities, and defensive structures',
        status: 'catalog',
    },
    {
        id: 'castles-and-bridges',
        name: 'Castles & Bridges',
        description: 'Castles, bridges, barns, and extra tiles',
        status: 'catalog',
    },
    {
        id: 'sheep-and-shepherds',
        name: 'Sheep & Shepherds',
        description: 'Shepherds, sheep, wolves, geese, and vineyards',
        status: 'catalog',
    },
    {
        id: 'circus-and-artists',
        name: 'Circus & Artists',
        description: 'Circuses, acrobats, ringmasters, and artists',
        status: 'preview',
    },
];
