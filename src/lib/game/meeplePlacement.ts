import type { ExpansionId } from '#lib/types/game.ts';
import type {
    AvailableMeepleType,
    Meeple,
    MeeplePlacementOptions,
    MeepleType,
} from '#lib/types/meeple.ts';
import type { FeatureType } from '#lib/types/tiles.ts';

/** Checks whether a meeple type is allowed for an expansion and feature type. */
export function canPlaceMeepleType(
    type: MeepleType,
    featureType: FeatureType,
    selectedExpansionIds: ExpansionId[],
): boolean {
    switch (type) {
        case 'normal':
            return true;
        case 'big':
            return selectedExpansionIds.includes('inns-and-cathedrals');
        case 'builder':
            return (
                selectedExpansionIds.includes('traders-and-builders') &&
                (featureType === 'city' || featureType === 'road')
            );
        case 'pig':
            return selectedExpansionIds.includes('traders-and-builders') && featureType === 'field';
        default:
            return false;
    }
}

/** Builds the primary and additional meeple choices for a feature. */
export function getMeeplePlacementOptions(
    availableMeeples: Meeple[],
    featureType: FeatureType,
    selectedExpansionIds: ExpansionId[],
): MeeplePlacementOptions {
    const getAvailableTypes = (types: MeepleType[]): AvailableMeepleType[] =>
        types.flatMap((type) => {
            if (!canPlaceMeepleType(type, featureType, selectedExpansionIds)) return [];
            const count = availableMeeples.filter((meeple) => meeple.type === type).length;
            return count > 0 ? [{ type, count }] : [];
        });

    const primary = getAvailableTypes(['normal', 'big']);
    return {
        primary,
        additional: primary.length > 0 ? getAvailableTypes(['builder', 'pig']) : [],
    };
}

/** Resolves one valid primary meeple and optional additional meeples. */
export function resolveMeeplePlacement(
    meepleTypes: MeepleType[],
    options: MeeplePlacementOptions,
    availableMeeples: Meeple[],
): Meeple[] | null {
    if (meepleTypes.length === 0 || new Set(meepleTypes).size !== meepleTypes.length) {
        return null;
    }

    const primaryTypes = new Set(options.primary.map(({ type }) => type));
    const additionalTypes = new Set(options.additional.map(({ type }) => type));
    const selectedPrimaryTypes = meepleTypes.filter((type) => primaryTypes.has(type));
    if (
        selectedPrimaryTypes.length !== 1 ||
        meepleTypes.some((type) => !primaryTypes.has(type) && !additionalTypes.has(type))
    ) {
        return null;
    }

    const meeples = meepleTypes.map((type) =>
        availableMeeples.find((meeple) => meeple.type === type),
    );
    if (meeples.some((meeple) => !meeple)) return null;

    return meeples.filter((meeple): meeple is Meeple => meeple !== undefined);
}
