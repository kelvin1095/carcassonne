import type { PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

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
    expansions: ExpansionId[];
}

export interface DragPosition {
    x: number;
    y: number;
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

export type TurnPhase = 'placing-tile' | 'placing-meeple' | 'resolving-pigs';
