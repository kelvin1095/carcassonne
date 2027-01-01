import type {
    Direction,
    MeeplePlacement,
    PlacedTile,
    TileDeckEntry,
    TileDefinition,
} from '#lib/types/tiles.ts';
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

export interface GameSnapshotSetup {
    selectedExpansionIds: ExpansionId[];
    options: GameStateOptions;
}

export interface GameSnapshot {
    setup: GameSnapshotSetup;
    tileDeck: TileDeckEntry[];
    towerTileDeck: TileDefinition[];
    playArea: PlayAreaState;
    deckReady: boolean;
    placedTiles: PlacedTile[];
    towers: TowerState[];
    rotation: number;
    players: import('#lib/types/player.ts').Player[];
    currentPlayerIndex: number;
    turnAction: TurnAction;
    pendingMeepleTile: PlacedTile | null;
    pendingFairyDecision: boolean;
    pendingHeldDragonHoard: { cellX: number; cellY: number } | null;
    pendingMessengerDecisions: import('#lib/types/meeple.ts').PendingMessengerDecision[];
    pendingPigDecisions: import('#lib/types/meeple.ts').PendingPigDecision[];
    pendingEnclosureDecisions: import('#lib/types/meeple.ts').PendingEnclosureDecision[];
    pendingBuilderDoubleTurn: { playerId: string; meepleIds: string[] } | null;
    builderDoubleTurnActive: boolean;
    scoreEvents: ScoreEvent[];
    gameOver: boolean;
    endGameScoringResolved: boolean;
    endGameTownHallPlacementActive: boolean;
    selectedNextTileChoice: { choiceId: string; tile: TileDefinition } | null;
    selectedTileSource: 'draw' | 'townHall' | null;
    includeDragonSymbolsOnNextDraw: boolean;
    enclosureContinuation: 'place-meeple' | 'scoring';
}

export interface GameStateOptions {
    repeatDrawDeck?: boolean;
    enableEndGameScoring?: boolean;
    townHallTile?: TileDefinition;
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

export type DragonLocation =
    | { type: 'play-area' }
    | { type: 'board'; state: DragonState }
    | { type: 'held-by-player'; playerId: string };

export type FairyLocation = { type: 'play-area' } | { type: 'carried-by-meeple'; meepleId: string };

export interface PlayAreaState {
    dragon: DragonLocation;
    fairy: FairyLocation;
    towerFloorTokensRemaining: number;
    stolenTile: TileDefinition | null;
}

export interface TowerState {
    tileX: number;
    tileY: number;
    cellX: number;
    cellY: number;
    featureId: string;
    height: number;
    meepleId?: string;
}

export interface ScoreEvent {
    id: string;
    kind: 'completed-feature' | 'pig' | 'thief' | 'end-game';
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

export type TurnAction =
    | { readonly type: 'choose-tile-source'; readonly playerId: string }
    | { readonly type: 'draw-or-place-tile' }
    | { readonly type: 'confirm-unplaceable-tile'; readonly tileId: string }
    | { readonly type: 'place-meeple'; readonly tileId: string }
    | { readonly type: 'resolve-score'; readonly eventId: string }
    | { readonly type: 'resolve-pig'; readonly decisionId: string }
    | {
          readonly type: 'resolve-mayor';
          readonly mayorMeepleId: string;
          readonly playerId: string;
          readonly candidateMeepleIds: readonly string[];
      }
    | {
          readonly type: 'resolve-scarecrow';
          readonly scarecrowMeepleId: string;
          readonly playerId: string;
          readonly canReplace: boolean;
      }
    | {
          readonly type: 'resolve-messenger';
          readonly messengerMeepleId: string;
          readonly playerId: string;
          readonly targetKeys: readonly string[];
      }
    | { readonly type: 'place-fairy'; readonly meepleIds: readonly string[] }
    | { readonly type: 'redeploy-held-dragon'; readonly playerId: string }
    | { readonly type: 'confirm-dragon-symbol'; readonly tileId: string }
    | {
          readonly type: 'confirm-tower-effect';
          readonly tileId: string;
          readonly kind: 'foundation' | 'thief';
          readonly floorsAdded: number;
          readonly replaceDraw?: boolean;
      }
    | {
          readonly type: 'select-thief-tower-floors';
          readonly tileId: string;
          readonly floorsToAdd: number;
          readonly towerKeys: readonly string[];
      }
    | { readonly type: 'orient-dragon'; readonly sweep: 'first' | 'second' }
    | { readonly type: 'place-dragon-hoard'; readonly tileId: string }
    | { readonly type: 'confirm-builder-double-turn'; readonly playerId: string }
    | { readonly type: 'game-over' };
