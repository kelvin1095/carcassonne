# TODO

## General

- **Finish layered board rendering:** `GameBoard.svelte` already renders tile images separately and computes a tile-border overlay, but `.tile-border-layer` is hidden with `display: none`. Finish and enable the background → tile images → boundary frames rendering, ensuring borders align at different zoom levels and correctly cover shared tile edges; verify preview borders and placement behavior as well.

- Better player settings screen: input name select colour

- Redesign tile placement and meeple placement box.
    - Have a large box hover on the bottom side which give the options to do things.

- Redesign player score section
    - With the tile control freed up, give larger scoring information.

- Add turn order?
    1. Place tile
    2. Place meeple
    3. Score features
    - How will interrupts work? e.g. dragon/tower/joust/siege etc

## Expansion

- Should the abbott meeple be implemented with the monastery only?

- Should use scanned tiles instead?

### Inns & Cathedrals

- Cathedrals causes finished cities tiles and coat of arms to be scored at 3 points (1 point at the end of game if unfinished).
- Big meeple has power 2.
- Inns causes roads to be scored at 2 points per tile.

### Traders & Builders

- Player who finishes city with chicken/wheat/cloth get chicken/wheat/cloth tokens equal to number in the city.
    - 10 points for player with most chicken/wheat/cloth token per category (10 to all players if tied).
- Builder placed at same time meeple (road or city).
    - If same player extends feature, remove builder. Then they get another turn.
- Pig placed at same time with meeple (field).
    - When city with coat of arms is finished, trigger end of game field rules for just pig.
    - Pig is then removed, optional to return meeple attached to pig.

### Dragon & Fairy

- If a player places a tile with dragon hoard, they must take the dragon and place it on the hoard. Player decides direction dragon is facing.
    - Dragon must face adjacent tile.
    - Then if direct line of site with meeple.
    - If multiple, player can choose.
    - Meeple cannot be placed on tile with dragon hoard.
- Dragon symbol activates dragon.
    - The player who places the dragon symbol decides the second sweep direction.
    - Orient dragon according to rules above.
    - Then place tile and proceed with turn normally.
- The player that completes a feature but scores no points can assign the fairy to one of their meeple.
    - Fairy protects meeple from dragon. Remove dragon from play.
    - Bonus 3 points if feature the meeple the fairy is attached to is complete.
    - At the start of next turn, the player decides where to place the dragon
- Magic portal allows player to place meeple on any incomplete feature

### Towers & Thieves

- Tower foundation
- Thief symbol

### Messengers & Mayors

- Mayor
- Scarecrow
- Messenger
- Town hall tile can be placed anywhere.

### Jousts & Crests

- Tournament Tile
- Emblems
- Tournament

### Siege & Defense

- Siege Tile

### Castles & Bridges

- Bridges
- Castle
- Barns

### Sheep & Shepherds

- Shepherd
- Sheep
- Geese
- Vineyard

### Circus & Artists

- Acrobat Site
- Circus Site
- The Ringmistress
