import type { Direction, PlacedTile, TileDefinition } from '#lib/types/tiles.ts';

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

export type TurnPhase =
    | 'placing-tile'
    | 'placing-dragon'
    | 'orienting-dragon-after-first-sweep'
    | 'orienting-dragon-after-second-sweep'
    | 'placing-meeple'
    | 'resolving-pigs'
    | 'builder-double-turn-ack';
