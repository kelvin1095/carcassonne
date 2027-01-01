# Scoring

## Score calculation

Scoring is split into pure calculations and reactive presentation:

- `feature.ts` builds connected feature components.
- `featureScoring.ts` calculates completed and unfinished feature points.
- `majorityScoring.ts` finds tied Meeple majorities and awards points.
- `postPlacementScoring.ts` applies points and Meeple returns after a tile turn.
- `endGameScoring.ts` applies unfinished-feature, field, goods, and Fairy points.
- `scorePresentation.ts` creates queue events for UI presentation.

Calculating and applying a score are separate. Continuing or skipping presentation never reapplies
points.

## Feature components

A feature component is one connected road, city, field, monastery, or other feature network.
The feature index rotates tile segments, maps them to board cells, and follows matching feature
IDs and edge connections.

A completed road or city has no open feature boundaries. A monastery is complete when all eight
surrounding board cells are occupied. A field component is considered complete for scoring only
through the completed cities next to it.

## Completed features

When a tile placement completes one or more features:

- A road scores one point per distinct tile in the connected component.
- A city scores two points per distinct tile and coat of arms.
- A monastery scores one point for its own tile and each occupied adjacent non-Town-Hall tile.
- Inns and Cathedrals modify road and city totals as implemented.

The tied players with the highest Meeple weight receive the full component score. Builder and Pig
Meeples do not count toward feature majorities. A large Meeple counts as two.

Completed Meeples return to their owners. A Messenger on a completed road stays on that road
while the owner resolves where to move or return it. The UI may temporarily restore removed
Meeples, including that Messenger, at their board positions while a score event is presented.

## Messengers

A Messenger may replace a Regular Meeple on a road and counts as one toward road and city
majorities. When that road completes, the owner's pending Messenger decision is resolved after
score presentation.

The Messenger can return to supply or move to:

- an incomplete road segment reached through an eligible junction, or
- an incomplete city adjacent to an eligible road ending.

Multiple Messengers resolve in clockwise player order. A Messenger moved to a city remains there
and is returned when that city completes.

## Unfinished features

At game end:

- Each unfinished road scores one point per distinct tile.
- Each unfinished city scores one point per distinct tile and coat of arms.
- A cathedral does not apply its completed-city multiplier to an unfinished city.
- Each unfinished monastery scores one point for the monastery tile and each occupied adjacent
  non-Town-Hall tile, for a maximum of nine. A Town Hall counts toward monastery completion but
  contributes zero points.

Fields are not scored as ordinary features. Instead, each farmer field is associated with the
completed cities it touches.

## Fields

Farmers are enabled only by the Farmers expansion. A field scores three points for each distinct
completed city touching the field component. Every tied player with the highest Meeple weight
receives the field's points.

A field's `adjacentCityIds` are references to city feature IDs on the same tile. Invalid
references throw an internal error instead of silently awarding points.

## Pigs

When Traders & Builders is active, a Pig can accompany a farmer on a field. Completing a coat-of-
arms city triggers every Pig on a field touching a completed city.

Each trigger scores three points per completed adjacent city and asks for a farmer decision:

- Return the attached farmer, or
- Keep the farmer in the field.

The Pig itself is returned before the decision queue is resolved.

## Goods

Completing a city adds wheat, cloth, and chicken attributes to the player who placed the
completing tile. Goods are not awarded to the player who happens to own the majority Meeple.

At end-game scoring, each goods type awards ten points to all tied players holding the highest
non-zero quantity of that goods type.

## Fairy

The Fairy belongs to Dragon & Fairy. After a completed road or city where the active player does
not have the majority, the active player may attach the Fairy to one of their eligible surviving
followers.

Completing a feature carrying the Fairy awards three points to the Fairy's owner and returns the
Fairy. If the Fairy remains attached at game end, its owner receives three points.

## Towers and Watchmen

Tower foundations build tower height while floor tokens remain. Watchmen placed on Towers can be
scored by Thief symbols or final scoring.

Thief scoring awards the Thief tile's points and the prior scorecard tile's points, as applicable,
to each Watchman owner and returns the Watchmen. At final scoring, each remaining Watchman scores
five points plus the scorecard Thief value, or five points if no scorecard tile remains.
Replacing a Watchman on an occupied Tower awards 2 points to the former Watchman owner.

## Event queue

The state queue presents:

1. Completed-feature and Thief score events.
2. Messenger decisions.
3. Pig decisions.
4. Fairy placement.
5. Dragon-hoard placement.
6. Builder double-turn confirmation.
7. End-game game-over.

End-game scoring runs once. `endGameScoringResolved` prevents repeat application, and score events
cannot apply points again. See [Turn actions](./turn-actions.md) for the blocking-action priority.
