import { getAvailableMeepleCounts, initializePlayers } from '#lib/game/players.ts';
import type { ExpansionId } from '#lib/types/game.ts';
import type { MeepleType } from '#lib/types/meeple.ts';
import type { Player } from '#lib/types/player.ts';
import type { PlacedTile } from '#lib/types/tiles.ts';

export interface PlayerManagerHost {
    players: Player[];
    currentPlayerIndex: number;
    readonly currentPlayer: Player | null;
}

export class PlayerManager {
    /** Initializes player setup and available Meeples. */
    constructor(private readonly host: PlayerManagerHost) {}

    /** Creates players for the selected player count. */
    initialize(playerCount: number, expansionIds: readonly ExpansionId[]): void {
        this.host.players = initializePlayers(playerCount, [...expansionIds] as ExpansionId[]);
        this.host.currentPlayerIndex = 0;
    }

    /** Returns available Meeple counts. */
    getAvailableMeepleCounts(
        player: Player,
        placedTiles: readonly PlacedTile[],
        reservedMeepleIds: readonly string[] = [],
    ): { type: MeepleType; count: number }[] {
        const counts = getAvailableMeepleCounts(player, [...placedTiles]);
        const reservedBuilderCount = player.meeples.filter(
            ({ id, type }) => type === 'builder' && reservedMeepleIds.includes(id),
        ).length;
        return counts.map((count) =>
            count.type === 'builder'
                ? { ...count, count: Math.max(0, count.count - reservedBuilderCount) }
                : count,
        );
    }
}
