import type { ExpansionId } from '#lib/types/game.ts';
import type { FeatureType, MeeplePlacementTarget } from '#lib/types/tiles.ts';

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

export type MeeplePlacementCategory = 'primary' | 'additional';

export interface MeepleDefinition {
    name: string;
    expansionId: ExpansionId | null;
    startingCount: number;
    startingOrder: number;
    startingCountByExpansion?: Partial<Record<ExpansionId, number>>;
    placeableFeatureTypes: readonly FeatureType[];
    placementCategory: MeeplePlacementCategory | null;
    majorityWeight: number;
    canCarryFairy: boolean;
    canBePigFarmer: boolean;
    canBeBuilderFollower: boolean;
    defaultPlacementState: 'standing' | 'lying';
    defaultPlacementStatesByFeatureType?: Partial<Record<FeatureType, 'standing' | 'lying'>>;
    canShareOccupiedFeature: boolean;
}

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

export interface PendingMayorDecision {
    mayorMeepleId: string;
    playerId: string;
}

export interface PendingScarecrowDecision {
    scarecrowMeepleId: string;
    playerId: string;
}

export interface MessengerMoveTarget extends MeeplePlacementTarget {
    key: string;
    type: 'road' | 'city';
}

export interface PendingMessengerDecision {
    messengerMeepleId: string;
    playerId: string;
    targets: MessengerMoveTarget[];
}

export type PendingEnclosureDecision =
    ({ type: 'mayor' } & PendingMayorDecision) | ({ type: 'scarecrow' } & PendingScarecrowDecision);
