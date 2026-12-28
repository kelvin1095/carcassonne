export type MeepleType =
    | 'regular'
    | 'abbot'
    | 'large'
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

export interface PendingPigDecision {
    pigMeepleId: string;
    farmerMeepleId: string;
    playerId: string;
    points: number;
}
