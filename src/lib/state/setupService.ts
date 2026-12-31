import { MAX_PLAYER_COUNT, MIN_PLAYER_COUNT } from '#lib/game/config.ts';
import type { ExpansionId } from '#lib/types/game.ts';

const SUPPORTED_EXPANSION_IDS: readonly ExpansionId[] = [
    'river',
    'farmers',
    'inns-and-cathedrals',
    'traders-and-builders',
    'dragon-and-fairy',
    'towers-and-thieves',
    'messengers-and-mayors',
    'jousts-and-crests',
    'siege-and-defense',
    'castles-and-bridges',
    'sheep-and-shepherds',
    'circus-and-artists',
];

export class SetupService {
    validatePlayerCount(playerCount: number): void {
        if (
            !Number.isInteger(playerCount) ||
            playerCount < MIN_PLAYER_COUNT ||
            playerCount > MAX_PLAYER_COUNT
        ) {
            throw new RangeError(
                `Player count must be between ${MIN_PLAYER_COUNT} and ${MAX_PLAYER_COUNT}`,
            );
        }
    }

    normalizeExpansionIds(expansionIds: readonly ExpansionId[]): ExpansionId[] {
        return [...new Set(expansionIds)];
    }

    validateExpansionIds(expansionIds: readonly ExpansionId[]): void {
        const normalized = this.normalizeExpansionIds(expansionIds);
        if (normalized.length !== expansionIds.length) {
            throw new Error('Duplicate expansion IDs are not allowed');
        }
        for (const expansionId of normalized) {
            if (!SUPPORTED_EXPANSION_IDS.includes(expansionId)) {
                throw new Error(`Unsupported expansion ID: ${String(expansionId)}`);
            }
        }
    }

    validateSetupPlayerCount(playerCount: number): void {
        this.validatePlayerCount(playerCount);
    }
}
