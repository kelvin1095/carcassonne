import type { GameSnapshot } from '#lib/types/game.ts';
import { isGameSnapshot } from '#lib/state/gameSnapshotShape.ts';
import {
    hasValidSnapshotReferences,
    isRestoredTurnActionConsistent,
} from '#lib/state/gameSnapshotSemantics.ts';

export class GameSnapshotError extends Error {
    /** Initializes a general game snapshot error. */
    constructor(message: string) {
        super(message);
        this.name = 'GameSnapshotError';
    }
}

export class InvalidGameSnapshotError extends GameSnapshotError {
    /** Initializes an invalid snapshot error. */
    constructor(message = 'Invalid game snapshot') {
        super(message);
        this.name = 'InvalidGameSnapshotError';
    }
}

export class SnapshotTurnActionConsistencyError extends InvalidGameSnapshotError {
    /** Initializes a turn-action consistency snapshot error. */
    constructor() {
        super('Snapshot turn action does not match pending state');
        this.name = 'SnapshotTurnActionConsistencyError';
    }
}

/** Creates an isolated copy of a game snapshot. */
export function copyGameSnapshot(snapshot: GameSnapshot): GameSnapshot {
    try {
        return structuredClone(snapshot);
    } catch {
        throw new InvalidGameSnapshotError('Invalid serializable game snapshot');
    }
}

/** Validates and converts an unknown value into a game snapshot. */
export function parseGameSnapshot(value: unknown): GameSnapshot {
    if (!isGameSnapshot(value)) {
        throw new InvalidGameSnapshotError('Invalid game snapshot player state');
    }

    if (!isRestoredTurnActionConsistent(value)) {
        throw new SnapshotTurnActionConsistencyError();
    }

    if (!hasValidSnapshotReferences(value)) {
        throw new InvalidGameSnapshotError('Invalid game snapshot reference state');
    }

    return copyGameSnapshot(value);
}
