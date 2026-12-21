import type { Meeple } from './meeple';

export interface Player {
    id: string;
    name: string;
    color: string;
    meeples: Meeple[];
    score: number;
}
