export type MeepleType =
    | 'normal'
    | 'abbot'
    | 'big'
    | 'pig'
    | 'builder'
    | 'mayor'
    | 'messenger'
    | 'scarecrow'
    | 'shepherd'
    | 'ringmistress';

export interface Meeple {
    id: string;
    playerId: string;
    type: MeepleType;
}
