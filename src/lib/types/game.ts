import type { Direction, MeeplePlacement, PlacedTile, TileDefinition } from '#lib/types/tiles.ts';
import type { MeepleType } from '#lib/types/meeple.ts';

export type ExpansionId =
    | 'river'
    | 'farmers'
    | 'inns-and-cathedrals'
    | 'traders-and-builders'
    | 'dragon-and-fairy'
    | 'towers-and-thieves'
    | 'messengers-and-mayors'
    | 'jousts-and-crests'
    | 'siege-and-defense'
    | 'castles-and-bridges'
    | 'sheep-and-shepherds'
    | 'circus-and-artists';

export interface GameSetupOptions {
    playerCount: number;
    selectedExpansionIds: ExpansionId[];
}

export interface PlacementRequest {
    tile: TileDefinition;
    x: number;
    y: number;
    rotation: number;
}

export interface PlacementResult {
    placed: boolean;
    placedTile?: PlacedTile;
}

export interface DragonState {
    cellX: number;
    cellY: number;
    direction: Direction;
}

export interface ScoreEvent {
    id: string;
    kind: 'completed-feature' | 'pig' | 'end-game';
    label: string;
    points: { playerId: string; points: number }[];
    returnedMeepleIds: string[];
    returnedMeeplePlacements: {
        tileX: number;
        tileY: number;
        placement: MeeplePlacement;
    }[];
    cells: { x: number; y: number }[];
}

export interface FairyPlacementTarget {
    meepleId: string;
    type: MeepleType;
    tileX: number;
    tileY: number;
    cellX: number;
    cellY: number;
    featureId: string;
}

export type TurnPhase =
    | 'placing-tile'
    | 'dragon-symbol-confirm'
    | 'placing-held-dragon'
    | 'placing-dragon'
    | 'orienting-dragon-after-first-sweep'
    | 'orienting-dragon-after-second-sweep'
    | 'placing-meeple'
    | 'resolving-scores'
    | 'placing-fairy'
    | 'resolving-pigs'
    | 'builder-double-turn-confirm'
    | 'game-over';
