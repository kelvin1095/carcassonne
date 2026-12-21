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

export interface AvailableMeepleType {
    type: MeepleType;
    count: number;
}

export interface MeeplePlacementOptions {
    primary: AvailableMeepleType[];
    additional: AvailableMeepleType[];
}
