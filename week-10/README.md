# vgungame
This project will be about a basic shooter game, this is going to rely on a mouse and keyboard to shoot. As of now, this game is not as polished, and is more focused on the physics and how it works first, so not much of "design," but more on functionality, maybe even like a sandbox game.

![Sample](assets/Sample.png)

# Code Info
So this game is displayed on the web, which is through a canvas and html. The main part of this project is the actual game, which is through javascript.

Note: I just added a bug fix from week 11 to week 10, which was an important fix, I hope this wouldn't be minded much

# Game
This is a link to the web game (for week 10)
https://jimuv.github.io/vgungame/week-10/

# How to play
Note: This is only for PC, on the web
### Website and Canvas
On the website, if you scroll down, you should be able to see another "How to play", there are interactive tab buttons where you can further click for details on certain information.

On the game canvas, there is a tutorial, once you press "Start game", "Tutorial", and then select a map (Map2 recommended). There is also another advanced tutorial which goes more in depth (less on basics), into the game functions.

For gamemodes, there is sandbox, 5 wave, Normal mode,  Hard mode, endless mode, story mode, and scav mode. Note: "5 wave" came from Week 1 and the rest is from other weeks, and "sandbox" is to test everything out without much enemies

Note: after completing 5 Wave mode or other gamemodes, There are 3 buttons, which allows you to retry, go to next difficulty, and mode selection.

### Keybinds
The basics of this game is that you press 'f' to shoot, 'g' to melee, and shortcuts are 'm' for menu, 'n' for shop, 'h' for toggling enemy healthbars, and 'esc' or 'p' to pause/resume the game (note: spear has hold 'g' to charge)

For abilities, you hold 't', and press either from '1' - '7' to choose which to use, as of now there are grenade, speed, shield (build/demolish is exclusive to engineer class, refer to class selection)

For player movement, use WASD to move in 4 directions, "Q" to dash forward, and "Shift" to sprint.

For interactables, press E to interact with objects (such as doors, batteries, bags, terminals, mystery box, etc.)

For the scav mode gamemode, which uses an inventory, press 'X' to drop an item, and from '1' '2' '3' '4' or '5' to swap. For rations and drinking, press '6' or '7' to consume. For medkits/bandages, press f when holding.

For others/misc, Press K for controls hint and Shift + B for FPS counter

There are also environment interactables, where a ball goes over it and get debuffs/buffs. (Hazards, mud, etc)

You could rebind keys on the keybinds menu, which you can get to by going to settings then clicking keybinds (refer to Game ui section)

### Game ui
With the game's ui, there are frames, which you can drag them, or exit them out.

On the menu, there are 7 buttons, 

The significant button on the menu is the "Shop" button, which allows you to equip things

Other buttons on the menu includes the Settings and Skins, which as of now are basic.

On settings, you can change the background (only if its black/white), toggle or adjust sound, and toggle walls (for testing)

There is also a button on settings called "keybinds" which opens a keybinds menu, that you can change different keybinds, with tabs.

Settings have tabs, which contain game settings, and data settings

For sandbox mode, theres a hidden 8th button, which is clear all enemies.

As of week 5, there is now a save system that can be accessed through settings, which the three buttons can save, load, clear manually, and toggling autosave.

Move ball, Stop Ball, and Add moving ball are part of the sandbox, and debugging.

#### Class selection
This is a new feature added in week 4, you can access this through the class button found during the mode selection

There are 6 classes: Default, Heavy, Scout, Sniper, Medic and Engineer

The engineer is one of the special classes, and only they have access to the abilities t+4, t+5, t+6 which is building, demolishing, and turret, other classes cannot use these

The rest uses t+4 only, which the heavy has slam, scout has grapple, and sniper has cloak (the sandevistan, bought in shop uses up t+4, which moves others up 1)

The medic is also a special class, with passive healing

#### Shop
On the shop, it is important to drag it into frame, which then you can see more buttons.

There you would see 4 purple buttons, and 2 "Prev" and "Next" buttons which are for pages

The 4 purple buttons are "Guns", "Utility", "Skins", and "Armor"

You could purchase in each category, and go through multiple pages if there is any

In the gun section, there are different unique guns you can try out

In the skins section, there is many items that costs money, you can obtain these by killing enemies (the red balls), which you can now equip the item once buying it and owning it. Utilities are not one time purchase (with exceptions), which you can buy multiple times, costing you money each time.

Outside of the ingame shop, is the loadout shop seen from the mode selection page, which is permanent when saved and loaded (War Coins is used as currency). You can right click to sell, filters, and use a 1-4 shortcut for shop

#### Enemies
So there are a variety of enemies, they have the same weapons that are provided in the shop, the bosses as of now is the "Dragon Slayer", "Mutant", and "Outpost Commander" ball. They each have a healthbar, which you can toggle off and on with 'h' (Refer to Keybinds). The following feature uses BFS pathfinding, so enemies wont be stuck against a wall. Once an enemy dies, they have a chance of dropping ammo, war coins, and a bounty amount based on the difficulty of the enemy. (refer to the index/web bounty tab for further info) 

There are special enemies I added (week 2) which are: the medic enemy, which heals its surroundings, the shielder which has bullet resistance (30% damage taken), (week 4): mutant, bomber, (week 5): Tank (vehicle), Summoner, Flamethrower, Minigun (with speech bubbles), (week 6): Outpost Commander

Scav mode uses a variant of enemies, which are scavs, that is aggroed within range or when shot, with Ration and Water as drops.

Tip: for shielder, it is vulnerable to melee attacks, so it is easier to break its shield using a melee (press 'g' to melee)

#### Allies
This is a new addition from week 5, which is a "variant" of an enemy, except it targets the enemy itself rather than the player

# Description
This game will evolve to a story based shooter game, where there will be plenty of chapters a player can play in, progressing through the story . My vision for this game is basically to have progression and customizability, though this may remain a skeleton, or like a demo, which I will reuse this for more polished games using the same system/physics.

# Modes
So in the game, there are different types of modes, the tutorial covers the basics of the game (advanced covers extra). Wave modes, are wave based spawn. The story mode, includes capture zones, keycard pickups, dialogue, cutscenes and objectives (interactables). And sandbox gives money to work around with.

For every other waves, there is a prompt given to upgrade HP, speed, or damage.

On the mode selection screen, there are also achievements that can be viewed on the top right corner. Same for the modifiers, which can increase the game difficulty but gives more rewards.

The scav mode is a 2500x2500 map, with storm, looting, hunger/thrist, scrapping, crafting, and 10 waves. Scavs wander the map, and create danger.

# Notes
As of now, there are multiple modes, I am currently working on the Story modes (now at 12 chapters). This is a game updated on top of multiple weeks.

If you are trying to review a specific week, on the web page (the demo link), if you scroll down, there should be a list of features added in specific weeks (I may miss some)

Right here should be within a week-10 folder, so it should be separate from the main as of now which is was used for week 2

<!-- This game is intended for PC though I am trying to make it so mobile can play it too, which as of now its partially playable. -->

# Problems
Some problems I'm facing right now is actual game design, I would say that I have no idea what im planning to make, which im basically just adding stuff as I learn.

# Showcase

note: these may be outdated gifs

<table>
  <tr>
    <td><img src="assets/487563cde1baebdc74301ae9043a83c4.gif" alt="Sample" width="400"></td>
    <td><img src="assets/9913ae2a6d0c38196c511a216b1ad6ea.gif" alt="Sample2" width="400"></td>
  </tr>
  <tr>
    <td><img src="assets/bc57080f50783b1b91e3fae338675cf6.gif" alt="Sample3" width="400"></td>
    <td><img src="assets/292b7e7464e71dda0b27a6684d5f79e2.gif" alt="Sample4" width="400"></td>
  </tr>
</table>