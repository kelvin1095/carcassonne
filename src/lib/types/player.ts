import type { Meeple } from './meeple';

export type GoodsType = 'chicken' | 'wheat' | 'cloth';

export interface Player {
    id: string;
    name: string;
    color: string;
    meeples: Meeple[];
    townHallAvailable: boolean;
    score: number;
    goods: Record<GoodsType, number>;
}
