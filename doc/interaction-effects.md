# Interaction Effects Matrix

This document is a cross-expansion fact sheet for effects that can overlap during
normal play.

## Meeple piece and feature-role terminology

A Meeple's **piece type** describes the object owned by a player. Its **role name**
describes the same physical piece based on the feature it occupies. The role is
contextual; changing the feature does not change the underlying piece type.

| Feature   | Regular Meeple role | Large Meeple role | Other role                                                |
| --------- | ------------------- | ----------------- | --------------------------------------------------------- |
| Road      | Traveller           | Large Traveller   | Builder may accompany it                                  |
| City      | Knight              | Large Knight      | Mayor is a separate piece; Builder may accompany it       |
| Monastery | Monk                | Large Monk        | —                                                         |
| Field     | Farmer              | Large Farmer      | Pig may accompany it; Scarecrow is a separate field piece |
| Tower     | Watchman            | Not placeable     | —                                                         |

The Builder is eligible only with a Regular or Large Meeple follower on a road
or city.

Use the role name when discussing placement, scoring, or interactions on that
feature. Use the piece type when discussing inventory, majority weight, Dragon
removal, Fairy eligibility, or piece identity. For example, a Regular Meeple on
a city is a Knight; the same piece on a field is a Farmer.

## Cross-piece matrix

| Interaction        | Regular Meeple                                                                    | Large Meeple                                                                    | Dragon                                                                   | Fairy                                                                                                                   | Pig                                                                                                           | Builder                                                               | Mayor                                                                                                 | Scarecrow                                                                                     | Tower / Thief                                                                    |
| ------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Regular Meeple** | —                                                                                 | Neither Regular nor Large Meeples may share an occupied feature                 | Subject to Dragon sweep removal unless it carries the Fairy              | May carry the Fairy; completion or removal returns the Fairy                                                            | Valid attached farmer for a Pig in a field; regular farmers lie on fields                                     | May accompany a Builder on a road or city                             | In a city, is a valid Mayor replacement target for an opponent Mayor                                  | No direct Scarecrow interaction; regular Meeples cannot share an occupied field               | Can be placed on Towers and acts as a Watchman                                   |
| **Large Meeple**   | Neither Large nor Regular Meeples may share an occupied feature                   | —                                                                               | Subject to Dragon sweep removal unless it carries the Fairy              | May carry the Fairy; completion or removal returns the Fairy                                                            | Valid attached farmer for a Pig in a field; large farmers lie on fields                                       | May accompany a Builder on a road or city                             | Mayor replacement targets only opponent Regular Meeples, so a Large Meeple is not replaced by a Mayor | No direct Scarecrow interaction; cannot share an occupied field with an ordinary placement    | Cannot be placed on a Tower feature                                              |
| **Dragon**         | Removes a Regular Meeple in a swept cell unless it carries the Fairy              | Removes a Large Meeple in a swept cell unless it carries the Fairy              | —                                                                        | Stops on a Fairy-bearing follower and holds the Dragon; protection is not applied to unrelated Meeples on the same cell | Removes a Pig when its attached farmer is eaten, and may also remove the Pig while sweeping the attached cell | Removes a Builder in a swept cell                                     | Removes a Mayor unless it is the protected Fairy carrier                                              | Removes a standing or lying Scarecrow unless it carries the Fairy                             | Removes a Watchman in a swept cell                                               |
| **Fairy**          | Protects and can be carried by a Regular Meeple                                   | Protects and can be carried by a Large Meeple                                   | Protects only the Fairy-bearing follower and interrupts the sweep        | —                                                                                                                       | Can share a regular or large farmer placement; the Pig is not itself protected by the Fairy                   | No attachment; may be carried by the attached regular or large Meeple | Can be carried by a Mayor; replacement removes the Fairy                                              | Can be carried while standing or lying; replacement/return removes it, laying down retains it | Can be carried by a regular Watchman; Thief scoring removes it with the Watchman |
| **Pig**            | May attach to a Regular field farmer                                              | May attach to a Large field farmer                                              | Can trigger attached-farmer removal; itself can be removed by the Dragon | Independent: the Pig can accompany a Fairy-carrying regular or large farmer                                             | —                                                                                                             | No direct effect                                                      | No direct effect on field Pigs                                                                        | Scarecrows cannot receive a Pig, later or standing                                            | No direct effect                                                                 |
| **Builder**        | May accompany a Regular Meeple on a road or city                                  | May accompany a Large Meeple on a road or city                                  | Removed if in a swept cell                                               | No attachment; a Fairy may be carried by the accompanying regular or large Meeple                                       | No direct effect                                                                                              | —                                                                     | An opponent Builder attached to a target regular Meeple is removed by replacement                     | No direct effect                                                                              | No direct effect                                                                 |
| **Mayor**          | May replace an opponent Regular Meeple in the connected city                      | May not replace a Large Meeple                                                  | Subject to Dragon sweep and Fairy protection                             | Can carry the Fairy and can trigger Fairy removal on replacement                                                        | No direct interaction                                                                                         | Replacement removes an attached opponent Builder                      | —                                                                                                     | Resolved in the same enclosure interrupt queue, but each affects a different feature type     | No direct effect                                                                 |
| **Scarecrow**      | Standing/lying Scarecrow has no direct majority interaction with a Regular Meeple | Standing/lying Scarecrow has no direct majority interaction with a Large Meeple | Subject to Dragon sweep and Fairy protection                             | May carry the Fairy; laying down retains it                                                                             | Cannot receive a Pig                                                                                          | No direct effect                                                      | Same enclosure interrupt queue; Mayors resolve before Scarecrows for each player                      | —                                                                                             | No direct effect                                                                 |
| **Tower / Thief**  | Regular Meeple may be a Watchman                                                  | Large Meeple cannot be placed as a Watchman                                     | Thief growth and Watchman scoring are independent of Dragon state        | Removes the Fairy when a carrying Watchman is scored                                                                    | No direct effect                                                                                              | No direct effect                                                      | No direct effect                                                                                      | No direct effect                                                                              | A Watchman prevents its Tower from growing during a Thief draw                   |

## Follower capability matrix

| Meeple / follower | Feature role(s)                                            |     Majority weight | Shares occupied feature | Pig eligible | Builder eligible | Fairy eligible |
| ----------------- | ---------------------------------------------------------- | ------------------: | ----------------------- | ------------ | ---------------- | -------------- |
| Regular           | Knight / Traveller / Farmer / Monk / Watchman              |                   1 | No                      | Field        | City or Road     | Yes            |
| Large             | Large Knight / Large Traveller / Large Farmer / Large Monk |                   2 | No                      | Field        | City or Road     | Yes            |
| Pig               | Pig                                                        |                   0 | No                      | —            | No               | No             |
| Builder           | Builder                                                    |                   0 | No                      | No           | —                | No             |
| Mayor             | Mayor                                                      |                   0 | Yes                     | No           | No               | Yes            |
| Scarecrow         | Scarecrow                                                  | 0 standing; 1 lying | Yes                     | No           | No               | Yes            |
| Messenger         | Messenger                                                  |                   1 | No                      | No           | No               | Yes            |
| Abbot             | Abbot                                                      |                   1 | No                      | No           | No               | Yes            |
| Shepherd          | Shepherd                                                   |                   1 | No                      | No           | No               | No             |
| Ringmistress      | Ringmistress                                               |                   1 | No                      | No           | No               | No             |

Builder and Pig Meeples do not count toward feature majorities. A Large Meeple
counts as two. Standing Mayors and Scarecrows have zero strength.

## Pig, field, and city interactions

| Interaction                                                          | Effect                                                                                           | Follow-up                                                     |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Place Pig                                                            | A Pig is offered with an eligible regular or large primary farmer on the same field              | It attaches to that farmer                                    |
| Pig with Regular or Large farmer                                     | Valid; only the Pig has zero majority weight, while the farmer retains regular or large strength | Pig owner and attached farmer must be the same player         |
| Pig with Scarecrow                                                   | Invalid                                                                                          | No Pig option is offered                                      |
| Pig with Mayor, Builder, Abbot, Messenger, Shepherd, or Ringmistress | Invalid as a Pig farmer                                                                          | These pieces cannot act as Pig farmers                        |
| Completed coat-of-arms city                                          | Triggers every Pig on a field touching a completed city                                          | The Pig scores once for that field                            |
| Pig score                                                            | Three points for each distinct completed city touching the field                                 | Example: two completed adjacent cities award six points       |
| Pig return                                                           | The Pig is removed before the keep-or-return decisions are presented                             | The Pig becomes available to its owner again                  |
| Farmer decision                                                      | The player keeps or returns the attached farmer                                                  | Keeping leaves the farmer for final field scoring             |
| End-game field score                                                 | Three points for each distinct completed city touched by the field component                     | Farmers and lying Scarecrows contribute their normal strength |
| Dragon sweep                                                         | A Pig is removed with its attached farmer                                                        | This is a cascade removal, not normal field scoring           |

Goods and Pig scoring can coexist: a completed city gives goods to the player who
placed the completing tile, while every triggered Pig awards its owner points.

## Dragon and Fairy interactions

| Trigger / piece                                 | Dragon effect                                                                                              | Fairy effect                                                                                           |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Dragon hoard tile                               | Moves the neutral Dragon to the hoard cell                                                                 | No direct effect                                                                                       |
| Dragon direction                                | Prioritizes adjacent continuous sight lines containing Meeples                                             | No direct effect                                                                                       |
| Dragon-symbol tile                              | Interrupts the turn; the Dragon sweeps twice with an orientation choice after each sweep                   | A Fairy stop can interrupt the sequence                                                                |
| Normal follower in a swept occupied cell        | Removed                                                                                                    | No effect                                                                                              |
| Attached Pig                                    | Removed when its attached farmer is eaten; a Pig on the Fairy carrier's swept cell is not itself protected | Fairy protection does not grant Pig immunity                                                           |
| Fairy-bearing follower                          | Stops the Dragon at that follower's cell and prevents removal of that follower                             | The Dragon becomes held by the Fairy owner's player                                                    |
| Holder of a Fairy-interrupted Dragon            | Redeploys at the player's turn start or when a Dragon hoard redeploys the Dragon                           | Protects the carrier until redeployment; a carrying-feature completion or removal can detach the Fairy |
| Other Meeples on the Fairy carrier's board cell | May be eaten: protection applies to the Fairy-bearing follower, not every Meeple on the cell               | No broad cell-wide protection                                                                          |
| Magic portal                                    | Dragon-hoard cells remain unavailable as portal destinations                                               | The placed follower becomes eligible for normal Fairy attachment rules if it is an eligible type       |

Held-Dragon redeployment and Dragon-hoard placement occur only at their
authoritative blocking actions; ordinary tile placement does not move or
redeploy the Dragon on its own.

## Fairy eligibility and lifecycle

| Phase                           | Effect                                                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Placement trigger               | After a completed road or city, the active player may place the Fairy only if that player has no feature majority |
| Eligible carrier                | A surviving regular, large, Abbot, Mayor, Messenger, or Scarecrow owned by the active player                      |
| Ineligible carrier              | Pig, Builder, Shepherd, and Ringmistress                                                                          |
| Carrying-feature completion     | Awards three points to the Fairy owner and returns the Fairy                                                      |
| Final scoring                   | Awards three points to the owner of the remaining Fairy carrier                                                   |
| Dragon sweep                    | Protects the carrier, stops the sweep, and holds the Dragon                                                       |
| Mayor replacement               | Returns the Fairy if the target follower carries it or the Mayor itself carries it                                |
| Scarecrow replacement or return | Returns the Fairy; laying the Scarecrow down retains it                                                           |
| Thief Watchman scoring          | Returns the Fairy with the scored Watchman                                                                        |
| Majority scoring                | The Fairy grants no Meeple strength or feature-majority vote                                                      |

## Builder, large Meeple, and feature interactions

| Interaction                   | Effect                                                                                                                              |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Builder on road or city       | Can accompany only a regular or large Meeple                                                                                        |
| Builder bonus trigger         | When that player's Builder feature is extended, the Builder is removed and the player receives a pending bonus turn                 |
| Builder completion            | Ordinary Meeples in the completed feature return normally; the Builder has already returned and has no majority weight              |
| Builder and Dragon            | The Builder is removed if its cell is crossed by the Dragon                                                                         |
| Builder and Mayor replacement | An opponent Builder attached to a target regular city Meeple is removed with it                                                     |
| Builder and Fairy             | The Fairy is carried by the regular or large Meeple, not the Builder                                                                |
| Large Meeple                  | Counts as two for road, city, and field majority calculations                                                                       |
| Inn                           | Completed Inn road: two points per road tile; unfinished Inn road: one point per road tile                                          |
| Cathedral                     | Completed Cathedral city: three points per city tile or coat of arms; unfinished Cathedral city: one point per tile or coat of arms |

## Mayor and Scarecrow interactions

| Mechanic                  | Mayor                                                                                                            | Scarecrow                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Placement                 | City, including an occupied city                                                                                 | Field, including an occupied field                                                                     |
| Majority strength         | 0                                                                                                                | 0 standing; 1 lying                                                                                    |
| Sharing                   | May share an occupied city                                                                                       | May share an occupied field                                                                            |
| Activation                | The Mayor's own tile/city is enclosed on all four sides                                                          | A standing Scarecrow's field segment becomes enclosed by all four adjacent cells                       |
| Replacement or conversion | Replaces one opponent regular Meeple in the connected city with an available regular Meeple from the Mayor owner | Replace with an available regular lying farmer, lay down as a strength-one farmer, or return to supply |
| Fairy                     | Replacement removes the Fairy if carried by the target or Mayor                                                  | Replacement or return removes the Fairy; lay-down retains it                                           |
| Pig                       | No direct interaction                                                                                            | Cannot receive a Pig standing or later                                                                 |
| Builder                   | Replacement removes an attached opponent Builder                                                                 | No direct interaction                                                                                  |
| Dragon                    | Normal follower removal, except a Fairy-bearing Mayor can stop and hold the Dragon                               | Normal follower removal, except a Fairy-bearing Scarecrow can stop and hold the Dragon                 |
| Field or feature score    | Strength-zero; no majority contribution                                                                          | Standing zero and no field points until end-game; lying counts as one farmer                           |
| Once-only resolution      | A Mayor interrupt occurs once for its transition to enclosed                                                     | A standing Scarecrow interrupt occurs once for its transition to enclosed                              |

A composite Mayor or Scarecrow tile uses occupied board cells for enclosure,
not the number of feature tiles. Enclosure is determined by the four directly
surrounding cells.

### Enclosure interrupt priority

For existing and newly placed pieces, resolution starts with the active player
and continues in turn order. Each player resolves Mayors before Scarecrows.
Existing-piece interrupts run before ordinary Meeple placement; newly placed
Mayor or Scarecrow interrupts run before completed-feature scoring.

## Messenger interactions

| Mechanic            | Effect                                                                                         |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| Placement           | A Messenger replaces a Regular Meeple on a road.                                               |
| Majority strength   | Counts as one in road and city majorities.                                                     |
| Completed road      | Its owner may return it to supply or move it to an eligible incomplete road or city.           |
| Multiple Messengers | Each decision resolves once in clockwise player order.                                         |
| City destination    | The Messenger remains in the city and returns normally when that city completes.               |
| Fairy               | The Messenger may carry the Fairy; Fairy completion or removal follows the normal Fairy rules. |
| Pig and Builder     | The Messenger cannot accompany or be replaced by a Pig or Builder.                             |

Messenger destinations come from the completed road's local junction and adjacent-city metadata.
The metadata is stored on each road feature; it is not inferred from unrelated future tiles.

## Tower, Thief, and Watchman interactions

| Piece / trigger                     | Tower or Thief effect                                                                             | Interactions                                                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Tower foundation                    | Consumes one of twenty shared floor tokens and creates or grows a Tower                           | One floor per distinct tower foundation on the placed tile                                              |
| New Watchman placement              | A regular Meeple may be placed on a Tower at or within the Tower height in the same row or column | An occupied Tower replaces its Watchman; the former owner scores 2 points, and an attached Fairy leaves |
| Thief draw                          | Adds one floor to every eligible unoccupied Tower, subject to inventory and a five-height limit   | Towers with Watchmen or occupied feature records do not grow                                            |
| No Watchmen                         | The Thief becomes the scorecard and a replacement Tower or regular tile is drawn                  | If no replacement is available, the game proceeds to final scoring                                      |
| Watchmen present                    | Their owners score the Thief tile value plus the previous scorecard value, as applicable          | The Watchmen and their carried Fairy are returned                                                       |
| Remaining Watchman at final scoring | Five points plus the current scorecard Thief value                                                | Five points if no scorecard tile remains                                                                |
| Dragon                              | Removes a Watchman in a swept occupied cell                                                       | A Fairy-bearing Watchman protects that follower and holds the Dragon                                    |
| Magic portal                        | No direct Tower-range change                                                                      | No portal destination at or beyond a Dragon-hoard cell                                                  |

Tower selection is blocking if floor inventory is smaller than the number of
eligible Towers; the player selects exactly the required distinct Towers.

## Goods and ordinary scoring interactions

| Interaction              | Effect                                                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Completed city goods     | Wheat, cloth, and chicken symbols go to the player who placed the completing tile, not necessarily the city majority winner |
| Goods end-game scoring   | Ten points per goods type to all tied non-zero leaders of that type                                                         |
| Feature majorities       | Tied highest Meeple weight receives full feature points; Builder and Pig Meeples are ignored                                |
| Large Meeple             | Weight two in feature and field majority calculations                                                                       |
| Pig                      | Pig points are independent of feature majority                                                                              |
| Fairy                    | Fairy points are independent three-point bonuses and do not add majority strength                                           |
| Completed Meeples        | Ordinary Meeples return to their owners; Builder and Pig Meeples follow their own removal rules                             |
| Completed-road Messenger | The Messenger stays instead of returning; its owner then chooses an eligible incomplete road or city, or supply             |
| Standing Scarecrow       | No field score until end-game and no majority strength                                                                      |
| Lying Scarecrow          | One field majority point of strength and a normal end-game field score                                                      |

## Canonical resolution order

Post-placement effects resolve in this order:

```text
Completed-feature / Thief score
-> Messenger decisions
-> Pig decisions
-> Fairy placement
-> Dragon-hoard placement
-> Builder double-turn confirmation
-> next turn
```

Unavailable actions are skipped. Mayor and Scarecrow enclosure interrupts occur
before ordinary Meeple placement for existing pieces and before completed-feature
scoring for pieces placed in the current turn.
