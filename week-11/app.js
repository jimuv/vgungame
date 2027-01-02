const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;
let worldW = canvas.width;
let worldH = canvas.height;
let camX = 0;
let camY = 0;
let aimX = 0;
let aimY = 0;
function updateCamera(p){
    const big = (worldW > canvas.width || worldH > canvas.height) ? 24 : 0;
    camX = Math.max(-big, Math.min(worldW - canvas.width + big, p.x - canvas.width / 2));
    camY = Math.max(-big, Math.min(worldH - canvas.height + big, p.y - canvas.height / 2));
}
function screenSpace(fn){
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    try {
        return fn();
    } finally {
        ctx.restore();
    }
}
const radius = 20;
let keys = {};
let fWasPressed = false;
let gWasPressed = false;
let mWasPressed = false;
let nWasPressed = false;
let hWasPressed = false;
let mouseX=0;
let mouseY=0;
let mouseDown=false;
let leftMouseDown = false;
let rightMouseDown = false;
let mouseCombat = false;
let justClicked = false;
let justRightClicked = false;
let isDarkMode = false;
let festiveMode = true;
let bgCooldown = false;
const BG_COOLDOWN_MS = 1000;

let gameScreen = "mainMenu";
let gameMode = null;
let waveDifficulty = "easy";
let selectedMap = "default";
let controlsHint = false;
const maps = ["default", "map1", "map2"];
// Placeholders
let enemyCountMax=2;
let enemyCounter=0;
let money=0;
let warcoins=0;
let bestEndlessWave = 0;
let bestCoreWave = 0;
let autoSave = false;
let deaths=0;
let combo = 0;
let comboTimer = 0;
let skins = ["red", "blue", "green", "yellow", "purple"];
let enemyVariants=["red"]
let wave = 1;
let scavWave = 1;
const scavMaxWave = 10;
let scavPhase = "scavenge";
let scavTimerEnd = 0;
let scavSlots = [null, null, null, null, null];
let scavActiveSlot = 0;
let scavStormRadius = 1800;
let scavStormTarget = 1800;
let lastStormTick = 0;
let scavWaveStart = 0;
let scavHunger = 80;
let scavThirst = 80;
let scavRations = 0;
let scavWater = 0;
let scavScrap = 0;
let hasBackpack = false;
function getScavMods(){
    if (gameMode !== "scav") return {speed: 1, dmgDealt: 1, dmgTaken: 1};
    const dmgDealt = scavHunger >= 75 ? 1.05 : 1;
    const dmgTaken = scavHunger <= 25 ? 1.1 : scavHunger <= 50 ? 1.05 : 1;
    const speed = scavThirst >= 75 ? 1.05 : scavThirst >= 50 ? 1 : scavThirst >= 25 ? 0.95 : 0.9;
    return {speed, dmgDealt, dmgTaken};
}
//75-100, +5% buff, 50-75 norm, 25-50 -5%, 0-25 -10%
// let waveEnemies = [5, 10, 15, 20, 25];
let rewards = [10, 20, 30, 40, 50];
let showUpgradePrompt = false;
let waveStart=false;
let waveIndicator=null;
let waveWon = false;
let winCountdown = 5;
let storyChapter = 0;
let storyStage = 0;
let storyPhase = null;
let accessories = ["Top Hat", "Glasses", "Monocle", "Crown", "Shield", "Santa Hat", "Elf Hat", "Elf Hat W/ Ears"];
const enemyAccessories = {
    "Sniper": "Glasses",
    "Dragon Slayer": "Crown",
    "Shielder": "Shield",
    "Outpost Commander": "Crown",
    "Evil Elf": "Elf Hat W/ Ears",
    "Snowman": "Top Hat",
    "Nutcracker": "Shield",
    "Grinch": "Santa Hat"
}
let Owned = ["Blue Ball"];
let shopPage = 0;
let shopFree = true;
let tutorialStep = 0;
let tutorialTexts = [
    "Use WASD to move your ball. Press WASD to continue.",
    "Open the menu by pressing the menu button. \n (or you can press 'M')",
    "In the menu, you can buy accessories and weapons. \n Press the shop button to open the shop. (or press 'N')",
    "You can drag frames around the screen by clicking and holding the title bar. \n Drag the shop frame to continue.",
    "You can buy accessories and weapons in the shop. \n Buy an accessory to continue (anything $0).",
    "Press 'F' to shoot your weapon. \n Shoot 3 times to continue",
    "Press 'G' to melee attack. \n Melee 3 times to continue",
    "Red balls will be the enemies, you can shoot them with your weapon. \n Kill 1 enemy to go back to main menu (finish tutorial)",
]
let tutorialKeysPressed = {
    "w": 0,
    "a": 0,
    "s": 0,
    "d": 0,
}
let tutorialShopStartX = 0;
let tutorialShopStartY = 0;
let tutorialShopMoved = false;
let tutorialAccessoryBought = false;
let tutorialShots = 0;
let tutorialMelee = 0;

let dialogueQueue = [];
let currentDialogue = null;
let dialogueCharIndex = 0;
let lastCharTime = 0;

const modifiers = {
    randomEvents: false,
    glassCannon: false,
    meleeOnly: false,
    doubleEnemies: false,
    acidRain: false,
    mysteryGun: false,
    xmas: false
}
let modifiersOpen = false;
let doubleCashWave = false
let activeEvent = null;
let lastAcidRain = 0;

const modifierList = [
    {key: "randomEvents", label: "Random Events"},
    {key: "glassCannon", label: "Glass Cannon (1HP)"},
    {key: "meleeOnly", label: "Melee Only"},
    {key: "doubleEnemies", label: "Double Enemies"},
    {key: "acidRain", label: "Acid Rain"},
    {key: "mysteryGun", label: "Mystery Gun"},
    {key: "xmas", label: "Xmas Enemies"}
]

function triggerRandomEvent(){
    const events = ["Double Cash", "Supply Drop", "Reinforcements", "Hazard Wave"];
    const pick = events[Math.floor(Math.random() * events.length)];
    activeEvent = {text: `Event: ${pick}`, duration: 5, startTime: Date.now()};
    if (pick==="Supply Drop"){
        objects.push(new Object("heal", 400, 300));
        objects.push(new Object("ammo", 400, 300));
        objects.push(new Object("ammo", 400, 300));
        objects.push(new Object("coin", 400, 300));
    } else if (pick === "Reinforcements"){
        spawnAlly("Pistol",[360, 300]);
        spawnAlly("Shotgun",[440, 300]);
    } else if (pick === "Hazard Wave"){
        addAcidPool(150 + Math.random() * 500, 150 + Math.random() * 300, 100, 100, 0.5);
        hazards[hazards.length - 1].expiresAt = Date.now() + 20000;
        addBarrel(150 + Math.random() * 500, 150 + Math.random() * 300);
    }
    return pick;
}

let selectedClass = "default";

const playerClasses = {
    default: {
        name: "Default",
        health: 100,
        speed: 1,
        damage: 10,
        armor: 0,
        size: 1,
        color: "blue",
        gun: "Pistol",
        melee: "Katana",
        desc: "Balanced",
        ability: "None"
    },
    scout: {
        name: "Scout",
        health: 50,
        speed: 1.5,
        damage: 5,
        size: 0.85,
        color: "dodgerblue",
        gun: "DualWield",
        melee: "Katana",
        desc: "Fast, but weak",
        ability: "T+4 Grapple"
    },
    heavy: {
        name: "Heavy",
        health: 150,
        speed: 0.8,
        damage: 15,
        size: 1.2,
        color: "gray",
        gun: "Shotgun",
        melee: "Katana",
        desc: "Slow, but strong",
        ability: "T+4 Slam"
    },
    engineer: {
        name: "Engineer",
        health: 60,
        speed: .95,
        damage: 10,
        size: 1,
        color: "green",
        gun: "Pistol",
        melee: "Katana",
        desc: "Can build",
        ability: "T+4/5/6 Build, Demolish, Turret"
    },
    medic: {
        name: "Medic",
        health: 80,
        speed: 1.05,
        damage: 8,
        armor: 0,
        size: 1,
        color: "mediumseagreen",
        gun: "Pistol",
        melee: "Katana",
        desc: "Passive healing regen",
        ability: "Passive Heal"
    },
    sniper: {
        name: "Sniper",
        health: 60,
        speed: 1,
        damage: 20,
        armor: 0,
        size: 1,
        color: "purple",
        gun: "Sniper",
        melee: "Katana",
        desc: "Long range, high damage",
        ability: "T+4 Cloak"
    }
};
function saveGame(){
    localStorage.setItem("save", JSON.stringify({
        owned: Owned,
        achievements: [...unlockedAchievements],
        selectedClass,
        warcoins,
        unlockedLoadouts,
        equippedGun,
        equippedMelee,
        bestEndlessWave,
        bestCoreWave,
        autoSave,
        mouseCombat,
        binds,
        isDarkMode,
        soundEnabled,
        masterVolume,
        skills,
        careerStats
    }))
    interactionMessage = "Game saved!";
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => {
        interactionMessage = "";
    }, 2000);
}
function loadGame() {
    const raw = localStorage.getItem("save");
    if (!raw){
        interactionMessage = "No save found!";
        clearTimeout(msgTimer);
        msgTimer = setTimeout(() => {
            interactionMessage = "";
        }, 2000);
    }
    if (!raw) return;
    const data = JSON.parse(raw);
    Owned = data.owned || Owned;
    Owned = Owned.filter(name => shopItems.Skins.some(item => item.name === name));
    unlockedAchievements.clear();
    (data.achievements || []).forEach(id => unlockedAchievements.add(id));
    warcoins = data.warcoins ?? warcoins;
    unlockedLoadouts = data.unlockedLoadouts || [];
    equippedGun = data.equippedGun || null;
    equippedMelee = data.equippedMelee || null;
    bestEndlessWave = data.bestEndlessWave || 0;
    bestCoreWave = data.bestCoreWave || 0;
    autoSave = data.autoSave || false;
    mouseCombat = data.mouseCombat || false;
    binds = {...defaultBinds, ...data.binds};
    rebinding = null;
    updateBindText();
    isDarkMode = data.isDarkMode ?? isDarkMode;
    showEnemyHealthbars = data.showEnemyHealthBars ?? showEnemyHealthbars;
    soundEnabled = data.soundEnabled ?? soundEnabled;
    masterVolume = data.masterVolume ?? masterVolume;
    if (data.skills) skills = {...skills, ...data.skills};
    if (data.careerStats) careerStats = {...careerStats, ...data.careerStats};
    checkAchievements();
    autoSaveButton.text = `Auto Save: ${autoSave ? "ON" : "OFF"}`;
    mouseButton.text = `Mouse Combat: ${mouseCombat ? "ON" : "OFF"}`;
     healthbarButton.text = `Enemy Healthbars: ${showEnemyHealthbars ? "On" : "Off"}`;
    toggleWall.image = wallsVisible ? wallOnImage : wallOffImage;
    toggleSound.image = soundEnabled ? soundOnImage : soundOffImage;
    volText.text = `Vol: ${Math.round(masterVolume * 100)}%`;
    // if (data.selectedClass) applyClass(data.selectedClass);
    const player = balls.find(b => b.isPlayer);
    const prevHp = player ? player.health : null;
    if (data.selectedClass) applyClass(data.selectedClass);
    if (player && prevHp !== null && gameScreen === "game") {
        player.health = Math.min(player.maxHealth, prevHp); // Preserve health if already in game
    }
    applyLoadout();
    showCategory(currentCategory);
    interactionMessage = "Game loaded!";
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => {
        interactionMessage = "";
    }, 2000);
}
function clearGame() {
    localStorage.removeItem("save");
    interactionMessage = "Game cleared!";
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => {
        interactionMessage = "";
    }, 2000);
}
const achievementsList = [
    {id: "first_blood", title: "First Blood", desc: "Kill your first enemy" },
    {id: "combo_5", title: "Nice Combo", desc: "Get a 5x combo"},
    {id: "barrel_boom", title: "2x BOOM!", desc: "Destroy an explosive barrel"},
    {id: "mystery_box", title: "rolll roll roll", desc: "roll a weapon from the mystey box"},
    {id: "kill25", title: "Soldier", desc: "Kill 25 enemies", stat: "kills", goal: 25},
    {id: "combo10", title: "Never stop", desc: "Get a 10x combo", stat: "combo", goal: 10},
    {id: "training", title: "Advanced Soldier", desc: "Finish Advanced Tutorial"},
    {id: "chapter1", title: "First Chapter", desc: "Complete a chapter", stat: "chapters", goal: 1},
    {id: "chapter5", title: "Duty Calls", desc: "Finish 5 chapters", stat: "chapters", goal: 5},
    {id: "pack", title: "Extra Pockets", desc: "Equip a backpack in Scav"},
    {id: "build", title: "Bob the builder", desc: "Place a barricade in Scav"},
    {id: "storm", title: "Storm survivalist", desc: "Complete Scav Mode"},
    {id: "end5", title: "Still standing", desc: "Survive 5 Endless waves"},
    {id: "end10", title: "Standing Strong", desc: "Survive 10 Endless waves"},
    {id: "core5", title: "Core guarded", desc: "Survive 5 Core waves"},
    {id: "coreWin", title: "Core secured", desc: "Win Protect the Core"},
    {id: "kills100", title: "Killer", desc: "Get 100 kills", stat: "kills", goal: 100},
    {id: "kills500", title: "Veteran", desc: "Get 500 kills", stat: "kills", goal: 500},
    {id: "demon", title: "Demon", desc: "Complete scav mode without dying"},
];
const unlockedAchievements = new Set();
let achievementsOpen = false;
let achievementPage = 0;

function checkAchievements() {
    for (const a of achievementsList) {
        if (a.stat && careerStats[a.stat] >= a.goal) {
            unlockAchievement(a.id);
        }
    }
}
function unlockAchievement(id) {
    if (unlockedAchievements.has(id)) return;
    const ach = achievementsList.find(a => a.id === id);
    if (!ach) return;
    unlockedAchievements.add(id);
    warcoins += 10;
}
function applyClass(className){
    const classData = playerClasses[className] || playerClasses["default"];
    selectedClass = className;

    stats.health = classData.health + skills.hp * 10;
    stats.speed = classData.speed * (1 + skills.speed * 0.05);
    stats.damage = classData.damage + skills.damage;
    stats.armor = classData.armor || 0;

    currentWeapon = weapons[classData.gun];
    currentMelee = classData.melee === "Dragon Slayer" ? dragonslayer : (classData.melee === "Nodachi" ? nodachi : katana);

    const player = balls.find(b => b.isPlayer);
    if (player) {
        player.color = classData.color;
        player.baseColor = classData.color;
        player.maxHealth = getMaxHealth();
        player.health = player.maxHealth;
        player.size = classData.size;
        player.speed = classData.speed;
    }
    applyLoadout();
}
const minigunLines = ["BRRRRRRR!", "SUPPRESSING FIRE!", "EAT LEAD!"];

const storyChapters = {
    1: {
        title: "Chapter 1: The Beginning",
        map: "map4",
        stages: [{
            dialogue: [
                ["Commander", "Welcome to the game!"],
                ["Commander", "Our mission today is to arrive at the enemy base."],
                ["Commander", "Prepare yourself for the battle ahead."],
                ["Commander", "There are 2 melee guys ahead!"]
            ],
            
            enemies: ["Katana", "Katana"],
            reward: 10
        },
        {
            dialogue: [
                ["Commander", "Perfect job... there are more coming"],
                ["Commander", "They have guns!?!?"]
            ],
            enemies: ["Pistol", "Pistol"],
            reward: 15
        }
        
    ],
    outro: [{
        dialogue: [
            ["Commander", "Congrats, you've made it to their base."],
            ["Commander", "Your next mission will be given soon."]
        ],
        map: "map4p2"
    }]
    },

    2: {
        title: "Chapter 2: Enemy territory",
        map: "map5",
        stages: [{
            dialogue: [
                ["Commander", "We are now inside enemy territory"],
                ["Commander", "Your objective is to reach their main base"],
                ["Commander", "Be careful, there are enemies everywhere."],
                ["Commander", "There are multiple melee guys ahead!"]
            ],
            
            enemies: ["Katana", "Katana","Katana","Katana"],
            reward: 15
        },
        {
            dialogue: [
                ["Commander", "More incoming enemies"],
                ["Commander", "Beware, they are heavily armed!"]
            ],
            enemies: ["Pistol", "Shotgun","Shotgun"],
            reward: 15
        },
        {
            dialogue: [
                ["Commander", "Take cover, theres a sniper nearby!"]
            ],
            enemies: ["Sniper", "Katana","Katana"],
            reward: 15
        },
        {
            dialogue: [
                ["Commander", "We've secured the entrance, now we need to hold this position while we open this gate."]
            ],
            enemies: [],
            reward: 20,
            objective: {
                type: "capture",
                x: 400,
                y: 300,
                radius: 65,
                duration: 5
            }
        },
        {
            map: "map5u",
            dialogue: [
                ["Commander", "We are now in the upper floor."],
                ["Commander", "Be careful, there are enemies here too."],
                ["Commander", "We will move towards the command center."]
            ],
            enemies: ["Pistol", "Pistol","Shotgun", "Katana"],
            reward: 25
        },
        {
            map: "map5p2",
            dialogue: [
                ["Commander", "We are now in the command center"],
                ["Commander", "It seems like they had evacuated."],
                ["Commander", "Continue to disable their communication systems, hold the area."]
            ],
            enemies: [],
            reward: 30,
            objective: {
                type: "capture",
                x: 400,
                y: 300,
                radius: 65,
                duration: 7,
            }
        },
                    {
        map: "map5p3",
        dialogue: [
            ["Commander", "The main security door is locked."],
            ["Commander", "Find an access card nearby."]
        ],
        enemies: [],
        reward: 30,
        objective: {
            type: "collect"
        }
    },
    {
        map: "map5p4",
        dialogue: [
            ["Commander", "We're inside the security room."],
            ["Commander", "Look around for anything useful."]
        ],
        enemies: ["Pistol", "Shotgun"],
        reward: 10
    },
    {
        map: "map5p5",
        dialogue: [
            ["Commander", "Uh oh. We must have triggered an alarm!"],
            ["Commander", "Get moving! More enemies are coming."]
        ],
        enemies: ["Pistol", "Pistol", "Katana", "Shotgun"],
        reward: 15,
        alarm: true
    },
    {
        map: "map5p6",
        dialogue: [
            ["Commander", "Enemies ahead! This looks like their final security team."]
        ],
        enemies: ["Sniper", "Shotgun", "Pistol", "Katana"],
        reward: 25,
        alarm: true
    }
],
    outro: [{
        dialogue: [
            ["Commander", "Nice, work, we are almost there."],
            ["Commander", "Your next mission will be continued in the next chapter."]
        ],
        map: "map5p6"
    }]
},
3: {
        title: "Chapter 3: The Exit",
        map: "map5p6",
        stages: [{
            map: "map5p6",
            dialogue: [
                ["Commander", "Alright, the communications are down, but the area is already alerted"],
                ["Commander", "We need to get out of here fast!"],
            ],
            
            enemies: ["Katana", "Katana", "Katana", "Katana", "Katana"],
            reward: 10
        },
        {
            map: "map5p5",
            dialogue: [
                ["Commander", "Can you see that? There is somebody big blocking..."],
            ],
            enemies: ["Dragon Slayer"],
            reward: 35
        },
        {
            map: "map5p4",
            dialogue: [
                ["Commander", "That was tough, lets head out"],
            ],
            enemies: [],
            reward: 0
        },
        {
            map: "map5u",
            dialogue: [
                ["Commander", "Uhhh, there seems to be backup..."],
                ["Commander", "Pistol guys are coming in"]
            ],
            enemies: [...repeat("Pistol", 5)],
            reward: 10
        },
        {
            map: "map5",
            dialogue: [
                ["Commander", "Keep holding on"],
            ],
            enemies: [...repeat("Shotgun", 5)],
            reward: 20
        },
        {
            map: "map4p2",
            dialogue: [
                ["Commander", "Final stretch, there is just a few snipers on the other side..."],
                ["Commander", "Get behind cover!!!"]
            ],
            enemies: [...repeat("Sniper", 3)],
            reward: 20
        }
        
    ],
    
    outro: [{
        dialogue: [
            ["Commander", "That was too close. But you made it."],
            ["Commander", "We are extracting now, your next mission will be given shortly."]
        ],
        map: "map4"
    }]
},
4: {
        title: "Chapter 4: Aftermath",
        map: "map4p2",
        stages: [{
            map: "map4p2",
            dialogue: [["Commander", "Alright, we are sending airstrikes to the area"]],
            enemies: [],
            reward: 0,
            objective: {
                type: "airstrike", duration: 6
            }
        },
        {
            map: "map6",
            dialogue: [
                ["Commander", "Nice, the airstrikes are done"],
                ["Commander", "Lets move on.."]
            ],
            enemies: [],
            reward: 0
        },
            
            {
            map: "map6p2",
            dialogue: [
                ["Commander", "Alright, their base has been destroyed now, but the area is still uncertain."],
                ["Commander", "Lets go back to base and report our findings."],
                ["Commander", "Theres a straggler enemy ahead, be careful!"],
            ],
            
            enemies: ["Katana"],
            reward: 5
        },
        {
            map: "map6p3",
            dialogue: [
                ["Commander", "Okay, there is just rubble here, but lets keep moving."],
            ],
            enemies: [],
            reward: 0
        },
        {
            map: "map6p4",
            dialogue: [
                ["Commander", "Hey, there is a basement ahead, lets check it out."],
                ["Commander", "There seems to be a lock to it, we need to find a keycard nearby."],
            ],
            enemies: [],
            reward: 30,
            objective: {
            type: "collect"
        }
        },
        {
            map: "map7",
            dialogue: [
                ["Commander", "Nice, we got access to the basement, but this place seems unharmed..."],
                ["Commander", "They must've heard us, Pistol guys are coming in"]
            ],
            enemies: [...repeat("Pistol", 5)],
            reward: 10
        },
        {
            map: "map7p2",
            dialogue: [
                ["Commander", "This seems to be an underground research facility, there are still many enemies here!"],
            ],
            enemies: [...repeat("Shotgun", 5)],
            reward: 20
        },
        {
            map: "map7p3",
            dialogue: [
                ["Commander", "Warning! There are many units ahead"],
                ["Commander", "Behind it is a door, we need to get through it fast!"]
            ],
            enemies: [...repeat("Katana", 10)],
            reward: 20,
            objective: {
                type: "capture", 
                x: 400, 
                y: 300, 
                radius: 65, 
                duration: 6 
            }
        },
        {
            map: "map7p4",
            dialogue: [
                ["Commander", "It seems like we've reached a hallway, there seems to be a sniper ahead."],
                ["Commander", "Take cover and eliminate it."]
            ],
            reward: 30,
            enemies: ["Sniper"]
        },
        {
            map: "map7p5",
            dialogue: [
                ["Commander", "Wait... hold fire! theres somebody here in the research section"],
                ["Commander", "Hes unarmed... we need to question him"]
            ],
            reward: 0,
            enemies: ["Researcher"],
            objective: {
                type: "talk", 
                radius: 95, 
                duration: 13 
            }
        },
        //     enemies: ["Katana"],
        //     reward: 5
        // },
        // {
        //     map: "map6p3",
        //     dialogue: [
        //         ["Commander", "Okay, there is just rubble here, but lets keep moving."],
        //     ],
        //     enemies: [],
        //     reward: 0
        // },
        // {
        //     map: "map6p4",
        //     dialogue: [
        //         ["Commander", "Hey, there is a basement ahead, lets check it out."],
        //         ["Commander", "There seems to be a lock to it, we need to find a keycard nearby."],
        //     ],
        //     enemies: [],
        //     reward: 30,
        //     objective: {
        //     type: "collect"
        // }
        // },
        // {
        //     map: "map7",
        //     dialogue: [
        //         ["Commander", "Nice, we got access to the basement, but this place seems unharmed..."],
        //         ["Commander", "They must've heard us, Pistol guys are coming in"]
        //     ],
        //     enemies: [...repeat("Pistol", 5)],
        //     reward: 10
        // },
        // {
        //     map: "map7p2",
        //     dialogue: [
        //         ["Commander", "This seems to be an underground research facility, there are still many enemies here!"],
        //     ],
        //     enemies: [...repeat("Shotgun", 5)],
        //     reward: 20
        // },
        // {
        //     map: "map7p3",
        //     dialogue: [
        //         ["Commander", "Warning! There are many units ahead"],
        //         ["Commander", "Behind it is a door, we need to get through it fast!"]
        //     ],
        //     enemies: [...repeat("Katana", 10)],
        //     reward: 20,
        //     objective: {
        //         type: "capture", 
        //         x: 400, 
        //         y: 300, 
        //         radius: 65, 
        //         duration: 6 
        //     }
        // },
        // {
        //     map: "map7p4",
        //     dialogue: [
        //         ["Commander", "It seems like we've reached a hallway, there seems to be a sniper ahead."],
        //         ["Commander", "Take cover and eliminate it."]
        //     ],
        //     reward: 30,
        //     enemies: ["Sniper"]
        // },
        // {
        //     map: "map7p5",
        //     dialogue: [
        //         ["Commander", "Wait... hold fire! theres somebody here in the research section"],
        //         ["Commander", "Hes unarmed... we need to question him"]
        //     ],
        //     reward: 0,
        //     enemies: ["Researcher"],
        //     objective: {
        //         type: "talk", 
        //         radius: 95, 
        //         duration: 13 
        //     }
        // },
        {
            map: "map7p6",
            dialogue: [
                ["Commander", "Hey... It looks like they've been experimenting on something here..."],
                ["Commander", "There is a monster ahead, it seems to be a mutated version of the Dragon Slayer."],
                ["Commander", "Lets go inspect it, but be careful..."]
            ],
            reward: 0,
            enemies: [],
            objective: {
                type:"capture",
                 x: 400,
                y: 150, 
                radius: 65, 
                duration: 6 
            }
        },
            {
            map: "map7p6",
            dialogue: [
                ["Commander", "This does not seem right..."],
                ["Commander", "We should get rid of it quickly"],
                ["Commander", "Enemies ahead!"]
            ],
            reward: 15,
            enemies: ["Shotgun", "Pistol", "Katana", "Katana", "Katana"],
        },
        {
            map: "map7p6",
            dialogue: [
                ["Commander", "Oh no, it seems like the monster is still alive..."],
                ["Commander", "its breaking out!"],
                ["Commander", "We will need to eliminate it quickly!"]
            ],
            reward: 50,
            enemies: ["Shotgun", "Pistol"],
            release: true
        }
    ],
    
    outro: [{
        dialogue: [
            ["Commander", "Alright, we're done here."],
            ["Commander", "We will be continuing the mission in a later chapter."]
        ],
        map: "map7p6"
    }]
},
    5: {
        title: "Chapter 5: Breakout",
        map: "map7p6",
        stages: [{
            dialogue: [
                ["Commander", "Alright, we've gone deep inside their underground facility...let's get moving."],
                ["Commander", "Lets explore around before we get to the main base."],
                ["Commander", "There seems to be higher level security here... watch out!"]
            ],
            
            enemies: ["AK47", "AK47"],
            reward: 10
        },
        {
            map: "map9",
            dialogue: [
                ["Commander", "The next door is sealed. It seems like they've lost power here..."],
                ["Commander", "Find the battery and carry it to the generator"],
                ["Commander", "Press E to pick it up, and E to drop it"]
            ],
            enemies: [],
            reward: 20,
            objective: {
                type: "power", bx: 150, by: 450, gx: 650, gy: 300
            }
        },
        {
            map: "map9p2",
            dialogue: [
                ["Commander", "Ah crap, theres bombers incoming! shoot them before they get too close!"],
            ],
            enemies: ["AK47", "Bomber", "Bomber"],
            reward: 25
        },
        {
            map: "map9p3",
            dialogue: [
                ["Commander", "Uh oh, it seems like they are planning to self destruct this place..."],
                ["Commander", "We need to get as much info as we can before it's too late!"],
                ["Commander", "Hold off this area..."]
            ],
            enemies: ["AK47", "Shotgun", "Pistol", "Katana"],
            reward: 30,
            objective: {
                type: "capture",
                x: 400,
                y: 300,
                radius: 65,
                duration: 8
            },
            alarm: true
        },
        {
            map: "map9p4",
            dialogue: [
                ["Commander", "Good news... it seems like we can disable the self destruction."],
                ["Commander", "The controls are in the security room, but it's locked down."],
                ["Commander", "We need to find the access card to get in."]
            ],
            enemies: [],
            reward: 30,
            objective: {
                type: "collect",
            },
            alarm: true
        },
        {
            map: "map9p5",
            dialogue: [
                ["Commander", "Alright, we are in the security room, but there are many enemies here."],
                ["Commander", "There are plenty of gaurds here"],
                ["Commander", "Theres also a medic, eliminate him first, then the rest of the enemies will be easier to deal with."]
            ],
            enemies: ["Medic", "AK47", "Shotgun", "Pistol", "Shielder"],
            reward: 35,
            alarm: true
        },
        {
            map: "map9p6",
            dialogue: [
                ["Commander", "There it is! the terminal..."],
                ["Commander", "Press E to start the shutdown."],
                ["Commander", "We will have 60 seconds"]
            ],
            enemies: [...repeat("Bomber", 3), "AK47", "AK47"],
            reward: 50,
            objective: {
                type: "terminal", 
                x: 400, 
                y: 120, 
                timer: 60
            },
            alarm: true
        }
    ],
    outro: [{
        dialogue: [
            ["Commander", "Nice, we've finally made it out of the underground facility."],
            ["Commander", "Your next mission will be given soon, we'll extract you from here."]
        ],
        map: "map4p2"
    }]
    },
        6: {
            title: "Chapter 6: The War",
            map: "map10p1",
    stages: [{
        map: "map10p1",
        dialogue: [
            ["Commander", "Alright, we've extracted to our base, but it seems like the enemy is still after us."],
            ["Commander", "We need to hold this area"],
            ["Commander", "Be ready to defend against any incoming threats."],
            ["Commander", "Looks like we got company, there are many enemies ahead!"]
        ],
        enemies: [...repeat("Katana", 5), ...repeat("Pistol", 2)],
        reward: 15
    },
    {
        map: "map10p1",
        dialogue: [["Commander", "It seems like they are sending in more troops, we're calling in reinforcements, keep holding the line."]],
        enemies: [...repeat("Pistol", 4), ...repeat("Shotgun", 3), "Katana", "Katana"],
        reward: 20
    },
    {
        map: "map10p1",
        dialogue: [["Commander", "We've got reinforcements, there is less coming now..."]],
        allies: ["Pistol", "Shotgun"],
        enemies: [...repeat("Pistol", 4), ...repeat("Katana", 4), "Medic"],
        reward: 20
    },
    {
        map: "map10p1",
        dialogue: [["Commander", "Uh oh, they've got vehicles now."]],
        enemies: ["Tank", "Pistol", "Pistol"],
        reward: 30
    },
    {
        map: "map10p1",
        dialogue: [["Commander", "This is an all out war... prepare for a counter attack!"]],
        enemies: ["AK47", "AK47", "Shotgun", "Shotgun", "Katana", "Katana", "Shielder"],
        reward: 30,
        objective:{
            type: "capture",
            x: 400,
            y: 350,
            radius: 65,
            duration: 8
        }
    },
    {
        map: "map10p1",
        dialogue: [["Commander", "Oh no... the mutant we've just killed is back..."]],
        enemies: ["Mutant", "Tank", "Medic", "Shielder", "Sniper", "Sniper"],
        reward: 60
    }
    ],
    outro: [{
        dialogue: [
            ["Commander", "We've made it out alive! We must still continue, the battle is over, but the war is not."],
        ],
        map: "map10p1"
    }]
    },
    training: {
        map: "map4",
        stages: [{
            map: "map4",
            dialogue: [
                ["Commander", "Welcome to advanced training."],
                ["Commander", "Alright, first we are going over Sprinting..."],
                // ["Commander", "Take down this target"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "sprint",
                hint: "Hold shift to sprint",
            }
        },
{
            map: "map4",
            dialogue: [
                ["Commander", "Now, we are going over dodging"],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "dodge",
                hint: "Press Q to dodge",
            }
        },
        {
            map: "map4",
            dialogue: [
                ["Commander", "Alright, now, we have abilities, players are given 3 abilities to use for default"],
                ["Commander", "We will start with the grenade"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "Grenade",
                hint: "Hold T, then press 1",
            }
        },
                {
            map: "map4",
            dialogue: [
                ["Commander", "Next ability: the speed boost"],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "Speed",
                hint: "Hold T, then press 2",
            }
        },
                        {
            map: "map4",
            dialogue: [
                ["Commander", "Next ability: the shield"],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "Shield",
                hint: "Hold T, then press 3",
            }
        },
        {
            map: "InteractiveMap",
            dialogue: [
                ["Commander", "Alright, in this game are interactables, objects can be used with E"],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "door",
                hint: "Press E to open the door",
            }
        },
                {
            map: "InteractiveMap",
            dialogue: [
                ["Commander", "Some objects can also be carried."],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "bag",
                hint: "Press E to carry the bag",
            }
        },
                        {
            map: "InteractiveMap",
            dialogue: [
                ["Commander", "Now, these objects can also be dropped."],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "drop",
                hint: "Press E to drop the bag",
            }
        },
        {
            map: "InteractiveMap2",
            dialogue: [
                ["Commander", "There are also interactables that can do certain actions"],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "support",
                hint: "Press E at the radio to call in an airstrike",
            }
        },
        {
            map: "map9",
            dialogue: [
                ["Commander", "This door is locked."],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "power",
                bx: 150, by: 450, gx: 650, gy: 300,
                hint: "Pick up the battery and carry it to the generator to unlock the door",
            }
        },
        {
            map: "map4",
            dialogue: [
                ["Commander", "Keycards can also open locked areas"],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "collect",
                hint: "Pick up the keycard (walk over it)",
            }
        },
                {
            map: "map4",
            dialogue: [
                ["Commander", "Some objectives require you to hold a position"],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "capture",
                x: 400, y: 300, radius: 65, duration: 3,
                hint: "Stand inside the circle to hold the position",
            }
        },
        {
            map: "map4",
            setClass: "engineer",
            dialogue: [
                ["Commander", "Some classes have special abilities, I've switched you to engineer"],
                ["Commander", "Engineers can build walls for cover"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "Build",
                hint: "Hold T, then press 4 to build a wall",
            }
        },

                {
            map: "map4",
            setClass: "engineer",
            dialogue: [
                ["Commander", "Walls can also be removed"],
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "Demolish",
                hint: "Hold T, then press 5 to demolish it",
            }
        },
                {
            map: "map4",
            setClass: "scout",
            dialogue: [
                ["Commander", "Alright, now I've switched you to a scout"],
                ["Commander", "Scouts can grapple into walls"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "Grapple",
                hint: "Hold T, then press 4 to grapple into a wall",
            }
        },
                        {
            map: "map4",
            setClass: "default",
            dialogue: [
                ["Commander", "Alright, now we have some basic keybind buttons"],
                ["Commander", "You could pause in this game"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "pause",
                hint: "Press P to Esc to pause, then resume",
            }
        },
        {
            map: "map4",
            dialogue: [
                ["Commander", "You can customize your controls in settings"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "do",
                action: "keybinds",
                hint: "Open Menu -> Settings -> Keybinds"
            }
        },
        {
            map: "map2",
            dialogue: [
                ["Commander", "Before combat, lets explore the shop."],
                ["Commander", "Open the Shop and equip a new gun"]
            ],
            enemies: [],
            reward: 0,
                objective: {
                    type: "do",
                    action: "equipWeapon",
                    hint: "Open the Shop and equip a new gun"
                }
        },
                        {
            map: "map2",
            dialogue: [
                ["Commander", "Alright, now we will go over combat, aim with mouse, F to shoot, and G to melee"],
            ],
            enemies: ["Pistol", "Katana"],
            reward: 0,

                hint: "Aim with mouse, F to shoot, and G to melee",
            
        },
        {
            map: "map2",
            dialogue: [
                ["Commander", "There are also special enemies in this game."
                ],
            ],
            enemies: ["Medic", "Medic"],
            reward: 0,

                hint: "This is a medic, it will heal other enemies nearby",
        },
                {
            map: "map2",
            dialogue: [
                ["Commander", "This enemy carries a shield"
                ],
            ],
            enemies: ["Shielder"],
            reward: 0,

                hint: "This is a shielder, they take reduced damage from guns, use a melee for effective damage",
        },
                        {
            map: "map2",
            dialogue: [
                ["Commander", "Bombers are fast and explode when they are near you"],
                ["Commander", "Prepare, I will spawn one now"]
            ],
            enemies: ["Bomber"],
            reward: 0,

                hint: "Shoot them before they reach you",
        },
        {
            map: "map6",
            dialogue: [
                ["Commander", "Snipers are long range enemies they have high damage"],
            ],
            enemies: ["Sniper"],
            reward: 0,
            hint: "Stay behind walls, then close in to attack"
        },
                {
            map: "map2",
            dialogue: [
                ["Commander", "Allies will help you in battles, they are spawned in certain times"],
            ],
            enemies: ["Katana", "Katana", "Katana"],
            allies: ["Pistol", "Shotgun"],
            reward: 0,
            hint: "Your allies shoot the nearest enemy and follow you"
        },
        {
            map: "map9p6",
            dialogue: [
                ["Commander", "Now, this is a timed objective"],
                ["Commander", "Reach the terminal before time runs out"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "terminal",
                x: 400,
                y: 120,
                timer: 30,
                hint: "Walk to the terminal and Press E"
            }
        }
],
        outro: [{
            dialogue: [
                ["Commander", "Good job, you have completed the training."],
                ["Commander", "That's everything for now."]
            ],
            map: "map4"
        }]
    },



    7: {
        title: "Chapter 7: Leading paths",
        map: "map11p1",
        stages: [{
            dialogue: [
                ["Commander", "Alright, we are now chasing back the enemy to their main base"],
                ["Commander", "Watch out, the mud will slow you down."],
                ["Commander", "We've brought reinforcements with you, take down any enemies you see"],
                ["Commander", "Be careful, they have flamethrowers and snipers."]
            ],
            allies: ["Pistol", "Shotgun"],
            enemies: ["Sniper", "Sniper", "Flamethrower", "Flamethrower"],
            reward: 20
        },
        {
        map: "map11p2",
            dialogue: [
                ["Commander", "Ah crap, looks like they are sending in heavy units"],
                ["Commander", "Looks like we have a long way to go..."]
            ],
            enemies: ["Tank", "Shielder", "Shielder", "AK47", "AK47"],
            reward: 15
        },
                {
            map: "map11p3",
            dialogue: [
                ["Commander", "Hmmmm, it seems like they have a blast door, we need to find a way to power it on"],
                ["Commander", "Carry the battery to the generator, watch out for bombers"]
            ],
            enemies: ["Bomber", "Bomber", "Katana", "Katana"],
            reward: 15,
            objective: {
                type: "power", bx: 150, by: 450, gx: 650, gy: 300
            }
        },
        {
                map: "map11p4",
            dialogue: [
                ["Commander", "Alright, the alarm is going, lets move it"],
                ["Commander", "Lets take out the Minigunners"]
            ],
            enemies: ["Minigun", "Minigun", "Medic", "Shotgun", "Shotgun"],
            reward: 35,
            alarm: true
        },
                {
                map: "map11p5",
            dialogue: [
                ["Commander", "Looks like they have more than guns..."],
                ["Commander", "Take out the summoners, they can spawn enemies."]
            ],
            enemies: ["Summoner", "Summoner", "Flamethrower", "Shielder"],
            reward: 35,
            alarm: true
        },
                {
                map: "map11p6",
            dialogue: [
                ["Commander", "Looks like theres another locked door, we need to hack the terminal"],
                ["Commander", "We got 45 seconds to hack it, watch out for enemies"]
            ],
            enemies: ["Bomber", "Bomber", "AK47", "AK47"],
            reward: 15,
            objective: {
                type: "terminal",
                x: 400,
                y: 300,
                timer: 45
            },
            alarm: true
        },
                {
                map: "map11p7",
            dialogue: [
                ["Commander", "Hey, there is an enemy commander ahead"],
                ["Commander", "Be careful, he is very strong in close and long range combat"]
            ],
            enemies: ["Outpost Commander", "Medic", "Shielder", "Shielder"],
            reward: 75
        },
        {
                map: "map11p8",
            dialogue: [
                ["Commander", "Looks like we've taken him down"],
                ["Commander", "Hold down the console, while we extract data"]
            ],
            enemies: ["Sniper", "Minigun", ...repeat("Katana", 4)],
            reward: 15,
            objective: {
                type: "capture",
                x: 400,
                y: 180,
                radius: 65,
                duration: 8
            }
        },
        
    ],
    outro: [{
        dialogue: [
            ["Commander", "Looks like we've downloaded the information we needed..."],
            ["Commander", "This doesn't seem right..."],
            ["Commander", "This seems to be like a trap?!?!"],
            ["Commander", "Uh oh..."],
        ],
        map: "map11p8"
    }]
    },

    8: {
        title: "Chapter 8: The Ambush",
        map: "map12p1",
        stages: [{
            dialogue: [
                ["Commander", "Ah, it seems like we've been trapped, their security lasers have been turned on"],
                ["Commander", "They've sent in an ambush, keep your guard up"]
            ],
        
        enemies: ["AK47", "AK47", "Shotgun", "Shotgun", "Katana", "Katana"],
        reward: 20,
        alarm: true
    },
    {
        map: "map12p2",
            dialogue: [
                ["Commander", "Be careful, theres acid on the floor, they deal damage if you step on them"]
            ],
        
        enemies: ["Flamethrower", "Bomber", "Bomber", "AK47", "Shielder"],
        reward: 20,
        alarm: true
    },
    {
        map: "map12p3",
            dialogue: [
                ["Commander", "It seems like there is a lockdown terminal, we've got to turn that off"],
                ["Commander", "Navigate through the lasers, they blink on and off"]
            ],
        
        enemies: ["Sniper", "Sniper", "Minigun", "AK47"],
        reward: 40,
        objective: {
            type: "terminal",
            x: 380,
            y: 90,
            timer: 45
        },
        alarm: true
    },
    {
        map: "map12p4",
            dialogue: [
                ["Commander", "Looks like they've sent in a final push"]
            ],
        
        enemies: ["Outpost Commander", "Mutant", "Medic", "Shielder"],
        reward: 100,
        alarm: true
    },
    ],
        outro: [{
        dialogue: [
            ["Commander", "We've got out of the ambush..."],
            ["Commander", "Their security should be down now."],
        ],
        map: "map13p1"
    }]
    },
    9: {
        title: "Chapter 9: Road to HQ",
        map: "map13p1",
        stages: [{
            map: "map13p1",
            dialogue: [
                ["Commander", "Alright, it seems like we are safe for now..."],
                ["Commander", "We've got info, their main HQ contains a lot of information on the mutants"],
                ["Commander", "We need to get there and destroy it before its too late"]
            ],
            enemies: [],
            reward: 0
        },
    {
            map: "map13p2",
            dialogue: [
                ["Commander", "Theres a gate ahead, looks like we need to blow it up..."],
                ["Commander", "I'll call in an airstrike, take cover..."]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "airstrike",
                duration: 6
            }
        },
        {
            map: "map13p3",
            dialogue: [["Commander", "Alright, the gate is down, lets move in..."],
        ["Commander", "Looks like they've been waiting for us here"]],
            
            enemies: [],
            reward: 0
        },
        {
            map: "map13p4",
            dialogue: [["Commander", "Their HQ is far ahead, this is only the beginning"]],
            enemies: ["Katana", "Katana", "Pistol", "Pistol", "Shotgun", "Shotgun"],
            reward: 0
        },
        {
            map: "map13p5",
            dialogue: [["Commander", "Ah crap, theres more gates..."],
        ["Commander", "Looks like we can open this with a keycard, be quick though..."]],
            objective: {
                type: "collect",
                duration: 10
            },
            enemies: [],
            reward: 0
        },
        {
            map: "map13p6",
            dialogue: [["Commander", "Alright, we are back to being outside the main base"],
            ["Commander", "but now we know their real location is at the HQ"],
            ["Commander", "we've gotta go through the woods for this..."],
        ["Unknown", "..."],
    ["Commander", "What was that?"],
    ["Unknown", "You have no idea what you are getting into..."]],
            enemies: ["Sniper", "Sniper", "Flamethrower", "Flamethrower", "Katana", "Katana"],
            reward: 0
        },
    ],
        outro: [{
            dialogue: [["Commander", "Okay... let's get this done."],],
            map: "map13p6"
        }]
    },

    10: {
        title: "Chapter 10: The Woods",
        map: "map14p1",
        stages: [{
            map: "map14p1",
            dialogue: [
                ["Commander", "Okay, we are now in the woods, visiblity is looking low"],
                ["Unknown", "I've warned you"],
                ["Commander", "Looks like we got an ambush!"]
            ],
            enemies: ["Sniper", "Sniper", "Katana", "Katana", "Pistol", "Pistol"],
            reward: 20
        },
    {
            map: "map14p2",
            dialogue: [
                ["Commander", "Watch out, the mud will slow you down"],
                ["Commander", "They have flamethrowers, keep distance!"]
            ],
            enemies: ["Flamethrower", "Flamethrower", "Bomber", "Bomber", "Shotgun", "Shotgun"],
            reward: 25,
        },
        {
            map: "map14p3",
            dialogue: [["Unknown", "I've cut you off from reinforcements... its too late for you now..."],
        ["Commander", "ahh crap, our signal is cut off, let me try to reestablish the connection"]],
            
            enemies: ["AK47", "AK47", "Sniper", "Katana", "Katana", "Katana"],
            reward: 30,
            objective: {
                type: "capture",
                x: 400,
                y: 300,
                radius: 65,
                duration: 8
            }
        },
        {
            map: "map14p4",
            dialogue: [["Commander", "Looks like we are here, the hq is right there, there is a perimeter though..."],
        ["Commander", "We should be able to open this gate, get a battery to power up the generator"]],
            enemies: ["Bomber", "Bomber", "Flamethrower", "Pistol", "Pistol"],
            reward: 30,
            objective: {
                type: "power",
                bx: 140,
                by: 460,
                gx: 650,
                gy: 260
            }
        },
        {
            map: "map14p5",
            dialogue: [["Commander", "Okay, we are now inside the perimeter"],
        ["Commander", "I've established connection with reinforcements, they've got your back"]],
            allies: ["Pistol", "Shotgun"],
            enemies: ["Tank", "Shielder", "Medic", "AK47", "AK47"],
            reward: 45
        },
        {
            map: "map14p6",
            dialogue: [["Unknown", "hmmm, you are smarter than I thought"],
            ["Unknown", "But we are stronger than you think"],
            ["Commander", "Looks like they have heavy units surrounding the HQ"]],
            enemies: ["Outpost Commander", "Minigun", "Sniper", "Sniper", "Medic"],
            reward: 75,
            alarm: true
        },
    ],
        outro: [{
            dialogue: [["Commander", "Okay, we will breach the HQ, lets regroup"],],
            map: "map14p6"
        }]
    },
    

    11: {
        title: "Chapter 11: The Breach",
        map: "map15p1",
        stages: [{
            map: "map15p1",
            dialogue: [
                ["Commander", "Alright, we are now at the main HQ"],
                ["Commander", "Looks like we cannot enter straight on, we need to take another route"],
                ["Commander", "There is a vent we can use, head inside"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "interact",
                x: 640,
                y: 225,
                propType: "vent",
                label: "Side Vent",
                msg: "Climbing into vent"
            }
        },
        {
            map: "map15p2",
            blackout: true,
            dialogue: [
                ["Commander", "It's dark inside, we need to find a way through here, find an end"]
            ],
            enemies: [],
            reward: 0,
            objective: {
                type: "interact",
                x: 140,
                y: 115,
                propType: "vent",
                label: "Vent",
                msg: "Looking through vent"
            }
        },
    {
            map: "map15p3",
            dialogue: [
                ["Commander", "Wait, it looks like somebody's here..."],
            ],
            enemies: [],
            reward: 0,
            objective: {
            type: "cutscene",
            vent: true,
            actors: [
                {name: "guard", x: 400, y: 300, color: "red"},
                {name: "researcher", x: 740, y: 300, color: "plum"}
            ],
            steps: [
            {type: "move", actor: "researcher", x: 450, y: 300, speed: 2},
            {type: "dialogue", speaker: "Outpost Commander", text: "Hey, there's enemies within our perimeter"},
            {type: "dialogue", speaker: "Researcher", text: "Yes, I know, this is all according to plan, cut the lights off"},
            {type: "color", actor: "researcher", color: "black"},
            {type: "dialogue", speaker: "Unknown", text: "They've fallen for my trap..."},
            {type: "move", actor: "researcher", x: 450, y: -40, speed: 2},
            {type: "wait", ms: 1000},
            ]
        }
        },
        {
            map: "map15p3",
            dialogue: [["Commander", "Hold up..."],
        ["Commander", "Wasn't that the same researcher we saved?"],
        ["Commander", "Ah crap, it seems like we've fell into his trap..."]],
            
            enemies: ["Katana", "Katana", "Pistol", "Shotgun", "Bomber"],
            reward: 30,
            objective: {
                type: "blackout",
            }
        },
        {
            map: "map15p4",
            dialogue: [["Commander", "Looks like we've got power again"],
        ["Commander", "Hold your position, I will need to open this gate"]],
            enemies: ["AK47", "AK47", "Shielder", "Medic", "Sniper"],
            reward: 30,
            objective: {
                type: "capture",
                x: 400,
                y: 300,
                radius: 65,
                duration: 8
            },
            alarm: true
        },
        {
            map: "map15p4",
            dialogue: [["Unknown", "Dang it, you're still alive..."],
            ["Commander", "Uh oh, looks like the researcher locked us here"]],
            enemies: ["Outpost Commander", "Minigun", "Sniper", "Sniper", "Medic"],
            reward: 75,
            alarm: true
        },
    ],
        outro: [{
            dialogue: [["Commander", "He's gone, he's somewhere in this HQ"],
        ["Commander", "We need to stop him..."]],
            map: "map15p4"
        }]
    },
    12: {
        title: "Chapter 12: The Archives",
        map: "map16p1",
        stages: [{
            map: "map16p1",
            dialogue: [
                ["Commander", "We're now imside the labs, the researcher should be heading near here"],
                ["Unknown", "Hahhaha, you think you can stop me? This is planned, everthing, you being here is part of my plan"],
                ["Commander", "Be careful, theres glass... bullets can break through it."]
            ],
            enemies: ["AK47", "AK47", "Shotgun", "Shotgun", "Shielder"],
            reward: 35,
        },
    
    {
        map: "map16p2",
        dialogue: [
            ["Commander", "Looks like this is an assembly line, conveyors are moving"],
            ["Commander", "Theres lasers, so watch your step"]
        ],
        enemies: ["Flamethrower", "Flamethrower", "Bomber", "Bomber", "Sniper"],
        reward: 40,
        alarm: true
    },
    {
        map: "map16p3",
        dialogue: [
            ["Commander", "Hey look, theres a data console..."],
            ["Commander", "Hmmm..."],
            ["Commander", "Project... live test!?!?!"],
            ["Commander", "Hold the area, I need to go deeper into this!"]
        ],
        enemies: ["Summoner", "Medic", "AK47", "AK47", "Katana", "Katana"],
        reward: 50,
        objective: {
            type: "capture",
            x: 400,
            y: 300,
            radius: 65,
            duration: 8
        },
        alarm: true
    },
    {
        map: "map16p4",
        dialogue: [
            ["Commander", "Im reading the data logs"],
            ["Commander", "... Every fight since chapter 1, has been recorded..."],
            ["Unknown", "Hahaha, i've been watching you, see? All of this was part of training data"],
            ["Commander", "Crap! quick hes trying to wipe all of the evidence now!"]
        ],
        enemies: ["Minigun", "Sniper", "Sniper", "Bomber", "Bomber"],
        reward: 50,
        alarm: true,
        objective: {
            type: "terminal",
            x: 400,
            y: 110,
            timer: 45
        }
    },
    {
        map: "map16p5",
        dialogue: [
            ["Commander", "Just in time! I've got the data, lets go push"],
            ["Commander", "Watch out, theres traps EVERYWHERE!!"]
        ],
        enemies: ["Tank", "Medic", "Shielder", "Flamethrower", "AK47"],
        reward: 60,
        alarm: true
    },
    {
        map: "map16p6",
        dialogue: [
            ["Commander", "There he is, this should be a dead end, hes at the end over there..."]
        ],
        enemies: [],
        reward: 0,
        objective: {
            type: "cutscene",
            vent: false,
            actors: [
                {name: "researcher", x: 400, y: 140, color: "black"},
                {name: "guard1", x: 300, y: 180, color: "red"},
                {name: "guard2", x: 500, y: 180, color: "red"}
            ],
            steps: [
                {type: "dialogue", speaker: "Unknown", text: "Hah, seems like you've survived, yes... very good"},
                {type: "dialogue", speaker: "Commander", text: "Give up already, we know everything, we've been getting close to you..."},
                {type: "dialogue", speaker: "Unknown", text: "Then you'll face what I've been working on... welcome to the chambers >:D"},
                {type: "move", actor: "researcher", x: 400, y: -40, speed: 3},
                {type: "wait", ms: 800}
            ]

        }
    },
    {
        map: "map16p6",
        dialogue: [
            ["Commander", "He has sealed us once again... darn"],
            ["Commander", "Looks like we've got things to deal with... a headache"]
        ],
        enemies: ["Outpost Commander", "Mutant", "Medic", "Sniper", "Sniper"],
        reward: 100,
        alarm: true
    },
    
    ],
        outro: [{
            dialogue: [
                ["Commander", "We need to find a way through this door... behind it was the researcher"],
        ["Unknown", "This is just the beginning..."],
        ["Commander", "We'll fight our way in the next chapter"]
        ],
        
            map: "map16p6"
        }]
    },


    "xmas": {
        title: "Xmas story: save christmas",
        map: "mapXmasp1",
        stages: [{
            map: "mapXmasp1",
            dialogue: [["Santa", "Ho ho ho, Merry Christmas!"],
        ["Santa", "Wait... who is that green guy!?!"]],
            enemies: [],
            reward: 9999,
            objective: {
                type: "cutscene",
                vent: false,
                actors: [
                    {name: "santa", x: 540, y: 300, color: "red"},
                    {name: "grinch", x: 1040, y: 440, color: "limegreen"}
                ],
                steps: [
                    {type: "move", actor: "grinch", x: 660, y: 440, speed: 3},
                    {type: "wait", ms: 1000},
                    {type: "move", actor: "grinch", x: 660, y: 270, speed: 3},
                    {type: "steal", actor: "grinch"},
                    {type: "dialogue", speaker: "Grinch", text: "These presents... are MINE!!!"},
                    {type: "dialogue", speaker: "Santa", text: "Hey! Put those back!"},
                    {type: "dialogue", speaker: "Grinch", text: "Nope, Christmas is cancelled >:D"},
                    {type: "move", actor: "grinch", x: 660, y: 440, speed: 4},
                    {type: "move", actor: "grinch", x: 1040, y: 440, speed: 4},
                    {type: "wait", ms: 1000}
                ]
            }
        },
    {
            map: "mapXmasp1",
            dialogue: [["Santa", "He just stole all... all of the presents!"],
        ["Commander", "Hey... theres an elf, an evil one! get him!"]],
            enemies: ["Evil Elf"],
            reward: 9999
        },
    {
            map: "mapXmasp2",
            dialogue: [["Commander", "He ran off into the workshop, it looks like he also locked the doors"],
        ["Santa", "The power is out, we need to get battery for the generator"],
    ["Commander", "Hurry, we need to get the power back!! Press E to pick it up, E to drop it"]],
            enemies: [],
            reward: 9999,
            objective: {
                type: "power",
                bx: 120,
                by: 560, 
                gx: 1060,
                gy: 540
            }
        },
        {
            map: "mapXmasp2",
            dialogue: [["Commander", "Power is back on, go go go!! Open the door press E to open!!"],
        ["Santa", "Hey, watch out! That nutcracker has also turned evil!"]],
            enemies: ["Nutcracker", "Evil Elf"],
            reward: 9999
        },
        {
            map: "mapXmasp3",
            dialogue: [["Grinch", "Hahaha, welcome to my lair! say goodbye to the presents!!!"],
        ["Santa", "Oh no, he has a shredder"],
    ["Commander", "Get to the terminal to turn it off!"]],
            enemies: ["Snowman", "Evil Elf", "Evil Elf", "Bomber"],
            reward: 9999,
            alarm: true,
            objective: {
                type: "terminal",
                x: 600,
                y: 220,
                timer: 60,
                msg: "Shredder turned off!"
            }
        },
        {
            map: "mapXmasp4",
            dialogue: [["Commander", "Alright, the shredder is off, the grinch is running off!"],
        ["Grinch", "Take this! a giant snowman for you"],
    ["Santa", "Oh no, be careful, he can split"]],
        
            enemies: ["Giant Snowman", "Evil Elf", "Evil Elf"],
            reward: 9999
        },
        {
            map: "mapXmasp5",
            dialogue: [["Grinch", "oh come on!! ... you're ruining my perfect christmas!!"],
        ["Santa", "Hey! there are presents around him, we need to take them back!"],
    ["Commander", "Take down the grinch! this is it, the final stretch"]],
            enemies: ["Grinch", "Evil Elf", "Evil Elf"],
            reward: 9999
        },
        {
            map: "mapXmasp6",
            dialogue: [["Commander", "We did it! the presents are now returned!"],
                ["Santa", "Grinch... we need to talk"]
            ],
            enemies: [],
            reward: 9999,
            objective: {
                type: "cutscene",
                vent: false,
                actors: [
                    {name: "santa", x: 540, y: 300, color: "red", sack: true},
                    {name: "grinch", x: 1040, y: 440, color: "darkgreen"}
                ],
                steps: [
                    {type: "move", actor: "grinch", x: 660, y: 440, speed: 2},
                    {type: "move", actor: "grinch", x: 660, y: 300, speed: 2},
                    {type: "dialogue", speaker: "Grinch", text: "I'm sorry... nobody ever gave me a present before"},
                    {type: "wait", ms: 1000},
                    {type: "move", actor: "santa", x: 610, y: 300, speed: 2},
                    {type: "dialogue", speaker: "Santa", text: "Then this one is for you!"},
                    {type: "color", actor: "grinch", color: "limegreen"},
                    {type: "dialogue", speaker: "Grinch", text: "Seriously?? for me!?!? This is the best christmas ever!!"},
                    {type: "wait", ms: 1000}
                ]
            }
        }
    ],

            outro: [{
            dialogue: [
                ["Commander", "wow... they got that sorted out, ok... mission complete"],
                ["Santa", "Ho ho ho, Merry Christmas"]
        ],
        
            map: "mapXmasp6"
        }]
    },

    13: {
        title: "Chapter 13: The Gauntlet",
        map: "map17p1",
        stages: [{
            map: "map17p1",
            dialogue: [
                ["Commander", "We're through the blast door... wait... ermmmmm..."],
                ["Commander", "The exit is locked behind us, we are trapped"],
                ["Unknown", "Welcome to the chambers, this is only the first one! Lets see how long you can last, you are now my test subjects."],
                ["Commander", "He's watching us, we need to be smart about this, each and every second, hes taking data of us, every moves"]
            ],
            enemies: ["Shielder", "Shielder", "Shotgun", "Shotgun", "Flamethrower", "AK47"],
            reward: 35,
            alarm: true
        },
    
    {
        map: "map17p2",
        dialogue: [
            ["Commander", "Looks like this is an assembly line, conveyors are moving"],
            ["Commander", "Theres lasers, so watch your step"]
        ],
        enemies: ["Flamethrower", "Flamethrower", "Bomber", "Bomber", "Sniper"],
        reward: 40,
        alarm: true
    },
    {
        map: "map17p3",
        dialogue: [
            ["Commander", "Hey look, theres a data console..."],
            ["Commander", "Hmmm..."],
            ["Commander", "Project... live test!?!?!"],
            ["Commander", "Hold the area, I need to go deeper into this!"]
        ],
        enemies: ["Summoner", "Medic", "AK47", "AK47", "Katana", "Katana"],
        reward: 50,
        objective: {
            type: "capture",
            x: 400,
            y: 300,
            radius: 65,
            duration: 8
        },
        alarm: true
    },
    {
        map: "map17p4",
        dialogue: [
            ["Commander", "Im reading the data logs"],
            ["Commander", "... Every fight since chapter 1, has been recorded..."],
            ["Unknown", "Hahaha, i've been watching you, see? All of this was part of training data"],
            ["Commander", "Crap! quick hes trying to wipe all of the evidence now!"]
        ],
        enemies: ["Minigun", "Sniper", "Sniper", "Bomber", "Bomber"],
        reward: 50,
        alarm: true,
        objective: {
            type: "terminal",
            x: 400,
            y: 110,
            timer: 45
        }
    },
    {
        map: "map17p5",
        dialogue: [
            ["Commander", "Just in time! I've got the data, lets go push"],
            ["Commander", "Watch out, theres traps EVERYWHERE!!"]
        ],
        enemies: ["Tank", "Medic", "Shielder", "Flamethrower", "AK47"],
        reward: 60,
        alarm: true
    },
    {
        map: "map17p6",
        dialogue: [
            ["Commander", "There he is, this should be a dead end, hes at the end over there..."]
        ],
        enemies: [],
        reward: 0,
        objective: {
            type: "cutscene",
            vent: false,
            actors: [
                {name: "researcher", x: 400, y: 140, color: "black"},
                {name: "guard1", x: 300, y: 180, color: "red"},
                {name: "guard2", x: 500, y: 180, color: "red"}
            ],
            steps: [
                {type: "dialogue", speaker: "Unknown", text: "Hah, seems like you've survived, yes... very good"},
                {type: "dialogue", speaker: "Commander", text: "Give up already, we know everything, we've been getting close to you..."},
                {type: "dialogue", speaker: "Unknown", text: "Then you'll face what I've been working on... welcome to the chambers >:D"},
                {type: "move", actor: "researcher", x: 400, y: -40, speed: 3},
                {type: "wait", ms: 800}
            ]

        }
    },
    {
        map: "map17p6",
        dialogue: [
            ["Commander", "He has sealed us once again... darn"],
            ["Commander", "Looks like we've got things to deal with... a headache"]
        ],
        enemies: ["Outpost Commander", "Mutant", "Medic", "Sniper", "Sniper"],
        reward: 100,
        alarm: true
    },
    
    ],
        outro: [{
            dialogue: [
                ["Commander", "We need to find a way through this door... behind it was the researcher"],
        ["Unknown", "This is just the beginning..."],
        ["Commander", "We'll fight our way in the next chapter"]
        ],
        
            map: "map17p6"
        }]
    },

}

let storyTimerEnd = null;
let trainingPrevClass = null;
let introStart = 0;
    function drawIntroTitle(){
        const title = storyChapters[storyChapter]?.title;
        const elapsed = Date.now() - introStart;
        if (gameMode !== "story" || !title || elapsed > 4000) return;
        ctx.save();
        ctx.globalAlpha = Math.min(elapsed / 200, 1) * (elapsed > 3000 ? Math.max(0, (4000 - elapsed) / 1000) : 1);
        ctx.fillStyle = isDarkMode ? "white" : "black";
        ctx.font = "bold 32px Arial";
        ctx.textAlign = "center";
        ctx.fillText(title, canvas.width / 2, 150);
        ctx.strokeStyle = isDarkMode ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.5)";
        ctx.lineWidth = 1;
        ctx.strokeText(title, canvas.width / 2, 150);
        ctx.restore();
    }
function releaseMonster() {
    const i = walls.findIndex(w => w.image === monster);
    if (i !== -1) {
        walls.splice(i, 1);
    }
    createExplosion(450, 175, 100, 80);
    spawnEnemy("Mutant", [450, 175]);
}
let cutscene = null;
let airstrike = null;

function startCutscene(obj) {
    cutscene = {
        actors: obj.actors.map(a => ({...a})),
        steps: obj.steps,
        index: 0,
        vent: !!obj.vent,
        started: false,
        wait: 0
    }
}

function updateCutscene() {
    if (!cutscene) return true;
    keys = {};
    const step = cutscene.steps[cutscene.index];
    if (!step) return true;

    if (step.type === "move") {
        const actor = cutscene.actors.find(a => a.name === step.actor);
        if (!actor) {
            cutscene.index++;
            return false;
        }
        const dx = step.x - actor.x;
        const dy = step.y - actor.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = (step.speed || 2) * dt;
        if (dist <= speed + 1) {
            actor.x = step.x;
            actor.y = step.y;
            cutscene.index++;
        } else {
            actor.x += (dx / dist) * speed;
            actor.y += (dy / dist) * speed;
        }
    } else if (step.type === "dialogue") {
        if (!cutscene.started) {
            cutscene.started = true;
            showDialogue(step.text, step.speaker, speakerImages[step.speaker] || null, true);
        } else if (!currentDialogue && dialogueQueue.length === 0){
            cutscene.started = false;
            cutscene.index++;
        }
        } else if (step.type === "wait") {
            if (!cutscene.started) {
                cutscene.started = true;
                cutscene.wait = Date.now() + (step.ms || 500);
            } else if (Date.now() >= cutscene.wait) {
                cutscene.started = false;
                cutscene.index++;
            }
        } 
                    else if (step.type === "steal"){
                const actor = cutscene.actors.find(a => a.name === step.actor);
                actor.sack = true;
                for (let i = walls.length - 1; i >= 0; i--) {
                    if (walls[i].image === presentsImage) {
                        walls.splice(i, 1);
                    }
                }
                cutscene.index++;
            }
            else if (step.type === "color") {
            const actor = cutscene.actors.find(a => a.name === step.actor);
            if (actor) {
                actor.color = step.color;
            }
            cutscene.index++;

    
    }
    return cutscene.index >= cutscene.steps.length;
}
function drawCutscene() {
    if (!cutscene) return;
    for (const actor of cutscene.actors) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(actor.x, actor.y, 20 * (actor.size || 1), 0, Math.PI * 2);
        ctx.fillStyle = actor.color;
        ctx.fill();
        if (actor.sack) {
            ctx.drawImage(giftsackImage, actor.x + 5, actor.y - 35, 40, 40);
        }
        if (actor.name === "santa" || actor.name === "grinch"){
            ctx.drawImage(accessoryImages["Santa Hat"], actor.x - 20, actor.y - 45, 40, 40);
        }
        ctx.restore();
    }
    if (cutscene.vent) {
        screenSpace(()=> {
            ctx.save();
            ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
            ctx.fillRect(0, 0, canvas.width, 55);
            ctx.fillRect(0, canvas.height - 55, canvas.width, 55);
            ctx.fillRect(0, 0, 55, canvas.height);
            ctx.fillRect(canvas.width - 55, 0, 55, canvas.height);
            ctx.fillStyle = "white";
            ctx.fillText("Inside Vent", canvas.width / 2, 30);
            ctx.restore();
        })
    }
}
function startAirstrike(duration) {
    airstrike = {
        start: Date.now(),
        duration: duration * 1000,
        bombs: [],
        nextBomb: 0,
        jet: null,
        nextJetAt: 0,
        passCount: 0
    }
}
function updateAirstrike() {
    if (!airstrike) return true;
    if (storyPhase === "airstrike") keys = {};
    const now = Date.now();
    const elapsed = now - airstrike.start;

    if (!airstrike.jet && elapsed < airstrike.duration && now>= airstrike.nextJetAt) {
        airstrike.jet = {
            x: (airstrike.passCount % 2 === 0 ? -100 : canvas.width + 100),
            y: 80 + Math.random() * 440,
            dir: airstrike.passCount % 2 === 0 ? 1 : -1,
            speed: 9
        };
        airstrike.passCount++;
    }
    const jet = airstrike.jet;
    if (jet) {
        jet.x += jet.dir * jet.speed * dt;

        if(jet.x > 0 && jet.x < canvas.width && now>= airstrike.nextBomb) {
            airstrike.bombs.push({x: jet.x, y: jet.y + 20, explodeAt: now + 1000});
            airstrike.nextBomb = now + 120;
    }
    if ((jet.dir === 1 && jet.x > canvas.width + 100) || (jet.dir === -1 && jet.x < -100)) {
        airstrike.jet = null;
        airstrike.nextJetAt = now + 1000;
    }
    }
    for (const b of airstrike.bombs) {
        if (!b.done && now >= b.explodeAt) {
            b.done = true;
            createExplosion(b.x, b.y, 100, 80, false);
        }
    }
    const allBombsDone = airstrike.bombs.every(b => b.done);
    return elapsed >= airstrike.duration && allBombsDone && !airstrike.jet;
}
function endAirstrike() {
    airstrike = null;
}
function drawAirstrike() {
    if(!airstrike) return;
    const now = Date.now();
    ctx.save();
    for (const b of airstrike.bombs) {
        if (!b.done) {
            ctx.fillStyle = "red";
            ctx.fillRect(b.x - 5, b.y - 5, 10, 10);
        }
    }

    const jet = airstrike.jet;
    if (jet) {
        // const img = new Image();
        // img.src = "assets/jet.png";
        ctx.translate(jet.x, jet.y);
        ctx.scale(jet.dir, 1);
        // ctx.drawImage(img, -img.width / 2, -img.height / 2);
        if (jetImage.complete && jetImage.naturalWidth !== 0) {
            ctx.drawImage(jetImage, -jetImage.width / 2, -jetImage.height / 2);
        }
    }
    ctx.restore();
}

function drawAlarm() {
    if (gameMode !== "story") return;
    const stage = storyChapters[storyChapter]?.stages[storyStage];
    if (!stage || !stage.alarm) return;
    if (storyPhase !== "dialogue" && storyPhase !== "fight" && storyPhase !== "collect") return;

    const alpha = Math.floor(Date.now() / 500) % 2 === 0 ? 0.1 : 0.2;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "red";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
}

let captureProgress = 0;
let captureLastUpdate = Date.now();
let storyObjectiveComplete = false;
let hoveredShopItem = null;

let showEnemyHealthbars = true;

let paused = false
let pausedImage = null;

const weaponDescriptions = {
    "Pistol": "Basic gun",
    "Dual Wield": "Two pistols",
    "Shotgun": "Close range gun",
    "Double Barrel": "BOOM, alot of pellets",
    "Sniper": "Long range gun",
    "Explosive Sniper": "Special long range gun",
    "Katana": "Basic melee",
    "Nodachi": "Longer reach melee",
    "Dragon Slayer": "Powerful melee",
    "AK47": "Automatic gun",
    "Minigun": "BRRRRRRRRRRRRRR",
    "Flamethrower": "Burns enemies",
    "Grenade Launcher": "Explosive gun",
    "Stun Gun": "Locks enemies in place",
    "Burst Rifle": "3 round burst gun",
    "Railgun": "High damage long range gun",
    "Freeze Ray": "Slows enemies down",
    "Acid Gun": "Acid pools",
    "Laser Rifle": "High dps, runs out fast",
    "Desert Eagle": "Heavy pistol, high damage",
    "Uzi": "Fast firerate, wide spread",
    "AA12": "Full auto shotgun",
    "Frost Blade": "Freezes enemies on hit",
    "Vampire Dagger": "Heals per kill",
    "Spear": "Thrust on hold",
    "Chainsaw": "Hold to melee",
    "War Hammer": "Heavy, with knockback and shockwave",
    "Snowball Launcher": "Fires snowballs that burst and freezes",
    "Candy Cane": "Hooks enemies towards you"
}
const UtilityDescriptions = {
    "Speed Boost": "Increases movement speed",
    "Heal Package": "Increases health",
    "Mine": "Places a mine that explodes when enemies are near",
    "Big Rock": "Damage on contact",
    "Refill Ammo": "Fully refills current gun",
    "Ammo Pack": "Partial refill of current gun",
    "Med Station": "Places a heal station",
    "Sandevistan": "Slows 5 seconds, while player is normal speed (Unlocks ability T+#)",
    "Molotov": "Throws a fire bomb that burns enemies (Unlocks ability T+#)",
}
const AccessoryDescriptions = {
    "Glasses": "Cool factor, aura",
    "Top Hat": "Fancy hat",
    "Monocle": "Fancy eye",
    "Crown": "Royalty",
    "Santa Hat": "Ho ho ho, merry christmas"
}
const SHOP_ITEMS_PER_PAGE = 6;
const accessoryImages = {
    "Glasses": new Image(),
    "Top Hat": new Image(),
    "Monocle": new Image(),
    "Crown": new Image(),
    "Shield": new Image(),
    "Cool Armor": new Image(),
    "Santa Hat": new Image(),
    "Elf Hat": new Image(),
    "Elf Hat W/ Ears": new Image()
}
accessoryImages["Glasses"].src = "assets/glasses.png";
accessoryImages["Top Hat"].src = "assets/Top_Hat.png";
accessoryImages["Monocle"].src = "assets/monocle.png";
accessoryImages["Crown"].src = "assets/Crown.png";
accessoryImages["Cool Armor"].src = "assets/glasses.png";
accessoryImages["Shield"].src = "assets/Shield.png";
accessoryImages["Santa Hat"].src = "assets/santa hat.png";
accessoryImages["Elf Hat"].src = "assets/elf hat.png";
accessoryImages["Elf Hat W/ Ears"].src = "assets/elf hatears.png";

const weaponImages= {
    "Pistol": new Image(),
    "Shotgun": new Image(),
    "Double Barrel": new Image(),
    "Sniper": new Image(),
    "Explosive Sniper": new Image(),
    "Katana": new Image(),
    "Nodachi": new Image(),
    "Dragon Slayer": new Image(),
    "AK47": new Image(),
    "Tank": new Image(),
    "Minigun": new Image(),
    "Flamethrower": new Image(),
    "Grenade Launcher": new Image(),
    "Burst Rifle": new Image(),
    "Stun Gun": new Image(),
    "Railgun": new Image(),
    "Freeze Ray": new Image(),
    "Acid Gun": new Image(),
    "Laser Rifle": new Image(),
    "Desert Eagle": new Image(),
    "Uzi": new Image(),
    "AA12": new Image(),
    "Frost Blade": new Image(),
    "Spear": new Image(),
    "Fist": new Image(),
    "Vampire Dagger": new Image(),
    "Chainsaw": new Image(),
    "War Hammer": new Image(),
    "Snowball Launcher": new Image(),
    "Candy Cane": new Image(),
    "Firework Gun": new Image()
}
weaponImages["Pistol"].src = "assets/Pistol.png";
weaponImages["Shotgun"].src = "assets/Shotgun.png";
weaponImages["Double Barrel"].src = "assets/Shotgun.png";
weaponImages["Sniper"].src = "assets/Sniper.png";
weaponImages["Explosive Sniper"].src = "assets/Sniper.png";
weaponImages["Katana"].src = "assets/Katana.png";
weaponImages["Nodachi"].src = "assets/Katana.png";
weaponImages["Dragon Slayer"].src = "assets/DragonSlayer.png";
weaponImages["AK47"].src = "assets/AK47.png";
weaponImages["Tank"].src = "assets/tank2.png";
weaponImages["Minigun"].src = "assets/minigun.png";
weaponImages["Flamethrower"].src = "assets/flamethrower.png";
weaponImages["Grenade Launcher"].src = "assets/grenade launcher.png";
weaponImages["Stun Gun"].src = "assets/Pistol.png";
weaponImages["Burst Rifle"].src = "assets/burst rifle.png";
weaponImages["Railgun"].src = "assets/railgun.png";
weaponImages["Freeze Ray"].src = "assets/freezeray.png";
weaponImages["Acid Gun"].src = "assets/flamethrower.png";
weaponImages["Laser Rifle"].src = "assets/laserrifle.png";
weaponImages["Desert Eagle"].src = "assets/desertEagle.png";
weaponImages["Uzi"].src = "assets/Pistol.png";
weaponImages["AA12"].src = "assets/aa12.png";
weaponImages["Frost Blade"].src = "assets/FrostBlade.png";
weaponImages["Spear"].src = "assets/spear.png";
weaponImages["Fist"].src = "assets/fist.png";
weaponImages["Vampire Dagger"].src = "assets/vamp.png";
weaponImages["Chainsaw"].src = "assets/chainsaw.png";
weaponImages["War Hammer"].src = "assets/warhammer.png";
weaponImages["Snowball Launcher"].src = "assets/snowball launcher.png";
weaponImages["Candy Cane"].src = "assets/candycane.png";
weaponImages["Firework Gun"].src = "assets/grenade launcher.png";
const itemImages = {
    "Medkit": new Image(),
    "Bandage": new Image(),
    "Backpack": new Image(),
    "Ammo Box": new Image(),
}

itemImages["Medkit"].src = "assets/medkit.png";
itemImages["Bandage"].src = "assets/bandage.png";
itemImages["Backpack"].src = "assets/backpack.png";
itemImages["Ammo Box"].src = "assets/ammo box.png";

const floorImage = new Image();
floorImage.src = "assets/floor.png";
const sandFloorImage = new Image();
sandFloorImage.src = "assets/sand.png";
const sandbagImage = new Image();
sandbagImage.src = "assets/sandbags.png";
const concrete = new Image();
concrete.src = "assets/concrete.png";
const door = new Image();
door.src = "assets/door.png";
const crate = new Image();
crate.src = "assets/crate.png";
const metal = new Image();
metal.src = "assets/metal.png";
const road = new Image();
road.src = "assets/road.png";
const fence = new Image();
fence.src = "assets/fence.png";
const server = new Image();
server.src = "assets/server.png";
const monster = new Image();
monster.src = "assets/monster.png";
const greenWallImage = new Image();
greenWallImage.src = "assets/greenwall.png";
const batteryImage = new Image();
batteryImage.src = "assets/battery.png";
const generatorImage = new Image();
generatorImage.src = "assets/generator.png";
const ammocrateImage = new Image();
ammocrateImage.src = "assets/ammo_crate.png";
const tileImage = new Image();
tileImage.src = "assets/tile.png";
const woodImage = new Image();
woodImage.src = "assets/wood.png";
const barrelImage = new Image();
barrelImage.src = "assets/barrel.png";
// const generator = new Image();
// generator.src = "assets/generator.png";
const barrierImage = new Image();
barrierImage.src = "assets/barrier.png";
const shelfImage = new Image();
shelfImage.src = "assets/shelf.png";
const tableImage = new Image();
tableImage.src = "assets/table.png";
const deskImage = new Image();
deskImage.src = "assets/desk.png";
const dumpster = new Image();
dumpster.src = "assets/dumpster.png";
const jetImage = new Image();
jetImage.src = "assets/jet.png";
const soundOnImage = new Image();
soundOnImage.src = "assets/sound1.png";
const soundOffImage = new Image();
soundOffImage.src = "assets/sound2.png";
const wallOnImage = new Image();
wallOnImage.src = "assets/wallOn.png";
const wallOffImage = new Image();
wallOffImage.src = "assets/wallOff.png";
const easyImage = new Image();
easyImage.src = "assets/easy.png";
const normalImage = new Image();
normalImage.src = "assets/normal.png";
const hardImage = new Image();
hardImage.src = "assets/hard.png";
const endlessImage = new Image();
endlessImage.src = "assets/endless.png";
const tutorialImage = new Image();
tutorialImage.src = "assets/tutorial.png";
const sandboxImage = new Image();
sandboxImage.src = "assets/sandbox.png";
const advancedtutorialImage = new Image();
advancedtutorialImage.src = "assets/advancedtutorial.png";
const storyImage = new Image();
storyImage.src = "assets/story.png";
const scavImage = new Image();
scavImage.src = "assets/scav.png";
const coreModeImage = new Image();
coreModeImage.src = "assets/coreMode.png";
const story2Image = new Image();
story2Image.src = "assets/story2.png";
const defaultImage = new Image();
defaultImage.src = "assets/default.png";
const scoutImage = new Image();
scoutImage.src = "assets/scout.png";
const heavyImage = new Image();
heavyImage.src = "assets/heavy.png";
const engineerImage = new Image();
engineerImage.src = "assets/engineer.png";
const MedicImage = new Image();
MedicImage.src = "assets/medic2.png";
const commanderImage = new Image();
const sniperImage = new Image();
sniperImage.src = "assets/sniper2.png";
commanderImage.src = "assets/commander.png";
const researcherImage = new Image();
researcherImage.src = "assets/researcher.png";
const unknownImage = new Image();
unknownImage.src = "assets/unknown.png";
const outpostCommanderImage = new Image();
outpostCommanderImage.src = "assets/outpostCommander.png";


const grinchImage = new Image();
grinchImage.src = "assets/grinch.png";
const elfhatImage = new Image();
elfhatImage.src = "assets/elf hat.png";

const xmasTreeImage = new Image();
xmasTreeImage.src = "assets/xmasTreeImage.png";
const presentsImage = new Image();
presentsImage.src = "assets/presents.png";
const snowmanImage = new Image();
snowmanImage.src = "assets/snowman.png";
const reindeerImage = new Image();
reindeerImage.src = "assets/reindeer.png";
const rudolphImage = new Image();
rudolphImage.src = "assets/rudolph.png";
const fireplaceImage = new Image();
fireplaceImage.src = "assets/fireplace.png";
const shredderImage = new Image();
shredderImage.src = "assets/shredder.png";
const candyWallImage = new Image();
candyWallImage.src = "assets/candywall.png";
const iceWallImage = new Image();
iceWallImage.src = "assets/icewall.png";
const giftbombImage = new Image();
giftbombImage.src = "assets/giftbomb.png";
const xmasdoorImage = new Image();
xmasdoorImage.src = "assets/xmasdoor.png";
const giftsackImage = new Image();
giftsackImage.src = "assets/giftsack.png";
const xmasgeneratorImage = new Image();
xmasgeneratorImage.src = "assets/xmasgenerator.png";
const cocoastationImage = new Image();
cocoastationImage.src = "assets/cocoastation.png";
const snowfloorImage = new Image();
snowfloorImage.src = "assets/snowfloor.png";
const icefloorImage = new Image();
icefloorImage.src = "assets/icefloor.png";
const lairfloorImage = new Image();
lairfloorImage.src = "assets/lairfloor.png";
const santaImage = new Image();
santaImage.src = "assets/santa.png";
const speakerImages = {
    "Commander": commanderImage,
    "Researcher": researcherImage,
    "Unknown": unknownImage,
    "Outpost Commander": outpostCommanderImage,
    "Grinch": grinchImage,
    "Santa": santaImage
};
const classImages = {
    default: defaultImage,
    scout: scoutImage,
    heavy: heavyImage,
    engineer: engineerImage,
    medic: MedicImage,
    sniper: sniperImage
}

const mapPreviewImages = {
    default: new Image(),
    map1: new Image(),
    map2: new Image(),
    map3: new Image(),
    InteractiveMap: new Image(),
    InteractiveMap2: new Image(),
    SpawnerMap: new Image(),
    InteractiveMap3: new Image(),
    testMap101: new Image(),
}
mapPreviewImages.default.src = "assets/defaultMAP.png";
mapPreviewImages.map1.src = "assets/map1.png";
mapPreviewImages.map2.src = "assets/map2MAP.png";
mapPreviewImages.map3.src = "assets/map3.png";
mapPreviewImages.InteractiveMap.src = "assets/interactive1.png";
mapPreviewImages.InteractiveMap2.src = "assets/interactive2.png";
mapPreviewImages.SpawnerMap.src = "assets/spawnermap.png";
mapPreviewImages.InteractiveMap3.src = "assets/interactive3.png";
mapPreviewImages.testMap101.src = "assets/testmap101.png";
const mapPreviewPlaceHolder = new Image();
mapPreviewPlaceHolder.src = "assets/placeholder.png";

function updateAndDrawSpeech(enemy){
    if(enemy.weapon!== "Minigun" || enemy.isDead || enemy.remove) return;
    const now = Date.now();
    if (!enemy.nextSpeech || now >= enemy.nextSpeech){
        enemy.speechText = minigunLines[Math.floor(Math.random() * minigunLines.length)];
        enemy.speechUntil = now + 2200;
        enemy.nextSpeech = now + 5000 + Math.random() * 3000;
    }
    if (!enemy.speechText || now > enemy.speechUntil) return;

    ctx.save();
    ctx.font = "12px Arial";

    const width = ctx.measureText(enemy.speechText).width;
    const height = 22;
    const x = enemy.x - width / 2;
    const y = enemy.y - enemy.radius * enemy.size - 38;

    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.fillRect(x, y, width, height);
    
    ctx.fillStyle = "black";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(enemy.speechText, enemy.x, y + height / 2);
    ctx.restore();
}
function showDialogue(text, speaker = "", image = null, canSkip = true, duration = 3000){
    dialogueQueue.push({text, speaker, image, canSkip, duration});
    if(!currentDialogue){
        nextDialogue();
    }
}
function nextDialogue(){
    currentDialogue = dialogueQueue.shift() || null;
    dialogueCharIndex = 0;
    lastCharTime = Date.now();
}
function drawDialogue(){
    if(!currentDialogue) return;
    if(dialogueCharIndex < currentDialogue.text.length){
        if(Date.now() - lastCharTime > 30){
            dialogueCharIndex++;
            lastCharTime = Date.now();
        }
    }
    if(Date.now() - lastCharTime > currentDialogue.duration){
        if(dialogueCharIndex < currentDialogue.text.length){
            dialogueCharIndex = currentDialogue.text.length;
        } else if(currentDialogue.canSkip){
            nextDialogue();
            return;
        }
    }
    if(justClicked || keys[" "]){
        keys[" "] = false;
        if(dialogueCharIndex < currentDialogue.text.length){
            dialogueCharIndex = currentDialogue.text.length;
        } else if(currentDialogue.canSkip){
            nextDialogue();
            return;
        }
    }
    ctx.save();
    ctx.globalAlpha = .5;
    ctx.fillStyle = isDarkMode ? "black" : "white";
    ctx.fillRect(80, canvas.height - 75, canvas.width - 160, 75);
    ctx.strokeStyle = "#30302d";
    ctx.lineWidth = 3;
    ctx.strokeRect(80, canvas.height - 75, canvas.width - 160, 75);
    ctx.globalAlpha = .8;
    const img = currentDialogue.image;
    if(img && img.complete && img.naturalWidth > 0){
        ctx.drawImage(img, 100, canvas.height - 75, 50, 50);
    }

    ctx.fillStyle = isDarkMode ? "white" : "black";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    ctx.font = "bold 18px Arial";
    ctx.fillText(currentDialogue.speaker, 160, canvas.height - 70);

    ctx.font = "16px Arial";
    const lines = currentDialogue.text.slice(0, dialogueCharIndex).split("\n");
    for(let i = 0; i < lines.length; i++){
        ctx.fillText(lines[i], 160, canvas.height - 40 + i * 20);
    }
    ctx.restore();
}
function clearDialogue(){
    dialogueQueue = [];
    currentDialogue = null;
}
function startStoryChapter(n){
    const chapter = storyChapters[n];
    if(!chapter) return;
    balls = balls.filter(b => b.isPlayer);
    objects = [];
    explosions = [];
    grenades = [];
    turrets = [];
    grappleHook = null;
    shopFree = (n === "training");

    if (n=== "training") {
        trainingPrevClass = selectedClass;
    }
    const player = balls[0];
    player.health = player.maxHealth;
    player.x = mapSpawns[selectedMap]?.player[0] || canvas.width / 2;
    player.y = mapSpawns[selectedMap]?.player[1] || canvas.height / 2;
    player.dx = 0;
    player.dy = 0;

    gameMode = "story";
    storyChapter = n;
    storyStage = 0;
    enemyCounter = 0;
    enemyCountMax = 0;
    selectedMap = chapter.map;
    gameScreen = "game";
    storyObjectiveComplete = false;
    storyTimerEnd = null;
    Map();
    if (n === "xmas") {
        player.x = 600;
        player.y = 450;
    }
    introStart = Date.now();
    if (n === 7){
        money = 140;
        storyPhase = "preshop";
        shopmenu.visible = true;
        shopPage = 0;
        showCategory("Guns");
        bringFrameToFront(shopmenu);

        clearDialogue();
        showDialogue("Listen up, we will be moving forward", "Commander", commanderImage, true);
        showDialogue("We will expect the worst, so use this $140 budget to prepare...", "Commander", commanderImage, true);
        showDialogue("Once you're done preparing, press 'Start Mission'","Commander", commanderImage, true);
    } else {
        beginStoryStage();
    }
}
function beginStoryStage() {
    const stage = storyChapters[storyChapter].stages[storyStage];
    clearDialogue();
    blackoutActive = false;
    if (storyChapter === "training"){
        menu.visible = false;
        shopmenu.visible = false;
        settings.visible = false;
        keybindsmenu.visible = false;
        skinsmenu.visible = false;
        workbenchMenu.visible = false;
        spawnerMenu.visible = false;
        coreMenu.visible = false;
    }
    captureProgress = 0;
    storyObjectiveComplete = false;
    stage.finished = false;
    if (stage.setClass) applyClass(stage.setClass);
    if (storyChapter === "training" ) balls = balls.filter(b => !b.isAlly);
    captureLastUpdate = Date.now();
    if (storyChapter === "xmas" && selectedMap !== stage.map) {
        for (const ball of balls) {
            if (ball.isEnemy) ball.remove = true;
        }
        balls = balls.filter(ball => !ball.isEnemy);
        enemyCounter = 0;
    }
    if (stage.map && selectedMap !== stage.map) {
        selectedMap = stage.map;
        Map();
        const player = balls.find(b => b.isPlayer);
        if (!player) return;
        player.x = mapSpawns[selectedMap]?.player[0] || canvas.width / 2;
        player.y = mapSpawns[selectedMap]?.player[1] || canvas.height / 2;
        player.dx = 0;
        player.dy = 0;
    }
    for (const [speaker, text] of stage.dialogue) {

        showDialogue(text, speaker, speakerImages[speaker] || null, true);
    }
    if (stage.hint) showDialogue(stage.hint, "Hint", commanderImage, true);
    const player = balls.find(b => b.isPlayer);
    if (player) {
    player.health = player.maxHealth;
    (stage.allies || []).forEach((a, i) => spawnAlly(a, [player.x - 40 - i * 40, player.y]));
    }
    storyPhase = "dialogue";
}
function finishStoryChapter(){
    if (storyChapter !== "training") {
        warcoins+= 25;
        careerStats.chapters++;
        checkAchievements();
    }
    if (storyChapter === "training") warcoins+= 10;
    if (storyChapter === "training") unlockAchievement("training");
    quitGame();
    gameScreen = storyChapter === "training" ? "modeSelect" : "chapterSelect";
}
function updateStory(){
    if (gameMode !== "story") return;
    const chapter = storyChapters[storyChapter];
    const stage = chapter.stages[storyStage];
    const dialogueDone = !currentDialogue && dialogueQueue.length === 0;
    if (storyPhase === "collect" && storyTimerEnd && !storyObjectiveComplete && Date.now() > storyTimerEnd) {
        storyTimerEnd = null;
        balls = balls.filter(b => b.isPlayer);
        enemyCounter = 0;
        selectedMap = "";
        storyTimerEnd = null;
        beginStoryStage();
        return;
    }
    if (storyPhase === "dialogue" && dialogueDone) {
        if(stage.objective?.type === "capture") {
            storyPhase = "capture";
            enemyCounter = 0;
            enemyCountMax = stage.enemies.length;
            for (const weapon of stage.enemies) {
                spawnEnemy(weapon, pickEnemySpawn());
            }
        } else if (stage.objective?.type === "collect") {
            objects = objects.filter(obj => obj.type !== "keycard");
            objects.push(new Object("keycard", 650, 500));
            storyPhase = "collect";
        } else if (stage.objective?.type === "airstrike") {
            storyPhase = "airstrike";
            startAirstrike(stage.objective.duration);
        } else if (stage.objective?.type === "talk") {
            storyPhase = "talk";
            captureProgress = 0;
            captureLastUpdate = Date.now();
            enemyCounter = 0;
            enemyCountMax = stage.enemies.length;
            for (const weapon of stage.enemies) {
                spawnEnemy(weapon, pickEnemySpawn());
            }
        } else if (stage.objective?.type === "terminal"){
            storyObjectiveComplete = false;
            storyTimerEnd = Date.now() + stage.objective.timer * 1000;
            enemyCounter = 0;
            enemyCountMax = stage.enemies.length;
            for (const weapon of stage.enemies) {
                spawnEnemy(weapon, pickEnemySpawn());
            }
            interactables.push(new interactable(stage.objective.x, stage.objective.y, "terminal", "Self Destruct Terminal", prop => {
                prop.used = true;
                prop.active = true;
                storyObjectiveComplete = true;
                interactionMessage = stage.objective.msg || "Self destruction disabled!";
            }));
            storyPhase = "collect";
        } else if (stage.objective?.type === "power") {
            storyObjectiveComplete = false;
            addBattery(stage.objective.bx, stage.objective.by);
            addGenerator(stage.objective.gx, stage.objective.gy, () =>{
                walls.forEach(door => {if(door.locked) door.locked = false;});
                storyObjectiveComplete = true;
            });
            storyPhase = "collect";
        } else if (stage.objective?.type === "interact") {
            storyObjectiveComplete = false;
            if (stage.blackout) blackoutActive = true;

            interactables.push(new interactable(stage.objective.x, stage.objective.y, stage.objective.propType || "vent", stage.objective.label || "Vent", prop => {
                    prop.used = true;
                    prop.active = true;
                    storyObjectiveComplete = true;
                    interactionMessage = stage.objective.msg || "Entered vent";
                }
            ));
            storyPhase = "collect";
        } else if (stage.objective?.type === "cutscene") {
            storyPhase = "cutscene";
            startCutscene(stage.objective);
        }else if (stage.objective?.type === "blackout") {
            blackoutActive = true;
            enemyCounter = 0;
            enemyCountMax = stage.enemies.length;
            for (const weapon of stage.enemies) {
                spawnEnemy(weapon, pickEnemySpawn());
            }
            storyPhase = "fight";
        } else if (stage.objective?.type === "do") {
            storyObjectiveComplete = false;
            storyPhase = "collect";
        }
        else {

        enemyCountMax = stage.enemies.length;
        storyPhase = "fight";
        if (stage.release) releaseMonster();

        for (const weapon of stage.enemies) {
            spawnEnemy(weapon, pickEnemySpawn());
        }
    }
    } else if (storyPhase === "capture") {
        const player = balls.find(b => b.isPlayer);
        const now = Date.now();
        if(player){
            const distance = Math.hypot(
                player.x - stage.objective.x,
                player.y - stage.objective.y
            );
            const dt = Math.min((now - captureLastUpdate) / 1000, 0.05);
            if (distance <= stage.objective.radius) {
                captureProgress += dt;
            } else {
                captureProgress = 0
            }
            captureLastUpdate = now;
            if(captureProgress >= stage.objective.duration) {
                storyPhase = "fight";
            }
        }
    } else if (storyPhase === "talk") {
        const player = balls.find(b => b.isPlayer);
        const researcher = balls.find(b => b.isEnemy && b.weapon === "Researcher");
        const now = Date.now();
        if (!researcher) {
            spawnEnemy("Researcher", pickEnemySpawn());
            showDialogue("Stop shooting! We need him alive...", "Commander", commanderImage, true);
            return;
        }
        if (player && researcher) {
            const distance = Math.hypot(player.x - researcher.x, player.y - researcher.y);
            if (distance <= stage.objective.radius) {
                const dt = Math.min((now - captureLastUpdate) / 1000, 0.05);
                captureProgress += dt;
            } else {
                const dt = Math.min((now - captureLastUpdate) / 1000, 0.05);
                captureProgress = Math.max(0, captureProgress - dt);
            }
            captureLastUpdate = now;
            
            const ratio = captureProgress / stage.objective.duration;
            if (ratio >= 0.25 && !researcher.talk1) {
                researcher.talk1 = true;
                showDialogue("Please, I can help you! I know their plans!", "Researcher", researcherImage, true);
            } else if (ratio >= 0.5 && !researcher.talk2) {
                researcher.talk2 = true;
                showDialogue("I can tell you where their base is!", "Researcher", researcherImage, true);
            } else if (ratio >= 0.75 && !researcher.talk3) {
                researcher.talk3 = true;
                showDialogue("The mutated monster is in the next room here!", "Researcher", researcherImage, true);
            }
            if (captureProgress >= stage.objective.duration && researcher.talk3 && dialogueDone) {
                researcher.remove = true;
                enemyCounter = 0;
                storyPhase = "fight";
            }
        }
    }
        else if (storyPhase === "collect" && storyObjectiveComplete) {
            if (stage.objective?.type === "do") {
                if (!stage.finished) {
                    stage.finished = true;
                    clearDialogue();
                    showDialogue("Nice!", "Commander", commanderImage, true, ["keybinds", "equipWeapon"].includes(stage.objective.action) ? 1200 : 800);
                    return;
                }
                if (!dialogueDone) return;
            }
    money += stage.reward;
    storyStage++;

    if (storyStage >= chapter.stages.length) {
        storyPhase = "outro";
        clearDialogue();

        for (const [speaker, text] of chapter.outro[0].dialogue) {
            showDialogue(text, speaker, commanderImage, true);
        }

        selectedMap = chapter.outro[0].map;
        Map();
    } 
    else {
        beginStoryStage();
    }
} else if (storyPhase === "cutscene") {
    if (updateCutscene()) {
        cutscene = null;
        storyStage++;

                if (storyStage >= chapter.stages.length) {
            for (const [speaker, text] of chapter.outro[0].dialogue) {
                showDialogue(text, speaker, speakerImages[speaker] || null, true);
            }
            storyPhase = "outro";
                } else if (storyChapter === "xmas") {
                    money = 9999;
                    storyPhase = "preshop";
                    shopmenu.visible = true;
                    shopPage = 0;
                    showCategory("Guns");
                    showDialogue("He got away with all the presents!", "Santa", santaImage, true);
                    showDialogue("Here, take my money, its $9999. Go buy something good!", "Santa", santaImage, true);
                    showDialogue("When you are ready, press 'Start Mission'","Commander", commanderImage, true);
        
    } else {
        beginStoryStage();
    }
}

} else if (storyPhase === "airstrike") {
        if (updateAirstrike()) {
            endAirstrike();
            money+= stage.reward;
            storyStage++;
            if (storyStage >= chapter.stages.length) {
                clearDialogue();
                for (const [speaker, text] of chapter.outro[0].dialogue) {
                    showDialogue(text, speaker, commanderImage, true);
                }
                selectedMap = chapter.outro[0].map;
                Map();
                const player = balls.find(b => b.isPlayer);
                if (!player) return;
                player.x = mapSpawns[selectedMap]?.player[0] || canvas.width / 2;
                player.y = mapSpawns[selectedMap]?.player[1] || canvas.height / 2;
                player.dx = 0;
                player.dy = 0;
                storyPhase = "outro";
            } else {
                beginStoryStage();
            }
    }
}
        else if (storyPhase === "fight" && enemyCounter <= 0){
            money+= stage.reward;
            storyStage++;
            if(storyStage >= chapter.stages.length){
                clearDialogue();
                for (const [speaker, text] of chapter.outro[0].dialogue) {
                    showDialogue(text, speaker, commanderImage, true);
                }
                selectedMap = chapter.outro[0].map;
                Map();
                const player = balls.find(b => b.isPlayer);
                if (!player) return;
                player.x = mapSpawns[selectedMap]?.player[0] || canvas.width / 2;
                player.y = mapSpawns[selectedMap]?.player[1] || canvas.height / 2;
                player.dx = 0;
                player.dy = 0;
                storyPhase = "outro";
            }
            else{
                beginStoryStage();
            }
        }
            else if (storyPhase === "outro" && dialogueDone){
                finishStoryChapter();
                return;
            }
        }
function updateTraining() {
    if (gameMode !== "story" || storyPhase !== "collect") return;
    const obj = storyChapters[storyChapter]?.stages[storyStage]?.objective;
    if (!obj || obj.type !== "do") return;

    const moving = keys[binds.up] || keys[binds.down] || keys[binds.left] || keys[binds.right];
    const checks = {
        sprint: keys[binds.speed] && moving,
        dodge: keys[binds.dodge],
        abilityMenu: keys[binds.ability],
    }
    if (checks[obj.action]) {
        storyObjectiveComplete = true;
    }
}
function tutorialAction(value){
    if (gameMode !== "story" || storyPhase !== "collect") return;
    const obj = storyChapters[storyChapter]?.stages[storyStage]?.objective;
    if (obj && obj.type === "do" && obj.action === value) {
        storyObjectiveComplete = true;
    }
}
let trainingPromptShown = false;
function drawTrainingHint(){
    if (gameMode !== "story") return;
    if (storyPhase === "preshop") {
        readyButton.draw(ctx);
        if (!clickedFrame && readyButton.isPressed()) {
            shopmenu.visible = false;
            beginStoryStage();
        }
        return;
    }
    if (storyPhase === "dialogue" || storyPhase === "outro") {
        trainingPromptShown = false;
        return;
    }
    if (storyPhase !== "collect" || trainingPromptShown) return;
    const obj = storyChapters[storyChapter]?.stages[storyStage]?.objective;
    if (!obj?.hint) return;
    trainingPromptShown = true;
    clearDialogue();
    showDialogue(obj.hint, "Commander", commanderImage, false);
    // ctx.save();
    // ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    // ctx.fillRect(canvas.width / 2 - 150, canvas.height - 100, 300, 50);
    // ctx.fillStyle = "white";
    // ctx.font = "18px Arial";
    // ctx.textAlign = "center";
    // ctx.fillText(obj.hint, canvas.width / 2, canvas.height - 70);
    // ctx.restore();
    
}
function drawTrainingUI(){
    if (gameMode !== "story" || storyChapter!== "training") return;
    if (storyPhase === "outro") return;
    const total = storyChapters[storyChapter].stages.length;
    ctx.save();
    ctx.fillStyle = isDarkMode ? "white" : "black";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(`Training: ${storyStage + 1}/${total}`, canvas.width - 20, 30);
    ctx.restore();

    skipTrainingButton.draw(ctx);
    if (justClicked && skipTrainingButton.isPressed()){
        const chapter = storyChapters[storyChapter];
        storyObjectiveComplete = true;
        enemyCounter = 0;
        balls = balls.filter(b => b.isPlayer);
        storyTimerEnd = null;
        endAirstrike();
        storyStage++;
        storyPhase = "collect";

        if(storyStage >= chapter.stages.length){
            storyPhase = "outro";
            clearDialogue();
            for (const [speaker, text] of chapter.outro[0].dialogue) {
                showDialogue(text, speaker, commanderImage, true);
            }
            selectedMap = chapter.outro[0].map;
            Map();
        } else {
            beginStoryStage();
        }
    }
}
function drawStoryTimer() {
    if (!storyTimerEnd || storyPhase != "collect") return;
    const left = Math.max(0, storyTimerEnd - Date.now());
    const seconds = Math.ceil(left / 1000);
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(canvas.width - 120, 20, 100, 30);
    ctx.fillStyle = "white";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText(`Time left: ${seconds}s`, canvas.width - 70, 40);
    ctx.restore();
}
function addCombo(){
    combo++;
    comboTimer = Date.now() + 5000;
    careerStats.kills++;
    if (combo > careerStats.combo) careerStats.combo = combo;
    unlockAchievement("first_blood");
    if (combo >= 5) unlockAchievement("combo_5");
    checkAchievements();
}
const bounty = {
    Katana: 6,
    Pistol: 6,
    Shotgun: 8,
    Sniper: 12,
    "Explosive Sniper": 12,
    AK47: 10,
    Nodachi: 10,
    Medic: 12,
    Shielder: 25,
    "Dragon Slayer": 30,
    Tank: 40,
    Minigun: 20,
    Flamethrower: 12,
    Summoner: 20,
    Bomber: 5,
    Mutant: 50,
    "Outpost Commander": 75,
    Researcher: 0,
    "Evil Elf": 10,
    "Snowman": 12,
    "Giant Snowman": 40,
    "Nutcracker": 25,
    "Grinch": 80
}
function payBounty(enemy){
    if (enemy.weapon === "Giant Snowman") {
        spawnEnemy("Snowman", [enemy.x - 60, enemy.y]);
        spawnEnemy("Snowman", [enemy.x + 60, enemy.y]);
        spawnEnemy("Snowman", [enemy.x, enemy.y]);
    }
    if (gameMode === "scav"){
        const roll = Math.random();
        if (roll < 0.15) {
            spawnScavPickup("ration", {name: "Ration"}, enemy.x, enemy.y);
        }
        else if (roll < 0.30) {
            spawnScavPickup("water", {name: "Water"}, enemy.x, enemy.y);
        }
    }
    if (!enemy.summonedBy){
        let bountys = bounty[enemy.weapon] || 8;
        if (skills.bounty) bountys = Math.round(bountys * (1 + skills.bounty * 0.15));
        if ((gameMode === "wave" || gameMode === "endless") && modifiers.doubleEnemies) bountys = Math.round(bountys * 1.5);
        if ((gameMode === "wave" || gameMode === "endless") && doubleCashWave) bountys *= 2;
        money+= bountys;
    }
}
const abilities = [
    {name: "Grenade", cooldown: 8000, lastUsed:-Infinity},
    {name: "Speed", cooldown: 5000, lastUsed:-Infinity},
    {name: "Shield", cooldown: 10000, lastUsed:-Infinity},
    {name: "Sandevistan", owned: true, cooldown: 15000, lastUsed:-Infinity},
    {name: "Molotov", owned: true, cooldown: 9000, lastUsed:-Infinity},
    {name: "Build", class: "engineer", cooldown: 1500, lastUsed:-Infinity},
    {name: "Demolish", class: "engineer", cooldown: 300, lastUsed:-Infinity},
    {name: "Turret", class: "engineer", cooldown: 10000, lastUsed:-Infinity},
    {name: "Grapple", class: "scout", cooldown: 3500, lastUsed:-Infinity},
    {name: "Cloak", class: "sniper", cooldown: 9000, lastUsed:-Infinity},
    {name: "Slam", class: "heavy", cooldown: 6000, lastUsed:-Infinity},
]
let abilityKey = [false,false];
let grenades = [];
let speedBoost = 0;
let sandevistanUntil = 0;
let blackoutActive = false;

function useAbility(index, player){
    // const ability = (selectedClass === "scout" && index === 3) ? abilities[5] : abilities[index];
    // if (!ability) return;
    // if (ability.class && ability.class !== selectedClass) return;
    // if (ability.name === "Build" && selectedClass !== "engineer") return;
    // if (ability.name === "Demolish" && selectedClass !== "engineer") return;
    const visible = abilities.filter(a => (!a.class || a.class === selectedClass) && (!a.owned || Owned.includes(a.name)));
    const ability = visible[index];
    if (!ability) return;
    if (Date.now() - ability.lastUsed >= ability.cooldown) {
        ability.lastUsed = Date.now();
        if (skills.cooldown) ability.lastUsed -= ability.cooldown * skills.cooldown * 0.08;
        tutorialAction(ability.name);
        if (ability.name === "Grenade") {
            // const angle = Math.atan2(mouseY - player.y, mouseX - player.x);
            const angle = Math.atan2(aimY - player.y, aimX - player.x);
            grenades.push({x: player.x, y: player.y, dx: Math.cos(angle) * 5, dy: Math.sin(angle) * 5, explodeAt: Date.now() + 2000, done: false});
        } else if (ability.name === "Speed") {
            speedBoost = Date.now() + 5000;
            startConsumeAnim("speed");
        } else if (ability.name === "Shield") {
            player.invulnerableUntil = Date.now() + 3000;
            startConsumeAnim("shield");
        } else if (ability.name === "Build") {
            if (!buildWall(player)) ability.lastUsed = Date.now() - ability.cooldown;
        } else if (ability.name === "Demolish") {
            if (!demolishWall(player)) ability.lastUsed = Date.now() - ability.cooldown;
        } else if (ability.name === "Grapple") {
            startGrapple(player);
        } else if (ability.name === "Cloak") {
            player.cloakUntil = Date.now() + 3000;
        } else if (ability.name === "Slam") {
            heavySlam(player);
        } else if (ability.name === "Turret") {
            placeTurret(player);
        } else if (ability.name === "Sandevistan") {
            sandevistanUntil = Date.now() + 5000;
        } else if (ability.name === "Molotov") {
            const angle = Math.atan2(aimY - player.y, aimX - player.x);
            grenades.push({
                x: player.x,
                y: player.y,
                dx: Math.cos(angle) * 5,
                dy: Math.sin(angle) * 5,
                explodeAt: Date.now() + 2000,
                isMolotov: true,
                done: false
            });
        }
    }
}
function heavySlam(player){
    const slamRadius = 150;
    createExplosion(player.x, player.y, slamRadius, 35 * (stats.damage / 10), false);
    explosions[explosions.length - 1].color = "rgb(48,46,44)";
    for (const enemy of balls) {
        if (!enemy.isEnemy || enemy.isDead || enemy.remove) continue;
        const dx = enemy.x - player.x;
        const dy = enemy.y - player.y;
        const dist = Math.hypot(dx, dy);
        if(dist <= slamRadius + enemy.radius * enemy.size){
            const nx = dist > 0 ? dx / dist : 1;
            const ny = dist > 0 ? dy / dist : 0;
            enemy.dx = nx * 10;
            enemy.dy = ny * 10;
            enemy.knockbackUntil = Date.now() + 300;
        }
    }
}
let grappleHook = null;

function startGrapple(player){
    const maxDist = 360;
    //  const angle = Math.atan2(mouseY - player.y, mouseX - player.x);
    const angle = Math.atan2(aimY - player.y, aimX - player.x);
    let endX = player.x + Math.cos(angle) * maxDist;
    let endY = player.y + Math.sin(angle) * maxDist;
    let hitProp = null
    let hitBall = null;

    for (let d = 15; d <= maxDist; d += 5) {
        const px = player.x + Math.cos(angle) * d;
        const py = player.y + Math.sin(angle) * d;
        if (px < 0 || px > worldW || py < 0 || py > worldH) {
            endX = Math.max(0, Math.min(worldW, px));
            endY = Math.max(0, Math.min(worldH, py));
            break;
        }
        const hitWall = wallsVisible && walls.some(wall => wall.solid && px >= wall.x && px <= wall.x + wall.width && py >= wall.y && py <= wall.y + wall.height);
        if (hitWall) {
            endX = px;
            endY = py;
            break;
        }
        const prop = interactables.find(p => p.x <= px && p.x + p.width >= px && p.y <= py && p.y + p.height >= py);
        if (prop) {
            if (prop.type === "bag" || prop.type === "battery") hitProp = prop;
            endX = px;
            endY = py;
            break;
        }
        const enemy = balls.find(b => b.isEnemy && !b.isDead && !b.remove && Math.hypot(px - b.x, py - b.y) <= b.radius * b.size);
        if (enemy) {
            hitBall = enemy;
            endX = enemy.x;
            endY = enemy.y;
            break;
        }
    }
    grappleHook = {
        x: endX,
        y: endY,
        targetBall: hitBall,
        targetProp: hitProp,
        expiresAt: Date.now() + 550
    }
}

function updateGrapple(player){
    if (!grappleHook || !player || player.isDead) {
        grappleHook = null;
        return;
    }
    if (Date.now() > grappleHook.expiresAt || keys[binds.dodge]) {
        grappleHook = null;
        return;
    }
    if (grappleHook.targetBall && !grappleHook.targetBall.isDead) {
        const dx = player.x - grappleHook.targetBall.x;
        const dy = player.y - grappleHook.targetBall.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 28) {
            grappleHook.targetBall.dx = dx / dist * 10;
            grappleHook.targetBall.dy = dy / dist * 10;
            grappleHook.x = grappleHook.targetBall.x;
            grappleHook.y = grappleHook.targetBall.y;
            
        } else {
            grappleHook = null;
            return;
        }
    } else if (grappleHook.targetProp && !grappleHook.targetProp.used) {
        const p = grappleHook.targetProp;
        const dx = player.x - (p.x + p.width / 2);
        const dy = player.y - (p.y + p.height / 2);
        const dist = Math.hypot(dx, dy);
        if (dist > 28) {
            p.dx = (dx/dist) * 10;
            p.dy = (dy/dist) * 10;
            grappleHook.x = p.x + p.width / 2;
            grappleHook.y = p.y + p.height / 2;
        } else {
            grappleHook = null;
            return;
        }
    } else if (!grappleHook.targetBall && !grappleHook.targetProp) {
        const dx = grappleHook.x - player.x;
        const dy = grappleHook.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
            player.dx = dx / dist * 10;
            player.dy = dy / dist * 10;
        } else {
            grappleHook = null;
            return;
        }
    } else {
        grappleHook = null;
        return;
    }
    ctx.save();
    ctx.strokeStyle = "dodgerblue";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(grappleHook.x, grappleHook.y);
    ctx.stroke();

    ctx.fillStyle = "cyan";
    ctx.beginPath();
    ctx.arc(grappleHook.x, grappleHook.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}


function updateAbilities(player){
    ctx.globalAlpha = 1;

    for (const g of grenades) {
        g.x += g.dx * dt;
        g.y += g.dy * dt;
        g.dx *= Math.pow(0.92, dt);
        g.dy *= Math.pow(0.92, dt);
        if (Date.now() > g.explodeAt) {
            if (g.isMolotov){
                addFirePool(g.x - 55, g.y - 55, 110, 110, 4 * (stats.damage / 10));
            }
            else{
            createExplosion(g.x, g.y,100,80);
            }
            g.done = true;
        } else {
            ctx.beginPath();
            ctx.arc(g.x, g.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = g.isMolotov ? "orangered" : "green";
            ctx.fill();
        }
    }
    grenades = grenades.filter(g => !g.done);    
}

let turrets = [];
const buildSize = 50;
const buildHP = 100;
const buildRange = 150;
const maxBuildWalls = 6;

function placeTurret(player){
    turrets.push({
        x: player.x,
        y: player.y,
        angle: 0,
        lastShot: 0,
        expiresAt: Date.now() + 20000,
    })
    const playerTurrets = turrets.filter(t => !t.isBaseTurret);

    if (playerTurrets.length > 3) {
        // turrets.shift();
        turrets.splice(turrets.indexOf(playerTurrets[0]), 1);
    }
}

function updateTurrets(){
    const now = Date.now();
    turrets = turrets.filter(t => t.isBaseTurret || t.expiresAt > now);
    for (const turret of turrets) {
        const online = !turret.isBaseTurret || (gameMode === "scav" && scavPhase === "scavenge");
        const range = turret.range || 300;
        const target = getNearestEnemy(turret);
        if (online && target) {
            const dist = Math.hypot(target.x - turret.x, target.y - turret.y);
            turret.angle = Math.atan2(target.y - turret.y, target.x - turret.x);

            if (dist < range && now - turret.lastShot > (turret.isBaseTurret ? 350 : 500)) {
                turret.lastShot = now;
                playShootSound(shootSound);
                balls.push({
                    x: turret.x,
                    y: turret.y,
                    dx: Math.cos(turret.angle) * 10,
                    dy: Math.sin(turret.angle) * 10,
                    color: turret.isBaseTurret ? "orange" : "cyan",
                    radius: 4,
                    life: 2000,
                    size: 1,
                    isProjectile: true,
                    isAllyBullet: true,
                    createdAt: now,
                    damage: (turret.isBaseTurret ? 15 : 10) * (stats.damage / 10),
                });
            }
        }
        ctx.save();
        ctx.translate(turret.x, turret.y);
        ctx.fillStyle = turret.isBaseTurret ? "#444" : "gray";
        ctx.beginPath();
        ctx.arc(0, 0, turret.isBaseTurret ? 14 : 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(turret.angle);
        ctx.fillStyle = online ? "black" : "#222";
        ctx.fillRect(0, -3, turret.isBaseTurret ? 20 : 15, 6);

        if (turret.isBaseTurret) {
            ctx.fillStyle = online ? "limegreen" : "red";
            ctx.fillRect(0, -5, 20, 2);
        }
        ctx.restore();
        if (!turret.isBaseTurret) {
        const ratio = Math.max(0, (turret.expiresAt - now) / 20000);
        ctx.fillStyle = "gray";
        ctx.fillRect(turret.x - 15, turret.y - 20, 30, 5);
        ctx.fillStyle = "limegreen";
        ctx.fillRect(turret.x - 15, turret.y - 20, 30 * ratio, 5);
        }
    }
}
function getBuildSpot(player){
    // let targetX = mouseX;
    // let targetY = mouseY;
    let targetX = aimX;
    let targetY = aimY;

    const distance = Math.hypot(targetX - player.x, targetY - player.y);
    if (distance > buildRange) {
        targetX = player.x + ((targetX - player.x) / distance) * buildRange;
        targetY = player.y + ((targetY - player.y) / distance) * buildRange;
    }
    const x = Math.floor(targetX / buildSize) * buildSize;
    const y = Math.floor(targetY / buildSize) * buildSize;
    let canbuild = x >= 0 && x + buildSize <= worldW && y >= 0 && y + buildSize <= worldH;

    if (canbuild) {
        for (const wall of walls) {
            if (wall.solid && x < wall.x + wall.width && x + buildSize > wall.x && y < wall.y + wall.height && y + buildSize > wall.y) {
                if (x < wall.x + wall.width && x + buildSize > wall.x && y < wall.y + wall.height && y + buildSize > wall.y) {
                    canbuild = false;
                    break;
                }
            }
        }
    }
    if (canbuild) {
        for (const b of balls) {
            if (b.isProjectile || b.isDead || b.remove) continue;
            const cx = Math.max(x, Math.min(b.x, x + buildSize));
            const cy = Math.max(y, Math.min(b.y, y + buildSize));
            const r = b.radius * b.size;
            if ((b.x - cx) ** 2 + (b.y - cy) ** 2 < r ** 2) {
                canbuild = false;
                break;
            }
        }
    }
    return {x, y, canbuild};
}

function buildWall(player){
    const spot = getBuildSpot(player);
    if (!spot || !spot.canbuild) return false;
    wallsVisible = true;
    const wall = new Wall(spot.x, spot.y, buildSize, buildSize, {bulletBehavior: "destroy", solid: true, image: crate, tile: false});
    wall.hp = buildHP;
    wall.builtByPlayer = true;
    walls.push(wall);
    const builtWalls = walls.filter(w => w.builtByPlayer);
    if (builtWalls.length > maxBuildWalls){
        walls.splice(walls.indexOf(builtWalls[0]), 1);
    }
    return true;
}

function demolishWall(player){
    const spot = getBuildSpot(player);
    if (!spot) return false;
    for (const wall of walls) {
        if (wall.builtByPlayer && wall.x === spot.x && wall.y === spot.y) {
            walls.splice(walls.indexOf(wall), 1);
            return true;
        }
    }
    return false;
}

function drawWallBar(wall){
    const ratio = Math.max(0, wall.hp / (wall.maxHp || buildHP));
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "red";
    ctx.fillRect(wall.x, wall.y - 8, wall.width, 5);
    ctx.fillStyle = "limegreen";
    ctx.fillRect(wall.x, wall.y - 8, wall.width * ratio, 5);
    ctx.restore();
}

function enemyAttackWalls(enemy){
    if(!enemy.isEnemy || enemy.isDead || enemy.remove) return;
    const now = Date.now();
    if (now < (enemy.nextWallHit || 0)) return;
    const radius = enemy.radius * enemy.size + 4;
    for (const wall of walls) {
        if (!wall.solid || wall.hp === undefined || wall.hp <= 0) continue;
        const closestX = Math.max(wall.x, Math.min(enemy.x, wall.x + wall.width));
        const closestY = Math.max(wall.y, Math.min(enemy.y, wall.y + wall.height));
        const distance = Math.hypot(enemy.x - closestX, enemy.y - closestY);
        if (distance < radius) {
            wall.hp -= enemy.damage;
            enemy.nextWallHit = now + 500;
            if (wall.hp <= 0) {
                wall.remove = true;
            }
        }
    }
}

function drawBuildPreview(player){
    if (selectedClass !== "engineer" && !(gameMode === "scav" && scavSlots[scavActiveSlot]?.type === "barricade")) return;
    const spot = getBuildSpot(player);
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = spot.canbuild ? "green" : "red";
    ctx.fillRect(spot.x, spot.y, buildSize, buildSize);
    ctx.restore();
}
function drawAbilityBar() {
    const w = 90
    const h = 50;
    const gap = 10;
    // const count = selectedClass === "engineer" ? 5 : 3;
    const visible = abilities.filter(a => (!a.class || a.class === selectedClass) && ((a.name !== "Build" && a.name !== "Demolish") || selectedClass === "engineer") && (!a.owned || Owned.includes(a.name)));
    const startX = canvas.width /2 - (visible.length * w + (visible.length - 1) * gap) / 2;
    const y = canvas.height - 70;
    for (let i = 0; i < visible.length; i++) {
        const x = startX + i * (w + gap);
        ctx.fillStyle = "gray";
        ctx.fillRect(x, y, w, h);
        const left = visible[i].cooldown - (Date.now() - visible[i].lastUsed);
        if (left > 0) {
            ctx.fillStyle = "rgba(0,0,0,0.6)";
            ctx.fillRect(x + w - w * left / visible[i].cooldown, y, w * left / visible[i].cooldown, h);
        }
        ctx.fillStyle = "white";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(visible[i].name, x + w / 2, y + h / 2 - 10);
        ctx.fillText(i + 1, x + w / 2, y + h / 2 + 10);
    }
}
BackgroundImage = new Image();
let stats = {
    speed: 1,
    health: 100,
    damage: 10,
    fireRate: 1,
    armor: 0
}
let binds = {
    up: "w",
    down: "s",
    left: "a",
    right: "d",
    shoot: "f",
    melee: "g",
    dodge: "q",
    speed: "shift",
    menu: "m",
    shop: "n",
    health: "h",
    ability: "t",
    ability1: "1",
    ability2: "2",
    ability3: "3",
    ability4: "4",
    ability5: "5",
    ability6: "6",
    ability7: "7",
}
const defaultBinds = {...binds};

const bindNames = [
    ["up","Move up"],
    ["down","Move down"],
    ["left","Move left"],
    ["right","Move right"],
    ["shoot","Shoot"],
    ["melee","Melee attack"],
    ["dodge","Dodge"],
    ["speed","Sprint"],
    ["menu","Open menu"],
    ["shop","Open shop"],
    ["health","Toggle health bars"],
    ["ability","Use ability"],
    ["ability1","Use ability 1"],
    ["ability2","Use ability 2"],
    ["ability3","Use ability 3"],
    ["ability4","Use ability 4"],
    ["ability5","Use ability 5"],
    ["ability6","Use ability 6"],
    ["ability7","Use ability 7"],
]
let rebinding = null;

const bindButtons = {};

const spawnProtectionMs = 1000;
function isInvulnerable(ball) {
    return Date.now() < (ball.invulnerableUntil || 0) || (ball.isPlayer && gameMode === "sandbox" && sandboxGodMode);
}
let currentCategory = "Guns";
/*
note: mouseX --> aimX, mouseY --> aimY
plans (not implemented yet):


for mobile: add touch controls and improve shooting, draggable aim?

for gameplay: add random events (2x money multiplier?) --> use for crates? csgo style (also maybe for skins, accessories, etc)
add sound

add skill tree (upgrades)
--> skill+ --> dodge more iframes, speed
other fun options: 2 player in 1 device mode?

map creation? (will need export/import)

-Map editor
-Block based map creation (engineer, but )
*/

/*


*/
let balls =[
    { x: canvas.width / 2, y: canvas.height / 2, dx: 0, dy: 0 ,color: "blue",radius: radius,isPlayer: true, health: getMaxHealth(), maxHealth: getMaxHealth(),hit: false, isDead: false, weapon: null, remove: false, ammo: Infinity, isProjectile: false, createdAt: null, following: false, speed: stats.speed, size: 1, dodgeCooldown: 0}
]
let objects = [];
let explosions = [];
let dashGhosts = [];

document.addEventListener("keydown", (event) => {
    if (gameMode !== "tutorial") return;
    let key = event.key.toLowerCase();

    if (key in tutorialKeysPressed) {
        tutorialKeysPressed[key]++;
    }
});

window.addEventListener("keydown", (e) => {
    if (e.repeat || gameScreen !== "game" || rebinding) return;
    const k = e.key.toLowerCase();
    if (k === "k") {
        controlsHint = !controlsHint;
        return;
    }
    if (k === "escape" || k === "p") {
        canvas.style.cursor = "default"
        if (paused) resumeGame();
        else pauseGame();
    }
});
window.addEventListener("keydown", (e) => {
    if (e.shiftKey && e.key.toLowerCase() === "b" && !e.repeat) {
        e.preventDefault();
        showFPS = !showFPS;
    }
})
function setTutorialStep(step) {
    if (tutorialStep === step && tutorialStep != 0) return;

    tutorialStep = step;
    clearDialogue();
    showDialogue(tutorialTexts[step], "Commander", commanderImage, false);
    tutorialKeysPressed = {
        w: 0,
        a: 0,
        s: 0,
        d: 0,
    };
    if (step === 3) {
        menu.visible = false;
    }
    if (step === 5) {
        tutorialShots = 0;
    }

    if (step === 6) {
    tutorialMelee = 0;
    }
}
function drawTutorialArrow() {
    if (gameMode !== "tutorial") return;
    let targetX=null;
    let targetY=null;
    let txt="";
    let txt2="";
    if (tutorialStep === 0) {
        const player = balls.find(ball => ball.isPlayer);
        if (!player) return;
        targetX = player.x;
        targetY = player.y;
        txt="Press WASD";
        let remainingKeys = [];
        if (tutorialKeysPressed["w"] === 0) remainingKeys.push("W");
        if (tutorialKeysPressed["a"] === 0) remainingKeys.push("A");
        if (tutorialKeysPressed["s"] === 0) remainingKeys.push("S");
        if (tutorialKeysPressed["d"] === 0) remainingKeys.push("D");
        txt2 = remainingKeys.join(",");
    }

    else if (tutorialStep === 1) {
        targetX=menubutton.x+menubutton.width/2;
        targetY=menubutton.y+menubutton.height/2;
        txt="Click the Menu button";
    }

    else if (tutorialStep === 2) {
        targetX=buttonshop.x+buttonshop.width/2;
        targetY=buttonshop.y+buttonshop.height/2;
        txt="Click the Shop button";
    }
    else if (tutorialStep === 3) {
        targetX=shopmenu.x+shopmenu.width/2;
        targetY=shopmenu.y;
        txt="Drag the Shop menu";
    }
    else if (tutorialStep === 4) {
        if (currentCategory !== "Skins") {
            targetX = buttonshopSkins.x + buttonshopSkins.width / 2;
            targetY = buttonshopSkins.y + buttonshopSkins.height / 2;
            txt = "Press the Skins category";
        } else {
            const accessoryButton = itemButtons.find(
                entry => accessories.includes(entry.item.name) && (entry.item.price ?? 0) === 0
            );
            if (accessoryButton) {
                targetX = accessoryButton.button.x + accessoryButton.button.width / 2;
                targetY = accessoryButton.button.y + accessoryButton.button.height / 2;
                txt = "Buy an accessory";
                txt2 = "Press the accessory button";
            }
        }
    }

    else if (tutorialStep === 5) {
        const player = balls.find(ball => ball.isPlayer);
        if (!player) return;
        targetX = player.x;
        targetY = player.y;
        txt="Press 'F' to shoot";
        shopmenu.visible = false;
        txt2="";
    }
    else if (tutorialStep === 6) {
        const player = balls.find(ball => ball.isPlayer);
        if (!player) return;
        targetX = player.x;
        targetY = player.y;
        txt="Press 'G' to melee attack";
    }

    else if (tutorialStep === 7) {
        const enemy = balls.find(ball => ball.isEnemy);
        if (!enemy) return;
        targetX = enemy.x;
        targetY = enemy.y;
        txt="Kill the enemy";
    }

    if(targetX === null && targetY === null){
        return;
    }

    drawArrow(targetX+40, targetY-40, targetX, targetY, "Orange",txt,txt2);
}
function drawTrainingArrow(){
    if (gameMode !== "story" || storyChapter !== "training") return;
    const obj = storyChapters[storyChapter]?.stages[storyStage]?.objective;
    if (!obj || obj.type !== "do") return;

    let target = null;
    let txt = "";
    let txt2 = "";

    if (obj.action === "keybinds"){
        if (!menu.visible && !settings.visible) {
            target = menubutton;
            txt = "Open Menu";
            txt2 = `(or press ${binds.menu.toUpperCase()})`;
        } else if (!settings.visible) {
            target = buttonSettings;
            txt = "Click Settings";
        } else if (!keybindsmenu.visible) {
            target = keybindsButton;
            txt = "Click Keybinds";
        } 
    } else if (obj.action === "equipWeapon") {
        if (!shopmenu.visible) {
            if (!menu.visible) {
                target = menubutton;
                txt = "Open Menu";
                txt2 = `(or press ${binds.menu.toUpperCase()})`;
            } else {
                target = buttonshop;
                txt = "Click Shop";
            } 
        } else if (currentCategory !== "Guns") {
                target = buttonshopGun;
                txt = "Click Guns";
            } else if (itemButtons[1]) {
                target = itemButtons[1].button;
                txt = "Equip a new gun";
            }
    }
    if (!target) return;
    const tx = target.x + target.width / 2;
    const ty = target.y + target.height / 2;
    drawArrow(tx + 40, ty - 40, tx, ty, "Orange", txt, txt2);
}
function updateTutorial() {
    if (gameMode !== "tutorial") return;
    if (tutorialStep === 3 || tutorialStep === 4) shopmenu.visible = true;
    if (tutorialStep === 0) {
        if (
            tutorialKeysPressed["w"] > 0 &&
            tutorialKeysPressed["a"] > 0 &&
            tutorialKeysPressed["s"] > 0 &&
            tutorialKeysPressed["d"] > 0
        ) {
            setTutorialStep(1);
        }
    }
    else if (tutorialStep === 1) {
        if (menu.visible) {
            setTutorialStep(2);
        }
    }
    else if (tutorialStep === 2) {
        if (shopmenu.visible) {
            showCategory(currentCategory);
            tutorialShopStartX = shopmenu.x;
            tutorialShopStartY = shopmenu.y;
            tutorialShopMoved = false;
            setTutorialStep(3);
        }
    }
    else if (tutorialStep === 3) {
        if (
            Math.abs(shopmenu.x - tutorialShopStartX) > 30 ||
            Math.abs(shopmenu.y - tutorialShopStartY) > 30
        ) {
            tutorialShopMoved = true;
        }

        if (tutorialShopMoved && !shopmenu.dragging) {
            setTutorialStep(4);
        }
    }
    else if (tutorialStep === 4) {
        if (tutorialAccessoryBought) {
            setTutorialStep(5);
        }
    }
    else if (tutorialStep === 5) {
        if (tutorialShots >= 3) {
            setTutorialStep(6);
        }
    }
    else if (tutorialStep === 6) {
        if (tutorialMelee >= 3) {
            setTutorialStep(7);
            spawnEnemy("Katana");
        }
    }
    else if (tutorialStep === 7) {
    if (enemyCounter === 0) {
        gameMode = null;
        const player = balls.find(ball => ball.isPlayer);
        money=0;
        gameScreen = "mainMenu";
        if (!player) return;
        player.health = getMaxHealth();
        player.x=canvas.width / 2;
        player.y=canvas.height / 2;
    }
}

}

function drawTutorialShotProgress() {
    if (gameMode !== "tutorial" || tutorialStep !== 5) return;
    const player = balls.find(ball => ball.isPlayer);
    if (!player) return;
    ctx.fillStyle = isDarkMode ? "white" : "black";
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Shots: ${tutorialShots}`, 10, 130);
    
    for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(player.x - 50 + i * 50,player.y + 50, 12, 0, Math.PI * 2);
        ctx.fillStyle = i < tutorialShots ? "green" : "gray";
        ctx.fill();
        ctx.restore();
    }
}

function drawTutorialMeleeProgress() {
    if (gameMode !== "tutorial" || tutorialStep !== 6) return;
    const player = balls.find(ball => ball.isPlayer);
    if (!player) return;
    ctx.save();
    ctx.fillStyle = isDarkMode ? "white" : "black";
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Melee: ${tutorialMelee}`, 10, 130);
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(player.x - 50 + i * 50,player.y + 50, 12, 0, Math.PI * 2);
        ctx.fillStyle = i < tutorialMelee ? "green" : "gray";
        ctx.fill();
    }
    ctx.restore();
}

window.addEventListener("keydown", (event)=>{
    if (rebinding) {
        const k = event.key.toLowerCase();
        if (k !== "escape") {
            for (const [a] of bindNames) {
                if (binds[a] === k) binds[a] = binds[rebinding];
            }
            binds[rebinding] = k;
        }
        rebinding = null;
        updateBindText();
        keys = {};
        event.preventDefault();
        return;
    }
    keys[event.key.toLowerCase()] = true;
    
    if (shopmenu.visible && !keys[binds.ability] && !event.repeat) {
        if (event.key === "1") {
            shopPage = 0;
            showCategory("Guns");
        }
        if (event.key === "2") {
            shopPage = 0;
            showCategory("Utility");
        }
        if (event.key === "3") {
            shopPage = 0;
            showCategory("Skins");
        }
        if (event.key === "4") {
            shopPage = 0;
            showCategory("Armor");
        }
    }
    if (gameMode === "scav" && !paused && !event.repeat){
        if (!keys[binds.ability] && ["1", "2", "3", "4", "5"].includes(event.key)) {
            equipScavSlot(Number(event.key) - 1);
        }
        if (!keys[binds.ability] && event.key === "6" && scavRations > 0) {
            scavRations--;
            startConsumeAnim("ration");
            scavHunger = Math.min(100, scavHunger + 50);
            interactionMessage = `Ate Ration (x${scavRations}) left`;
            clearTimeout(msgTimer);
            msgTimer = setTimeout(() => {
                interactionMessage = "";
            }, 2000);
        }
        if (!keys[binds.ability] && event.key === "7" && scavWater > 0) {
            scavWater--;
            startConsumeAnim("water");
            scavThirst = Math.min(100, scavThirst + 50);
            interactionMessage = `Drank Water (x${scavWater}) left`;
            clearTimeout(msgTimer);
            msgTimer = setTimeout(() => {
                interactionMessage = "";
            }, 2000);
        }
        if (event.key.toLowerCase() === "x") {
            dropScavItem();
        }
    }
    if (event.key.toLowerCase() === "e" && !event.repeat) {
        const player = balls.find(ball => ball.isPlayer);
        if (!player || player.isDead) return;
        if (carriedItem) {
            dropCarriedItem();
            }
            else if (nearbyInteractable) {
            nearbyInteractable.interact();
        }
    }
});

window.addEventListener("keyup", (event)=>{
    keys[event.key.toLowerCase()] = false;
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
    if (e.button === 0) {
    mouseDown = true;
    justClicked = true;
    leftMouseDown = true;
    clickedFrame=getTopFrameAtMouse();
    if(clickedFrame){
        bringFrameToFront(clickedFrame);
    }
} else if (e.button === 2) {
    rightMouseDown = true;
    justRightClicked = true;

if (shopmenu.visible) {
    if (mouseX >= filterButton.x && mouseX <= filterButton.x + filterButton.width && mouseY >= filterButton.y && mouseY <= filterButton.y + filterButton.height) {
        if (shopFilter === "All") shopFilter = "Owned";
        else if (shopFilter === "Owned") shopFilter = "Melee";
        else if (shopFilter === "Melee") shopFilter = "Guns";
        else shopFilter = "All";
        filterButton.text = `Filter: ${shopFilter}`;
        shopPage = 0;
        showCategory(currentCategory);
    }
    if (mouseX >= sortButton.x && mouseX <= sortButton.x + sortButton.width && mouseY >= sortButton.y && mouseY <= sortButton.y + sortButton.height) {
        if (shopSort === "Normal") shopSort = "Expensive";
        else if (shopSort === "Expensive") shopSort = "Cheap";
        else shopSort = "Normal";
        sortButton.text = `Sort: ${shopSort}`;
        shopPage = 0;
        showCategory(currentCategory);
    }
}
}
});

canvas.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
    mouseDown = false;
    leftMouseDown = false;
    } else if (e.button === 2) {
        rightMouseDown = false;
    }
});


class Button {
    constructor(x, y, width, height, text,color,transparency) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.text = text;
        this.color=color;
        this.transparency=transparency;
    }
    update() {

        if (mouseDown && mouseX >= this.x && mouseX <= this.x + this.width && mouseY >= this.y && mouseY <= this.y + this.height) {
            return true;
        }
        return false;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.transparency;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        const pressed = mouseDown && mouseX >= this.x && mouseX <= this.x + this.width && mouseY >= this.y && mouseY <= this.y + this.height;
        const lipH = pressed ? 2 : Math.max(5, Math.round(this.height * 0.16));
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(this.x, this.y + this.height - lipH, this.width, lipH);
        ctx.fillStyle = 'black';
        let size = 16;
        do { ctx.font = `${size--}px Arial`; }
        while (ctx.measureText(this.text).width > this.width - 10 && size > 9);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = this.transparency;
        // ctx.fillText(this.text, this.x + this.width / 2, this.y + this.height / 2);

        // if (this.image && this.image.complete && this.image.naturalWidth !== 0) {
        //     const iconSize = Math.min(this.height - 10, 32);
        //     ctx.drawImage(this.image, this.x + 5, this.y + (this.height - iconSize) / 2, iconSize, iconSize);
        // }

        if (this.image && this.image.complete && this.image.naturalWidth !== 0) {
            const iconSize = Math.min(this.height - 10, 32);
            ctx.globalAlpha = 1;
            ctx.drawImage(this.image, this.x + 5, this.y + (this.height - iconSize) / 2, iconSize, iconSize);
            ctx.globalAlpha = this.transparency;
            ctx.fillText(this.text, this.x + 10 + iconSize + (this.width - 10 - iconSize) / 2, this.y + this.height / 2);
        } else {
            ctx.fillText(this.text, this.x + this.width / 2, this.y + this.height / 2);
        }
        ctx.strokeStyle = 'black';
        ctx.lineWidth = .5;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        if (mouseDown && mouseX >= this.x && mouseX <= this.x + this.width && mouseY >= this.y && mouseY <= this.y + this.height) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.strokeStyle = 'rgba(189, 180, 180, 0.68)';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
        }
        if (mouseX >= this.x && mouseX <= this.x + this.width && mouseY >= this.y && mouseY <= this.y + this.height) {
            ctx.fillStyle = 'rgba(130, 124, 124, 0.1)';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.strokeStyle = 'rgba(233, 226, 226, 0.88)';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
        }
        ctx.restore();
    }
    isPressed() {
        return justClicked&& mouseX >= this.x && mouseX <= this.x + this.width && mouseY >= this.y && mouseY <= this.y + this.height;
    }
}

class Frame {
    constructor(x, y, width, height, color,transparency,ball,hasTitleBar=false,title='Frame') {
        this.title = title;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.visible = false;
        this.buttons = [];
        this.texts = [];
        this.transparency=transparency;
        this.dragging=false;
        this.dragOffsetX=0;
        this.dragOffsetY=0;
        this.titleBarHeight=30;
        this.hasTitleBar=hasTitleBar;

        this.ball=ball;
        this.exitButton = hasTitleBar ? new Button(
        this.x + this.width - 30,
        this.y + 5,
        25, 20, "X", "red", 0.75
        ) : null;
    }
    addText(text) {
    this.texts.push(text);
    }   
    
    draw(ctx) {
        ctx.save();
        if (this.visible) {
            
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.transparency;
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.globalAlpha = .2;
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
            ctx.globalAlpha = 1;
            ctx.fillStyle = 'black';
            if (this.hasTitleBar) {
                ctx.globalAlpha = 1;
                ctx.fillRect(this.x, this.y, this.width, this.titleBarHeight);
            }
            if (this.hasTitleBar) {
                ctx.fillStyle = `rgba(255, 255, 255, 0.35)`;
                ctx.fillRect(this.x, this.y + this.titleBarHeight, this.width, 2);
    ctx.fillStyle = 'white';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(
        this.title,
        this.x + this.width / 2,
        this.y + this.titleBarHeight / 2
    );
    }

    if (this.exitButton) {
        this.exitButton.draw(ctx);
    }
                

            for (const button of this.buttons) {
                button.draw(ctx);
            }
            for (const text of this.texts) {
            text.draw(ctx);
            }
        }
        ctx.restore();
    }
    
update() {
    if (!this.visible) {
        this.dragging = false;
        return;
    }

    if (
        this === clickedFrame &&
        this.hasTitleBar &&
        justClicked &&
        mouseX >= this.x &&
        mouseX <= this.x + this.width &&
        mouseY >= this.y &&
        mouseY <= this.y + this.titleBarHeight
    ) {
        this.dragging = true;
        this.dragOffsetX = mouseX - this.x;
        this.dragOffsetY = mouseY - this.y;
    }

    if (!mouseDown) {
        this.dragging = false;
    }

    if (this.dragging && mouseDown) {
        const newX = mouseX - this.dragOffsetX;
        const newY = mouseY - this.dragOffsetY;

        const moveX = newX - this.x;
        const moveY = newY - this.y;

        this.x = newX;
        this.y = newY;

        if (this.exitButton) {
            this.exitButton.x += moveX;
            this.exitButton.y += moveY;
        }
        for (const button of this.buttons) {
            button.x += moveX;
            button.y += moveY;
        }
        for (const text of this.texts) {
        text.x += moveX;
        text.y += moveY;
     }   
        
    if (this === shopmenu) {
        for (const entry of itemButtons) {
            entry.button.x += moveX;
            entry.button.y += moveY;
        }
    }

    }


    for (const button of this.buttons) {
        button.update();
    }
    if (this.exitButton) {
        this.exitButton.update();

        if (this === clickedFrame && this.exitButton.isPressed()) {
            this.visible = false;
            this.dragging = false;

            if (this.ball && this.ball.isEnemy) {
                this.ball.remove = true;
                clearTimeout(this.ball.randomMovementTimer);
                this.ball.randomMovementTimer = null;
                }
        }
        }
    }   
        addButton(button) {
        this.buttons.push(button);
    }
}
function drawHUD(player) {
    const x = 10, y = 10, w = 180, h = 16;
    const ratio = Math.max(0, player.health / player.maxHealth);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = ratio > 0.5 ? '#4caf50' : ratio > 0.25 ? '#e0a800' : '#d32f2f';
    ctx.fillRect(x, y, w * ratio, h);
    ctx.strokeStyle = isDarkMode ? 'white' : 'black';
    ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 1;
    ctx.fillStyle = isDarkMode ? '#fffefe' : '#000000';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const lines = [`Money: ${money}`, `Deaths: ${deaths}`];
    if (gameMode === 'wave' || gameMode === 'endless') {
        lines.push(`Wave: ${wave}`);
        lines.push(`Enemies: ${enemyCounter}/${enemyCountMax}`);
    }
    const ammo = currentWeapon.ammo === Infinity ? 'Inf' : currentWeapon.ammo;
    lines.push(`${currentWeapon.name} equipped`);
    lines.push(`Ammo: ${ammo}`);
    if (selectedClass === "engineer") {
        const builtCount = walls.filter(w => w.builtByPlayer).length;
        const turretCount = turrets.filter(t => !t.isBaseTurret).length;
        lines.push(`Walls: ${builtCount}/${maxBuildWalls}`);
        lines.push(`Turrets: ${turretCount}/3`);
    }
    lines.forEach((text, i) => ctx.fillText(text, x, y + h + 8 + i * 18));
    ctx.fillStyle = 'white';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.ceil(player.health)}/${player.maxHealth}`, x + w / 2, y + h / 2);
    if (player.isDead && player.respawnAt) {
        const left = Math.max(0, Math.ceil((player.respawnAt - Date.now()) / 1000));
        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        ctx.fillText(`Respawning in ${left}s`, canvas.width / 2, canvas.height / 2);
    }
    ctx.restore();
}
function drawChapterSelect() {
    if (story2Image.complete && story2Image.naturalWidth > 0) {
        ctx.drawImage(story2Image, 0, canvas.height - 300, 300, 300);
    }
    ctx.fillStyle = isDarkMode ? "white" :"#2b2828";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Story Mode", canvas.width / 2, 80);
    for (const b of chapterSelectButtons) b.draw(ctx);
    const chapterMap = [1, 2, 3, 4, 5, 6, 7, null, 8, 9, 10, 11, 12, "xmas"];
    for (let i = 0; i < chapterSelectButtons.length; i++) {
        const b = chapterSelectButtons[i];
        const chapterNum = chapterMap[i];
        if (chapterNum && mouseX >= b.x && mouseX <= b.x + b.width && mouseY >= b.y && mouseY <= b.y + b.height) {
            ctx.fillStyle = isDarkMode ? "white" : "black";
            ctx.font = "16px Arial";
            ctx.textAlign = "center";
            ctx.fillText(storyChapters[chapterNum]?.title || "", canvas.width / 2, 115);
            break;
        }
    }
    if (justClicked) {
        if (chapterSelectButtons[0].isPressed()) {
            startStoryChapter(1);
        } else if (chapterSelectButtons[1].isPressed()) {
            startStoryChapter(2);
        } else if (chapterSelectButtons[2].isPressed()) {
            startStoryChapter(3);
        } else if (chapterSelectButtons[3].isPressed()) {
            startStoryChapter(4);
        } else if (chapterSelectButtons[4].isPressed()) {
            startStoryChapter(5);
        } else if (chapterSelectButtons[5].isPressed()) {
            startStoryChapter(6);
        }else if (chapterSelectButtons[6].isPressed()) {
            startStoryChapter(7);
        } else if (chapterSelectButtons[7].isPressed()) {
            gameScreen = "modeSelect";
        } else if (chapterSelectButtons[8].isPressed()) {
            startStoryChapter(8);
        } else if (chapterSelectButtons[9].isPressed()) {
            startStoryChapter(9);
        } else if (chapterSelectButtons[10].isPressed()) {
            startStoryChapter(10);
        } else if (chapterSelectButtons[11].isPressed()) {
            startStoryChapter(11);
        } else if (chapterSelectButtons[12].isPressed()) {
            startStoryChapter(12);
        } else if (chapterSelectButtons[13].isPressed()) {
            startStoryChapter("xmas");
        }
        justClicked = false;
    }
}
function drawCrossHair() {
    const overUI = getTopFrameAtMouse() !== null ||
        (mouseX >= menubutton.x && mouseX <= menubutton.x + menubutton.width &&
         mouseY >= menubutton.y && mouseY <= menubutton.y + menubutton.height);
    if (overUI) return;
    canvas.style.cursor = "none";
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "black";
    ctx.shadowBlur = 2;
    ctx.beginPath();
    for (const [dx, dy] of [[1,0], [-1,0], [0,1], [0,-1]]) {
        ctx.moveTo(mouseX + dx * 10, mouseY + dy * 10);
        ctx.lineTo(mouseX + dx * 20, mouseY + dy * 20);
    }
    ctx.stroke();
    ctx.restore();
}
function baseColorOf(ball) {
    return ball.baseColor || (ball.isPlayer ? "blue" : "red");
}
function setSkin(color) {
    balls[0].color = color;
    balls[0].baseColor = color;
}
const achievementsButton = new Button(canvas.width - 195, 12, 180, 40, "Achievements", "gold", 0.85);
let classDropdownOpen = false;
const loadoutButton = new Button(305, 475, 190, 50, "Loadout", "gold", 0.75);
const modifersButton = new Button(canvas.width - 195, 60, 180, 40, "Modifiers (0)", "purple", 0.75);

const classDropdownButton = new Button(15, 12, 190, 40, "Class: Default >", "lightblue", 0.75);
const classSelectButtons = [
    new Button(25, 70, 170, 40, "Default", "lightblue", 0.75),
    new Button(25, 110, 170, 40, "Scout", "lightblue", 0.75),
    new Button(25, 150, 170, 40, "Heavy", "lightblue", 0.75),
    new Button(25, 190, 170, 40, "Engineer", "lightblue", 0.75),
    new Button(25, 230, 170, 40, "Medic", "lightblue", 0.75),
    new Button(25, 270, 170, 40, "Sniper", "lightblue", 0.75),
]
const modeSelectButtons = [
    new Button(555, 225, 190, 45, "Sandbox Mode", "lightblue", 0.5),
    new Button(305, 215, 190, 50, "5 Waves Mode", "lightblue", 0.5),
    new Button(305, 280, 190,50, "Normal Mode", "yellow", 0.5),
    new Button(305, 345, 190, 50, "Hard Mode", "red", 0.5), 
    new Button(305, 410, 190, 50, "Endless Mode", "lightblue", 0.5),
    new Button(305, 540, 190, 50, "Back", "lightblue", 0.5),
    new Button(555, 285, 190, 45, "Tutorial", "blue", 0.5),
    new Button(555, 345, 190, 45, "Story Mode", "orange", 0.5),
    new Button(555, 405, 190, 45, "Advanced Tutorial", "purple", 0.5),
    new Button(555, 465, 190, 45, "Scav Mode", "lightblue", 0.5),
    new Button(555, 165, 190, 45, "Protect the Core", "lightblue", 0.5),
]
modeSelectButtons[1].image = easyImage;
modeSelectButtons[2].image = normalImage;
modeSelectButtons[3].image = hardImage;
modeSelectButtons[4].image = endlessImage;
modeSelectButtons[6].image = tutorialImage;
modeSelectButtons[0].image = sandboxImage;
modeSelectButtons[8].image = advancedtutorialImage;
modeSelectButtons[7].image = storyImage;
modeSelectButtons[9].image = scavImage;
modeSelectButtons[10].image = coreModeImage;
const chapterSelectButtons = [
    new Button(50,150, 200, 50, "Chapter 1", "lightblue", 0.5),
    new Button(50, 200, 200, 50, "Chapter 2", "lightblue", 0.5),
    new Button(50, 250, 200, 50, "Chapter 3", "lightblue", 0.5),
    new Button(300, 150, 200, 50, "Chapter 4", "lightblue", 0.5),
    new Button(300, 200, 200, 50, "Chapter 5", "lightblue", 0.5),
    new Button(300, 250, 200, 50, "Chapter 6", "lightblue", 0.5),
    new Button(550, 150, 200, 50, "Chapter 7", "lightblue", 0.5),
    new Button(300, 300, 200, 50, "Back", "lightblue", 0.5),
    new Button(550, 200, 200, 50, "Chapter 8", "lightblue", 0.5),
    new Button(550, 250, 200, 50, "Chapter 9", "lightblue", 0.5),
    new Button(550, 300, 200, 50, "Chapter 10", "lightblue", 0.5),
    new Button(550, 350, 200, 50, "Chapter 11", "lightblue", 0.5),
    new Button(550, 400, 200, 50, "Chapter 12", "lightblue", 0.5),
    new Button(300, 405, 200, 50, "Xmas Special", "lightgreen", 0.65),
    new Button(550, 450, 200, 50, "Chapter 13", "lightblue", 0.5),
]
const mapSelectButtons = [
    new Button(300, 100, 200, 50, "Default Map", "lightblue", 0.5),
    new Button(300, 200, 200, 50, "Map 1", "lightblue", 0.5),
    new Button(300, 300, 200, 50, "Map 2", "lightblue", 0.5),
    new Button(300, 400, 200, 50, "Map 3", "lightblue", 0.5),
    new Button(300, 500, 200, 50, "Back", "lightblue", 0.5),
    new Button(550, 100, 200, 50, "Interactive Map Test", "lightblue", 0.5),
    new Button(550, 180, 200, 50, "Interactive Map Test2", "lightblue", 0.5),
    new Button(550, 260, 200, 50, "Spawner Map", "lightblue", 0.5),
    new Button(550, 340, 200, 50, "Interactive Map Test3", "lightblue", 0.5),
    new Button(550, 420, 200, 50, "Interactive Map 101", "lightblue", 0.5),
    new Button(550, 500, 200, 50, "Frozen Lake", "lightblue", 0.5),
]
let upgradeButtons = [
    new Button( 150,300, 150, 100, "Increase HP", "lightgreen", 0.75),
    new Button( 325,300, 150, 100, "Increase Speed", "lightgreen", 0.75),
    new Button( 500,300, 150, 100, "Increase Damage", "lightgreen", 0.75)
];

const playAgain = new Button(220, 360, 110, 45, "Play Again", "lightgreen", 0.75);
const nextDiff = new Button(390, 360, 130, 45, "Next Difficulty", "lightgreen", 0.75);
const modeSelect = new Button(305, 420, 190, 45, "Mode Select", "lightgreen", 0.75);
const enemyStats = {
    "Katana": {
        health: 50,
        speed: 1,
        damage: 5,
        shootDelay: 0,
        size:1
    },
    "Nodachi": {
        health: 100,
        speed: 0.5,
        damage: 10,
        shootDelay: 0,
        size:1
    },
    "Dragon Slayer": {
        health: 150,
        speed: 0.2,
        damage: 200,
        shootDelay: 0,
        size:2.5
    },
    "Pistol": {
        health: 20,
        speed: .8,
        damage: 5,
        shootDelay: 500,
        size:1
    },
    "Shotgun": {
        health: 30,
        speed: 0.75,
        damage: 10,
        shootDelay: 1000,
        size:1
    },
    "Sniper": {
        health: 40,
        speed: 0.1,
        damage: 80,
        shootDelay: 1500,
        size:1
    },
    "Explosive Sniper": {
        health: 10,
        speed: 0,
        damage: 200,
        shootDelay: 2000,
        size:1
    },
    "Medic": {
        health: 25,
        speed: 0.6,
        damage: 0,
        size: 1
    },
    "Shielder": {
        health: 300,
        speed: 0.25,
        damage: 10,
        shootDelay: 0,
        size:1
    },
    "Researcher": {
        health: 500,
        speed: 0.95,
        damage: 0,
        shootDelay: 0,
        size: 1
    },
    "Mutant": {
        health: 600,
        speed: 0.5,
        damage: 20,
        shootDelay: 0,
        size: 1.5
    },
    "AK47": {
        health: 40,
        speed: 0.25,
        damage: 5,
        shootDelay: 20,
        size:1
    },
    "Bomber": {
        health: 10,
        speed: 1.5,
        damage: 0,
        shootDelay: 0,
        size:1
    },
        "Tank": {
        health: 400,
        speed: 0.3,
        damage: 15,
        shootDelay: 90,
        size:2
        },
        "Flamethrower": {
            health: 60, 
            speed: 0.7, 
            damage: 2, 
            shootDelay: 15,
            size:1
        },
        "Summoner": {
            health: 60,
            speed: 0.5,
            damage: 0,
            shootDelay: 0,
            size:1
        },
        "Minigun": {
            health: 120,
            speed: 0.35,
            damage: 5,
            shootDelay: 5,
            size: 1.2
        },
        "Outpost Commander": {
            health: 700,
            speed: 0.4,
            damage: 10,
            shootDelay: 8,
            size: 1.5,
            gun: "Minigun"
        },
        "Giant Snowman":{
            health: 450,
            speed: 0.4,
            damage: 15,
            shootDelay: 130,
            size: 2.2,
            gun: "Snowball Launcher"
        },
        "Evil Elf": {
            health: 35,
            speed: 1.25,
            damage: 6,
            shootDelay: 350,
            size: 0.8,
            gun: "Pistol"
        },
        "Snowman": {
            health: 95,
            speed: 0.45,
            damage: 10,
            shootDelay: 180,
            size: 1.15,
            gun: "Snowball Launcher"
        },
        "Nutcracker": {
            health: 220,
            speed: 0.35,
            damage: 12,
            shootDelay: 600,
            size: 1.15,
            gun: "Shotgun"
        },
        "Grinch": {
            health: 850,
            speed: 0.5,
            damage: 15,
            shootDelay: 7,
            size: 1.6,
            gun: "Minigun"
        }
}
const allyStats = {
    "Pistol": {
        health: 100,
        speed: 1,
        damage: 5,
        shootDelay: 30,
        size:1
    },
    "Shotgun": {
        health: 100,
        speed: 0.75,
        damage: 10,
        shootDelay: 50,
        size:1
    }
}

function updateMedicPassive(player){
    if (skills.regen && player.health < player.maxHealth) {
        player.health = Math.min(player.maxHealth, player.health + skills.regen * 0.005 * dt);
    }
    if (selectedClass !== "medic") return;
    if (player.health < player.maxHealth) {
        player.health = Math.min(player.maxHealth, player.health + 0.015 * dt);
    }
}
function drawClassSelect(){ //not in use, but could be used for a class select screen
    ctx.fillStyle = isDarkMode ? "#2b2828" : "white";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Select a Class", canvas.width / 2, 80);

    const keysList = ["Default", "Scout", "Heavy", "Engineer", "Medic"];
    for (let i = 0; i < classSelectButtons.length; i++) {
        classSelectButtons[i].draw(ctx);
        ctx.fillStyle = isDarkMode ? "white" : "black";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(keysList[i], classSelectButtons[i].x + classSelectButtons[i].width / 2, classSelectButtons[i].y + classSelectButtons[i].height + 5);
    }
    if (justClicked) {
        if (classSelectButtons[0].isPressed()) {
            selectClass("Default");
        } else if (classSelectButtons[1].isPressed()) {
            selectClass("Scout");
        } else if (classSelectButtons[2].isPressed()) {
            selectClass("Heavy");
        } else if (classSelectButtons[3].isPressed()) {
            selectClass("Engineer");
        } else if (classSelectButtons[4].isPressed()) {
            selectClass("Medic");
        } else if (classSelectButtons[5].isPressed()) {
            selectClass("Sniper");
        }
    }
}
function bomberUpdate(bomber) {
    if (bomber.weapon !== "Bomber" || bomber.isDead || bomber.remove) return;
    const player = balls.find(ball => ball.isPlayer);
    if (!player) return;
    if (Math.hypot(player.x - bomber.x, player.y - bomber.y) < 50) {
        bomber.isDead = true;
        bomber.remove = true;
        createExplosion(bomber.x, bomber.y, 100, 200, true, 0.025);
        if (["wave", "endless", "story", "tutorial", "scav"].includes(gameMode) && !bomber.isRoamingScav) enemyCounter--;
    }
}
function checkShieldBreak(enemy) {
    if (enemy.shielded && enemy.health <= 0) {
        enemy.shielded = false;
        enemy.maxHealth = 50;
        enemy.health = 50;
        if(enemy.accessory === "Shield") enemy.accessory=null;
    }
}
function healEnemies(medic){
    if (medic.isDead || medic.remove) return;
    for (const enemy of balls) {
        if (!enemy.isEnemy || enemy === medic || enemy.isDead || enemy.remove) continue;

        const dx = enemy.x - medic.x;
        const dy = enemy.y - medic.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 125 && enemy.health < enemy.maxHealth) {
            enemy.health = Math.min(enemy.maxHealth, enemy.health + 0.15 * dt);
        }
    }
}
const keepDistance = {
    "Pistol": 100,
    "Shotgun": 50,
    "Sniper": 200,
    "Dual Wield": 75,
    "Explosive Sniper": 150,
    "Medic": 125,
    "Researcher": 800,
    "AK47": 150,
    "Tank": 200,
    "Flamethrower": 70,
    "Summoner": 250,
    "Minigun": 160,
    "Outpost Commander": 180,
    "Evil Elf": 100,
    "Snowman": 180,
    "Giant Snowman": 160,
    "Nutcracker": 60,
    "Grinch": 180
}

function drawArrow(x1, y1, x2, y2, color,txt,txt2){
    let head = 12;
    let angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = !isDarkMode ? "#e8c411" : "white";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(txt, x1 + (x2 - x1) / 2, y1 + (y2 - y1) / 2 - 60);
    ctx.fillText(txt2, x1 + (x2 - x1) / 2, y1 + (y2 - y1) / 2 + 60);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));

    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));

    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.restore();
}
function summonerUpdate(summoner) {
    if (summoner.weapon !== "Summoner" || summoner.isDead || summoner.remove) return;
    const now = Date.now();
    if (!summoner.nextSummon) summoner.nextSummon = now + 3000;
    if (now < summoner.nextSummon) return;
    summoner.nextSummon = now + 10000;
    const alive = balls.filter(b => b.summonedBy === summoner && !b.isDead && !b.remove).length;
    if (alive >= 4) return;
    spawnEnemy("Katana", [summoner.x + 30, summoner.y]);
    balls[balls.length - 1].summonedBy = summoner;
}
function spawnEnemy(weapon, pos=null) {
    const stats = enemyStats[weapon] || enemyStats["Katana"];
    const color = weapon === "Medic" ? "limegreen" : (weapon === "Researcher" ? "plum" : weapon === "Mutant" ? "darkred" : weapon === "Flamethrower" ? "orange" : weapon === "Summoner" ? "purple" : weapon === "Evil Elf" ? "seagreen" : weapon === "Snowman" ? "aliceblue" : weapon === "Giant Snowman" ? "aliceblue" : weapon === "Nutcracker" ? "firebrick" : weapon === "Grinch" ? "limegreen" : "red");
    enemyCounter++;
    balls.push({
        x: pos ? pos[0] : 100,
        y: pos ? pos[1] : 100,
        dx: 0,
        dy: 0,
        baseColor: color,
        color: color,
        radius: radius,
        health: stats.health,
        speed: stats.speed,
        damage: stats.damage,
        shootDelay: stats.shootDelay,
        shootCooldown: (weapon === "Sniper" || weapon === "Explosive Sniper") ? 300 : 0,
        size: stats.size,
        maxHealth: stats.health,
        hit: false,
        isDead: false,
        isEnemy: true,
        following: true,
        strafe: true,
        stuckTimer: 0,
        weapon: weapon,
        gunName: stats.gun || weapon,
        accessory: enemyAccessories[weapon] || (festiveMode ? "Santa Hat" : null),
        shielded: weapon === "Shielder" || weapon === "Nutcracker"
    });
}
let coreMode = false;
let core = null;
let coreHealthLvl = 0;
let coreRegenLvl = 0;
let coreShieldUntil = 0;
function spawnCore() {
    core = {
        x: worldW / 2,
        y: worldH - 300,
        dx: 0,
        dy: 0,
        baseColor: "cyan",
        color: "cyan",
        radius: radius,
        size: 2,
        health: 1000,
        maxHealth: 1000,
        speed: 0,
        damage: 0,
        hit: false,
        isDead: false,
        isAlly: true,
        isCore: true
    };
    balls.push(core);

    interactables.push(new interactable(worldW/ 2 + 70, worldH - 320, "repair", "Repair Core", prop => {
        if (core.health >= core.maxHealth) {
            interactionMessage = "Core is full health!";
            return;
        }
        if (money <25) {
            interactionMessage = "Need $25 to repair!";
            return;
        }
        money -=25;
        core.health += 200;
        if (core.health> core.maxHealth) core.health = core.maxHealth;
        interactionMessage = "Repaired core for $25!";
    }))
    coreHealthLvl = 0;
    coreRegenLvl = 0;
    coreShieldUntil = 0;
    interactables.push(new interactable(worldW / 2 - 104, worldH - 320, "upgrade", "Upgrade Core", () => {
        coreMenu.visible = !coreMenu.visible;
        if (coreMenu.visible) bringFrameToFront(coreMenu);
    }));
}
function spawnAlly(weapon, pos=null) {
    const stats = allyStats[weapon];
    if (!stats) return;
    const color = "lightblue";
    balls.push({
        x: pos ? pos[0] : 100,
        y: pos ? pos[1] : 100,
        dx: 0,
        dy: 0,
        baseColor: color,
        color: color,
        radius: radius,
        health: stats.health,
        speed: stats.speed,
        damage: stats.damage,
        shootDelay: stats.shootDelay,
        size: stats.size,
        maxHealth: stats.health,
        hit: false,
        isDead: false,
        isAlly: true,
        following: true,
        strafe: true,
        stuckTimer: 0,
        weapon: weapon
    });
}
function getNearestEnemy(ballFrom){
    let best = null;
    let bestDistance = Infinity;
    for (const ball of balls) {
        if (!ball.isEnemy || ball.isDead || ball.remove || ball.weapon === "Researcher") continue;
        const d = Math.hypot(ball.x - ballFrom.x, ball.y - ballFrom.y);
        if (d <bestDistance) {
            bestDistance = d;
            best = ball;
        }
    }
    return best;
}
function allyShoot(ally) {
    if (!ally.isAlly || ally.isDead || ally.remove || !ally.weapon) return;
    if (ally.shootCooldown > 0) return;
    const target = getNearestEnemy(ally);
    if (!target) return;

    const baseGun = globalThis.Object.values(weapons).find(w => w.name === ally.weapon);
    if (!baseGun) return;
    if (!ally.gun){
        ally.gun = new Gun(
            baseGun.name,
            baseGun.damage,
            baseGun.fireRate,
            Infinity,
            baseGun.projectileSpeed,
            baseGun.bulletCount,
            baseGun.spread,
            baseGun.explosive,
            baseGun.explosionRadius,
            baseGun.explosionDamage
        )
    }

    const projectiles = ally.gun.shoot(ally, target.x, target.y);
    for (const projectile of projectiles) {
        projectile.isAllyBullet = true;
        projectile.color = "cyan";
        projectile.owner = ally;
    }
    balls.push(...projectiles);
    ally.shootCooldown = ally.shootDelay;
}
function repeat(item, count) {
    return Array(count).fill(item);
}
const waveConfigs = {
    easy: [
        ["Katana", "Katana"],
        ["Pistol", "Katana", "Katana", "Katana"],
        ["Pistol", "Pistol", "Pistol", "Katana", "Katana"],
        ["Shotgun", "Sniper", "Pistol", ...repeat("Katana", 5), "Shielder"],
        ["Dragon Slayer", "Sniper", "Sniper", "Medic"]
    ],
    normal: [
        [...repeat("Katana", 3)],
        ["Pistol", "Pistol", ...repeat("Katana", 3)],
        ["Shotgun", "Pistol", "Bomber", "Katana", "Katana"],
        [...repeat("AK47", 2), "Shotgun", "Katana", "Katana"],
        ["Dragon Slayer", "Medic", "Pistol", "Pistol"],
        ["Flamethrower", "Flamethrower", "Bomber", "Bomber", "Nodachi"],
        ["Summoner", "Medic", ...repeat("Shotgun", 3), "Katana", "Katana"],
        ["Minigun", "Shielder", "Flamethrower", "Bomber", "Bomber"],
        ["Tank", "Medic", "AK47", "AK47", "Sniper"],
        ["Summoner", "Summoner", "Flamethrower", "Flamethrower", "Shielder"],
        ["Minigun", "Minigun", "Medic", "Sniper", "Sniper", "Bomber", "Bomber"],
        ["Tank", "Dragon Slayer", "Medic", "Shielder", "AK47", "AK47"],
        ["Mutant", "Medic", "Medic", "Shielder", "Flamethrower", "Sniper", "Sniper"],
    ],
    hard: [
        [...repeat("Katana", 5), "Bomber", "Bomber"],
        ["AK47", "AK47", "Shotgun", "Shotgun", "Bomber"],
        ["Flamethrower", "Flamethrower", "Sniper", "Sniper", "Shielder"],
        ["Minigun", "Medic", "AK47", "AK47", "Bomber", "Bomber"],
        ["Dragon Slayer", "Tank", "Medic", "Shielder"],
        [...repeat("Shotgun", 6), ...repeat("Bomber", 4), "Medic"],
        ["Minigun", "Minigun", "Shielder", "Shielder", "Medic", "Sniper", "Sniper"],
        ["Tank", "Summoner", "Flamethrower", "Flamethrower", "AK47", "AK47", "AK47"],
        ["Mutant", "Dragon Slayer", "Medic", "Medic", "Shielder"],
        ["Tank", "Tank", "Minigun", "Minigun", "Bomber", "Bomber", "Bomber"],
        ["Summoner", "Summoner", "Summoner", "Medic", "Medic", "Flamethrower", "Flamethrower"],
        ["Mutant", "Tank", "Minigun", "Sniper", "Sniper", "Sniper", "Medic"],
        ["Dragon Slayer", "Dragon Slayer", "Tank", "Minigun", "Minigun", "Shielder", "Shielder", "Medic", "Medic"],
        ["Outpost Commander", "Tank", "Medic", "Medic", "Shielder", "Shielder", "Minigun", "Sniper", "Sniper"],
    ]
};

function applyWaveModifiers(config, waveNumber){
    doubleCashWave = false;
    if(modifiers.doubleEnemies){
        config = [...config, ...config];
    }
    if (modifiers.xmas){
        config = [...config];
        for (let i = 0; i < config.length; i++) {
            if (config[i] === "Pistol") config[i] = "Evil Elf";
            if (config[i] === "Shotgun") config[i] = "Snowman";
            if (config[i] === "Shielder") config[i] = "Nutcracker";
            if (config[i] === "Dragon Slayer") config[i] = "Giant Snowman";
            if (config[i] === "Mutant" || config[i] === "Outpost Commander") config[i] = "Grinch";
        }
    }
    if (modifiers.mysteryGun){
        const pool = ["Pistol", "Shotgun", "Sniper", "DualWield", "AK47", "Minigun", "Flamethrower", "BurstRifle", "FreezeRay", "AcidGun", "LaserRifle"];
        currentWeapon = weapons[pool[Math.floor(Math.random() * pool.length)]];
    }
    if (modifiers.randomEvents && waveNumber % 2 === 0){
        const ev = triggerRandomEvent();
        if (ev === "Double Cash") doubleCashWave = true;
    }
    return config;
}
let waveSpawnTimers = [];
let pendingWaveSpawns = 0;
function startWave(waveNumber) {
    const modeWaves = waveConfigs[waveDifficulty];
    if (!modeWaves) return;
    let config = modeWaves[waveNumber - 1];
    if (!config) return;
    waveSpawnTimers.forEach(clearTimeout);
    waveSpawnTimers = [];
    pendingWaveSpawns = 0;
    config = applyWaveModifiers(config, waveNumber);

    enemyCounter = 0;
    enemyCountMax = config.length;
    // bossFightActive = (waveNumber === 5 || config.includes("Dragon Slayer"));
    bossFightActive = config.some(w => ["Dragon Slayer", "Tank", "Mutant", "Outpost Commander", "Giant Snowman", "Grinch"].includes(w));
    // for (const weapon of config) {
    //     spawnEnemy(weapon);
    // }

    pendingWaveSpawns = config.length;
    for (let i = 0; i < config.length; i++) {
        const spawnTimer = setTimeout(() => {
            if (gameMode !== "wave" || gameScreen !== "game") return;
            spawnEnemy(config[i], pickEnemySpawn());
            pendingWaveSpawns = Math.max(0, pendingWaveSpawns - 1);
        }, i * 200);
        waveSpawnTimers.push(spawnTimer);
    }
    waveStart = false;
}

function generateEndlessWave(waveNumber) {
    const enemies = [];
    const count = 3 + Math.floor(waveNumber * 1.2);
    const types = ["Katana", "Pistol", "Shotgun", "Nodachi", "Sniper", "Dragon Slayer",
        "Bomber", "Flamethrower", "Summoner", "Shielder", "Medic", "Minigun", "Tank"
    ];

    for (let i = 0; i < count; i++) {
        const max = Math.min(types.length - 1, Math.floor(waveNumber / 2) + 1);
        enemies.push(types[Math.floor(Math.random() * (max + 1))]);
    }

    if (waveNumber % 5 === 0) {
        const bosses = ["Dragon Slayer", "Tank", "Mutant", "Outpost Commander"];
        enemies.push(bosses[(Math.floor(waveNumber / 5) - 1) % bosses.length]);
    }

    return enemies;
}

function startEndlessWave(waveNumber) {
    const config = applyWaveModifiers(generateEndlessWave(waveNumber), waveNumber);
    enemyCounter = 0;
    enemyCountMax = config.length;
    bossFightActive = (waveNumber % 5 === 0);
    for (const weapon of config) {
        spawnEnemy(weapon, pickEnemySpawn());
    }
    waveStart = false;
}
function drawClassCard(classKey){
    const classChose = playerClasses[classKey];
    if (!classChose) return;
    const x = 15;
    const y = 355;
    const width = 265;
    const height = 230;
    ctx.save();
    ctx.fillStyle = isDarkMode ? "#2b2828" : "white";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = classChose.color;
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, width, height);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "bold 14px Arial";
    ctx.fillText(classChose.name, x + width / 2, y + 10);

    const img = classImages[classKey];
    if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x + width / 2 - 30, y + 30, 60, 60);
    }
    const bars = [
        {label: "Health", value: classChose.health, max: 150, color: "#4caf50"},
        {label: "Speed", value: classChose.speed, max: 1.5, color: "#2196f3"},
        {label: "Damage", value: classChose.damage, max: 20, color: "#f44336"},
    ];
    bars.forEach((bar, index) => {
        const by = y + 96 + index * 24;
        ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
        ctx.fillText(bar.label, x + 50, by);
        ctx.fillStyle = "#ccc";
        ctx.fillRect(x + 100, by, 100, 16);
        ctx.fillStyle = bar.color;
        ctx.fillRect(x + 100, by, (bar.value / bar.max) * 100, 16);
        ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
        ctx.fillText(bar.value.toFixed(2), x + 230, by);
    });
    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.fillText(`Gun: ${classChose.gun}`, x + width / 2, y + 180);
    ctx.fillText(`Special: ${classChose.ability}`, x + width / 2, y + 200);
    ctx.restore();
}
function equipScavSlot(index) {
    if (index < 0 || index >= scavSlots.length) return;
    scavActiveSlot = index;
    const item = scavSlots[index];
    if (!item || item.type === "medkit" || item.type === "bandage" ||item.type === "ration" || item.type === "water" || item.type === "barricade") {
        currentWeapon = weapons.None;
        currentMelee = fist;
    } else if (item.type === "gun") {
        currentWeapon = item.weapon;
        currentMelee = fist;
    } else if (item.type === "melee") {
        currentWeapon = weapons.None;
        currentMelee = item.weapon;
    }
}
function dropScavItem(){
    if (gameMode !== "scav") return;
    const item = scavSlots[scavActiveSlot];
    if (!item) return;
    const player = balls.find(ball => ball.isPlayer);
    if (!player || player.isDead) return;
    const angle = Math.atan2(aimY - player.y, aimX - player.x);
    spawnScavPickup(item.type, item.weapon, player.x + Math.cos(angle) * 30, player.y + Math.sin(angle) * 30, angle);
    scavSlots[scavActiveSlot] = null;
    equipScavSlot(scavActiveSlot);
    interactionMessage = `You dropped your ${item.weapon.name}.`;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => {
        interactionMessage = "";
    }, 2000);
}
function scrapScavItem() {
    if (gameMode !== "scav") return;
    const item = scavSlots[scavActiveSlot];
    if (!item || (item.type !== "gun" && item.type !== "melee")) {
        interactionMessage = "You can only scrap guns or melee weapons.";
        clearTimeout(msgTimer);
        msgTimer = setTimeout(() => {
            interactionMessage = "";
        }, 2000);
        return;
    }
    scavScrap += 5;
    scavSlots[scavActiveSlot] = null;
    equipScavSlot(scavActiveSlot);
    interactionMessage = `You scrapped your ${item.weapon.name} for 5 scrap.`;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => {
        interactionMessage = "";
    }, 2000);
}
function spawnScavPickup(type, weapon, x, y, angle = Math.random() * Math.PI * 2) {
    const pickup = new interactable(x, y, "pickup", weapon.name, prop => {
        if (type === "ration"){
            scavRations++;
            prop.used = true;
            interactionMessage = `Ration picked up (x${scavRations})`;
            return;
        }
        if (type === "water"){
            scavWater++;
            prop.used = true;
            interactionMessage = `Water picked up (x${scavWater})`;
            return;
        }
        if (type === "armor") {
            equipArmor(weapon.armor, weapon.name);
            prop.used = true;
            interactionMessage = `Equipped ${weapon.name} armor!`;
            return;
        }
        if (type === "backpack"){
            if (hasBackpack) {
                interactionMessage = "You already have a backpack";
                return;
            }
            hasBackpack = true;
            while (scavSlots.length < 5) {
                scavSlots.push(null);
            }
            prop.used = true;
            interactionMessage = `Equipped Backpack! Inventory size increased to ${scavSlots.length}`;
            return;
        }
        const empty = scavSlots.findIndex(slot => slot === null);
        if (empty === -1) {
            interactionMessage = "Inventory full, press X to drop";
            return;
        }
        scavSlots[empty] = {type, weapon};
        prop.used = true;
        equipScavSlot(empty);
        interactionMessage = `You picked up a ${weapon.name}!`;
    });
pickup.dx = Math.cos(angle) * 6;
pickup.dy = Math.sin(angle) * 6;
interactables.push(pickup);
}
function spawnScavAmmo(x, y) {
    const angle = Math.random() * Math.PI * 2;
    const box = new interactable(x, y, "pickup", "Ammo Box", prop => {
        if (currentWeapon.name === "None") {
            interactionMessage = "No gun equipped";
            return;
        }
        refillAmmo(0.35);
        prop.used = true;
        interactionMessage = `refilled ${currentWeapon.name} ammo`;
    });
    box.dx = Math.cos(angle) * 6;
    box.dy = Math.sin(angle) * 6;
    interactables.push(box);
}
function spawnRoamingScavs(count = 6){
    balls = balls.filter(ball => !ball.isEnemy || ball.isDead || ball.remove);

    const pool = ["Katana", "Pistol", "Shotgun", "Sniper"];
    for (let i = 0; i < count; i++) {
        let x;
        let y;

        do {
            x = 80 + Math.random() * (worldW - 160);
            y = 80 + Math.random() * (worldH - 160);

        } while (x > 550 && x < 1950 && y > 550 && y < 1950
            || ((x < 500 || x > 2000) && (y < 460 || y > 2040))
            || walls.some(wall => wall.solid && x + 30 > wall.x && x- 30 < wall.x + wall.width && y + 30 > wall.y && y - 30 < wall.y + wall.height)
        );

        const weapon = pool[Math.floor(Math.random() * pool.length)];
        spawnEnemy(weapon, [x, y]);
        enemyCounter--;

        const scav = balls[balls.length - 1];
        scav.isRoamingScav = true;
        scav.following = false;
        scav.aggro = false;
        scav.detectRadius = 260;
        scav.homeX = x;
        scav.homeY = y;
        scav.wandering = false;
        scav.nextWander = 0;
    }

}
function wanderScav(scav) {
    const now = Date.now();
    if (now >= scav.nextWander) {
        if (scav.wandering) {
            scav.wandering = false;
            scav.dx = 0;
            scav.dy = 0;
            scav.nextWander = now + 1500 + Math.random() * 2500;
        } else {
            const angle = Math.random() * Math.PI * 2;
            const dist = 20 + Math.random() * 100;
            scav.wanderX = scav.homeX + Math.cos(angle) * dist;
            scav.wanderY = scav.homeY + Math.sin(angle) * dist;
            scav.wandering = true;
            scav.nextWander = now + 2000 + Math.random() * 2000;
        }
    }
    if (scav.wandering) {
        const dx = scav.wanderX - scav.x;
        const dy = scav.wanderY - scav.y;
        const d = Math.hypot(dx, dy);
        if (d < 8) {
            scav.wandering = false;
            scav.dx = 0;
            scav.dy = 0;
            scav.nextWander = now + 1000 + Math.random() * 2000;
        } else {
            scav.dx = (dx / d) * scav.speed * 0.8;
            scav.dy = (dy / d) * scav.speed * 0.8;
        }
    }
}
function aggroScav(enemy){
    if (!enemy.isRoamingScav || enemy.isDead || enemy.remove) return;
    enemy.aggro = true;
    enemy.following = true;
    enemy.aggroUntil = Date.now() + 6000;
}
function spawnScavLoot() {
    // for (let i = interactables.length - 1; i >= 0; i--) {
    //     if (interactables[i].type === "loot") interactables.splice(i, 1);
    // }
        for (let i = interactables.length - 1; i >= 0; i--) {
        if (interactables[i].type === "locker" || interactables[i].type === "medbox") interactables.splice(i, 1);
    }
    const spots = [
        [260, 260],
        [2200, 260],
        [260, 2200],
        [2200, 2200],
    ]
    const medSpots = [
        [1250, 300],
        [2200, 1250]
    ]
    const gunPool = ["Pistol", "Shotgun", "Sniper", "DualWield", "AK47", "Minigun", "Flamethrower", "BurstRifle", "FreezeRay", "AcidGun", "LaserRifle"];
    const meleePool = [katana, nodachi, frostblade, spear];


    for (const [x, y] of medSpots) {
        interactables.push(new interactable(x, y, "medbox", "Medic Box", prop => {
            prop.used = true;
            const roll = Math.random();
            if (roll < 0.35) {
                spawnScavPickup("medkit", {name: "Medkit"}, prop.x, prop.y);
                interactionMessage = `You found a Medkit! (pickup and press f to use)`;
            } else if (roll < 0.7) {
                spawnScavPickup("bandage", {name: "Bandage"}, prop.x, prop.y);
                interactionMessage = `You found a Bandage! (pickup and press f to use)`;
            }
        }));
    }
    for (const [x, y] of spots) {
        interactables.push(new interactable(x, y, "locker", "Locker", prop => {
            prop.used = true;
            const roll = Math.random();
            if (roll < 0.3){
                const key = gunPool[Math.floor(Math.random() * gunPool.length)];
                weapons[key].ammo = Math.max(10, Math.ceil(weapons[key].maxammo * 0.35))
                spawnScavPickup("gun", weapons[key], prop.x, prop.y);
                interactionMessage = `You found a ${weapons[key].name}!`;
            } else if (roll <0.55) {
                const key = meleePool[Math.floor(Math.random() * meleePool.length)];
                spawnScavPickup("melee", key, prop.x, prop.y);
                interactionMessage = `You found a ${key.name}!`;
            } else if (roll < 0.8) {
                spawnScavAmmo(prop.x, prop.y);
                interactionMessage = `You found an ammo box!`;
            } else{
            
            const r = Math.random();
            if (r < 0.25 && !hasBackpack) {
                spawnScavPickup("backpack", {name: "Backpack"}, prop.x, prop.y);
                interactionMessage = `You found a Backpack! (pickup to increase inventory size)`;
            }
            else if (r < 0.45) {
                const armors = [
                    {name : "Leather Armor", armor: 5},
                    {name: "Iron Armor", armor: 10},
                    {name: "Gold Armor", armor: 15}
                ];
                spawnScavPickup("armor", armors[Math.floor(Math.random() * armors.length)], prop.x, prop.y);
                interactionMessage = `You found some Armor! (pickup to equip)`;
            }
            else if (r < 0.65){
                spawnScavPickup("medkit", {name: "Medkit"}, prop.x, prop.y);
                interactionMessage = `You found a Medkit! (pickup and press f to use)`;
            } else if (r < 0.82) {
                spawnScavPickup("ration", {name: "Ration"}, prop.x, prop.y);
                interactionMessage = `You found a Ration! (pickup and press f to use)`;
            } else {
                spawnScavPickup("water", {name: "Water"}, prop.x, prop.y);
                interactionMessage = `You found Water! (pickup and press f to use)`;
            }
        }
        }))
    }
}
function startScavWave(w) {
    const pool = ["Katana", "Pistol", "Shotgun", "Sniper", "Bomber", "Shielder"];
    const count = 3 + w * 2;
    const maxTier = Math.min(pool.length - 1, Math.floor(w / 2) + 1);

    enemyCounter = 0;
    enemyCountMax = count;
    for (let i = 0; i < count; i++) {
        const edge = Math.floor(Math.random() * 4);
        const position = edge === 0 ? [Math.random() * worldW, 40] :
                         edge === 1 ? [Math.random() * worldW, worldH - 40 ] :
                         edge === 2 ? [40, Math.random() * worldH] :
                         [worldW - 40, Math.random() * worldH];
                         spawnEnemy(pool[Math.floor(Math.random() * (maxTier + 1))], position);
    }
    if (w === scavMaxWave) {
        spawnEnemy("Minigun", [worldW / 2, 100]);
        enemyCountMax++;
    }
}
function updateScav() {
    if (gameMode !== "scav") return;
    scavHunger = Math.max(0, scavHunger - 0.001 * dt);
    scavThirst = Math.max(0, scavThirst - 0.002 * dt);


    const slot = scavSlots[scavActiveSlot];
    // if (slot && (slot.type === "ration" || slot.type === "water") && keys[binds.shoot] && !fWasPressed) {
    //     if (slot.type === "ration") {
    //         scavHunger = Math.min(100, scavHunger + 50);
    //     } else {
    //         scavThirst = Math.min(100, scavThirst + 50);
    //     }
    //     scavSlots[scavActiveSlot] = null;
    //     equipScavSlot(scavActiveSlot);
    //     interactionMessage = `You used a ${slot.type === "ration" ? "Ration" : "Water"}`;
    //     clearTimeout(msgTimer);
    //     msgTimer = setTimeout(() => {
    //         interactionMessage = "";
    //     }, 2000);
    // }
    if (slot && slot.type === "medkit" && keys[binds.shoot] && !fWasPressed) {
        const player = balls.find(ball => ball.isPlayer);
        if (player && !player.isDead && player.health < player.maxHealth) {
            player.health = Math.min(player.maxHealth, player.health + 50);
            scavSlots[scavActiveSlot] = null;
            equipScavSlot(scavActiveSlot);
            interactionMessage = "You used a Medkit";
            clearTimeout(msgTimer);
            msgTimer = setTimeout(() => {
                interactionMessage = "";
            }, 2000);
        }
    }
    if (slot && slot.type === "bandage" && keys[binds.shoot] && !fWasPressed) {
        const player = balls.find(ball => ball.isPlayer);
        if (player && !player.isDead && player.health < player.maxHealth) {
            player.health = Math.min(player.maxHealth, player.health + 20);
            scavSlots[scavActiveSlot] = null;
            equipScavSlot(scavActiveSlot);
            interactionMessage = "You used a Bandage";
            clearTimeout(msgTimer);
            msgTimer = setTimeout(() => {
                interactionMessage = "";
            }, 2000);
        }
    }
    if (slot && slot.type === "barricade" && keys[binds.shoot] && !fWasPressed) {
        const player = balls.find(ball => ball.isPlayer);
        if (player && !player.isDead) {
            const spot = getBuildSpot(player);
            if (spot && spot.canbuild) {
                wallsVisible = true;
                const b = new Wall(spot.x, spot.y, 50, 50, {bulletBehavior: "destroy", solid: true, image: barrierImage, tile: false});
                b.hp = 520;
                b.maxHp = 520;
                b.isBarricade = true;
                walls.push(b);
                slot.count--;
                if (slot.count <= 0) {
                    scavSlots[scavActiveSlot] = null;
                    equipScavSlot(scavActiveSlot);
                }
                interactionMessage = "Built barricade";
                clearTimeout(msgTimer);
                msgTimer = setTimeout(() => {
                    interactionMessage = "";
                }, 2000);
            }
        }
    }
    if (scavPhase === "scavenge") {
        if (Date.now() >= scavTimerEnd) {
            scavStormTarget = 420;
            scavPhase = "storm";
            scavWaveStart = Date.now() + 5000;
        }
    } else if (scavPhase === "storm") {
        if (Date.now() >= scavWaveStart) {
            startScavWave(scavWave);
            scavPhase = "wave";
        }
    } else if (scavPhase === "wave" && enemyCounter <= 0) {
        careerStats.waves++;
        if (scavWave >= scavMaxWave) {
            scavPhase = "won";
            warcoins += 50;
            unlockAchievement("storm");
            if (!scavDied && balls.some(ball => ball.isPlayer && !ball.isDead)) {
                unlockAchievement("demon");
            }
            return;
        }
        scavWave++;
        scavPhase = "scavenge";
        scavTimerEnd = Date.now() + 45000;
        scavStormTarget = 1800;
        spawnScavLoot();
        spawnRoamingScavs(6);
    }

    if (scavStormRadius > scavStormTarget) {
        scavStormRadius = Math.max(scavStormTarget, scavStormRadius - 1.5 * dt);
    } else if (scavStormRadius < scavStormTarget) {
        scavStormRadius = Math.min(scavStormTarget, scavStormRadius + 1.5 * dt);
    }

    const player = balls.find(ball => ball.isPlayer);
    if (player && !player.isDead && (scavPhase === "storm" || scavPhase === "wave")){
        const dist = Math.hypot(player.x - worldW / 2, player.y - worldH / 2);
        if (dist > scavStormRadius && Date.now() - lastStormTick >= 500) {
            lastStormTick = Date.now();
            player.health = Math.max(0, player.health - 5);
            if (player.health <= 0) {
                combo = 0;
                player.isDead = true;
                player.transparency = 0.95;
                setTimeout(() => {
                    player.isDead = false;
                    player.invulnerableUntil = Date.now() + spawnProtectionMs;
                    player.health = player.maxHealth;
                    player.x = worldW / 2;
                    player.y = worldH / 2;
                    player.dx = 0;
                    player.dy = 0;
                }, 2000);
            }
        }
    }
}
let consumeAnim = null;

function startConsumeAnim(type) {
    consumeAnim = {type: type, startTime: Date.now()};
}

function drawConsumeAnim(player){
    if (!consumeAnim || !player || player.isDead) return;
    let steps = consumeAnim.type === "ration" ? [10, 7, 4, 0] : [16, 12, 8, 4 , 0];
    let i = Math.floor((Date.now() - consumeAnim.startTime) / 200);
    if (i >= steps.length) {
        consumeAnim = null;
        return;
    }
    let v = steps[Math.min(i, steps.length - 1)];
    let x = player.x + 20;
    let y = player.y - 8;
    if (i % 2 === 1) y -= 2;

    ctx.save();
    ctx.globalAlpha = 1;
    if (consumeAnim.type === "speed") {
        ctx.translate(x + (i === 0 || i === 4 ? 6 : -2), y + 8);
        ctx.fillStyle = "gray";
        ctx.fillRect(0, -1, 7, 2);
        ctx.fillStyle = "lightgray";
        ctx.fillRect(6, -5, 20, 10);
        ctx.fillStyle = "cyan";
        ctx.fillRect(8, -3, v, 6);
        ctx.fillStyle = "gray";
        ctx.fillRect(8 + v, -1, 8, 2);
        ctx.fillRect(16 + v, -5, 3, 10);
    } else if (consumeAnim.type === "shield") {
        ctx.translate(player.x + 25, player.y + 20);

        ctx.fillStyle = "gray";
        ctx.fillRect(0, -8, 16, 10);
        ctx.fillRect(3, 2, 10, 5);

        ctx.fillStyle = "lightgray";
        ctx.fillRect(2, -6, 12, 8);
        ctx.fillRect(5, 2, 6, 0)
    } else
    if (consumeAnim.type === "ration") {
        ctx.fillStyle = "#d2b48c";
        ctx.fillRect(x, y + 10, 16, 6);
        ctx.fillStyle = "#8b4513";
        ctx.fillRect(x, y + 10 - v, 16, v);
    } else {
        ctx.fillStyle = "#8c8c8c";
        ctx.fillRect(x, y, 12, 20);
        ctx.fillRect(x + 3, y - 3, 6, 3);
        ctx.fillStyle = "#2196f3";
        ctx.fillRect(x + 1, y + 18 - v, 10, v);
    }
    ctx.restore();
}
function drawScavHotBar() {
    if (gameMode !== "scav") return;
    ctx.save();
    const w = 105;
    const h = 42;
    const gap = 8;
    const startX = canvas.width / 2 - ((scavSlots.length + 1) * w + scavSlots.length * gap) / 2;
    const y = canvas.height - 55;

    for (let i = 0; i < scavSlots.length; i++) {
        const x = startX + i * (w + gap);
        const slot = scavSlots[i];
        ctx.fillStyle = i === scavActiveSlot ? "rgba(201, 184, 184, 0.8)" : "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = i === scavActiveSlot ? "white" : "rgba(65, 64, 64, 0.5)";
        ctx.strokeRect(x, y, w, h);

        ctx.fillStyle = i === scavActiveSlot ? "black" : "white";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`[${i + 1}] ${slot ? slot.weapon.name + (slot.count > 1 ? ` x${slot.count}` : "") : "Empty"}`, x + w / 2, y + h / 2);
    }
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(startX + scavSlots.length * (w + gap), y, 105, 20);
    ctx.strokeStyle = "rgba(65, 64, 64, 0.5)";
    ctx.strokeRect(startX + scavSlots.length * (w + gap), y, 105, 20);
    ctx.fillStyle = "white";
    ctx.font = "11px Arial";
    ctx.fillText(`[6] ${scavRations}x Rations`, startX + scavSlots.length * (w + gap) + 52, y + 10);

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(startX + scavSlots.length * (w + gap), y + 22, 105, 20);
    ctx.strokeStyle = "rgba(65, 64, 64, 0.5)";
    ctx.strokeRect(startX + scavSlots.length * (w + gap), y + 22, 105, 20);
    ctx.fillStyle = "white";
    ctx.font = "11px Arial";
    ctx.fillText(`[7] ${scavWater}x Water`, startX + scavSlots.length * (w + gap) + 52, y + 32);

    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";
    ctx.fillText(`1-${scavSlots.length}: Equip Slot | X: Drop Item | Scrap: ${scavScrap}`, canvas.width / 2, y - 20);
    if (["medkit", "bandage", "barricade"].includes(scavSlots[scavActiveSlot]?.type)) {
        ctx.fillStyle = "limegreen";
        ctx.fillText(`Press ${binds.shoot.toUpperCase()} to use ${scavSlots[scavActiveSlot].weapon.name}`, canvas.width / 2, y - 40); 
    }
    ctx.restore();
}
function drawBlackout() {
    if (!blackoutActive) return;
    const player = balls.find(ball => ball.isPlayer);
    if (!player) return;

    const angle = Math.atan2(aimY - player.y, aimX - player.x);
    const spread = Math.PI / 6;
    const range = 300;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, worldW, worldH);
    ctx.moveTo(player.x + Math.cos(angle - spread / 2) * range, player.y + Math.sin(angle - spread / 2) * range);
    ctx.arc(player.x, player.y, range, angle - spread / 2, angle + spread / 2);
    ctx.arc(player.x, player.y, 30, angle + spread, angle - spread, false);
    ctx.closePath();
    ctx.fillStyle = "rgba(0, 0, 0, 0.94)";
    ctx.fill("evenodd");
    ctx.restore();
}
function drawScavStorm() {
    if (gameMode !== "scav" || scavStormRadius >= 1790) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, worldW, worldH);
    ctx.arc(worldW / 2, worldH / 2, scavStormRadius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(197, 204, 224, 0.35)";
    ctx.fill("evenodd");
    ctx.restore();
}
function drawScavHUD() {
if (gameMode !== "scav") return;
ctx.save();
ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
ctx.fillRect(canvas.width / 2 - 140, 10, 300, 40);
ctx.fillStyle = "white";
ctx.font = "16px Arial";
ctx.textAlign = "center";
ctx.textBaseline = "middle";

if (scavPhase === "scavenge") {
    const timeLeft = Math.max(0, Math.floor((scavTimerEnd - Date.now()) / 1000));
    ctx.fillText(`Scavenge Time Left: ${timeLeft}s`, canvas.width / 2, 20);
} else if (scavPhase === "storm") {
    ctx.fillText(`Storm is coming!`, canvas.width / 2, 20);
} else if (scavPhase === "wave") {
    ctx.fillText(`Wave ${scavWave} of ${scavMaxWave}`, canvas.width / 2, 20);
    } else if (scavPhase === "won") {
    ctx.fillText(`Scav Mode Complete!`, canvas.width / 2, 20);
    }
    
ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
ctx.fillRect(10, 140, 150, 12);
ctx.fillStyle = "limegreen";
ctx.fillRect(10, 140, 150 * (scavHunger / 100), 12);
ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
ctx.fillRect(10, 160, 150, 12);
ctx.fillStyle = "deepskyblue";
ctx.fillRect(10, 160, 150 * (scavThirst / 100), 12);

const foodText = scavHunger > 0 ? `Hunger: ${Math.floor(scavHunger)}%` : "Hunger: Starving!";
const waterText = scavThirst > 0 ? `Thirst: ${Math.floor(scavThirst)}%` : "Thirst: Dehydrated!";
ctx.fillStyle = "white";
ctx.font = "12px Arial";
ctx.textAlign = "left";
ctx.fillText(foodText, 10, 148);
ctx.fillText(waterText, 10, 168);
if (scavPhase === "won") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(canvas.width / 2 - 155, 60, 300, 60);
    ctx.fillStyle = "gold";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.fillText(`You survived all waves!`, canvas.width / 2, 80);
    ctx.font = "12px Arial";
    ctx.fillText(`War Coins Earned: 50`, canvas.width / 2, 100);
    playAgain.draw(ctx);
    modeSelect.draw(ctx);
    if (justClicked && !clickedFrame) {
        if (playAgain.isPressed()) {
            startScav();
            justClicked = false;
        } else if (modeSelect.isPressed()) {
            quitGame();
            gameScreen = "modeSelect";
            justClicked = false;
        }
    }
}
ctx.restore();
}
let scavDied = false;
function startScav() {
    scavDied = false;
    // scavSlots = [null, null, null, null, null];
    hasBackpack = selectedClass === "default";
    const startSlots = selectedClass === "default" ? 5 : 3;
    scavSlots = Array(startSlots).fill(null);
    scavActiveSlot = 0;
    equipScavSlot(0);
    scavWave = 1;
    scavPhase = "scavenge";
    scavTimerEnd = Date.now() + 45000;
    balls = balls.filter(ball => ball.isPlayer);
    objects = [];
    explosions = [];
    grenades = [];
    turrets = [];
    grappleHook = null;
    scavRations = 0;
    scavWater = 0;
    scavScrap = 0;
    scavHunger = 75;
    scavThirst = 75;
    
    gameMode = "scav";
    selectedMap = "scav1";
    shopFree = false;
    money = 0;
    enemyCounter = 0;
    enemyCountMax = 0;
    gameScreen = "game";
    scavStormRadius = 1800;
    scavStormTarget = 1800;
    Map();
    currentWeapon = weapons.None;
    currentMelee = fist;
    spawnScavLoot();
    spawnRoamingScavs(6);
    weapons.Pistol.maxammo = 60;
    weapons.DualWield.maxammo = 90;
    const player = balls.find(ball => ball.isPlayer);
    if (player) {
        player.maxHealth = getMaxHealth();
        player.health = player.maxHealth;
        player.isDead = false;
        player.x = worldW / 2;
        player.y = worldH / 2;
        player.dx = 0;
        player.dy = 0;
        updateCamera(player);
    }
}
function drawModeSelect() {
    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Select Game Mode", canvas.width / 2, 100);

    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = "12px Arial";
    ctx.fillText(`War Coins: ${warcoins}`, canvas.width / 2, 25);
    ctx.fillText(`Best Endless Wave: ${bestEndlessWave}`, canvas.width / 2, 40);
    ctx.fillText(`Best Core Wave: ${bestCoreWave}`, canvas.width / 2, 55);
    ctx.font = "16px Arial";
    ctx.fillText("Class" + ` ${playerClasses[selectedClass].name}: ${playerClasses[selectedClass].desc}`, canvas.width / 2, 150);
    for (const button of modeSelectButtons) {
        button.draw(ctx);
    }
    const classKeys = ["default", "scout", "heavy", "engineer", "medic", "sniper"];
    const arrow = classDropdownOpen ? ">" : "<";
    classDropdownButton.text = `Class: ${selectedClass} ${arrow}`;
    classDropdownButton.draw(ctx);
    if (classDropdownOpen){
            ctx.fillStyle = isDarkMode ? "white" : "#978a8a";
            ctx.fillRect(15, 58, 190, 280);
            ctx.strokeStyle = isDarkMode ? "white" : "#2b2828";
            ctx.strokeRect(15, 58, 190, 280);
        for (let i = 0; i < classSelectButtons.length; i++) {
            classSelectButtons[i].color = (selectedClass === classKeys[i]) ? "green" : "lightblue";
            classSelectButtons[i].transparency = (selectedClass === classKeys[i]) ? 0.75 : 0.5;
            classSelectButtons[i].draw(ctx);
        }
        drawClassCard(selectedClass);
    }
    achievementsButton.text = `Achievements: (${unlockedAchievements.size}/${achievementsList.length})`;
    achievementsButton.draw(ctx);
    loadoutButton.draw(ctx);
    skillTreeButton.draw(ctx);
    const activeModCount = globalThis.Object.values(modifiers).filter(Boolean).length;
    modifersButton.text = `Modifiers (${activeModCount})`;
    modifersButton.draw(ctx);
    careerStatsButton.draw(ctx);
        if (!classDropdownOpen && !modifiersOpen && !achievementsOpen) {
        const descriptions = [
            "Sandbox: test in isolation",
            "5 Waves: survive 5 waves of enemies",
            "Normal Mode: survive longer than 5 waves",
            "Hard Mode: survive tougher enemies and longer waves",
            "Endless Waves: survive as long as possible",
            "",
            "Tutorial: Learn basics",
            "Story Mode: Play through a campaign",
            "Advanced Tutorial: Learn advanced mechanics",
            "Scav Mode: Loot and scavenge",
            "Core Mode: Defend the core"
        ];
        
    const index = modeSelectButtons.findIndex(button => mouseX >= button.x && mouseX <= button.x + button.width && mouseY >= button.y && mouseY <= button.y + button.height);
    const tip = descriptions[index];
    
    if (tip) {
        ctx.save();
        ctx.font = "14px Arial";
        ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
        ctx.textAlign = "center";
        ctx.fillText(tip, canvas.width / 2, canvas.height - 425);
        ctx.restore();
    }
    }
    if (modifiersOpen) {
        ctx.save();
        const panelX = canvas.width - 250;
        const panelY = 110;
        const panelWidth = 240;
        const panelHeight = modifierList.length * 46 + 16;

        ctx.fillStyle = isDarkMode ? "rgba(43, 40, 40, 0.85)" : "rgba(219, 189, 189, 0.85)";
        ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
        ctx.strokeStyle = isDarkMode ? "white" : "#2b2828";
        ctx.lineWidth = 2;
        ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

        modifierList.forEach((mod, index) => {
            const on = modifiers[mod.key];
            const button = new Button(canvas.width - 240, 120 + index * 46, 220, 40, `${mod.label} (${on ? "ON" : "OFF"})`, on ? "green" : "gray", 0.85);
            button.draw(ctx);
            if (justClicked && button.isPressed()) {
                modifiers[mod.key] = !modifiers[mod.key];
                justClicked = false;
            }
        });
        ctx.restore();
    }

    if (loadoutButton.isPressed()){
        gameScreen = "loadout";
        return;
    }
    if (skillTreeButton.isPressed()){
        gameScreen = "skillTree";
        return;
    }
    if (!modifiersOpen && !achievementsOpen && careerStatsButton.isPressed()) {
        gameScreen = "careerStats";
        return;
    }
    if (achievementsOpen) {
        ctx.save();
        const panelX = canvas.width - 250;
        const panelY = 60;
        const panelWidth = 240;
        const panelHeight = achievementsList.length * 46 + 16;

        ctx.fillStyle = isDarkMode ? "rgba(43, 40, 40, 0.85)" : "rgba(214, 214, 181, 0.85)";
        ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
        ctx.strokeStyle = isDarkMode ? "white" : "#2b2828";
        ctx.lineWidth = 2;
        ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

        achievementsList.forEach((ach, idx) => {
            const unlocked = unlockedAchievements.has(ach.id);
            const boxX = canvas.width - 240;
            const boxY = 70 + idx * 46;
            ctx.fillStyle = unlocked ? "rgba(76, 175, 80, 0.85)" : "rgba(60, 60, 60, 0.85)";
            ctx.fillRect(boxX, boxY, 220, 40);
            ctx.strokeStyle = unlocked ? "gold" : "gray";
            ctx.strokeRect(boxX, boxY, 220, 40);

            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            ctx.fillStyle = unlocked ? "gold" :"#bbb";
            ctx.font = "14px Arial";
            ctx.fillText(ach.title, boxX + 8, boxY + 6);
            ctx.fillStyle = "white";
            ctx.font = "12px Arial";
            ctx.fillText(ach.desc, boxX + 8, boxY + 22);
        });
        ctx.restore();
    }

    if(justClicked){
        if (achievementsButton.isPressed()) {
            achievementsOpen = !achievementsOpen;
            modifiersOpen = false;
            return;
        }
        if (modifersButton.isPressed()) {
            modifiersOpen = !modifiersOpen;
            achievementsOpen = false;
            return;
        }
        if (achievementsOpen || modifiersOpen) {
            achievementsOpen = false;
            modifiersOpen = false;
            return;
        }
        if (classDropdownButton.isPressed()) {
            classDropdownOpen = !classDropdownOpen;
            return;
        }
        if (classDropdownOpen) {
            if (classSelectButtons[0].isPressed()) {
                applyClass("default");
                classDropdownOpen = false;
                return;
            } else if (classSelectButtons[1].isPressed()) {
                applyClass("scout");
                classDropdownOpen = false;
                return;
            } else if (classSelectButtons[2].isPressed()) {
                applyClass("heavy");
                classDropdownOpen = false;
                return;
            } else if (classSelectButtons[3].isPressed()) {
                applyClass("engineer");
                classDropdownOpen = false;
                return;
            } else if (classSelectButtons[4].isPressed()) {
                applyClass("medic");
                classDropdownOpen = false;
                return;
            } else if (classSelectButtons[5].isPressed()) {
                applyClass("sniper");
                classDropdownOpen = false;
                return;
            }
            classDropdownOpen = false;
            return;
        }
        coreMode = false
        if (modeSelectButtons[0].isPressed()) {
            gameScreen = "mapSelect";
            gameMode = "sandbox";
            money = 999999;
            shopFree = true;
        } else if (modeSelectButtons[1].isPressed()) {
            balls = balls.filter(ball => ball.isPlayer);
            wave = 1;
            waveDifficulty = "easy";
            shopFree = false;
            // startWave(1);
            gameScreen = "mapSelect";
            gameMode = "wave";
            // const p = balls.find(ball => ball.isPlayer);
            // if (p) {
            //     p.maxHealth = getMaxHealth();
            //     p.health = p.maxHealth;
            // }
        } 
        else if (modeSelectButtons[2].isPressed()) {
            balls = balls.filter(ball => ball.isPlayer);
            wave = 1;
            waveDifficulty = "normal";
            shopFree = false;

            gameScreen = "mapSelect";
            gameMode = "wave";

            
        } else if (modeSelectButtons[3].isPressed()) {
            balls = balls.filter(ball => ball.isPlayer);
            wave = 1;
            waveDifficulty = "hard";
            shopFree = false;

            gameScreen = "mapSelect";
            gameMode = "wave";

        }
        else if (modeSelectButtons[4].isPressed()) {
            balls = balls.filter(ball => ball.isPlayer);
            shopFree = false;
            wave = 1;

            gameScreen = "mapSelect";
            gameMode = "endless";

        }
        else if (modeSelectButtons[5].isPressed()) {
            gameScreen = "mainMenu";
        } else if (modeSelectButtons[6].isPressed()) {
            shopFree = true;
            tutorialStep = 0;
            gameMode = "tutorial";
            gameScreen = "mapSelect";
            tutorialAccessoryBought = false;
            tutorialShots = 0;
            tutorialMelee = 0;
            setTutorialStep(0)
        }
        else if (modeSelectButtons[7].isPressed()) {
            gameScreen = "chapterSelect";
        } else if (modeSelectButtons[8].isPressed()) {
            startStoryChapter("training");
        } else if (modeSelectButtons[9].isPressed()) {
            startScav();
        } else if (modeSelectButtons[10].isPressed()) {
            coreMode = true;
            balls = balls.filter(ball => ball.isPlayer);
            wave = 1;
            waveDifficulty = "normal";
            shopFree = false;
            coreMode = true;
            gameMode = "wave";
            if (festiveMode) startMap("coreMapXmas");
            else startMap("coreMap");
        }
    }
}
let loadoutPage = 0;
const loadoutPageCount = 15;
const loadoutPrev = new Button(100, 535, 190, 50, "Prev", "lightblue", 0.5);
const loadoutNext = new Button(505, 535, 190, 50, "Next", "lightblue", 0.5);
const loadoutBack = new Button(305, 535, 190, 50, "Back", "lightblue", 0.5);
let skills = {
    hp: 0,
    speed: 0,
    damage: 0,
    dodge: 0,
    cash: 0,
    regen: 0,
    cooldown: 0,
    bounty: 0,
}

const skillTree = [
    {id: "hp", name: "Health", desc: "more max HP per lvl", max: 5, baseCost: 10, step: 10, x: 70, y: 90, color: "lightgreen", req: null},
    {id: "speed", name: "Speed", desc: "more speed per lvl", max: 5, baseCost: 10, step: 10, x: 320, y: 90, color: "lightblue", req: null},
    {id: "damage", name: "Damage", desc: "more damage per lvl", max: 5, baseCost: 10, step: 10, x: 570, y: 90, color: "lightcoral", req: null},
    {id: "dodge", name: "Dodge", desc: "dodge has more iframes", max: 5, baseCost: 10, step: 10, x: 320, y: 190, color: "lightblue", req: {id: "speed", lvl: 1}},
    {id: "cash", name: "Cash", desc: "more starting cash per lvl", max: 5, baseCost: 10, step: 10, x: 570, y: 190, color: "lightcoral", req: {id: "damage", lvl: 1}},
    {id: "regen", name: "Regen", desc: "slowly heals HP over time", max: 5, baseCost: 15, step: 10, x: 70, y: 190, color: "lightgreen", req: {id: "hp", lvl: 1}},
    {id: "cooldown", name: "Cooldown", desc: "faster ability cooldowns", max: 5, baseCost: 15, step: 10, x: 320, y: 290, color: "lightblue",req: {id: "dodge", lvl: 1}},
    {id: "bounty", name: "Bounty", desc: "more cash per kill", max: 5, baseCost: 15, step: 10, x: 570, y: 290, color: "lightcoral", req: {id: "cash", lvl: 1}}
];

const skillTreeButton = new Button(555, 540, 190, 50, "Skill Tree", "gold", 0.75);
const skillTreeBack = new Button(305, 525, 190, 50, "Back", "lightblue", 0.5);
const skillTreeReset = new Button(555, 525, 190, 50, "Refund All", "lightcoral", 0.65);
let careerStats = {
    kills: 0,
    deaths: 0,
    waves: 0,
    combo: 0,
    shots: 0,
    melee: 0,
    chapters: 0,
    time: 0,
    core: 0,
}
const careerStatsButton = new Button(canvas.width - 195, 108, 180, 40, "Career Stats", "lightblue", 0.85);
const careerStatsBack = new Button(305, 525, 190, 50, "Back", "lightblue", 0.5);

function playTime(sec) {
    const total = Math.floor(sec);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return h > 0 ? `${h}h ${m}m ${s}s` : m > 0 ? `${m}m ${s}s` : `${s}s`;
}
function drawCareerStats() {
    ctx.save();
    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Career Stats", canvas.width / 2, 45);



    const kd = careerStats.deaths > 0 ? (careerStats.kills / careerStats.deaths).toFixed(2) : careerStats.kills.toFixed(2);
    const rows = [
        ["Total Kills", careerStats.kills],
        ["Total Deaths", careerStats.deaths],
        ["Kill/Death Ratio", kd],
        ["Highest Combo", careerStats.combo],
        ["Total Shots Fired", careerStats.shots],
        ["Total Melee Attacks", careerStats.melee],
        ["Endless Waves Survived", careerStats.waves],
        ["Total Chapters Completed", careerStats.chapters],
        ["Total Play Time", playTime(careerStats.time)],
        ["Core Mode Waves Survived", careerStats.core],
    ];
    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "16px Arial";
    rows.forEach(([label, value], index) => {
        const y = 100 + index * 30;
        ctx.fillText(`${label}: ${value}`, canvas.width / 2, y);
    
    });
    careerStatsBack.draw(ctx);
    if (justClicked && careerStatsBack.isPressed()) {
        gameScreen = "modeSelect";
    }
    ctx.restore();
}
function getSkillCost(skill) {
    return skill.baseCost + skills[skill.id] * skill.step;
}
function isSkillUnlocked(skill) {
    return !skill.req || skills[skill.req.id] >= skill.req.lvl;
}
function refundSkills() {
    for (const skill of skillTree) {
        const lvl = skills[skill.id] || 0;
        for (let i = 0; i < lvl; i++) {
            warcoins += skill.baseCost + i * skill.step;
        }
        skills[skill.id] = 0;
    }
    applyClass(selectedClass);
}
function drawSkillTree() {
    ctx.save();
    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Skill Tree", canvas.width / 2, 50);
    ctx.font = "16px Arial";
    ctx.fillText(`War Coins: ${warcoins}`, canvas.width / 2, 20);

    for (const skill of skillTree) {
        if (!skill.req) continue;
        ctx.fillStyle = skill.color;
        if (!isSkillUnlocked(skill)) {
            ctx.fillStyle = "gray";
        }

        ctx.fillRect(skill.x + 77, skill.y - 35, 6, 35);

    }

    let hoveredSkill = null;
    for (const skill of skillTree) {
        const lvl = skills[skill.id];
        const unlocked = isSkillUnlocked(skill);
        const maxed = lvl >= skill.max;
        const cost = getSkillCost(skill);
        // const color = maxed ? "gray" : unlocked ? "lightblue" : "gray";
        // const label = !unlocked ? `${skill.name} (Locked)` : maxed ? `${skill.name} (Max)` : `${skill.name} (${lvl}/${skill.max}) - ${cost} WC`;
        let color = skill.color;
        if (!unlocked) color = "lightgray";
        let label = `${cost} WC`
        if (!unlocked) label = `${skill.name} (Locked)`;
        if (maxed) label = `${skill.name} (Max)`;
        const button = new Button(skill.x, skill.y, 160, 65, "", color, 1);
        button.draw(ctx);

        ctx.fillStyle = "black";
        ctx.textBaseline = "top";
        ctx.textAlign = "left";
        ctx.font = "15px Arial";
        ctx.fillText(skill.name, skill.x + 10, skill.y + 10);
        ctx.font = "12px Arial";
        ctx.fillText(`Lvl ${lvl}/${skill.max}`, skill.x + 10, skill.y + 30);
        ctx.fillText(label, skill.x + 10, skill.y + 45);

        if (mouseX >= button.x && mouseX <= button.x + button.width && mouseY >= button.y && mouseY <= button.y + button.height) {
            hoveredSkill = skill;
        }
        if (justClicked && button.isPressed()) {
            if (!unlocked || maxed || warcoins <= cost) {
                playSound();
            } else {
                warcoins -= cost;
                skills[skill.id]++;
                applyClass(selectedClass);
            }
    }
}
ctx.fillStyle = isDarkMode ? "#2b2828" : "white";
ctx.textAlign = "center";
ctx.fillRect(150, 380, 500, 110);
ctx.strokeStyle = isDarkMode ? "white" : "#2b2828";
ctx.lineWidth = 2;
ctx.strokeRect(150, 380, 500, 110);
ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
ctx.font = "14px Arial";
if (hoveredSkill) {
    ctx.fillText(`${hoveredSkill.name} (Lv ${skills[hoveredSkill.id]}/${hoveredSkill.max})`, 400, 445);
    ctx.font = "12px Arial";
    ctx.fillText(hoveredSkill.desc, 400, 415);
} else {
    ctx.fillText("Hover over a skill to see details", 400, 430);
}
skillTreeBack.draw(ctx);
skillTreeReset.draw(ctx);
if (justClicked && skillTreeBack.isPressed()) {
    gameScreen = "modeSelect";
} else if (justClicked && skillTreeReset.isPressed()) {
    refundSkills();
}
ctx.restore();
}

function drawLoadout() {
    ctx.save();
    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Loadout Shop", canvas.width / 2, 50);
    const totalPages = Math.ceil(loadoutItems.length / loadoutPageCount);
    loadoutPage = Math.max(0, Math.min(loadoutPage, totalPages - 1));
    ctx.font = "16px Arial";
    ctx.fillText(`Page ${loadoutPage + 1} of ${totalPages}`, canvas.width / 2, 80);
    ctx.fillText(`War Coins: ${warcoins}`, canvas.width / 2, 20);
    // loadoutItems.forEach((item, index) => {
        let hoveredLoadoutItem = null;
        const pageItems = loadoutItems.slice(loadoutPage * loadoutPageCount, (loadoutPage + 1) * loadoutPageCount);
        pageItems.forEach((item, index) => {
        const owned = unlockedLoadouts.includes(item.name);
        const equipped = equippedGun === item.name || equippedMelee === item.name;
        const label = equipped ? `${item.name} (Equipped)` : owned ? item.name : `${item.name} (${item.cost} WC)`
        const color = equipped ? "green" : owned ? "lightgray" : "orange";

        const button = new Button((30 + (index % 3) * 185), (105 + Math.floor(index / 3) * 75), 175, 55, label, color, 0.5);
        button.draw(ctx);
        
        if (mouseX >= button.x && mouseX <= button.x + button.width && mouseY >= button.y && mouseY <= button.y + button.height) {
            hoveredLoadoutItem = item;
        }
        if (justClicked && button.isPressed()) {
            if (!owned){
                if (warcoins >= item.cost) {
                    warcoins -= item.cost;
                    unlockedLoadouts.push(item.name);
                } else {
                    playSound();
                    return;
                }
            
            }        
            // if (item.isMelee) equippedMelee = item.name;
            //     else equippedGun = item.name;
            //     applyLoadout();
            if (item.isMelee) equippedMelee = (equippedMelee === item.name) ? null : item.name;
            else equippedGun = (equippedGun === item.name) ? null : item.name;
            applyClass(selectedClass);
        }

 });

ctx.save();
ctx.fillStyle = isDarkMode ? "rgba(37, 37, 37, 0.85)" : "rgba(240, 240, 240, 0.85)";
ctx.fillRect(595, 105, 185, 355);
ctx.strokeStyle = isDarkMode ? "white" : "#2b2828";
ctx.lineWidth = 2;
ctx.strokeRect(595, 105, 185, 355);

if (!hoveredLoadoutItem) {
    ctx.fillStyle = isDarkMode ? "#aaa" : "#2b2828";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Hover over an item", 595 + 185 / 2, 105 + 355 / 2);
    ctx.fillText("to see details", 595 + 185 / 2, 105 + 355 / 2 + 25);
} else {

const name = hoveredLoadoutItem.name;
const gun = globalThis.Object.values(weapons).find(w => w.name === name);
const meleeWeapon = [katana, nodachi, dragonslayer, frostblade, spear, vampiredagger, chainsaw, warhammer, candycane].find(w => w.name === name);

ctx.fillStyle = isDarkMode ? "white" : "black";
ctx.font = "16px Arial";
ctx.fillText(name, 595 + 185 / 2, 120);

if (weaponImages[name] && weaponImages[name].complete && weaponImages[name].naturalWidth > 0) {
    const scale = Math.min((185 - 20) / weaponImages[name].naturalWidth, 80 / weaponImages[name].naturalHeight);
    const imgWidth = weaponImages[name].naturalWidth * scale;
    const imgHeight = weaponImages[name].naturalHeight * scale;
    ctx.drawImage(weaponImages[name], 595 + (185 - imgWidth) / 2, 140 + (80 - imgHeight) / 2, imgWidth, imgHeight);
 }

ctx.font = "14px Arial";
ctx.textAlign = "left";
const description = weaponDescriptions[name] || "";
const words = description.split(" ");
let line = "";
let descY = 235;
for (const word of words) {
    const testLine = line ? line + " " + word : word;
    if (ctx.measureText(testLine).width > 185 - 20 && line) {
        ctx.fillText(line, 595 + 10, descY);
        line = word;
        descY = descY + 16;
    } else {
        line = testLine;
    }
}
if (line) {
    ctx.fillText(line, 595 + 10, descY);
    descY = descY + 26;
}

ctx.font = "14px Arial";
if (gun) {
    ctx.fillText(`Damage: ${gun.damage}`, 595 + 10, descY);
    descY += 18;
    ctx.fillText(`Fire Rate: ${gun.fireRate}`, 595 + 10, descY);
    descY += 18;
    ctx.fillText(`Ammo: ${gun.maxammo}`, 595 + 10, descY);
    descY += 18;

    if (gun.projectileSpeed !== undefined) {
        ctx.fillText(`Speed: ${gun.projectileSpeed}`, 595 + 10, descY);
        descY += 18;
    }
    if (gun.bulletCount !== undefined) {
        ctx.fillText(`Bullets: ${gun.bulletCount}`, 595 + 10, descY);
    }
    
} else if (meleeWeapon) {
        ctx.fillText(`Damage: ${meleeWeapon.damage}`, 595 + 10, descY); descY += 18;
        ctx.fillText(`Range: ${meleeWeapon.range}`, 595 + 10, descY);
    }
}
ctx.restore();
loadoutBack.draw(ctx);
loadoutPrev.draw(ctx);
loadoutNext.draw(ctx);
if (justClicked && loadoutPrev.isPressed()) {
    loadoutPage = Math.max(0, loadoutPage - 1);
}
if (justClicked && loadoutNext.isPressed()) {
    loadoutPage = Math.min(loadoutPage + 1, totalPages - 1);
}
if (justClicked && loadoutBack.isPressed()) {
    gameScreen = "modeSelect";
}
ctx.restore();
}
function startMap(mapName) {
    selectedMap = mapName;
    gameScreen = "game";
    Map();
    const p = balls.find(ball => ball.isPlayer);
    if (p) {
        p.maxHealth = getMaxHealth();
        p.health = p.maxHealth;
        p.x = worldW / 2;
        p.y = worldH / 2;
        p.dx = 0;
        p.dy = 0;
}
if (coreMode) spawnCore();
if (gameMode === "wave") {startWave(1);
    money = skills.cash * 15 + (selectedClass === "default" ? 15: 0);
}
else if (gameMode === "endless") {
    money = skills.cash * 15 + (selectedClass === "default" ? 15 : 0);
    startEndlessWave(1);
}
}
function drawMapPreview(mapKey) {
    if (!mapKey){
        if (mapPreviewPlaceHolder.complete && mapPreviewPlaceHolder.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(mapPreviewPlaceHolder, 30, 150, 240, 180);
            ctx.strokeStyle = isDarkMode ? "white" : "black";
            ctx.lineWidth = 2;
            ctx.strokeRect(30, 150, 240, 180);
            ctx.restore();
        }
        return;
    }
    const img = mapPreviewImages[mapKey];
    if (!img || !img.complete || img.naturalWidth === 0) {
        if (mapPreviewPlaceHolder.complete && mapPreviewPlaceHolder.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(mapPreviewPlaceHolder, 30, 150, 240, 180);
            ctx.strokeStyle = isDarkMode ? "white" : "black";
            ctx.lineWidth = 2;
            ctx.strokeRect(30, 150, 240, 180);
            ctx.restore();
        }
        return;
    } else {
    ctx.save();
    ctx.drawImage(img, 30, 150, 240, 180);
    ctx.strokeStyle = isDarkMode ? "white" : "black";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 150, 240, 180);
    ctx.restore();
    }
}
function drawMapSelect() {
    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Select a Map", canvas.width / 2, 50);

    ctx.fillStyle = isDarkMode ? "white" : "#2b2828";
    ctx.font = "16px Arial";
    ctx.fillText("Map Preview", 150, 130);
    // for (const button of mapSelectButtons) {
    //     button.draw(ctx);
    // }
    const mapKeys = ["default", "map1", "map2", "map3", null, "InteractiveMap", "InteractiveMap2","SpawnerMap", "InteractiveMap3", "testMap101", "mapXmasp4"];
    let hoveredMap = null;
    for (let i = 0; i < mapSelectButtons.length; i++) {
        const b = mapSelectButtons[i];
        b.draw(ctx);
        if (mapKeys[i] && mouseX >= b.x && mouseX <= b.x + b.width && mouseY >= b.y && mouseY <= b.y + b.height) {
            hoveredMap = mapKeys[i];
        }
    }
    drawMapPreview(hoveredMap);
    if(justClicked){
        if (mapSelectButtons[0].isPressed()) {
            // selectedMap = "default";
            // gameScreen = "game";
            // Map();
            startMap("default");
        } 
        else if (mapSelectButtons[1].isPressed()) {
            startMap("map1");
        }
        else if (mapSelectButtons[2].isPressed()) {
            startMap("map2");
        }
        else if (mapSelectButtons[3].isPressed()) {
            startMap("map3");
        }
        else if (mapSelectButtons[4].isPressed()) {
            gameScreen = "mainMenu";
        }
        else if (mapSelectButtons[5].isPressed()) {
            startMap("InteractiveMap");
        }
        else if (mapSelectButtons[6].isPressed()) {
            startMap("InteractiveMap2");
        }
        else if (mapSelectButtons[7].isPressed()) {
            startMap("SpawnerMap");
        }else if (mapSelectButtons[8].isPressed()) {
            startMap("InteractiveMap3");
        }else if (mapSelectButtons[9].isPressed()) {
            startMap("testMap101");
        } else if (mapSelectButtons[10].isPressed()) {
            startMap("mapXmasp4");
        }
    }
}
class Object {
    constructor(type, x = null, y = null) {
        if (type === "heal") {
            this.x = Math.random() * (canvas.width - 20) + 10;
            this.y = Math.random() * (canvas.height - 20) + 10;
            this.width = 20;
            this.height = 20;
            this.radius = 10;
            this.size=1;
            this.color = "green";
            this.type = "heal";
            this.healAmount = 25;

            this.scale=3;
            this.startTime=performance.now();
            this.duration=1000;
        }
        if (type === "rock") {
            this.x = Math.random() * (canvas.width - 20) + 10;
            this.y = Math.random() * (canvas.height - 20) + 10;
            this.width = 20;
            this.height = 20;
            this.radius = 10;
            this.color = "gray";
            this.size = 1;
            this.type = "rock";
            this.healAmount = -25;

            this.scale=3;
            this.startTime=performance.now();
            this.duration=1000;
        }
        if (type === "speedboost") {
            this.x = Math.random() * (canvas.width - 20) + 10;
            this.y = Math.random() * (canvas.height - 20) + 10;
            this.width = 20;
            this.height = 20;
            this.radius = 10;
            this.size=1;
            this.color = "blue";
            this.type = "speedboost";
            this.healAmount = 0;
            this.speedAmount = .2;

            this.scale=3;
            this.startTime=performance.now();
            this.duration=1000;
            this.durationBoost=5000;
        }
        if (type === "mine") {
            this.x = Math.random() * (canvas.width - 20) + 10;
            this.y = Math.random() * (canvas.height - 20) + 10;
            this.width = 20;
            this.height = 20;
            this.radius = 10;
            this.size=1;
            this.color = "black";
            this.type = "mine";
            this.healAmount = 0;
            this.speedAmount = 0;
            this.explosive = true;
            this.explosionRadius = 90;
            this.explosionDamage = 50;

            this.scale=3;
            this.startTime=performance.now();
            this.duration=1000;
        }
        if (type === "ammo") {
            this.x = x !== null ? x : Math.random() * (canvas.width - 20) + 10;
            this.y = y !== null ? y : Math.random() * (canvas.height - 20) + 10;
            this.width = 20;
            this.height = 20;
            this.radius = 10;
            this.size = 1;
            this.color = "green";
            this.type = "ammo";
            this.healAmount = 0;
            this.ammoAmount = 10;
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 3;
            this.dx = Math.cos(angle) * speed;
            this.dy = Math.sin(angle) * speed;

            this.scale = .2;
            this.startTime = performance.now();
            this.duration = 1000;
        }
        if (type === "coin") {
            this.x = x !== null ? x : Math.random() * (canvas.width - 20) + 10;
            this.y = y !== null ? y : Math.random() * (canvas.height - 20) + 10;
            this.width = 20;
            this.height = 20;
            this.radius = 10;
            this.size = 1;
            this.color = "yellow";
            this.type = "coin";
            this.healAmount = 0;
            this.ammoAmount = 0;
            this.coinAmount = 1;
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 3;
            this.dx = Math.cos(angle) * speed;
            this.dy = Math.sin(angle) * speed;

            this.scale = .2;
            this.startTime = performance.now();
            this.duration = 1000;
        }
        if (type === "keycard") {
            this.x = x;
            this.y = y;
            this.width = 20;
            this.height = 20;
            this.radius = 10;
            this.size = 1;
            this.color = "cyan";
            this.type = "keycard";
            this.healAmount = 0;

            this.scale = 1;
            this.startTime = performance.now();
            this.duration = 1000;
        }
    }
    update(){
        const elapsed = performance.now() - this.startTime;
        const progress = Math.min(elapsed / this.duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        if (this.type === "ammo" || this.type ==="coin") {
            this.scale = 0.2 + eased * 0.8;
            this.x += this.dx * dt;
            this.y += this.dy * dt;
            this.dx *= Math.pow(0.9, dt);
            this.dy *= Math.pow(0.9, dt);
            this.x = Math.max(10, Math.min(worldW - 10 - this.width, this.x));
            this.y = Math.max(10, Math.min(worldH - 10 - this.height, this.y));
        } else {
            this.scale = 3 - eased * 2;
        }
        
        
        let r, g, b;

        if (this.type === "heal") {
            r = 0;
            g = 128;
            b = 0;
        } else if (this.type === "rock") {
            r = 128;
            g = 128;
            b = 128;
        } else if (this.type === "mine") {
            r = 0;
            g = 0;
            b = 0;
        } else if (this.type === "speedboost") {
            r = 0;
            g = 0;
            b = 255;
        } else if (this.type === "keycard") {
            r = 100;
            g = 100;
            b = 255;
        }
        if (this.type !== "ammo" && this.type !== "coin" && this.type !== "keycard") {
        this.color = `rgb(
            ${Math.round(r * eased)},
            ${Math.round(g * eased)},
            ${Math.round(b * eased)}
        )`;
        }
    }
     draw(ctx) {
        if (this.type !== "ammo" && this.type !== "coin" && this.type !== "keycard") {
        this.update();
        const width = this.width * this.scale;
        const height = this.height * this.scale;
        const x = this.x + (this.width - width) / 2;
        const y = this.y + (this.height - height) / 2;
        
        ctx.fillStyle = this.color;
        ctx.fillRect(x, y, width, height);
    }
    else if (this.type === "ammo" || this.type === "coin") {
        this.update();
        const width = this.width * this.scale;
        const height = this.height * this.scale;
        const x = this.x + (this.width - width) / 2;
        const y = this.y + (this.height - height) / 2;

        ctx.fillStyle = this.color;
        ctx.fillRect(x, y, width, height);
    }   
        else if (this.type === "keycard") {
            this.update();
            const width = this.width * this.scale;
            const height = this.height * this.scale;
            const x = this.x + (this.width - width) / 2;
            const y = this.y + (this.height - height) / 2;

            ctx.globalAlpha = 1;
            ctx.fillStyle = this.color;
            ctx.fillRect(x, y, width, height);
    }
}
}
class Gun {
    constructor(name, damage, fireRate, ammo, projectileSpeed = 5, bulletCount = 1, spread = 0, explosive=false, explosionRadius=90, explosionDamage=damage) {
        this.name = name;
        this.damage = damage;
        this.fireRate = fireRate;
        this.ammo = ammo;
        this.maxammo = ammo;
        this.projectileSpeed = projectileSpeed;
        this.bulletCount = bulletCount;
        this.spread = spread;
        this.explosive = explosive;
        this.explosionRadius = explosionRadius;
        this.explosionDamage = explosionDamage;
        this.offsetX = 0;
        this.offsetY = 0;  
        if (this.name==="Pistol"|| this.name === "Stun Gun" || this.name === "Desert Eagle" || this.name === "Uzi"||this.name===null){
            this.x=0;
            this.y=0;
            this.width=20;
            this.height=5;
            this.angle=0;
            this.lastShot=0;
            this.offsetX=10;
            this.offsetY=0;
        }
        if(this.name==="Shotgun" || this.name === "Double Barrel"){
            this.x=0;
            this.y=-10;
            this.width=60;
            this.height=10+20;
            this.angle=0;
            this.lastShot=0;
            this.offsetX=10;
            this.offsetY=0;
        }
        if(this.name==="Sniper"){
            this.x=0;
            this.y=-25;
            this.width=90;
            this.height=40;
            this.angle=0;
            this.lastShot=0;
            this.offsetX=0;
            this.offsetY=-10;
        }
        if(this.name==="Explosive Sniper" || this.name==="Railgun"){
            this.x=0;
            this.y=-25;
            this.width=90;
            this.height=40;
            this.angle=0;
            this.lastShot=0;
            this.offsetX=0;
            this.offsetY=-10;
        }
        if(this.name==="Dual Wield"){
            this.x = 0;
            this.y = 0;
            this.width = 20;
            this.height = 5;
            this.angle = 0;
            this.lastShot = 0;
            this.offsetX=0;
            this.offsetY=0;
        }
        if(this.name==="AK47" || this.name==="Minigun" || this.name==="Flamethrower" || this.name==="Grenade Launcher" || this.name === "Burst Rifle" || this.name === "Freeze Ray" || this.name === "Acid Gun" || this.name === "Laser Rifle" || this.name === "AA12" || this.name === "Snowball Launcher" || this.name === "Firework Gun"){
            this.x=0;
            this.y=-10;
            this.width=60;
            this.height=10+20;
            this.angle=0;
            this.lastShot=0;
            this.offsetX=10;
            this.offsetY=0;
        }
    }
    translate(dx, dy) {
        this.angle=Math.atan2(dy, dx)
    }
    canShoot(){
        return Date.now() - this.lastShot >= 1000 / this.fireRate && (this.ammo > 0 || this.ammo === Infinity);
    }
    shoot(player,targetX,targetY){
        if (!this.canShoot()) return [];

        this.lastShot = Date.now();
        if (player.isPlayer) careerStats.shots++;
        if (this.name === "Shotgun" || this.name === "AA12" || this.name === "Double Barrel") {
            playShootSound(shootSound3);
        } else if (this.name === "Sniper" || this.name === "Explosive Sniper" || this.name === "Railgun" || this.name === "Desert Eagle") {
            playShootSound(shootSound2);
        } else {
            playShootSound(shootSound);
        }
        if (this.ammo !== Infinity && !(player.isPlayer && gameMode === "sandbox" && sandboxInfiniteAmmo)) {
            this.ammo--;
        }

        const dx= targetX - player.x;
        const dy= targetY - player.y;
        const angle=Math.atan2(dy, dx);
        const projectiles = [];
        const cloaked = (player.isPlayer && Date.now() < (player.cloakUntil || 0)) ? 1.5 : 1;
        if (cloaked > 1) player.cloakUntil = 0;
        if (this.name === "Railgun") {
            const dmg = this.damage * (player.isPlayer ? (stats.damage / 10) * getScavMods().dmgDealt * cloaked: 1);
            fireRailgun(player, angle, dmg);
            return [];
        }
        if (this.name === "Laser Rifle") {
            const dmg = this.damage * (player.isPlayer ? (stats.damage / 10) * cloaked : 1);
            fireLaserRifle(player, angle, dmg);
            return [];
        }
        
        for(let i=0;i<this.bulletCount;i++){
            // const offset= this.name === "Flamethrower" ? (Math.random() - 0.5) * this.spread :this.bulletCount===1?0:(i/(this.bulletCount-1)-0.5)*this.spread;
            const offset = (this.bulletCount === 1 || this.name === "Flamethrower") ? (Math.random() - 0.5) * this.spread : (i / (this.bulletCount - 1) - 0.5) * this.spread;
            const projectileAngle=angle+offset;
            projectiles.push({
                x: player.x,
                y: player.y,
                dx: Math.cos(projectileAngle)*this.projectileSpeed,
                dy: Math.sin(projectileAngle)*this.projectileSpeed,
                color: this.name === "Flamethrower" ? "orangered" : this.name === "Freeze Ray" ? "deepskyblue" : this.name === "Acid Gun" ? "limegreen" : this.name === "Snowball Launcher" ? "white" : "yellow",
                radius: this.name === "Snowball Launcher" ? 8 : this.name === "Flamethrower" || this.name === "Freeze Ray" ? 7 : this.name === "Acid Gun" ? 7 : 5,
                life: this.name === "Flamethrower" || this.name === "Freeze Ray" ? 350 : this.name === "Grenade Launcher" ? 1000 : this.name === "Acid Gun" ? 450 : 3000,
                size: 1,
                isProjectile: true,
                createdAt: Date.now(),
                damage: this.damage * (player.isPlayer ? (stats.damage / 10) * cloaked : 1),
                pierce: this.name === "Desert Eagle" ? 1 : 0,

                isStun: this.name === "Stun Gun",
                isAcid: this.name === "Acid Gun",
                isFreeze: this.name === "Freeze Ray" || this.name === "Snowball Launcher",
                isFlame: this.name === "Flamethrower",
                hitSet: new Set(),
                isExplosive: this.explosive,
                explodeOnEnd: this.name === "Grenade Launcher",
                explosionRadius: this.explosionRadius,
                explosionDamage: this.explosionDamage * (player.isPlayer ? (stats.damage / 10) * cloaked : 1),
            })
        }
        if (this.name === "Firework Gun") {
            const p = projectiles[0];
            p.firework = true;
            p.explodeOnEnd = true;
            p.life = 500;
            p.radius = 7;
            const colors = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];
            p.color = colors[Math.floor(Math.random() * colors.length)];
        }

        return projectiles;
    }

    shootBurst(player, targetX, targetY, count = 3, interval = 75) {
        if (!this.canShoot()) return [];
        this.lastShot = Date.now();
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                if (this.ammo === 0 || player.isDead) return;
                const savedLast = this.lastShot;
                const savedRate = this.fireRate;
                this.lastShot = -Infinity;
                this.fireRate = Infinity;
                const shots = this.shoot(player, targetX, targetY);
                this.fireRate = savedRate;
                this.lastShot = savedLast;
                balls.push(...shots);
            }, i * interval);
        }
        return [];
    }
    
    
}

let railBeams = [];

function fireRailgun(player, angle, dmg) {
    const maxDist = 1000;
    let endX = player.x + Math.cos(angle) * maxDist;
    let endY = player.y + Math.sin(angle) * maxDist;
    const hitSet = new Set();

    for (let d = 10; d <= maxDist; d += 6) {
        const px = player.x + Math.cos(angle) * d;
        const py = player.y + Math.sin(angle) * d;

        if (px < 0 || px > worldW || py < 0 || py > worldH) {
            endX = px;
            endY = py;
            break;
    }
    if (wallsVisible){
        const wall = walls.find(w => w.solid && w.bulletBehavior !== "penetrate" && px >= w.x && px <= w.x + w.width && py >= w.y && py <= w.y + w.height);
        if (wall) {
            if (wall.isBarrel || wall.isGlass || wall.isAmmoCrate) {
                wall.hp -= dmg;
            }
            if (!wall.isGlass){
                endX = px;
                endY = py;
                break;
            }
        }
    }

    for (const enemy of balls) {
        if (!enemy.isEnemy || enemy.isDead || enemy.remove || hitSet.has(enemy)) continue;
        if (Math.hypot(enemy.x - px, enemy.y - py) <= enemy.radius * enemy.size) {
            hitSet.add(enemy);
            aggroScav(enemy);
            enemy.health -= dmg;
            enemy.color = "cyan";
            checkShieldBreak(enemy);
            if (enemy.health <= 0) {
                addCombo();
                enemy.isDead = true;
                enemy.transparency = 0.95;
                enemy.dx = 0;
                enemy.dy = 0;
                if (Math.random() < 0.3) {
                    objects.push(new Object("ammo", enemy.x, enemy.y));
                } else if (Math.random() > 0.5) {
                    objects.push(new Object("coin", enemy.x, enemy.y));
                }
                setTimeout(() => {
                    enemy.remove = true;
                    payBounty(enemy);
                    if (["wave", "tutorial", "endless", "story", "scav"].includes(gameMode) && !enemy.isRoamingScav) {
                        enemyCounter--;
                    }
                }, 800);
            } else {
                setTimeout(() => {
                    if (!enemy.isDead) {
                        enemy.color = baseColorOf(enemy);
                    }
                }, 200);
            }
        }
    }
}
railBeams.push({
    x1: player.x,
    y1: player.y,
    x2: endX,
    y2: endY,
    createdAt: Date.now(),
    duration: 250
});
}

function fireLaserRifle(player, angle, dmg, color = "magenta", duration = 250, width = 4, maxDist = 550) {
    // const maxDist = 550;
    let endX = player.x + Math.cos(angle) * maxDist;
    let endY = player.y + Math.sin(angle) * maxDist;

    for (let d = 10; d <= maxDist; d += 6) {
        const px = player.x + Math.cos(angle) * d;
        const py = player.y + Math.sin(angle) * d;
        if (px < 0 || px > worldW || py < 0 || py > worldH) {
            endX = px;
            endY = py;
            break;
        }
        if (wallsVisible){
            const wall = walls.find(w => w.solid && w.bulletBehavior !== "penetrate" && px >= w.x && px <= w.x + w.width && py >= w.y && py <= w.y + w.height);
            if (wall) {
                if (wall.hp !== undefined) {
                    wall.hp -= dmg;
                }
                if (!wall.isGlass) {
                    endX = px;
                    endY = py;
                    break;
                }
            }
        }
        if (dmg > 0) {
        const enemy = balls.find(enemy => enemy.isEnemy && !enemy.isDead && !enemy.remove && Math.hypot(enemy.x - px, enemy.y - py) <= enemy.radius * enemy.size);
        if (enemy) {
            aggroScav(enemy);
            enemy.health -= dmg;
            enemy.color = "magenta";
            checkShieldBreak(enemy);
            if (enemy.health <= 0) {
                addCombo();
                enemy.isDead = true;
                enemy.transparency = 0.95;
                enemy.dx = 0;
                enemy.dy = 0;
                if (Math.random() <0.3){
                    objects.push(new Object("ammo", enemy.x, enemy.y));
                } else if (Math.random() > 0.5){
                    objects.push(new Object("coin", enemy.x, enemy.y));
                }
                setTimeout(() => {
                    if (!enemy.remove) {
                        enemy.remove = true;
                        payBounty(enemy);
                        if (gameMode === "wave" || gameMode === "tutorial" || gameMode === "endless"|| gameMode === "story" || gameMode === "scav" && !enemy.isRoamingScav) {
                            enemyCounter--;
                        }
                        
                    }
                }, 800);
            } else {
                setTimeout(() => {
                    if (!enemy.isDead) {
                        enemy.color = baseColorOf(enemy);
                    }
                }, 200);
            }
            endX = px;
            endY = py;
            break;
        }
            
        }
    }
    if (dmg === 0) {
        railBeams = railBeams.filter(beam => beam.owner !== "player");
    }
    railBeams.push({
        x1: player.x,
        y1: player.y,
        x2: endX,
        y2: endY,
        createdAt: Date.now(),
        duration,
        color,
        width,
        owner: dmg === 0 ? "player" : null
    });
}

function drawRailBeams(){
    const now = Date.now();
    for (const beam of railBeams) {
        const progress = Math.min((now - beam.createdAt) / beam.duration, 1);
        ctx.save();
        ctx.globalAlpha = 1 - progress;
        ctx.strokeStyle = beam.color ||"cyan";
        ctx.lineWidth = (beam.width || 8) * (1 - progress);
        ctx.beginPath();
        ctx.moveTo(beam.x1, beam.y1);
        ctx.lineTo(beam.x2, beam.y2);
        ctx.stroke();
        ctx.restore();
    }
    railBeams = railBeams.filter(beam => now - beam.createdAt < beam.duration);
}
let soundEnabled = true;

const shootSound = new Audio("assets/shot2.mp3");
const shootSound2 = new Audio("assets/snipershot.mp3");
const shootSound3 = new Audio("assets/shotgunshot.mp3");
let masterVolume = 1;
shootSound.volume = 0.15;
shootSound2.volume = 0.15;
shootSound3.volume = 0.15;
const sliceSound = new Audio("assets/swing.mp3");
sliceSound.volume = 0.35;
function playShootSound(sound){
    if (!soundEnabled) return;
    const s = sound.cloneNode();
    s.volume = sound.volume*masterVolume;
    s.play().catch(() => {});
}
function playSliceSound(){
    if (!soundEnabled) return;
    const s = sliceSound.cloneNode();
    s.volume = sliceSound.volume*masterVolume;
    s.play().catch(() => {});
}
function playSound() {
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const gain= audio.createGain();

    oscillator.type = 'square';
    oscillator.frequency.value=100;
    gain.gain.value=0.1*masterVolume;
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.1);
}
let parryText = null;
class melee {
    constructor(name, damage, range) {
        this.name = name;
        this.damage = damage;
        this.range = range;
        this.swinging = false;
        this.swingStart=0;
        this.swingDuration=300;
        this.hitEnemies= new Set();
    }

    swing(charge = 0){
        if (this.swinging) return;
        this.swinging=true;
        this.swingStart=Date.now();
        this.charge = charge;
        this.hitEnemies.clear();
        this.shockwaveDone = false;
        careerStats.melee++;
        if (gameMode === "tutorial" && tutorialStep === 6) {
            tutorialMelee++;
        }
    }

    draw(ctx, player, mouseX, mouseY) {
        if (!this.swinging) return;
        
        const elapsed = Date.now() - this.swingStart;
        const progress = Math.min(elapsed / this.swingDuration, 1);

        const aimAngle = Math.atan2(mouseY - player.y, mouseX - player.x);

        const swingAngle = aimAngle + (Math.PI / 4) * (1 - progress);
        const image = weaponImages[this.name];
        var Slayer=0;
        ctx.save();
        ctx.translate(player.x, player.y);
        if (this.name === "Spear"){
            const thrust = Math.sin(progress * Math.PI) * (25 + (this.charge || 0 ) * 25);
            ctx.rotate(aimAngle);
            if (image.complete && image.naturalWidth > 0) {
                ctx.drawImage(image, thrust, -20, this.range, 40);
            }
        } else if (this.name === "Chainsaw") {
            const shakeX = (Math.random() - 0.5) * 4;
            const shakeY = (Math.random() - 0.5) * 4;
            ctx.rotate(aimAngle);
            if (image.complete && image.naturalWidth > 0) {
                ctx.drawImage(image, shakeX, shakeY - 20, this.range, 40);
            }
        } else {
            ctx.rotate(swingAngle);
        }
        
        if (this.name !== "Spear" && this.name !== "Chainsaw"&& image.complete && image.naturalWidth > 0) {
            if(this.name==="Dragon Slayer"){
                Slayer=40;
            }
            ctx.drawImage(image, 0, -50-(Slayer/2), this.range, 40+Slayer);
        }
        ctx.restore();
        if(progress<0.1){
            playSliceSound();
        }

        if(progress>=1){
            this.swinging=false;
        }
    }

    update(player, mouseX, mouseY) {
        if (!this.swinging) return;
        const bladeLength = this.range;

        const elapsed = Date.now() - this.swingStart;
        const progress = Math.min(elapsed / this.swingDuration, 1);
        for (const enemy of balls) {
                if (!enemy.isEnemy || enemy.isDead || enemy.remove || this.hitEnemies.has(enemy)){
                    continue;
                }
                const dx = enemy.x - balls[0].x;
                const dy = enemy.y - balls[0].y;
                
                const aimAngle = Math.atan2(mouseY - balls[0].y, mouseX - balls[0].x);

                const localX= dx*Math.cos(-aimAngle)-dy*Math.sin(-aimAngle);
                const localY= dx*Math.sin(-aimAngle)+dy*Math.cos(-aimAngle);

                const closestX= Math.max(0, Math.min(localX, bladeLength));
                const closestY = Math.max(-50, Math.min(localY, -10));  
                const distanceSq= (localX-closestX)*(localX-closestX)+(localY-closestY)*(localY-closestY);

                if (distanceSq <= enemy.radius * enemy.size * enemy.radius * enemy.size) {                    
                    this.hitEnemies.add(enemy);
                    const meleeMult = ((gameMode === "wave" || gameMode === "endless") && modifiers.meleeOnly) ? 1.5 : 1;
                    const shieldMult = (enemy.shielded && (this.name === "War Hammer" || this.name === "Dragon Slayer")) ? 2 : 1;
                    enemy.health -= this.damage * (player.isPlayer ? (stats.damage / 10) : 1) * meleeMult * shieldMult * (this.name === "Spear" ? 1 + (this.charge || 0) * 0.75 * getScavMods().dmgDealt : 1);
                    enemy.color = enemy.weapon === "Medic" ? "lightgreen" : "lightcoral";
                    if (this.name === "Frost Blade") enemy.freezeUntil = Date.now() + 2500;
                    if (this.name === "Candy Cane") {
                        const dist = Math.hypot(dx, dy) || 1;
                        enemy.dx = -(dx / dist) * 9;
                        enemy.dy = -(dy / dist) * 9;
                        enemy.knockbackUntil = Date.now() + 250;
                        player.hookInvulUntil = Date.now() + 450;
                        if (Date.now() >= (enemy.stunCooldownUntil || 0)) {
                            const stunMs = enemy.size >= 1.5 ? 200 : 400;
                            enemy.stunCooldownUntil = Date.now() + 3000;
                            setTimeout(() => {
                                if (!enemy.isDead && !enemy.remove) {
                                    enemy.stunUntil = Date.now() + stunMs;
                                }
                            }, 250)
                            
                        }
                    }
                    if (this.name === "War Hammer") {
                        const dist = Math.hypot(dx, dy) || 1;
                        enemy.dx = (dx / dist) * 10;
                        enemy.dy = (dy / dist) * 10;
                        enemy.knockbackUntil = Date.now() + 300;
                        if (!this.shockwaveDone) {
                            this.shockwaveDone = true;
                            createExplosion(enemy.x, enemy.y, 85, 25 * (stats.damage / 10), false);
                            explosions[explosions.length - 1].color = "rgb(120, 120, 120)";
                        }
                    
                    }
                    checkShieldBreak(enemy);
                    if(enemy.health <= 0){
                        if (this.name === "Vampire Dagger" && player && !player.isDead){
                            player.health = Math.min(player.maxHealth, player.health + 8);
                        }
                        addCombo();
                        enemy.isDead = true;
                        enemy.transparency = 0.95;
                        enemy.dx=0;
                        enemy.dy=0;
                        if (Math.random() <0.3){
                            objects.push(new Object("ammo", enemy.x, enemy.y));
                        } else if (Math.random() > 0.5){
                            objects.push(new Object("coin", enemy.x, enemy.y));
                        }
                        setTimeout(() => {
                            enemy.remove = true;
                            payBounty(enemy);
                            if(gameMode==="wave"||gameMode==="tutorial"||gameMode==="endless"||gameMode==="story"||gameMode==="scav"&& !enemy.isRoamingScav){
                                enemyCounter--;
                            }
                        }, 1000);
                    }
                    else {
                        setTimeout(() => {
                            if (!enemy.isDead) {
                                enemy.color = baseColorOf(enemy);
                            }
                        }, 200);
                    }
                }
                
            }
            if (this.name !== "Chainsaw" && elapsed <= 120) {
                const parryAngle = Math.atan2(mouseY - player.y, mouseX - player.x);
                for (const proj of balls) {
                    if (!proj.isProjectile || !proj.isEnemyBullet || proj.remove || proj.parried) continue;
                    if (Math.hypot(proj.x - player.x, proj.y - player.y) > Math.min(this.range, 65) + proj.radius) continue;
                    const speed = Math.hypot(proj.dx, proj.dy) * 2;
                    proj.dx = Math.cos(parryAngle) * speed;
                    proj.dy = Math.sin(parryAngle) * speed;
                    proj.isEnemyBullet = false;
                    proj.parried = true;
                    proj.color = "gold";
                    proj.damage = (proj.damage || 10) * 3;
                    proj.createdAt = Date.now();
                    proj.owner = player;
                    player.invulnerableUntil = Math.max(player.invulnerableUntil || 0, Date.now() + 200);
                    parryText = { x: player.x, y: player.y - 35, until: Date.now() + 500};
                }
            }
            for (const wall of walls) {
                if (wall.hp !== undefined && wall.solid && !this.hitEnemies.has(wall)) {
                    const dist = Math.hypot(wall.x + wall.width / 2 - player.x, wall.y + wall.height / 2 - player.y);
                    if (dist <= this.range + Math.max(wall.width, wall.height) / 2) {
                        this.hitEnemies.add(wall);
                        wall.hp -= this.damage * (player.isPlayer ? (stats.damage / 10) : 1) * (this.name === "Spear" ? 1 + (this.charge || 0) * 0.75 * getScavMods().dmgDealt : 1);
                    }
                }
            }
            if (progress >= 1) {
                    this.swinging = false;
                }

        }
    }
function enemyMelee(enemy){
    const enemyMeleeWeapons = {
        "Katana": 55,
        "Nodachi": 95,
        "Dragon Slayer": 140
    };
    const range = enemyMeleeWeapons[enemy.weapon];
    if (!range|| !enemy.isEnemy || enemy.isDead || enemy.remove) {
        return;
    }
    const player = balls.find(ball => ball.isPlayer);
    if (!player || player.isDead || player.remove) {
        return;
    }
    const now = Date.now();
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (!enemy.meleeSwinging && distance <= range) {
        enemy.meleeSwinging = true;
        enemy.meleeStart = now;
        enemy.hitPlayer = false;
        playSliceSound();
    }
    if (enemy.swinging) {
        if (!enemy.hitPlayer && distance <= range && !enemy.hitPlayer && progress >= 0.2) {
            enemy.hitPlayer = true;
            if (!isInvulnerable(player)) {
                player.health = Math.max(0, player.health - enemy.damage * getScavMods().dmgTaken);
                player.color = "lightblue";
                setTimeout(() => {
                    if (!player.isDead) player.color = "blue";
                }, 200);

                if (player.health <= 0) {
                    combo = 0;
                    player.isDead = true;
                    player.transparency = 0.95;
                    setTimeout(() => {
                        player.isDead = false;
                        player.health = player.maxHealth;
                        player.x = worldW / 2;
                        player.y = worldH / 2;
                        player.dx = 0;
                        player.dy = 0;
                        player.color = "blue";
                        player.invulnerableUntil = Date.now() + spawnProtectionMs;
                    }, 2000);
                }
            }
        }
        if (progress >= 1) {
            enemy.meleeSwinging = false;
            enemy.nextSwing = now + (enemy.weapon === "Dragon Slayer" ? 1100 : 600);
        }
    }
}
function mutantSlam(enemy){
    if (!enemy.isEnemy || enemy.isDead || enemy.remove || enemy.weapon !== "Mutant" && enemy.weapon !== "Outpost Commander" && enemy.weapon !== "Grinch") {
        return;
    }
    const player = balls.find(ball => ball.isPlayer);
    if (!player || player.isDead || player.remove) {
        return;
    }
    const now = Date.now();
    const distance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    if (!enemy.slamStart){
        if (distance <= 200 && now >= (enemy.nextSlam || 0)) {
            enemy.slamStart = now;
            enemy.following = false;
            enemy.dx = 0;
            enemy.dy = 0;
        }
        return;
    }
    const damage = 500;
    if (now - enemy.slamStart >= 1000 && !enemy.slamExecuted) {
        explosions.push({ x: enemy.x, y: enemy.y, radius: 200, damage: 50, createdAt: Date.now(), duration: 250 , color: "rgb(48, 46, 44)"});
        if (distance <= 200 && !isInvulnerable(player)) {
            player.health -= damage * 0.1 * getScavMods().dmgTaken;
        player.health = Math.max(0, player.health);

        if (player.health <= 0) {
            player.isDead = true;
            player.transparency = 0.95;

            setTimeout(() => {
                player.isDead = false;
                player.invulnerableUntil = Date.now() + spawnProtectionMs;
                player.health = getMaxHealth();
                player.x= worldW / 2;
                player.y= worldH / 2;
                player.dx=0;
                player.dy=0;
            }, 2000);
    }
        }
        enemy.slamStart = 0;
        enemy.following = true;
        enemy.nextSlam = now + 3000;
    }
}
function drawMutantIndicator(enemy){
    for (const enemy of balls) {
        if (enemy.weapon !=="Mutant" && enemy.weapon !== "Outpost Commander" && enemy.weapon !== "Grinch" || !enemy.slamStart || enemy.isDead) continue;
        const progress = Math.min((Date.now() - enemy.slamStart) / 1000, 1);
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = "rgb(78, 82, 85)";
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, 200 * progress, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}
 function drawEnemyWeapon(enemy){
        if (!enemy.isEnemy || enemy.isDead || enemy.remove || !enemy.weapon) {
            return;
        }

        const weaponImage = weaponImages[enemy.gunName];

        if(!weaponImage || !weaponImage.complete || weaponImage.naturalWidth === 0){
            return;
        }
        const player = enemy.target || balls.find(ball => ball.isPlayer);
        if (!player) return;
        ctx.save();
        ctx.translate(enemy.x, enemy.y);
        // if (player.isDead) enemy.swingStart = 0;
        // else if (["Katana", "Nodachi", "Dragon Slayer"].includes(enemy.weapon)) {
        //     if (!enemy.swingStart && Math.hypot(player.x - enemy.x, player.y - enemy.y) <= 100) {
        //         enemy.swingStart = Date.now();
        //         playSliceSound();
        //     }
        //     if (enemy.swingStart) {
        //         const progress = (Date.now() - enemy.swingStart) / 300;
        //         if (progress < 1) ctx.rotate((Math.PI / 3) * (1 - progress * 2));
        //         else if (progress > 2) enemy.swingStart = 0;
        //     }
        // }
        // ctx.rotate(Math.atan2(player.y - enemy.y, player.x - enemy.x));
        ctx.rotate(enemy.aimAngle ?? Math.atan2(player.y - enemy.y, player.x - enemy.x));
        if (player.isDead) enemy.swingProgress = 0;
        else if (["Katana", "Nodachi", "Dragon Slayer"].includes(enemy.weapon)) {
            if (!enemy.swingProgress && Math.hypot(player.x - enemy.x, player.y - enemy.y) <= 100) {
                enemy.swingProgress = 0.01;
                playSliceSound();
            }
            if (enemy.swingProgress) {
                enemy.swingProgress += (Date.now() < sandevistanUntil ? 0.003 : 0.055) * dt;
                if (enemy.swingProgress < 1) {
                    ctx.rotate((Math.PI / 3) * (1 - enemy.swingProgress * 2));
                } else if (enemy.swingProgress > 2) {
                    enemy.swingProgress = 0;
                }
            }
        }
        const s = enemy.weapon === "Tank" ? enemy.size * 2 : 1;
        ctx.scale(s,s);
        if (enemy.weapon === "Tank") {
            const size = enemy.radius * 2;
            ctx.drawImage(weaponImage, -size / 2, -size /2, size, size);
        }
        else{
            ctx.drawImage(weaponImage,enemy.radius-25,-enemy.radius-25, 50, 50);
        }

        ctx.restore();
    }
    function drawAllyWeapon(ally){
        if (!ally.isAlly || ally.isDead || ally.remove || !ally.weapon) return;
            const img = weaponImages[ally.weapon];
            if(!img || !img.complete || img.naturalWidth === 0){
                return;
            }
            const target = getNearestEnemy(ally) || balls.find(ball => ball.isPlayer);
            if(!target) return;
            ctx.save();
            ctx.translate(ally.x, ally.y);
            ctx.rotate(Math.atan2(target.y - ally.y, target.x - ally.x));
            ctx.drawImage(img,ally.radius-25,-ally.radius-25, 50, 50);
            ctx.restore();
        
    }
    function enemyShoot(enemy){
        if (!enemy.isEnemy || enemy.isDead || enemy.remove || !enemy.weapon) {
            return;
        }
        if (enemy.shootCooldown>0){
            return;
        }
        if (enemy.weapon === "Katana" || enemy.weapon === "Nodachi" || enemy.weapon === "Dragon Slayer") {
            return;
        }
        const player = enemy.target;
        if (!player || player.isDead || player.remove) {
            return;
        }
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        const baseGun = globalThis.Object.values(weapons).find(w => w.name === enemy.gunName);
        if (!baseGun) {
            return;
        }
        if (!enemy.gun) {
            enemy.gun = new Gun(
                baseGun.name, 
                // baseGun.damage, 
                baseGun.name === "Minigun" ? 6 : baseGun.damage,
                baseGun.fireRate, 
                Infinity,
                baseGun.projectileSpeed, 
                baseGun.bulletCount, 
                baseGun.spread,
                baseGun.explosive, 
                baseGun.explosionRadius, 
                baseGun.explosionDamage
            );
        }

        if (distance === 0) {
            return;
        }

        const gun = enemy.gun;
        if (!gun) {
            return;
        }

        // const projectiles = gun.shoot(enemy, player.x, player.y);
        const a = enemy.aimAngle ?? Math.atan2(player.y - enemy.y, player.x - enemy.x);
        const projectiles = gun.shoot(enemy, enemy.x + Math.cos(a) * 100, enemy.y + Math.sin(a) * 100);
        for (const projectile of projectiles) {
            projectile.isEnemyBullet = true;
            projectile.color="orange";
            projectile.owner = enemy;
        }
        balls.push(...projectiles);

        if (projectiles.length > 0) enemy.shootCooldown = enemy.shootDelay;
    }

const katana = new melee("Katana", 20, 50);
const nodachi = new melee("Nodachi", 40, 100);
nodachi.swingDuration = 400;
const dragonslayer = new melee("Dragon Slayer", 80, 150);
dragonslayer.swingDuration = 500;
const frostblade = new melee("Frost Blade", 30, 75);
frostblade.swingDuration = 400;
const spear = new melee("Spear", 30, 60);
const fist = new melee("Fist", 10, 35);
const vampiredagger = new melee("Vampire Dagger", 25, 40);
const chainsaw = new melee("Chainsaw", 8, 65);
chainsaw.swingDuration = 80;
const warhammer = new melee("War Hammer", 65, 85);
warhammer.swingDuration = 700;
const candycane = new melee("Candy Cane", 30, 80);
candycane.swingDuration = 400;
let currentMelee = katana;
let spearCharge = 0;
const spearMax = 1000;
const overheat = {
    Minigun: {
        heat: 0,
        locked: false,
        heatRate: 0.05,
        coolRate: 0.05
    },
    Chainsaw: {
        heat: 0,
        locked: false,
        heatRate: 0.1,
        coolRate: 0.08
    }
}
function updateOverheat(player, shootHeld, meleeHeld) {
    const firingMinigun = player && !player.isDead && currentWeapon.name === "Minigun" && shootHeld && !overheat.Minigun.locked && !((gameMode === "wave" || gameMode === "endless") && modifiers.meleeOnly);
    const sawing = player && !player.isDead && currentMelee.name === "Chainsaw" && meleeHeld && !overheat.Chainsaw.locked;

    for (const [name, state] of globalThis.Object.entries(overheat)) {
        const active = (name === "Minigun" && firingMinigun) || (name === "Chainsaw" && sawing);
        if (active) {
            state.heat = Math.min(100, state.heat + state.heatRate * dt);
            if (state.heat >= 100) state.locked = true;
        } else {
            state.heat = Math.max(0, state.heat - state.coolRate * dt);
            if (state.heat <= 0) state.locked = false;
        }
    }
}
function drawOverheatBar(player) {
    if (!player || player.isDead) return;
    const state = (currentMelee.name === "Chainsaw" && overheat.Chainsaw.heat > 0) ? overheat.Chainsaw : (currentWeapon.name === "Minigun" && overheat.Minigun.heat > 0) ? overheat.Minigun : null;
    if (!state) return;

    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.fillRect(player.x - 20, player.y - 40, 40, 5);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x - 20, player.y - 40, 40, 5);
    ctx.fillStyle = state.locked ? "red" : state.heat > 70 ? "orangered" : "orange";
    ctx.fillRect(player.x - 20, player.y - 40, (state.heat / 100) * 40, 5);
    if (state.locked) {
        ctx.fillStyle = "red";
        ctx.font = "bold 12px Arial";
        ctx.fillText("OVERHEATED", player.x - 30, player.y -45);
    }
    ctx.restore();
}

function createExplosion(x, y, radius, damage, hurtPlayer = true, enemyMult = 1, isFreeze = false) {
    explosions.push({ x, y, radius, damage, createdAt: Date.now(),duration: 250, color: isFreeze ? "white" : null});
    for (const wall of walls) {
        if (wall.hp === undefined) continue;
        const cx = Math.max(wall.x, Math.min(x, wall.x + wall.width));
        const cy = Math.max(wall.y, Math.min(y, wall.y + wall.height));
        if (Math.hypot(cx - x, cy - y) <= radius) {
            wall.hp -= damage;
        }
    }
    for (const enemy of balls) {
        if (!enemy.isEnemy || enemy.isDead || enemy.remove) {
            continue;
        }
        const dx = enemy.x - x;
        const dy = enemy.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance <= radius + enemy.radius * enemy.size) {
            aggroScav(enemy);
            const shieldMult = enemy.shielded ? 2 : 1;
            enemy.health -= damage * enemyMult * shieldMult;
            enemy.color = isFreeze ? "deepskyblue" : "orange";
            if (isFreeze) enemy.freezeUntil = Date.now() + 3000;
            checkShieldBreak(enemy);
            if (enemy.health <= 0) {
                addCombo();
                enemy.isDead = true;
                enemy.transparency = 0.95;
                enemy.dx = 0;
                enemy.dy = 0;
                if (Math.random() <0.3){
                    objects.push(new Object("ammo", enemy.x, enemy.y));
                } else if (Math.random() > 0.5){
                    objects.push(new Object("coin", enemy.x, enemy.y));
                }
                setTimeout(() => {
                    if (!enemy.remove) {
                        enemy.remove = true;
                        payBounty(enemy);
                        if (gameMode === "wave" || gameMode === "tutorial" || gameMode === "endless"|| gameMode === "story" || gameMode === "scav" && !enemy.isRoamingScav) {
                            enemyCounter--;
                        }
                        
                    }
                }, 800);
            } else {
                setTimeout(() => {
                    if (!enemy.isDead) {
                        enemy.color = baseColorOf(enemy);
                    }
                }, 200);
            }
        }
    }

    const player = balls.find(ball => ball.isPlayer);
    if (!hurtPlayer || !player || player.isDead || player.remove || storyPhase === "airstrike") {
        return;
    }
    if (!player || player.isDead || player.remove  || storyPhase === "airstrike") {
        return;
    }
    const dx = player.x - x;
    const dy = player.y - y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < radius + player.radius) {
        player.health -= damage * 0.1;
        player.health = Math.max(0, player.health);

        if (player.health <= 0) {
            player.isDead = true;
            player.transparency = 0.95;

            setTimeout(() => {
                player.isDead = false;
                player.invulnerableUntil = Date.now() + spawnProtectionMs;
                player.health = getMaxHealth();
                player.x= worldW / 2;
                player.y= worldH / 2;
                player.dx=0;
                player.dy=0;
            }, 2000);
    }
    }
}


const glassesImage = new Image();
glassesImage.src = "assets/glasses.png";



const bushImage = new Image();
bushImage.src = "assets/bush.png";



const treeImage = new Image();
treeImage.src = "assets/tree.png";

const wallImage = new Image();
wallImage.src = "assets/wall.png";

const bushes = [];
const trees = [];
const walls = [];
const floors = [];
const sandbags = [];
let wallsVisible = false;
let bossFightActive = false;

class Bush {
    constructor(x, y, width = 60, height = 60) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    draw(ctx) {
        if (bushImage.complete && bushImage.naturalWidth > 0) {
            ctx.drawImage(
                bushImage,
                this.x,
                this.y,
                this.width,
                this.height
            );
        }
    }
}
function drawTiled(ctx, image, x, y, width, height) {
    if (!image.complete || image.naturalWidth === 0) return;
    const tile = Math.min(100, width, height);
    const s = tile / 100;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = ctx.createPattern(image, "repeat");
    ctx.fillRect(0, 0, width / s, height / s);
    ctx.restore();
}

function addWall(img, x, y, width, height, bullets = "deflect") {
    walls.push(new Wall(x, y, width, height, {
        bulletBehavior: bullets, solid: true, image: img, tile: true
    }));
}
function addProp(img, x, y, w, h, bullets = "destroy", solid = true) {
    walls.push(new Wall(x, y, w, h, {
        bulletBehavior: bullets, solid: solid, image: img, tile: false, isProp: true
    }));
}
class Wall {
    constructor(x, y, width = 100, height = 20, options = {}) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.bulletBehavior = options.bulletBehavior || "deflect";
        this.solid = options.solid ?? true;
        this.bosswall = options.bosswall ?? false;
        this.image = options.image || wallImage;
        this.tile = options.tile ?? false;
        this.isProp = options.isProp ?? false;

        this.hinged = options.hinged ?? false;
        this.closed = {x, y, w:width, h:height};
        this.angle = 0;
        this.targetAngle = 0;
    }
    setOpen(open) {
        const closed = this.closed;
        this.targetAngle = open ? Math.PI / 2 : 0;
        this.x = open ? closed.x - closed.h : closed.x;
        this.y = closed.y;
        this.width = open ? closed.h : closed.w;
        this.height = open ? closed.w : closed.h;
    }
    draw(ctx) {
        if (this.isGlass) {
            ctx.save();
            ctx.fillStyle = "rgba(135, 206, 235, 0.5)";
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.strokeStyle = "rgba(135, 206, 235, 0.8)";
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
            ctx.restore();
            return;
        }
        if (this.image.complete && this.image.naturalWidth > 0) {
            if (this.hinged) {
                this.angle += (this.targetAngle - this.angle) * (1 - Math.pow(0.9, dt));
                ctx.save();
                ctx.translate(this.closed.x, this.closed.y);
                ctx.rotate(this.angle);
                ctx.drawImage(
                    this.image,
                    0,
                    0,
                    this.closed.w,
                    this.closed.h
                );
                ctx.restore();
                return;
            }
            // if (this.tile) drawTiled(ctx, this.image, this.x, this.y, this.width, this.height);
            // else {}
            // ctx.drawImage(
            //     this.image,
            //     this.x,
            //     this.y,
            //     this.width,
            //     this.height
            // );

            if (this.tile) {
                drawTiled(ctx, this.image, this.x, this.y, this.width, this.height);
            } else {
                ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            }
        }
        }
    }

function addDoor(x, y, width, height, locked = false) {
    const d = new Wall(x, y, width, height, { image: door, hinged: true });
    d.locked = locked;
    walls.push(d);
    const doorProp = (new interactable(x + width / 2 - 17, y + height / 2 - 17, "door", "Door", (prop) => {
        if (d.locked) {
            interactionMessage = "Locked!"
            return;
        }
        prop.active = !prop.active;
        d.setOpen(prop.active);
        prop.x = d.x + d.width / 2 - 17;
        prop.y = d.y + d.height / 2 - 17;
        interactionMessage = prop.active ? "Door Opened" : "Door Closed";
    }));
    d.prop = doorProp;
    interactables.push(doorProp);
    return d;
}
class Sandbag {
    constructor(x,y, width =80, height = 80) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    draw(ctx) {
        if (sandbagImage.complete && sandbagImage.naturalWidth > 0) {
            ctx.drawImage(
                sandbagImage,
                this.x,
                this.y,
                this.width,
                this.height
            );
        }
    }
}

function handleWallCollision() {
    for (let i=0; i<walls.length; i++) {
        if (walls[i].hp !== undefined && walls[i].hp <= 0) {
            const w = walls[i];
            walls.splice(i, 1);
            i--;
            if (w.isBarrel) {
                unlockAchievement("barrel_boom");
                createExplosion(w.x + w.width / 2, w.y + w.height / 2, 100, 50);
            }
            if (w.isAmmoCrate){
                const cx = w.x + w.width / 2;
                const cy = w.y + w.height / 2;
                objects.push(new Object("ammo", cx, cy));
                objects.push(new Object("ammo", cx, cy));
                objects.push(new Object("coin", cx, cy));
            }
        }
    }
    for (let i=balls.length-1; i>=0; i--) {
        const ball = balls[i];
        if (ball.isDead || ball.remove) {
            continue;
        }

            for (const wall of walls) {
            if (!wall.solid||wallsVisible===false||(bossFightActive && wall.bosswall)) {
                continue;
            }
            if (wall.isProp && !ball.isProjectile && ball.size >= 1.5) continue;
            if (wall.isBarricade && (ball.isPlayer || (ball.isProjectile && !ball.isEnemyBullet))) continue;
            const closestX = Math.max(wall.x, Math.min(ball.x, wall.x + wall.width));
            const closestY = Math.max(wall.y, Math.min(ball.y, wall.y + wall.height));
            let dx= ball.x - closestX;
            let dy= ball.y - closestY;
            const distanceSq = dx * dx + dy * dy;

            if (distanceSq >=ball.radius * ball.radius * ball.size * ball.size) continue;
            let nx,ny;
            const distance = Math.sqrt(distanceSq);
            if(distance>0.00001){
                nx= dx/distance;
                ny= dy/distance;
            } else {
                const sides = [
                    { x: wall.x, y: wall.y + wall.height / 2 },
                    { x: wall.x + wall.width, y: wall.y + wall.height / 2 },
                    { x: wall.x + wall.width / 2, y: wall.y },
                    { x: wall.x + wall.width / 2, y: wall.y + wall.height }
                ];
                let minDistSq = Infinity;
                let closestSide = null;
                for (const side of sides) {
                    const sideDx = ball.x - side.x;
                    const sideDy = ball.y - side.y;
                    const sideDistSq = sideDx * sideDx + sideDy * sideDy;
                    if (sideDistSq < minDistSq) {
                        minDistSq = sideDistSq;
                        closestSide = side;
                    }
                }
                if (closestSide) {
                    nx = closestSide.x - ball.x;
                    ny = closestSide.y - ball.y;

                    const sideDistance = Math.sqrt(nx * nx + ny * ny);

                    if (sideDistance > 0) {
                        nx = nx / sideDistance;
                        ny = ny / sideDistance;
                    }
                }


            }
            
            if (ball.isProjectile) {

                if(wall.bulletBehavior === "penetrate"){
                    continue;
                }
                if (wall.hp !== undefined && ball.isEnemyBullet || wall.isBarrel || wall.isGlass || wall.isAmmoCrate) {
                    wall.hp -= ball.damage;
                }
                if (wall.bulletBehavior === "destroy"){
                    ball.remove=true;
                    break;
                }
                if(wall.bulletBehavior === "deflect"){

                    const dot = (ball.dx * nx + ball.dy * ny);
                    if (dot < 0) {
                        ball.dx -= 2 * dot * nx;
                        ball.dy -= 2 * dot * ny;
                    }

                    else{
                        continue;
                    }
                } else{
                    const dot = (ball.dx * nx + ball.dy * ny);
                    if (dot < 0) {
                        ball.dx -= 2 * dot * nx;
                        ball.dy -= 2 * dot * ny;
                    }
                }
            }
            const penetrationDepth = ball.radius * ball.size - distance;

            ball.x += nx * penetrationDepth;
            ball.y += ny * penetrationDepth;

            if (!ball.isProjectile) {
                const dot = ball.dx * nx + ball.dy * ny;

                if (dot < 0) {
                    ball.dx -= dot * nx;
                    ball.dy -= dot * ny;
                }
            }
            }
        }
    }



class Tree {
    constructor(x, y, width = 60, height = 120) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    draw(ctx) {
        if (treeImage.complete && treeImage.naturalWidth > 0) {
            ctx.drawImage(
                treeImage,
                this.x,
                this.y,
                this.width,
                this.height
            );
        }
    }
}
class Floor {
    constructor(x, y, width = 100, height = 100, image = floorImage, rotate = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.image = image;
        this.rotate = rotate;
    }

    draw(ctx) {
        if (this.image.complete && floorImage.naturalWidth > 0) {
            if (this.rotate) {
                ctx.save();
                ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
                ctx.rotate(Math.PI / 2);
                ctx.drawImage(this.image, -this.height / 2, -this.width / 2, this.height, this.width);
                ctx.restore();
            } else{
            ctx.drawImage(
                this.image,
                this.x,
                this.y,
                this.width,
                this.height
            );
        }
        }
    }
}
function addBarrel(x, y){
    const b = new Wall(x, y, 30, 30, {bulletBehavior: "destroy", solid: true, image: barrelImage, tile: false});
    b.hp = 30;
    b.maxHp = 30;
    b.isBarrel = true;
    walls.push(b);
}
function addGlass(x, y, w, h){
    const g = new Wall(x, y, w, h, {bulletBehavior: "destroy", solid: true});
    g.hp = 1;
    g.maxHp = 1;
    g.isGlass = true;
    walls.push(g);
}   
function addAmmoCrate(x, y){
    const c = new Wall(x, y, 40, 40, {bulletBehavior: "destroy", solid: true, image: ammocrateImage, tile: false});
    c.hp = 25;
    c.maxHp = 25;
    c.isAmmoCrate = true;
    walls.push(c);
}
function addCocoa(x, y) {
    addProp(cocoastationImage, x, y, 70, 70);
    const cocoa = new interactable(x + 18, y + 18, "cocoa", "Cocoa", (prop) => {
        const player = balls.find(b => b.isPlayer);
        if (player.health >= player.maxHealth) {
            interactionMessage = "Health is full!";
            return;
        }
        player.health = Math.min(player.maxHealth, player.health + 50);
        prop.used = true;
        interactionMessage = "+50 HP Yummy";
    });
    cocoa.active = true;
    interactables.push(cocoa);
}
const bouncePads = [];
function addBouncePad(x, y, r=26, power = 14){
    bouncePads.push({x, y, radius: r, power});
}
function updateBouncePads(){
    for (const pad of bouncePads) {
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 0, 0.5)";
        ctx.beginPath();
        ctx.arc(pad.x, pad.y, pad.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        for (const ball of balls) {
            if (ball.isProjectile || ball.isDead || ball.remove) continue;
            const dx = ball.x - pad.x;
            const dy = ball.y - pad.y;
            const distance = Math.hypot(dx, dy);
            if (distance < pad.radius + ball.radius * ball.size) {
                const angle = distance > 0 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
                ball.dx = Math.cos(angle) * pad.power;
                ball.dy = Math.sin(angle) * pad.power;
                if (ball.isEnemy) ball.knockbackUntil = Date.now() + 300;
            }
        }
    }
}
const slowZones = [];
function addSlowZone(x, y, w, h, factor = 0.5, color = "rgba(139, 90, 43, 0.55)"){
    slowZones.push({x, y, width: w, height: h, factor, color});
}
function addSpeedPad(x, y, w, h, factor = 1.5, color = "rgba(0, 220, 255, 0.4)") {
    slowZones.push({x, y, width: w, height: h, factor, color});
}
const conveyors = [];
function addConveyor(x, y, w, h, dx = 1.5, dy = 0) {
    conveyors.push({x, y, width: w, height: h, dx, dy});
}
function updateConveyors(){
    const offset = (Date.now() / 25) % 20;
    for (const conveyor of conveyors) {
        ctx.save();
        ctx.fillStyle = conveyor.color || "rgba(200, 200, 200, 0.5)";
        ctx.fillRect(conveyor.x, conveyor.y, conveyor.width, conveyor.height);

        ctx.strokeStyle = "rgba(150, 150, 150, 0.8)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (Math.abs(conveyor.dx) > Math.abs(conveyor.dy)) {
            const dir = conveyor.dx > 0 ? 1 : -1;
            const shift = dir > 0 ? offset : 20 - offset;
            for (let i = 0; i < conveyor.width; i += 20){
                ctx.moveTo(conveyor.x + i + shift, conveyor.y);
                ctx.lineTo(conveyor.x + i + shift, conveyor.y + conveyor.height);
            }
        } else {
            const dir = conveyor.dy > 0 ? 1 : -1;
            const shift = dir > 0 ? offset : 20 - offset;
            for (let i = 0; i < conveyor.height; i += 20){
                ctx.moveTo(conveyor.x, conveyor.y + i + shift);
                ctx.lineTo(conveyor.x + conveyor.width, conveyor.y + i + shift);
            }
        }
        ctx.stroke();
        ctx.restore();

        for (const ball of balls) {
            if (ball.isProjectile || ball.isDead || ball.remove) continue;
            if (ball.x > conveyor.x && ball.x < conveyor.x + conveyor.width && ball.y > conveyor.y && ball.y < conveyor.y + conveyor.height) {
                ball.x += conveyor.dx * dt;
                ball.y += conveyor.dy * dt;
            }
        }
    }
}
const hazards = [];

function addAcidPool(x, y, w, h, dps = 0.25) {
    hazards.push({x, y, width: w, height: h, type: "acid", damage: dps, active: true});
}
function addLaser(x, y, w, h, blinkMs = 0) {
    const laser = {x, y, width: w, height: h, type: "laser", damage: 0.6, active: true, blinkMs};
    hazards.push(laser);
    return laser;
}
const acidTick = 75;
function addPlayerAcid(x, y, w, h, dmgTick = 4){
    hazards.push({x, y, width: w, height: h, type: "acid", damage: dmgTick, active: true, isPlayerAcid: true, expiresAt: Date.now() + 5000});
    const playerPools = hazards.filter(h => h.isPlayerAcid);
    if(playerPools.length > 15){
        hazards.splice(hazards.indexOf(playerPools[0]), 1);
    }
}
function addFirePool(x, y, w, h, dmgTick = 4) {
    hazards.push({x, y, width: w, height: h, type: "fire", damage: dmgTick, active: true, isPlayerAcid: true, isFire: true, expiresAt: Date.now() + 5000});
}
function updateHazards(player) {
    const now = Date.now();
    for (let i = hazards.length - 1; i >= 0; i--) {
        if (hazards[i].expiresAt && hazards[i].expiresAt < now) {
            hazards.splice(i, 1);
        }
    }
    for (const hazard of hazards) {
        if (hazard.blinkMs > 0) {
            hazard.active = Math.floor(now / hazard.blinkMs) % 2 === 0;
        }
        if (!hazard.active) continue;
    
    ctx.save();
    if (hazard.type === "acid") {
        ctx.fillStyle = "rgba(0, 255, 0, 0.5)";
        ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);
    } else if (hazard.type === "fire") {
        ctx.fillStyle = "rgba(255, 69, 0, 0.5)";
        ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);
    }
        else if (hazard.type === "laser") {
        ctx.fillStyle = hazard.active ? "rgba(255, 0, 0, 0.7)" : "rgba(255, 0, 0, 0.3)";
        ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);
    }
    ctx.restore();

    if (hazard.isPlayerAcid) {
        for (const enemy of balls) {
            if (!enemy.isEnemy || enemy.isDead || enemy.remove) continue;
            if (now < (enemy.acidTick || 0)) continue;
            const ex = Math.max(hazard.x, Math.min(enemy.x, hazard.x + hazard.width));
            const ey = Math.max(hazard.y, Math.min(enemy.y, hazard.y + hazard.height));
            const er = enemy.radius * enemy.size;
            if ((enemy.x - ex) ** 2 + (enemy.y - ey) ** 2 < er * er) {
                enemy.acidTick = now + acidTick;
                enemy.health = Math.max(0, enemy.health - hazard.damage);
                if (hazard.isFire) enemy.burnUntil = now + 2000;
                checkShieldBreak(enemy);
                if (enemy.health <= 0){
                    addCombo();
                    enemy.isDead = true;
                    enemy.transparency = 0.95;
                    enemy.dx=0;
                    enemy.dy=0;
                    setTimeout(() => {
                        if (!enemy.remove) {
                            enemy.remove = true;
                            payBounty(enemy);
                            if (["wave", "tutorial", "endless", "story", "scav"].includes(gameMode) && !enemy.isRoamingScav) {
                                enemyCounter--;
                            }
                        }
                    }, 800);
                }
            }
        
        }
        continue;
    }

    if (!player || player.isDead || player.remove) continue;
    const cx = Math.max(hazard.x, Math.min(player.x, hazard.x + hazard.width));
    const cy = Math.max(hazard.y, Math.min(player.y, hazard.y + hazard.height));
    const r = player.radius * player.size;
    if ((player.x - cx) ** 2 + (player.y - cy) ** 2 < r * r) {
        player.health = Math.max(0, player.health - hazard.damage * dt);
        if (player.health <= 0 && !player.isDead){
            combo=0;
            player.isDead = true;
            player.transparency = 0.95;
            setTimeout(() => {
                player.isDead = false;
                player.invulnerableUntil = Date.now() + spawnProtectionMs;
                player.health = getMaxHealth();
                player.x= worldW / 2;
                player.y= worldH / 2;
                player.dx=0;
                player.dy=0;
            }, 2000);
        }
    }
    }
}
function getSlowFactor(ball){
    for (const z of slowZones){
        if (ball.x >= z.x && ball.x <= z.x + z.width && ball.y >= z.y && ball.y <= z.y + z.height){
            return z.factor;
        }
    }
    return 1;
}

function addMedStation(x, y, healAmount = 50, cooldownMs = 15000) {
    const station = new interactable(x, y, "med station", "Med Station", (prop) => {
    const now = Date.now();
    if (prop.nextUse && now < prop.nextUse) {
        const sec = Math.ceil((prop.nextUse - now) / 1000);
        interactionMessage = `Med Station on cooldown: ${sec}s`;
        return;
    }
    const player = balls.find(ball => ball.isPlayer);
    if (player && !player.isDead && !player.remove) {
        if (player.health >= player.maxHealth) {
            interactionMessage = "Health is full!";
            return;
        }
    }
    player.health = Math.min(player.maxHealth, player.health + healAmount);
    prop.nextUse = now + cooldownMs;
    prop.active = false;
    interactionMessage = `Healed ${healAmount} HP!`;
    setTimeout(() => {
        prop.active = true;
    }, cooldownMs);
    });
    station.active = true;
    interactables.push(station);
    const stations = interactables.filter(p => p.type === "med station");
    if (stations.length >3){
        interactables.splice(interactables.indexOf(stations[0]), 1);
    }
    setTimeout(() => {
        const i = interactables.indexOf(station);
        if (i !== -1) interactables.splice(i, 1);
    }, 120000);
}
function Map() {
    bushes.length = 0;
    trees.length = 0;
    walls.length = 0;
    floors.length = 0;
    slowZones.length = 0;
    hazards.length = 0;
    sandbags.length = 0;
    interactables.length = 0;
    conveyors.length = 0;
    bouncePads.length = 0;
    worldW = canvas.width;
    worldH = canvas.height;
    carriedItem = null;
    BackgroundImage = new Image();
    bossFightActive = false;
    if (selectedMap === "default") {
        bushes.push(new Bush(150, 200));
        bushes.push(new Bush(400, 300));
        bushes.push(new Bush(600, 150));

        trees.push(new Tree(500, 450));

        walls.push(new Wall(700,500, 200,20, { bulletBehavior: "deflect", solid: true }));

        walls.push(new Wall(0,500, 200,20, { bulletBehavior: "destroy", solid: true }));

        walls.push(new Wall(700, 100, 10, 200, { bulletBehavior: "penetrate", solid: true }));
}
    if (selectedMap === "map1") {
        wallsVisible = true;
        walls.push(new Wall(0,500, 200,20, { bulletBehavior: "destroy", solid: true }));
        walls.push(new Wall(0,300, 20,200, { bulletBehavior: "destroy", solid: true }));
        walls.push(new Wall(0,300, 200,20, { bulletBehavior: "destroy", solid: true }));
        walls.push(new Wall(200,300, 20,50, { bulletBehavior: "destroy", solid: true }));
        walls.push(new Wall(200,470, 20,50, { bulletBehavior: "destroy", solid: true }));
        walls.push(new Wall(450,350, 20,150, { bulletBehavior: "deflect", solid: true }));
        walls.push(new Wall(550,550, 200,20, { bulletBehavior: "deflect", solid: true }));
        walls.push(new Wall(550,200, 20,100, { bulletBehavior: "deflect", solid: true}));
        walls.push(new Wall(550,300, 200,20, { bulletBehavior: "deflect", solid: true}));
        walls.push(new Wall(200,125, 20,75, { bulletBehavior: "deflect", solid: true}));
        trees.push(new Tree(550, 325));
        bushes.push(new Bush(250,300));
        bushes.push(new Bush(250,470));
    }
    if (selectedMap === "map2") {
        wallsVisible = true;
        BackgroundImage.src = "assets/map2.png";
        walls.push(new Wall(300,500, 75,20, { bulletBehavior: "destroy", solid: true, bosswall: true}));
        walls.push(new Wall(450,500, 75,20, { bulletBehavior: "destroy", solid: true, bosswall: true}));
        walls.push(new Wall(300,300, 20,200, { bulletBehavior: "destroy", solid: true }));
        walls.push(new Wall(500,300, 20,200, { bulletBehavior: "destroy", solid: true }));
        floors.push(new Floor(300, 300, 220, 200));
        floors.push(new Floor(355, 250, 100, 50));
        walls.push(new Wall(300,300, 75,20, { bulletBehavior: "destroy", solid: true, bosswall: true}));
        walls.push(new Wall(450,300, 75,20, { bulletBehavior: "destroy", solid: true, bosswall: true}));
        walls.push(new Wall(355,250, 20,50, { bulletBehavior: "destroy", solid: true, bosswall: true}));
        walls.push(new Wall(450,250, 20,50, { bulletBehavior: "destroy", solid: true, bosswall: true}));
        walls.push(new Wall(375,250, 75,20, { bulletBehavior: "destroy", solid: true, bosswall: true}));
        for (let i = 0; i < 5; i++) {
            for (let j = 0; j < 5; j++) {
                trees.push(new Tree(0 + i * 120 + Math.random() * 200, 0 + j * 120+ Math.random() * 200));
                bushes.push(new Bush(0 + i * 120 + Math.random() * 200, 0 + j * 120+ Math.random() * 200));
            }
        }
    }
    if (selectedMap === "map3") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, canvas.width, canvas.height, sandFloorImage));
        floors.push(new Floor(200, 150, 400, 300, floorImage));
        sandbags.push(new Sandbag(360, 280, 80, 35));
        sandbags.push(new Sandbag(100, 250, 35, 80));
        sandbags.push(new Sandbag(665, 250, 35, 80));
        walls.push(new Wall(200, 150, 400, 20, { bulletBehavior: "deflect", solid: true, image: greenWallImage }));
        walls.push(new Wall(200, 150, 20, 300, { bulletBehavior: "deflect", solid: true, image: greenWallImage }));
        walls.push(new Wall(580, 150, 20, 300, { bulletBehavior: "deflect", solid: true, image: greenWallImage }));
        walls.push(new Wall(200, 450, 140, 20, { bulletBehavior: "deflect", solid: true, image: greenWallImage }));
        walls.push(new Wall(460, 450, 140, 20, { bulletBehavior: "deflect", solid: true, image: greenWallImage }));
        for (let i = 0; i < 5; i++) {
            objects.push(new Object("mine"));
            objects.push(new Object("rock"));
        }
    }
    if (selectedMap === "map4") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, canvas.width, canvas.height, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addProp(crate,650, 300, 50, 50);
        addWall(fence, 230, 120, 80, 20, "penetrate");
        addWall(fence, 490, 120, 80, 20, "penetrate");
        sandbags.push(new Sandbag(360, 280, 80, 35));
        sandbags.push(new Sandbag(100, 250, 35, 80));
        sandbags.push(new Sandbag(665, 250, 35, 80));
    }
    if (selectedMap === "map4p2") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, canvas.width, canvas.height, sandFloorImage));
        floors.push(new Floor(340, 300, 120, 300, road));
        addWall(concrete, 200, 0, 400, 300);
        addProp(door, 350, 200, 100, 100, "deflect");
        addWall(fence, 0, 200, 200, 20, "penetrate");
        addWall(fence, 600, 200, 200, 20, "penetrate");
        addProp(crate, 130, 420, 50, 50);
        addProp(crate, 620, 430, 50, 50);
        sandbags.push(new Sandbag(360, 280, 80, 35));
        sandbags.push(new Sandbag(100, 250, 35, 80));
        sandbags.push(new Sandbag(665, 250, 35, 80));

    }
    if (selectedMap === "map5") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 200, 150, 400, 20);
        addWall(concrete, 200, 150, 20, 300);
        addWall(concrete, 580, 150, 20, 300);
        addWall(concrete, 0, 450, 50, 20);
        addWall(concrete, 150, 450, 190, 20);
        addWall(concrete, 580, 450, 140, 20);
        addProp(crate, 235, 185, 50, 50);
        addProp(crate, 515, 185, 50, 50);
        addProp(crate, 235, 385, 50, 50);
        addProp(crate, 515, 385, 50, 50);
        addProp(crate, 60, 300, 50, 50);
        addProp(crate, 700, 250, 50, 50);
        addProp(server, 330, 175, 60, 60);
        addProp(server, 430, 175, 60, 60);
    }
    if (selectedMap === "map5u") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 190, 800, 20);
        addWall(concrete, 0, 390, 800, 20);
        addProp(crate, 320, 230, 50, 50);
        addProp(crate, 480, 320, 50, 50);
    }
    if (selectedMap === "map5p2") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 150, 100, 20, 140);
        addWall(concrete, 150, 360, 20, 140);
        addWall(concrete, 630, 100, 20, 140);
        addWall(concrete, 630, 360, 20, 140);
        addWall(fence, 150, 240, 20, 120, "penetrate");
        addWall(fence, 630, 240, 20, 120, "penetrate");
        addProp(server, 660, 120, 60, 60);
        addProp(server, 720, 120, 60, 60);
        addProp(server, 660, 410, 60, 60);
        addProp(server, 720, 410, 60, 60);
        addProp(crate, 250, 100, 50, 50);
        addProp(crate, 500, 100, 50, 50);
        addProp(crate, 250, 450, 50, 50);
        addProp(crate, 500, 450, 50, 50);
    }
    if (selectedMap === "map5p3") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));

        addWall(concrete, 150, 100, 500, 20);
        addWall(concrete, 150, 100, 20, 400);
        addWall(concrete, 630, 100, 20, 400);
        addWall(concrete, 150, 480, 200, 20);
        addWall(concrete, 450, 480, 200, 20);
        addWall(concrete, 480, 120, 20, 60);
        addWall(concrete, 500, 260, 130, 20);

        addProp(crate, 220, 180, 50, 50);
        addProp(crate, 300, 380, 50, 50);
        addProp(crate, 540, 380, 50, 50);
    }

    if (selectedMap === "map5p4") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));

        addWall(concrete, 150, 150, 500, 20);
        addWall(concrete, 150, 430, 500, 20);

        addProp(server, 250, 250, 60, 60);
        addProp(server, 500, 250, 60, 60);
    }

    if (selectedMap === "map5p5") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));

        addWall(concrete, 200, 100, 20, 400);
        addWall(concrete, 580, 100, 20, 400);

        addProp(crate, 300, 200, 50, 50);
        addProp(crate, 450, 350, 50, 50);
    }

    if (selectedMap === "map5p6") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));

        addWall(concrete, 380, 100, 40, 170);
        addWall(concrete, 380, 330, 40, 170);

        addProp(server, 250, 200, 60, 60);
        addProp(server, 500, 350, 60, 60);
    }
    if (selectedMap === "map6") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addWall(concrete, 150, 120, 100, 20);
        addWall(concrete, 150, 120, 20, 70);
        addWall(concrete, 550, 120, 100, 20);
        addWall(concrete, 630, 120, 20 ,70);
        addWall(concrete, 150, 420, 100, 20);
        addWall(concrete, 630, 420, 20 ,70);
        addProp(crate, 260, 300, 50, 50);
        addProp(crate, 490, 240, 50, 50);
        sandbags.push(new Sandbag(100, 250, 35, 80));
        sandbags.push(new Sandbag(665, 250, 35, 80));
    }
    if (selectedMap === "map6p2") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        addWall(concrete, 250, 80, 20, 180);
        addWall(concrete, 250, 340, 20, 180);
        addWall(concrete, 520, 160, 20, 280);
        addWall(fence, 270, 260, 80, 20, "penetrate");
        addProp(crate, 500, 100, 50, 50);
        addProp(crate, 380, 450, 50, 50);
        addProp(crate, 60, 500, 50, 50);
        sandbags.push(new Sandbag(120, 150, 35, 80));
    }
    if (selectedMap === "map6p3") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        addWall(concrete, 200, 0, 20, 400);
        addWall(concrete, 580, 0, 20, 400);
        addWall(concrete, 200, 480, 120, 20);
        addWall(concrete, 580, 480, 120, 20);
        addProp(crate, 320, 250, 50, 50);
        addProp(crate, 440, 150, 50, 50);
        addProp(crate, 360, 400, 50, 50);
    }
    if (selectedMap === "map6p4") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        addWall(concrete, 250, 40, 300, 150);
        addProp(door, 350, 190, 100, 40, "deflect");
        addWall(fence, 0, 300 , 200, 20, "penetrate");
        addProp(crate, 560, 380, 50, 50);
        addProp(crate, 720, 400, 50, 50);
        addProp(crate, 120, 450, 50, 50);
        sandbags.push(new Sandbag(300, 400, 80, 35));
    }
    if (selectedMap === "map7"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 120, 0, 20, 300);
        addWall(concrete, 660, 0, 20, 300);
        addWall(concrete, 280, 250, 20, 150);
        addWall(concrete, 500, 250, 20, 150);
        addProp(crate, 380, 330, 50, 50);
        addProp(crate, 200, 420, 50, 50);
        addProp(crate, 560, 420, 50, 50);
    }
    if (selectedMap === "map7p2"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addProp(server, 150, 180, 60, 60);
        addProp(server, 210, 180, 60, 60);
        addProp(server, 530, 180, 60, 60);
        addProp(server, 590, 180, 60, 60);
        addProp(server, 150, 340, 60, 60);
        addProp(server, 210, 340, 60, 60);
        addProp(server, 530, 340, 60, 60);
        addProp(server, 590, 340, 60, 60);
        addWall(concrete, 370, 220, 60, 20);
        addWall(concrete, 370, 360, 60, 20);
    }
    if (selectedMap === "map7p3"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 140, 350, 20);
        addProp(door, 350, 130, 100, 40, "deflect");
        addWall(concrete, 450, 140, 350, 20);
        addProp(crate, 200, 200, 50, 50);
        addProp(crate, 550, 200, 50, 50);
        addProp(crate, 200, 400, 50, 50);
        addProp(crate, 550, 400, 50, 50);
    }
    if (selectedMap === "map7p4"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0,170, 800, 20);
        addWall(concrete, 0, 410, 800, 20);
        addProp(crate, 200, 250, 50, 50);
        addProp(crate, 550, 250, 50, 50);
        addProp(crate, 200, 350, 50, 50);
        addProp(crate, 550, 350, 50, 50);
    }
    if (selectedMap === "map7p5"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 250, 120, 20);
        addProp(door, 120, 240, 100, 40, "deflect");
        addWall(concrete, 220, 250, 100, 20);
        addWall(concrete, 480, 250, 100, 20);
        addProp(door, 580, 240, 100, 40, "deflect");
        addWall(concrete, 680, 250, 120, 20);
        addWall(concrete, 300, 40, 20, 210);
        addWall(concrete, 480, 40, 20, 210);
        addProp(server, 680, 80, 60, 60);
        addProp(server, 680, 80, 60, 60);
        addProp(crate, 150, 400, 50, 50);
        addProp(crate, 600, 400, 50, 50);
    }
    if (selectedMap === "map7p6"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addProp(server, 130, 130, 60, 60);
        addProp(server, 610, 130, 60, 60);
        addProp(server, 130, 410, 60, 60);
        addProp(server, 610, 410, 60, 60);
        addProp(crate, 375, 275, 50, 50);
        addProp(monster, 375, 100, 150, 150);
    }
    if (selectedMap === "InteractiveMap") {
        wallsVisible = true;
        
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 100, 350, 20);
        addWall(concrete, 450, 100, 350, 20);
        const doorUL = addDoor(350, 100, 100, 20, false);
        addBag(500, 300, "Loot bag");
        addBarrel(700, 400);
        interactables.push(
            new interactable(600, 400, "mystery box", "Mystery Box", prop => {
                const cost = shopFree ? 0 : 100;
                if (money < cost) {
                    interactionMessage = "Not enough money!";
                    playSound();
                    return;
                }
                unlockAchievement("mystery_box");
                money -= cost;
                const pool = ["Pistol", "DualWield", "Shotgun", "AK47", "ExplosiveSniper", "Sniper", "Minigun", "Flamethrower", "GrenadeLauncher", "StunGun", "BurstRifle", "Railgun", "FreezeRay", "AcidGun", "LaserRifle", "DesertEagle", "Uzi", "AA12"];
                const pick = pool[Math.floor(Math.random() * pool.length)];
                currentWeapon = weapons[pick];
                if (!Owned.includes(currentWeapon.name)) Owned.push(currentWeapon.name);
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                interactionMessage = `Rolled ${currentWeapon.name}!`;
            }),
            new interactable(200, 200, "terminal", "Security Terminal", prop => {
                prop.active = !prop.active;
                interactionMessage = prop.active ? "Security Terminal Activated!" : "Security Terminal Deactivated!";
            }

            ),
            new interactable(400, 300, "switch", "Power Switch", prop => {
                prop.active = !prop.active;
                interactionMessage = prop.active ? "Power Switch Turned On!" : "Power Switch Turned Off!";
            }),

            new interactable(600, 200, "crate", "Supply Crate", prop => {
                prop.used = true;
                interactionMessage = prop.active ? "Supply Crate Opened!" : "Supply Crate Closed!";
            }),
            new interactable(100, 500, "pad A", "Teleporter A", prop =>{
                const player = balls.find(ball => ball.isPlayer);
                if (!player) return;
                player.x = 700;
                player.y = 150;
                interactionMessage = "Teleported to (B)read.";

            }),
            new interactable(700, 150, "pad B", "Teleporter B", prop =>{
                const player = balls.find(ball => ball.isPlayer);
                if (!player) return;
                player.x = 100;
                player.y = 500;
                interactionMessage = "Teleported to A.";
            }),
            new interactable(400, 480, "trap", "Spawn Trap", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("AK47", [200,50]);
                interactionMessage = "Enemy Spawned! (AK47)";
            }),
            new interactable(500, 480, "trap", "Spawn Trap", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Bomber", [200,50]);
                interactionMessage = "Enemy Spawned! (Bomber)";
            })
            
            
            // new interactable(300, 400, "door", "Control Room Door", prop => {
            //     prop.active = !prop.active;
            //     interactionMessage = prop.active ? "Control Room Door Opened!" : "Control Room Door Closed!";
            // })
            
        )
    }
    if (selectedMap === "InteractiveMap2") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        const lockDoor = addDoor(350, 100, 100, 20, true);
        addBattery(250, 350, "Power Battery")
        addGenerator(550, 350, () => {
            lockDoor.locked = false;
            money += 999;
        })
        
           const support = new interactable(400, 480, "support", "get Support", prop => {
                    const now = Date.now();
                    if (airstrike) {
                        interactionMessage = "Support is already active!";
                        return;
                    }
                    if (prop.nextUse && now < prop.nextUse) {
                        interactionMessage = `Support on cooldown: ${Math.ceil((prop.nextUse - now) / 1000)}s`;
                        return;
                    }
                    prop.nextUse = now + 15000;
                prop.active = true;
                setTimeout(() => prop.active = false, 1000);
                startAirstrike(6);
                interactionMessage = "Support is on the way! (Airstrike)";
            })
        interactables.push(support);
    }
    if (selectedMap === "SpawnerMap") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 100, 350, 20);
        addWall(concrete, 450, 100, 350, 20);
        const doorUL = addDoor(350, 100, 100, 20, false);
        interactables.push(
            new interactable(100, 480, "Ak47 Spawner", "Spawn Ak47", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("AK47", [200,50]);
                interactionMessage = "Enemy Spawned! (AK47)";
            }),
            new interactable(160, 380, "Pistol Spawner", "Spawn Pistol", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Pistol", [200,50]);
                interactionMessage = "Enemy Spawned! (Pistol)";
            }),
            new interactable(220, 480, "Katana Spawner", "Spawn Katana", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Katana", [200,50]);
                interactionMessage = "Enemy Spawned! (Katana)";
            }),
            new interactable(280, 380, "Shotgun Spawner", "Spawn Shotgun", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Shotgun", [200,50]);
                interactionMessage = "Enemy Spawned! (Shotgun)";
            }),
            new interactable(340, 480, "Shielder Spawner", "Spawn Shielder", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Shielder", [200,50]);
                interactionMessage = "Enemy Spawned! (Shielder)";
            }),
            new interactable(400, 380, "Bomber Spawner", "Spawn Bomber", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Bomber", [200,50]);
                interactionMessage = "Enemy Spawned! (Bomber)";
            }),
            new interactable(460, 480, "Dragon Slayer Spawner", "Dragon Slayer", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Dragon Slayer", [200,50]);
                interactionMessage = "Enemy Spawned! (Dragon Slayer)";
            }),
            new interactable(520, 380, "Researcher Spawner", "Spawn Researcher", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Researcher", [200,50]);
                interactionMessage = "Enemy Spawned! (Researcher)";
            }),
            new interactable(580, 480, "Medic Spawner", "Spawn Medic", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Medic", [200,50]);
                interactionMessage = "Enemy Spawned! (Medic)";
            }),
            new interactable(640, 380, "Mutant Spawner", "Spawn Mutant", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Mutant", [200,50]);
                interactionMessage = "Enemy Spawned! (Mutant)";
            }),
            new interactable(700, 480, "Ally Pistol Spawner", "Spawn Ally Pistol", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnAlly("Pistol", [200,400]);
                interactionMessage = "Ally Spawned! (Ally Pistol)";
            }),
            new interactable(760, 380, "Ally Shotgun Spawner", "Spawn Ally Shotgun", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnAlly("Shotgun", [200,400]);
                interactionMessage = "Ally Spawned! (Ally Shotgun)";
            }),
            new interactable(760, 300, "Tank Spawner", "Spawn Tank", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Tank", [200,400]);
                interactionMessage = "Enemy Spawned! (Enemy Tank)";
            }),
            new interactable(580, 300, "Summoner Spawner", "Spawn Summoner", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Summoner", [200,50]);
                interactionMessage = "Enemy Spawned! (Enemy Summoner)";
            }),
            new interactable(400, 300, "Flamethrower Spawner", "Spawn Flamethrower", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Flamethrower", [200,50]);
                interactionMessage = "Enemy Spawned! (Enemy Flamethrower)";
            }),
            new interactable(220, 300, "Minigun Spawner", "Spawn Minigun", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Minigun", [200,50]);
                interactionMessage = "Enemy Spawned! (Enemy Minigun)";
            }),
        );
    }
    if (selectedMap === "InteractiveMap3"){
        wallsVisible = true;
        addWall(concrete, 250, 120, 100, 20);
        addGlass(350, 120, 100, 20);
        addWall(concrete, 450, 120, 100, 20);

        addGlass(250, 140, 20, 320);
        addGlass(530, 140, 20, 320);

        addWall(concrete, 250, 440, 100, 20);
        addGlass(350, 440, 100, 20);
        addWall(concrete, 450, 440, 100, 20);

        addSlowZone(40, 180, 170, 240, 0.5, "rgba(139, 90, 43, 0.55)");
        addSlowZone(590, 180, 170, 240, 0.5, "rgba(139, 90, 43, 0.55)");

        addBarrel(300, 285);
        addBarrel(470, 285);

        interactables.push(
            new interactable(320, 350, "Minigun Spawner", "Spawn Minigun", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Minigun", [200,50]);
                interactionMessage = "Enemy Spawned! (Enemy Minigun)";
            }),
            new interactable(420, 350, "Katana Spawner", "Spawn Katana", prop => {
                prop.active = true;
                setTimeout(() => prop.active = false, 500);
                spawnEnemy("Katana", [200,50]);
                interactionMessage = "Enemy Spawned! (Enemy Katana)";
            }),
        )
            
    }
    if (selectedMap === "map9") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 150, 350, 20);
        addWall(concrete, 450, 150, 350, 20);
        addDoor(350, 150, 100, 20, true);
        addProp(server, 100, 60, 60, 60);
        addProp(crate, 250, 300, 50, 50);
        addProp(crate, 520, 420, 50, 50);
    }
    if (selectedMap === "map9p2") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 250, 100, 20, 200);
        addWall(concrete, 250, 380, 20, 120);
        addWall(concrete, 520, 200, 20, 200);
        addProp(crate, 380, 80, 50, 50);
        addProp(crate, 380, 470, 50, 50);
    }
    if (selectedMap === "map9p3") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 300, 80, 200, 20);
        addWall(concrete, 300, 470, 200, 20);
        addProp(crate, 200, 150, 50, 50);
        addProp(crate, 550, 150, 50, 50);
        addProp(crate, 200, 400, 50, 50);
        addProp(crate, 550, 400, 50, 50);
    }
    if (selectedMap === "map9p4") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 250, 150, 20, 300);
        addWall(concrete, 530, 150, 20, 300);
        addProp(crate, 350, 200, 50, 50);
        addProp(crate, 400, 400, 50, 50);
        addProp(server, 600, 250, 50, 50);
    }
    if (selectedMap === "map9p5") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 250, 150, 20, 300);
        addWall(concrete, 530, 150, 20, 300);
        addProp(crate, 350, 200, 50, 50);
        addProp(server, 400, 400, 50, 50);
        addProp(server, 600, 250, 50, 50);
    }
    if (selectedMap === "map9p6") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 250, 150, 20, 300);
        addWall(concrete, 530, 150, 20, 300);
        addProp(server, 350, 200, 50, 50);
        addProp(server, 400, 400, 50, 50);
        addProp(server, 600, 250, 50, 50);
    }
        if (selectedMap === "map10p1") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        
        floors.push(new Floor(340, 0, 120, 220, road));
        floors.push(new Floor(170, 220, 460, 290, metal));
        addWall(fence, 0, 170, 150, 20, "penetrate");
        addWall(fence, 650, 170, 150, 20, "penetrate");
        addWall(concrete, 150, 200, 190, 20);
        addWall(concrete, 460, 200, 190, 20);
        addWall(concrete, 150, 200, 20, 140);
        addWall(concrete, 150, 440, 20, 90);
        addWall(concrete, 630, 200, 20, 140);
        addWall(concrete, 630, 440, 20, 90);
        addWall(concrete, 150, 510, 500, 20);

        addWall(concrete, 300, 400, 20, 110);
        addWall(concrete, 480, 400, 20, 110);
        addWall(concrete, 320, 400, 40, 20);
        addWall(concrete, 440, 400, 40, 20);
        addProp(server, 330, 440, 60, 60);
        addProp(server, 410, 440, 60, 60);

        addProp(sandbagImage, 200, 300, 80, 35);
        addProp(sandbagImage, 520, 300, 80, 35);
        addProp(sandbagImage, 360, 270, 80, 35);
        addProp(sandbagImage, 50, 450, 80, 35);

        addProp(crate, 200, 200, 50, 50);
        addProp(crate, 550, 200, 50, 50);
        addProp(crate, 200, 450, 50, 50);
        addProp(crate, 550, 450, 50, 50);
        addProp(crate, 360, 50, 50, 50);
    }
    if (selectedMap === "map11p1") { 
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addSlowZone(40, 180, 220, 220, 0.5, "rgba(139, 90, 43, 0.55)");
        addSlowZone(540, 180, 220, 220, 0.5, "rgba(139, 90, 43, 0.55)");
        addWall(fence, 260, 180, 80, 20, "penetrate");
        addWall(fence, 460, 180, 80, 20, "penetrate");
        sandbags.push(new Sandbag(300, 400, 80, 35));
        sandbags.push(new Sandbag(420, 400, 80, 35));
        addBarrel(300, 300);
        addBarrel(470, 300);
    }
    if (selectedMap === "map11p3") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addWall(concrete, 0, 120, 340, 20);
        addWall(concrete, 460, 120, 340, 20);
        addDoor(340, 120, 120, 20, true);
        addProp(crate, 160, 360, 50, 50);
        addProp(crate, 590, 360, 50, 50);
        sandbags.push(new Sandbag(360, 300, 80, 35));
    }
    if (selectedMap === "map11p2") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addWall(concrete, 120, 200, 20, 180);
        addWall(concrete, 660, 200, 20, 180);
        addProp(crate, 260, 260, 50, 50);
        addProp(crate, 490, 260, 50, 50);
        addProp(crate, 375, 380, 50, 50);
        addBarrel(385, 220);
    }
        if (selectedMap === "map11p4") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 160, 220, 20);
        addGlass(220, 160, 360, 20);
        addWall(concrete, 580, 160, 220, 20);
        addWall(concrete, 0, 420, 220, 20);
        addGlass(220, 420, 360, 20);
        addWall(concrete, 580, 420, 220, 20);
        addProp(server, 260, 260, 60, 60);
        addProp(server, 480, 260, 60, 60);
        addBarrel(385, 285);
    }
            if (selectedMap === "map11p5") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addGlass(160, 140, 140, 20);
        addGlass(500, 140, 140, 20);
        addGlass(160, 440, 140, 20);
        addGlass(500, 440, 140, 20);
        addWall(concrete, 390, 210, 20, 160);
        addProp(server, 80, 260, 60, 60);
        addProp(server, 660, 260, 60, 60);
    }
            if (selectedMap === "map11p6") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 220, 80, 20, 160);
        addWall(concrete, 220, 360, 20, 160);
        addWall(concrete, 560, 80, 20, 160);
        addWall(concrete, 560, 360, 20, 160);
        addWall(fence, 300, 200, 200, 20, "penetrate");
        addWall(fence, 300, 380, 200, 20, "penetrate");
        addProp(crate, 120, 160, 50, 50);
        addProp(crate, 630, 390, 50, 50);
    }
    if (selectedMap === "map11p7") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 160, 140, 60, 60);
        addWall(concrete, 580, 140, 60, 60);
        addWall(concrete, 160, 380, 60, 60);
        addWall(concrete, 580, 380, 60, 60);
        addBarrel(280, 210);
        addBarrel(490, 210);
        addBarrel(280, 360);
        addBarrel(490, 360);
    }
    if (selectedMap === "map11p8") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addProp(server, 310, 50, 60, 60);
        addProp(server, 370, 50, 60, 60);
        addWall(concrete, 200, 240, 140, 20);
        addWall(concrete, 460, 240, 140, 20);
        addWall(concrete, 200, 340, 140, 20);
        addWall(concrete, 580, 400, 20, 120);
        addBarrel(385, 340);
    }
    if (selectedMap === "map12p1"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addLaser(0, 200, 320, 10, 2000);
        addLaser(480, 200, 320, 10, 2000);
        addProp(crate, 200, 350, 50, 50);
        addProp(crate, 550, 350, 50, 50);
        addBarrel(385, 285);
    }
    if (selectedMap === "map12p2"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addAcidPool(150, 250, 200, 80);
        addAcidPool(450, 250, 200, 80);
        addAcidPool(300, 400, 200, 60);
        addWall(concrete, 100, 150, 20, 120);
        addWall(concrete, 680, 150, 20, 120);
        addProp(crate, 200, 450, 50, 50);
        addProp(crate, 550, 450, 50, 50);
    }
        if (selectedMap === "map12p3"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 250, 250, 20);
        addWall(concrete, 550, 250, 250, 20);
        addLaser(250, 250, 300, 10, 1500);
        addProp(server, 370, 150, 60, 60);
        addProp(crate, 150, 400, 50, 50);
        addProp(crate, 600, 400, 50, 50);
    }
        if (selectedMap === "map12p4"){
        floors.push(new Floor(0, 0, 800, 600, metal));
        wallsVisible = true;
        addLaser(0, 300, 200, 10, 2000);
        addLaser(600, 300, 200, 10, 2000);
        addAcidPool(350, 330, 100, 100);
        addBarrel(200, 200);
        addBarrel(570, 200);
        addProp(crate, 150, 450, 50, 50);
        addProp(crate, 600, 450, 50, 50);
    }
    if (selectedMap === "testMap101"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addLaser(0, 200, 320, 10, 2000);
        addLaser(480, 200, 320, 10, 2000);
        addProp(crate, 200, 350, 50, 50);
        addProp(crate, 550, 350, 50, 50);
        addBarrel(385, 285);
        addConveyor(100, 260, 220, 60, 1.5, 0);
        addConveyor(480, 260, 220, 60, -1.5, 0);
        addAmmoCrate(380, 420);
        addBouncePad(150, 480);
        worldH=1000;
        worldW=1000;
    }
    if (selectedMap === "map13p1"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addProp(crate, 200, 200, 50, 50);
        addProp(crate, 550, 200, 50, 50);
        sandbags.push(new Sandbag(360, 300, 80, 35));
    }
        if (selectedMap === "map13p2"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addWall(concrete, 0, 150, 350, 20);
        addWall(concrete, 450, 150, 350, 20);
        addProp(door, 340, 150, 120, 60, "deflect");
        addProp(crate, 200, 200, 50, 50);
        addProp(crate, 550, 200, 50, 50);
        sandbags.push(new Sandbag(360, 300, 80, 35));
        sandbags.push(new Sandbag(400, 300, 80, 35));
    }
        if (selectedMap === "map13p3"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addWall(concrete, 0, 150, 350, 40);
        addWall(concrete, 450, 150, 350, 40);
        addProp(crate, 200, 200, 50, 50);
        addProp(crate, 550, 200, 50, 50);
        addBarrel(385, 285);
        addBarrel(385, 400);
        sandbags.push(new Sandbag(360, 300, 80, 35));
    }
        if (selectedMap === "map13p4"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addWall(fence, 150, 200, 150, 20, "penetrate");
        addWall(fence, 500, 200, 150, 20, "penetrate");
        addWall(concrete, 200, 320, 60, 60);
        addWall(concrete, 540, 320, 60, 60);
        addProp(crate, 200, 200, 50, 50);
        addBarrel(150, 430);
        addBarrel(600, 430);
    }
            if (selectedMap === "map13p5"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 200, 350, 20);
        addWall(concrete, 450, 200, 350, 20);
        addDoor(350, 200, 100, 20, true);
        addProp(crate, 200, 300, 50, 50);
        addProp(crate, 550, 300, 50, 50);
        addProp(server, 350, 100, 60, 60);
        addProp(crate, 350, 400, 50, 50);
    }
                if (selectedMap === "map13p6"){
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        trees.push(new Tree(60, 120));
        bushes.push(new Bush(130, 330));
        addProp(crate, 200, 200, 50, 50);
        addProp(crate, 550, 200, 50, 50);
        addProp(crate, 200, 400, 50, 50);
        sandbags.push(new Sandbag(360, 300, 80, 35));
        sandbags.push(new Sandbag(400, 300, 80, 35));
    }
    if (selectedMap === "scav1") {
        worldW = 2500;
        worldH = 2500;
        wallsVisible = true;
        floors.push(new Floor(1190, 0, 120, worldH, road));
        floors.push(new Floor(0, 1190, worldW, 120, road, true));

        floors.push(new Floor(140, 140, 340, 300, metal));
        addWall(concrete, 140, 140, 340, 20);
        addWall(concrete, 140, 140, 20, 300);
        addWall(concrete, 460, 140, 20, 120);
        addWall(concrete, 460, 340, 20, 100);
        addWall(concrete, 140, 420, 130, 20);
        addWall(concrete, 370, 420, 110, 20);
        addDoor(270, 420, 100, 20, false);
        addProp(crate, 190, 190, 50, 50);
        addProp(crate, 380, 190, 50, 50);
        addAmmoCrate(350, 310);

        floors.push(new Floor(1050, 1050, 400, 400, metal));
        addWall(concrete, 1050, 1050, 140, 20);
        addWall(concrete, 1310, 1050, 140, 20);
        addWall(concrete, 1050, 1430, 140, 20);
        addWall(concrete, 1310, 1430, 140, 20);
        addWall(concrete, 1050, 1050, 20, 140);
        addWall(concrete, 1050, 1310, 20, 140);
        addWall(concrete, 1430, 1050, 20, 140);
        addWall(concrete, 1430, 1310, 20, 140);
        addProp(sandbagImage, 1150, 1150, 80, 35, "penetrate", false);
        addProp(sandbagImage, 1250, 1150, 80, 35, "penetrate", false);
        interactables.push(new interactable(1120, 1460, "workbench", "Workbench", () => {
            // interactionMessage = `Workbench: (Scrap: ${scavScrap}) - Nothing craftable`;
            workbenchMenu.visible = !workbenchMenu.visible;
            if (workbenchMenu.visible) {
                bringFrameToFront(workbenchMenu);
            }
        }));
        interactables.push(new interactable(1350, 1460, "scrapper", "Scrapper", () => {
            scrapScavItem();
        }))

        floors.push(new Floor(2020, 140, 340, 300, metal));
        addWall(concrete, 2020, 140, 340, 20);
        addWall(concrete, 2340, 140, 20, 300);
        addWall(concrete, 2020, 140, 20, 120);
        addWall(concrete, 2020, 340, 20, 100);
        addWall(concrete, 2020, 420, 110, 20);
        addWall(concrete, 2230, 420, 130, 20);
        addDoor(2130, 420, 100, 20, false);
        addProp(server, 2070, 185, 60, 60);
        addProp(server, 2260, 185, 60, 60);
        addProp(deskImage, 2250, 330, 70, 50, "penetrate", false);
        addBarrel(2080, 350);
        addProp(dumpster, 1940, 180, 60, 60);

        floors.push(new Floor(140, 2060, 340, 300, woodImage));
        addWall(concrete, 140, 2340, 320, 20);
        addWall(concrete, 140, 2060, 20, 300);
        addWall(concrete, 460, 2060, 20, 100);
        addWall(concrete, 460, 2240, 20, 120);
        addWall(concrete, 140, 2060, 130, 20);
        addWall(concrete, 370, 2060, 110, 20);
        addDoor(270, 2060, 100, 20, false);
        addProp(shelfImage, 180, 2270, 80, 45, "penetrate", false);
        addProp(shelfImage, 340, 2270, 80, 45, "penetrate", false);
        addProp(tableImage, 360, 2110, 65, 50, "penetrate", false);
        addAmmoCrate(190, 2110);
        addBarrel(365, 2180);
        addProp(dumpster, 500, 2260, 60, 60);

        floors.push(new Floor(2020, 2060, 340, 300, tileImage));
        addWall(concrete, 2020, 2340, 340, 20);
        addWall(concrete, 2340, 2060, 20, 300);
        addWall(fence, 2020, 2060, 110, 20, "penetrate");
        addWall(fence, 2230, 2060, 130, 20, "penetrate");
        addWall(concrete, 2020, 2060, 20, 100);
        addWall(concrete, 2020, 2240, 20, 120);
        addProp(deskImage, 2070, 2120, 70, 50, "penetrate", false);
        addProp(tableImage, 2070, 2250, 65, 50, "penetrate", false);
        addAmmoCrate(2270, 2270);
        addSlowZone(1950, 2080, 50, 75, 0.5, "rgba(139, 90, 43, 0.55)");

        addProp(barrierImage, 1110, 260, 70, 45);
        addProp(barrierImage, 1320, 260, 70, 45);
        addBarrel(1130, 360);
        addProp(barrierImage, 2160, 1120, 70, 45);
        addProp(barrierImage, 2160, 1325, 70, 45);
        addProp(dumpster, 2040, 1110, 60, 60);

        trees.push(
            new Tree(700, 350),
            new Tree(650, 750),
            new Tree(1750, 380),
            new Tree(1800, 780),
            new Tree(680, 1700),
            new Tree(750, 2100),
            new Tree(1750, 1750),
            new Tree(1650, 2150)
        )
        bushes.push(
            new Bush(820, 520),
            new Bush(1620, 550),
            new Bush(520, 1550),
            new Bush(1600, 1580),
            new Bush(350, 1050),
            new Bush(2050, 1450)
        )

        turrets.push({
            x:1050,
            y:1030,
            angle: -Math.PI/2,
            lastShot: 0,
            isBaseTurret: true,
            range: 420
        })
        turrets.push({
            x:1450,
            y:1470,
            angle: -Math.PI/2,
            lastShot: 0,
            isBaseTurret: true,
            range: 420
        })
    }
    if (selectedMap === "map14p1") {
        wallsVisible = true;
        BackgroundImage.src = "assets/map2.png";
        trees.push(new Tree(80, 90),
        new Tree(640, 90),
        new Tree(120, 380),
        new Tree(620, 360)
    );
    bushes.push(new Bush(220, 180),
    new Bush(520, 180),
    new Bush(360, 360)
        );
        addProp(crate, 250, 300, 50, 50);
        addProp(crate, 500, 300, 50, 50);
        addAmmoCrate(400, 460);
    }
    if (selectedMap === "map14p2") {
        wallsVisible = true;
        BackgroundImage.src = "assets/map2.png";
        addSlowZone(80, 180, 220, 220, 0.5, "rgba(139, 90, 43, 0.55)");
        addSlowZone(500, 180, 220, 220, 0.5, "rgba(139, 90, 43, 0.55)");
        trees.push(new Tree(80, 90),
        new Tree(680, 40),
        new Tree(370, 80)
    );
    bushes.push(new Bush(360, 420));
    addBarrel(300, 260);
    addBarrel(470, 260);
    addAmmoCrate(380, 360);
    sandbags.push(new Sandbag(360, 460, 80, 35));
    }
    if (selectedMap === "map14p3") {
        wallsVisible = true;
        BackgroundImage.src = "assets/map2.png";
        trees.push(new Tree(70, 70),
        new Tree(660, 70),
        new Tree(70, 420),
        new Tree(660, 420));
        bushes.push(new Bush(180, 270),
        new Bush(560, 270));
        addWall(fence, 220, 180, 120, 20, "penetrate");
        addWall(fence, 460, 180, 120, 20, "penetrate");
        addProp(crate, 260, 380, 50, 50);
        addProp(crate, 490, 380, 50, 50);
        addBarrel(385, 190);
        }
    if (selectedMap === "map14p4") {
        wallsVisible = true;
        BackgroundImage.src = "assets/map2.png";
        addWall(concrete, 0, 140, 350, 20);
        addWall(concrete, 450, 140, 350, 20);
        addDoor(350, 140, 100, 20, true);
        addSlowZone(280, 280, 240, 120, 0.5, "rgba(139, 90, 43, 0.55)");
        trees.push(new Tree(60,240),
        new Tree(680, 360));
        addProp(crate, 200, 340, 50, 50);
        addProp(crate, 550, 340, 50, 50);
    }
    if (selectedMap === "map14p5") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        trees.push(new Tree(60, 380),
        new Tree(670, 380));
        addWall(concrete, 140, 200, 140, 20);
        addWall(concrete, 520, 200, 140, 20);
        sandbags.push(new Sandbag(260, 360, 80, 35),
        new Sandbag(460, 360, 80, 35));
        addBarrel(385, 285);
        addAmmoCrate(120, 480);
    }
    if (selectedMap === "map14p6") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addWall(concrete, 0, 140, 350, 30);
        addWall(concrete, 470, 140, 330, 30);
        addProp(door, 330, 120, 140, 50, "deflect");
        addWall(fence, 120, 280, 120, 20, "penetrate");
        addWall(fence, 560, 280, 120, 20, "penetrate");
        addProp(crate, 200, 340, 50, 50);
        addProp(crate, 550, 340, 50, 50);
        addBarrel(280, 220);
        addBarrel(490, 220);
        addAmmoCrate(380, 460);
    }
    if (selectedMap === "map15p1") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, sandFloorImage));
        floors.push(new Floor(340, 0, 120, 600, road));
        addWall(concrete, 120, 0, 560, 220);
        addProp(door, 340, 175, 120, 55, "deflect");
        addWall(fence, 0, 220, 120, 20, "penetrate");
        addWall(fence, 680, 220, 120, 20, "penetrate");
        sandbags.push(new Sandbag(360, 380, 80, 35));
    }
    if (selectedMap === "map15p2") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 0, 800, 80);
        addWall(concrete, 0, 0, 100, 600);
        addWall(concrete, 700, 0, 100, 600);
        addWall(concrete, 200, 360, 500, 100);
        addWall(concrete, 100, 180, 500, 80);
    }
    if (selectedMap === "map15p3") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addProp(server, 110, 110, 60, 60);
        addProp(server, 630, 110, 60, 60);
        addProp(crate, 250, 280, 50, 50);
        addProp(crate, 500, 280, 50, 50);
        addBarrel(280, 150);
        addBarrel(510, 440);
    }
    if (selectedMap === "map15p4") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 140, 340, 20);
        addWall(concrete, 460, 140, 340, 20);
        addProp(door, 340, 130, 120, 40, "deflect");
        addProp(crate, 180,340, 50, 50);
        addProp(crate, 570, 340, 50, 50);
        addBarrel(385, 260);
        addAmmoCrate(120, 480);
    }
    if (selectedMap === "map16p1") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 220, 180, 20);
        addGlass(180, 220, 440, 20);
        addWall(concrete, 620, 220, 180, 20);
        addProp(server, 120, 80, 60, 60);
        addProp(server, 620, 80, 60, 60);
        addProp(crate, 220, 380, 50, 50);
        addProp(crate, 530, 380, 50, 50);
        addBarrel(385, 300);
        addAmmoCrate(120, 480);
    }
        if (selectedMap === "map16p2") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addConveyor(80, 180, 280, 60, 1.8, 0);
        addConveyor(440, 180, 280, 60, -1.8, 0);
        addConveyor(80, 360, 280, 60, -1.8, 0);
        addConveyor(440, 360, 280, 60, 1.8, 0);
        addLaser(0, 295, 320, 10, 1800);
        addLaser(480, 295, 320, 10, 1800);
        addProp(crate, 375, 275, 50, 50);
        addBarrel(220, 280);
        addBarrel(550, 280);
    }
        if (selectedMap === "map16p3") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addAcidPool(100, 140, 160, 100);
        addAcidPool(540, 140, 160, 100);
        addAcidPool(100, 380, 160, 100);
        addAcidPool(540, 380, 160, 100);
        addGlass(280, 200, 240, 20);
        addGlass(280, 380, 240, 20);
        addProp(server, 370, 80, 60, 60);
        addAmmoCrate(380, 480);
    }
        if (selectedMap === "map16p4") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 220, 260, 20);
        addWall(concrete, 540, 220, 260, 20);
        addLaser(260, 220, 280, 10, 1500);
        addProp(server, 140, 80, 60, 60);
        addProp(server, 600, 80, 60, 60);
        addProp(server, 140, 360, 60, 60);
        addProp(server, 600, 360, 60, 60);
        addProp(crate, 375, 350, 50, 50);
        addBarrel(290, 340);
        addBarrel(480, 340);
    }
        if (selectedMap === "map16p5") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addBouncePad(150, 300, 26, 14);
        addBouncePad(650, 300, 26, 14);
        addConveyor(260, 260, 280, 80, 0, 1.6);
        addLaser(0, 180, 260, 10, 2000);
        addLaser(540, 180, 260, 10, 2000);
        addWall(concrete, 240, 420, 100, 20);
        addWall(concrete, 460, 420, 100, 20);
        addAmmoCrate(380, 480);
    }
    if (selectedMap === "map16p6") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, metal));
        addWall(concrete, 0, 80, 340, 20);
        addWall(concrete, 460, 80, 340, 20);
        addProp(door, 340, 70, 120, 40, "deflect");
        addWall(concrete, 160, 240, 60, 60);
        addWall(concrete, 580, 240, 60, 60);
        addProp(server, 120, 420, 60, 60);
        addProp(server, 620, 420, 60, 60);
        addBarrel(280, 250);
        addBarrel(490, 250);
        addAmmoCrate(380, 490);
    }
    if (selectedMap === "mapXmas") {
        wallsVisible = true;
        floors.push(new Floor(0, 0, 800, 600, snowfloorImage));

        addWall(candyWallImage, 0, 0, 800, 40);

        addProp(fireplaceImage, 350, 40, 80, 80);
        // addProp(cocoastationImage, 450, 45, 70, 70);
        addCocoa(450, 45, 70, 70);
        addProp(xmasTreeImage, 20, 50, 100, 100);
        addProp(presentsImage, 130, 90, 60, 60);
        addProp(snowmanImage, 210, 180, 70, 70);
        addProp(reindeerImage, 30, 300, 80, 80);
        addProp(rudolphImage, 120, 300, 80, 80);

        addWall(iceWallImage, 560, 360, 240, 40);
        addProp(xmasdoorImage, 540, 440, 80, 80, "destroy");
        addProp(shredderImage, 700, 400, 100, 100);
        addProp(xmasgeneratorImage, 725, 520, 70, 70);
        addProp(giftsackImage, 610, 530, 60, 60);

        addBarrel(250, 440);
        const bomb = walls[walls.length - 1];
        bomb.width = 40;
        bomb.height = 40;
        bomb.image = giftbombImage;
    }
    if (selectedMap === "mapXmasp1" || selectedMap === "mapXmasp6") {
        wallsVisible = true;
        worldW = 1200;
        worldH = 900;
        
        floors.push(new Floor(0, 0, 1200, 900, snowfloorImage));
        floors.push(new Floor(500, 400, 200, 40, icefloorImage));

        addWall(candyWallImage, 0, 0, 1200, 40);
        addWall(candyWallImage, 60, 90, 260, 40);
        addWall(candyWallImage, 60, 130, 40, 160);
        addWall(candyWallImage, 280, 130, 40, 160);
        addProp(fireplaceImage, 110, 135, 70, 70);
        addWall(candyWallImage, 880, 90, 260, 40);
        addWall(candyWallImage, 880, 130, 40, 160);
        addWall(candyWallImage, 1100, 130, 40, 160);
        addProp(fireplaceImage, 930, 135, 70, 70);

        addProp(xmasTreeImage, 530, 100, 140, 140);
        addProp(presentsImage, 460, 180, 60, 60);
        addProp(presentsImage, 680, 180, 60, 60);
        addProp(rudolphImage, 700, 310, 80, 80);
        addProp(reindeerImage, 790, 310, 80, 80);
        addProp(snowmanImage, 330, 480, 70, 70);
        addProp(snowmanImage, 800, 480, 70, 70);
        addCocoa(564, 690, 70, 70);
        addProp(xmasTreeImage, 40, 420, 100, 100);
        addProp(xmasTreeImage, 1060, 420, 100, 100);

        addBarrel(420, 620);
        const bomb = walls[walls.length - 1];
        bomb.width = 40;
        bomb.height = 40;
        bomb.image = giftbombImage;
    }
    if (selectedMap === "mapXmasp2") {
        wallsVisible = true;
        worldW = 1200;
        worldH = 800;
        floors.push(new Floor(0, 0, 1200, 800, woodImage));

        addWall(candyWallImage, 0, 200, 560, 80);
        addWall(candyWallImage, 640, 200, 560, 80);
        addDoor(560, 200, 80, 80, true);
        walls[walls.length - 1].image = xmasdoorImage;

        addConveyor(300, 400, 200, 80, 1.5, 0);
        addConveyor(700, 400, 200, 80, -1.5, 0);

        addProp(fireplaceImage, 80, 320, 80, 80);
        addCocoa(1040, 320, 70, 70);
        addProp(snowmanImage, 420, 560, 70, 70);
        addProp(snowmanImage, 710, 560, 70, 70);
        addProp(xmasTreeImage, 80, 660, 100, 100);
        addProp(xmasTreeImage, 1020, 660, 100, 100);
        addProp(xmasTreeImage, 100, 50, 100, 100);
        addProp(xmasTreeImage, 1000, 50, 100, 100);
    }
    if (selectedMap === "mapXmasp3") {
        wallsVisible = true;
        worldW = 1200;
        worldH = 900;
        floors.push(new Floor(0, 0, 1200, 900, lairfloorImage));

        addProp(shredderImage, 530, 40, 140, 140);
        addConveyor(330, 80, 200, 60, 1.2, 0);
        addConveyor(670, 80, 200, 60, -1.2, 0);
        addProp(presentsImage, 200, 70, 70, 70);
        addProp(presentsImage, 930, 70, 70, 70);
        addWall(iceWallImage, 0, 300, 350, 40);
        addWall(iceWallImage, 850, 300, 350, 40);
        addWall(iceWallImage, 500, 300, 200, 40);
        addWall(iceWallImage, 250, 560, 40, 140);
        addWall(iceWallImage, 910, 560, 40, 140);
        addLaser(350, 314, 150, 12, 1500);
        addLaser(700, 314, 150, 12, 1500);
        addBouncePad(150, 480, 28, 14);
        addBouncePad(1050, 480, 28, 14);
        addCocoa(565, 780, 70, 70);
    }
        if (selectedMap === "mapXmasp4") {
        wallsVisible = true;
        worldW = 1200;
        worldH = 900;
        floors.push(new Floor(0, 0, 1200, 900, snowfloorImage));
        floors.push(new Floor(300, 250, 600, 400, icefloorImage));
        addSpeedPad(300, 250, 600, 400, 1.3);

        addWall(candyWallImage, 380, 320, 60, 60);
        addWall(candyWallImage, 760, 320, 60, 60);
        addWall(candyWallImage, 380, 520, 60, 60);
        addWall(candyWallImage, 760, 520, 60, 60);

        addProp(xmasTreeImage, 520, 30, 160, 160);
        addProp(presentsImage, 430, 120, 70, 70);
        addProp(presentsImage, 700, 120, 70, 70);
        addProp(snowmanImage, 230, 720, 70, 70);
        addProp(snowmanImage, 900, 720, 70, 70);
        addCocoa(60, 760, 70, 70);
        addCocoa(1070, 760, 70, 70);

        addBouncePad(150, 300, 28, 14);
        addBouncePad(1050, 300, 28, 14);
    }
        if (selectedMap === "mapXmasp5") {
        wallsVisible = true;
        worldW = 1200;
        worldH = 900;

        floors.push(new Floor(0, 0, 1200, 900, snowfloorImage));
        addSlowZone(60, 380, 180, 180, 0.6, "rgba(150, 190, 220, 0.4)");
        addSlowZone(960, 380, 180, 180, 0.6, "rgba(150, 190, 220, 0.4)");
        addWall(iceWallImage, 350, 350, 120, 40);
        addWall(iceWallImage, 730, 350, 120, 40);
        addWall(iceWallImage, 350, 560, 120, 40);
        addWall(iceWallImage, 730, 560, 120, 40);

        addProp(presentsImage, 530, 50, 140, 140);
        addProp(presentsImage, 440, 110, 70, 70);
        addProp(presentsImage, 690, 110, 70, 70);
        addProp(xmasTreeImage, 60, 60, 100, 100);
        addProp(xmasTreeImage, 1040, 60, 100, 100);
        addProp(xmasTreeImage, 60, 640, 100, 100);
        addProp(xmasTreeImage, 1040, 640, 100, 100);
        addCocoa(250, 780, 70, 70);
        addCocoa(880, 780, 70, 70);

        addBouncePad(300, 280, 28, 14);
        addBouncePad(900, 280, 28, 14);
    }
        if (selectedMap === "mapXmasp6") {
        wallsVisible = true;
        addProp(presentsImage, 380, 180, 60, 60);
        addProp(presentsImage, 420, 110, 60, 60);
        addProp(presentsImage, 720, 110, 60, 60);
        addProp(presentsImage, 750, 180, 60, 60);
    }
    if (selectedMap === "coreMap") {
        wallsVisible = true;
        worldW = 1000;
        worldH = 2000;
        floors.push(new Floor(0, 0, 1000, 1000, sandFloorImage));
        floors.push(new Floor(0, 1000, 1000, 1000, sandFloorImage));
        addWall(concrete, 0, 450, 350, 20);
        addWall(concrete, 650, 450, 350, 20);
        addWall(concrete, 650, 1250, 350, 20);
        addWall(concrete, 0, 1250, 350, 20);
        addWall(concrete, 350, 850, 300, 20);
        addProp(crate, 200, 700, 50, 50);
        addProp(crate, 750, 700, 50, 50);
        addProp(crate, 250, 1500, 50, 50);
        addProp(crate, 700, 1500, 50, 50);
    }
    if (selectedMap === "coreMapXmas") {
        wallsVisible = true;
        worldW = 1000;
        worldH = 2000;
        floors.push(new Floor(0, 0, 1000, 1000, snowfloorImage));
        floors.push(new Floor(0, 1000, 1000, 1000, snowfloorImage));
        addWall(candyWallImage, 0, 450, 350, 20);
        addWall(candyWallImage, 650, 450, 350, 20);
        addWall(candyWallImage, 650, 1250, 350, 20);
        addWall(candyWallImage, 0, 1250, 350, 20);
        addWall(candyWallImage, 350, 850, 300, 20);
        addProp(presentsImage, 200, 700, 60, 60);
        addProp(presentsImage, 750, 700, 60, 60);
        addProp(snowmanImage, 250, 1500, 70, 70);
        addProp(snowmanImage, 700, 1500, 70, 70);
    }
        if (selectedMap === "map17p1") {
        wallsVisible = true;
        }
            if (selectedMap === "map17p2") {
        wallsVisible = true;
            }
            if (selectedMap === "map17p3") {
        wallsVisible = true;
            }
            if (selectedMap === "map17p4") {
        wallsVisible = true;
            }
            if (selectedMap === "map17p5") {
        wallsVisible = true;
            }
            if (selectedMap === "map17p6") {
        wallsVisible = true;
            }
    toggleWall.image = wallsVisible ? wallOnImage : wallOffImage;
}
const interactables = [];
let nearbyInteractable = null;
let interactionMessage = "";
let msgTimer = null;
let carriedItem = null;

function addBag(x, y, name = "Loot") {
    const bag = new interactable(x, y, "bag", name, (prop) => {
        if (!carriedItem){
            carriedItem = prop;
            prop.active = true;
            interactionMessage = `Picked up ${prop.message}`;
        }
    });
    bag.dx = 0;
    bag.dy = 0;
    interactables.push(bag);
}

function dropCarriedItem() {
    if (!carriedItem) return;
    const player = balls.find(ball => ball.isPlayer);
    if (player) {
        // const angle = Math.atan2(mouseY - player.y, mouseX - player.x);
        const angle = Math.atan2(aimY - player.y, aimX - player.x);
        carriedItem.x = player.x + Math.cos(angle) * 40;
        carriedItem.y = player.y + Math.sin(angle) * 40;
        carriedItem.dx = Math.cos(angle) * 8;
        carriedItem.dy = Math.sin(angle) * 8;
    }
    interactionMessage = `Dropped ${carriedItem.message}`;
    carriedItem.active = false;
    carriedItem = null;
    tutorialAction("drop");
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => interactionMessage = "", 2000);
}
class interactable {
    constructor(x, y, type, message, action) {
        this.x = x;
        this.y = y;
        this.width = 34;
        this.height = 34;
        this.type = type;
        this.message = message;
        this.action = action;
        this.used = false;
        this.active = false;
    }
    interact() {
        if (this.used) return;
        this.action(this);
        tutorialAction(this.type);
        clearTimeout(msgTimer);
        msgTimer = setTimeout(() => interactionMessage = "", 2000);
    }

    draw(ctx) {
        if (this.used) return;
        if (this.type === "battery" && batteryImage.complete && batteryImage.naturalWidth > 0) {
            if (this.used) return;
            ctx.drawImage(batteryImage, this.x, this.y, this.width, this.height);
        
        } else if (this.type === "generator" && selectedMap === "mapXmasp2"){
            ctx.drawImage(xmasgeneratorImage, this.x, this.y, this.width, this.height);
            } else if (this.type === "generator" && generatorImage.complete && generatorImage.naturalWidth > 0) {
            ctx.drawImage(generatorImage, this.x, this.y, this.width, this.height);
        }
        
        else if (this.type === "medbox"){
            ctx.fillStyle = "rgba(255, 0, 0, 0.5)";
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.fillStyle = "black";
            ctx.fillRect(this.x + 12, this.y + 5, 10, 24);
            ctx.fillRect(this.x + 5, this.y + 12, 24, 10);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, this.y, this.width, this.height);

        } else if (this.type === "locker"){
            ctx.fillStyle = "rgba(97, 97, 102, 0.91)";
            ctx.fillRect(this.x, this.y-10, this.width, this.height+20);
            ctx.fillStyle = "black";
            ctx.fillRect(this.x + 5, this.y - 5, 24, 24);
            ctx.fillRect(this.x + 5, this.y + 30, 24, 14);
            ctx.fillRect(this.x + 30, this.y, 4, 44);
        } else if (this.type === "pickup"){
            const img = weaponImages[this.message];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, this.x, this.y, this.width, this.height);
            }

            const img2 = itemImages[this.message];
            if (img2 && img2.complete && img2.naturalWidth > 0) {
                ctx.drawImage(img2, this.x, this.y, this.width, this.height);
            }


            if (this.message === "Ration") {
                ctx.fillStyle = "#d2b48c";
                ctx.fillRect(this.x, this.y + 10, 16, 6);
                ctx.fillStyle = "#8b4513";
                ctx.fillRect(this.x, this.y + 10, 16, 2);
            }
            if (this.message === "Water") {
                ctx.fillStyle = "#1e90ff";
                ctx.fillRect(this.x + 6, this.y + 10, 4, 16);
            }
        }
        ctx.fillStyle = this.type === "pickup" ? "rgba(255, 215, 0, 0.75)" : this.active ? "rgba(0, 255, 0, 0.5)" : "rgba(255, 0, 0, 0.5)";
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.fillStyle = isDarkMode ? "white" : "black";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.strokeStyle = isDarkMode ? "black" : "white";
        ctx.lineWidth = 1;
        ctx.strokeText((this.type === "pickup" ? this.message : this.type.toUpperCase()), this.x + 17, this.y + 48);
        ctx.fillText(this.type === "pickup" ? this.message : this.type.toUpperCase(), this.x + 17, this.y + 48);

    }
}
function addBattery(x,y, name = "Battery") {
    const battery = new interactable(x, y, "battery", name, (prop) => {
        if (!carriedItem){
            carriedItem = prop;
            prop.active = true;
            interactionMessage = `Picked up ${prop.message}`;
        }
    });
    battery.dx = 0;
    battery.dy = 0;
    interactables.push(battery);
}
function addGenerator(x, y, onPowerUp = null, name = "Generator") {
    const generator = new interactable(x, y, "generator", name, (prop) => {
        if (!prop.powered) {
            interactionMessage = `${prop.message} needs to be powered!`;
        } else {
            interactionMessage = `${prop.message} is already powered!`;
        }
    });
    generator.powered = false;
    generator.active = true;
    generator.onPowerUp = onPowerUp;
    interactables.push(generator);
}
function updateInteractables() {
    const player = balls.find(ball => ball.isPlayer);
    nearbyInteractable = null;
    if (!player) return;
    let closestDistance = 65;

    if (carriedItem) {
        if (player.isDead){
            dropCarriedItem();
        } else {
            carriedItem.x = player.x + 20;
            carriedItem.y = player.y + 20;
        }
    }
    for (const prop of interactables) {
        if (prop.used || prop === carriedItem) continue;
        // if (prop.type === "door") {

        // }
        if (prop.type === "bag" || prop.type === "battery" || prop.type === "pickup"){
            prop.x += prop.dx * dt;
            prop.y += prop.dy * dt;
            prop.dx *= Math.pow(0.9, dt);
            prop.dy *= Math.pow(0.9, dt);
            prop.x = Math.max(0, Math.min(worldW - prop.width, prop.x));
            prop.y = Math.max(0, Math.min(worldH - prop.height, prop.y));
        }
        const dx = player.x - (prop.x + 17);
        const dy = player.y - (prop.y + 17);
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (prop.type ==="battery"){
            for (const generator of interactables) {
                if (generator.type === "generator" && !generator.powered) {
                    const dist = Math.hypot((prop.x + 17) - (generator.x + 17), (prop.y + 17) - (generator.y + 17));
                    if (dist < 50) {
                        generator.powered = true;
                        generator.active = true;
                        prop.used = true;
                        interactionMessage = "Generator Powered!";
                        clearTimeout(msgTimer);
                        msgTimer = setTimeout(() => interactionMessage = "", 2000);
                        if (generator.onPowerUp) generator.onPowerUp();
                    }
                }
            }
        }
        if (distance < closestDistance) {
            closestDistance = distance;
            nearbyInteractable = prop;
        }
    }
}

const mapSpawns = {
    map4: { player: [canvas.width/2, canvas.height/2], enemies: [[300,50], [400, 50], [500, 50]]},
    map4p2: { player: [400,350], enemies: [[60,540], [740, 540], [400, 570]]},
    map5u: { player: [400,250], enemies: [[700,250], [800, 250], [600, 250]]},
    map5p3:{ player: [575,130], enemies: [[700,200], [700, 400], [700, 300]]},
    map5p4: { player: [400, 540]},
    map5p5: { player: [400, 540], enemies: [[300,50], [400, 50], [500, 50]]},
    map5p6: { player: [80, 300], enemies: [[700,200], [700, 400], [700, 300]]},
    map6: { player: [400, 300]},
    map6p2: { player: [80, 300], enemies: [[700,100], [700, 500]]},
    map6p3: { player: [400, 540]},
    map6p4: { player: [100, 400]},
    map7: { player: [400, 80],  enemies: [[100,500], [700,500], [400,560]] },
    map7p2: { player: [400, 540], enemies: [[100,80], [700,80], [400,60]] },
    map7p3: { player: [400, 540], enemies: [[60,540], [740,540], [100,300], [700,300]] },
    map7p4: { player: [60, 300],  enemies: [[740, 300]] },
    map7p5: { player: [400, 540], enemies: [[400,120]]},
    map7p6: { player: [400, 540], enemies: [[400, 80]] },
    map9: { player: [400, 590], enemies: []},
    map9p2: { player: [60, 300], enemies: [[740,150], [740, 300], [740, 450]]},
    map9p3: { player: [400, 540], enemies: [[60,60], [740,60], [60,540], [740,540]]},
    map9p4: { player: [80, 300], enemies: []},
    map9p5: { player: [80, 300], enemies: [[100,80], [700, 80], [400, 60]]},
    map9p6: { player: [80, 300], enemies: [[60, 540], [740, 540], [100, 300], [700, 300]]},
    map10p1: { player: [400, 340], enemies: [[60,60], [740,60]]},
    map11p1: { player: [400, 540], enemies: [[120,100], [400,100], [680,100]]},
    map11p2: { player: [400, 540], enemies: [[150,90], [400,90], [650,90]]},
    map11p3: { player: [400, 530], enemies: [[150,90], [400,220], [650,220]]},
    map11p4: { player: [400, 540], enemies: [[150,90], [400,90], [650,90]]},
    map11p5: { player: [400, 540], enemies: [[120, 100], [400, 100], [680, 100]]},
    map11p6: { player: [80, 300], enemies: [[720, 120], [720, 480], [400, 80]]},
    map11p7: { player: [400, 530], enemies: [[400, 150], [240, 150], [560, 150]]},
    map11p8: { player: [400, 540], enemies: [[80, 500], [720, 500], [720, 100], [80, 100]]},
    map12p1: { player: [400, 520], enemies: [[120, 80], [400, 80], [680, 80]]},
    map12p2: { player: [400, 540], enemies: [[150, 80], [400, 80], [650, 80]]},
    map12p3: { player: [400, 540], enemies: [[150, 80], [400, 80], [650, 80]]},
    map12p4: { player: [400, 540], enemies: [[200, 90], [400, 90], [600, 90]]},
    map13p1: { player: [400, 540], enemies: [[150, 80], [400, 80], [650, 80]]},
    map13p2: { player: [400, 540], enemies: [[150, 80], [400, 80], [650, 80]]},
    map13p3: { player: [400, 540], enemies: [[150, 80], [400, 80], [650, 80]]},
    map13p4: { player: [400, 540], enemies: [[150, 80], [400, 80], [650, 80]]},
    map13p5: { player: [400, 540], enemies: [[150, 80], [400, 80], [650, 80]]},
    map13p6: { player: [400, 540], enemies: [[150, 80], [400, 80], [650, 80]]},
    map14p1: { player: [400, 540], enemies: [[140, 100], [400, 80], [660, 100]]},
    map14p2: { player: [400, 540], enemies: [[140, 100], [400, 120], [660, 100]]},
    map14p3: { player: [400, 540], enemies: [[100, 100], [400, 80], [ 700, 100], [100, 500], [700, 500]]},
    map14p4: { player: [400, 540], enemies: [[150, 220], [400, 220], [650, 220]]},
    map14p5: { player: [400, 540], enemies: [[160, 100], [400, 90], [640, 100]]},
    map14p6: { player: [400, 540], enemies: [[160, 200], [400, 210], [640, 200]]},
    map15p1: { player: [400, 540], enemies: []}, 
    map15p2: { player: [650, 510], enemies: []}, 
    map15p3: { player: [400, 520], enemies: [[80, 80], [400, 70], [720, 80], [80, 300], [720, 300]]}, 
    map15p4: { player: [400, 530], enemies: [[120, 200], [400, 200], [680, 200]]}, 
    map16p1: { player: [400, 530], enemies: [[140, 150], [400, 140], [660, 150]]},
    map16p2: { player: [400, 530], enemies: [[120, 90], [400, 90], [720, 80], [680, 90]]},
    map16p3: { player: [400, 530], enemies: [[100, 80], [700, 80], [100, 300], [700, 300]]},
    map16p4: { player: [400, 530], enemies: [[150, 140], [650, 140], [400, 160]]},
    map16p5: { player: [400, 530], enemies: [[150, 100], [400, 100], [650, 100]]},
    map16p6: { player: [400, 530], enemies: [[180, 160], [400, 160], [620, 160]]},
    mapXmas: { player: [400, 300], enemies: [[240, 120], [570, 140], [720, 220], [80, 430]]},
    mapXmasp1: { player: [600, 450], enemies: [[200, 370], [1000, 370], [200, 680], [1000, 680], [600, 830]]},
    mapXmasp2: { player: [600, 700], enemies: [[500, 100], [700, 100]]},
    mapXmasp3: { player: [600, 700], enemies: [[200, 420], [1000, 420], [350, 220], [850, 220]]},
    mapXmasp4: { player: [600, 780], enemies: [[600, 250], [300, 200], [900, 200], [180, 480], [1020, 480]]},
    mapXmasp5: { player: [600, 780], enemies: [[600, 260], [220, 200], [980, 200], [260, 480], [940, 480]]},
    mapXmasp6: { player: [600, 450], enemies: [[600, 830]]},
    coreMap: { player: [500, 1000], enemies: [[200, 100], [500, 100], [800, 100]]},
    coreMapXmas: { player: [500, 1000], enemies: [[200, 100], [500, 100], [800, 100]]},
}
function pickEnemySpawn() {
    const list = mapSpawns[selectedMap]?.enemies;
    if (!list || list.length === 0) return null;
    const [x, y] = list[Math.floor(Math.random() * list.length)];
    return [x + (Math.random() - 0.5) * 24, y + (Math.random() - 0.5) * 24];
}
class Text {
    constructor(x, y, text, color, size) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.size = size;
    }

    draw(ctx) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = this.color;
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(this.text, this.x, this.y);
    }
}

let unlockedLoadouts = [];
let equippedGun = null;
let equippedMelee = null;

const loadoutItems = [
    {name: "Shotgun", cost: 15, action: () => currentWeapon = weapons.Shotgun},
    {name: "Sniper", cost: 20, action: () => currentWeapon = weapons.Sniper},
    {name: "Explosive Sniper", cost: 60, action: () => currentWeapon = weapons.ExplosiveSniper},
    {name: "Dual Wield", cost: 40, action: () => currentWeapon = weapons.DualWield},
    {name: "AK47", cost: 50, action: () => currentWeapon = weapons.AK47},
    {name: "Minigun", cost: 75, action: () => currentWeapon = weapons.Minigun},
    {name: "Flamethrower", cost: 65, action: () => currentWeapon = weapons.Flamethrower},
    {name: "Grenade Launcher", cost: 80, action: () => currentWeapon = weapons.GrenadeLauncher},
    {name: "Stun Gun", cost: 45, action: () => currentWeapon = weapons.StunGun},
    {name: "Burst Rifle", cost: 55, action: () => currentWeapon = weapons.BurstRifle},
    {name: "Railgun", cost: 100, action: () => currentWeapon = weapons.Railgun},
    {name: "Freeze Ray", cost: 70, action: () => currentWeapon = weapons.FreezeRay},
    {name: "Nodachi", cost: 25, isMelee : true, action: () => currentMelee = nodachi},
    {name: "Dragon Slayer", cost: 50, isMelee : true, action: () => currentMelee = dragonslayer},
    {name: "Acid Gun", cost: 80, action: () => currentWeapon = weapons.AcidGun},
    {name: "Laser Rifle", cost: 90, action: () => currentWeapon = weapons.LaserRifle},
    {name: "Desert Eagle", cost: 35, action: () => currentWeapon = weapons.DesertEagle},
    {name: "Uzi", cost: 35, action: () => currentWeapon = weapons.Uzi},
    {name: "AA12", cost: 60, action: () => currentWeapon = weapons.AA12},
    {name: "Frost Blade", cost: 35, isMelee : true, action: () => currentMelee = frostblade},
    {name: "Spear", cost: 15, isMelee : true, action: () => currentMelee = spear},
    {name: "Vampire Dagger", cost: 40, isMelee : true, action: () => currentMelee = vampiredagger},
    {name: "Double Barrel", cost: 35, action: () => currentWeapon = weapons.DoubleBarrel},
    {name: "Chainsaw", cost: 50, isMelee : true, action: () => currentMelee = chainsaw},
    {name: "War Hammer", cost: 45, isMelee : true, action: () => currentMelee = warhammer},
    {name: "Snowball Launcher", cost: 45, action: () => currentWeapon = weapons.SnowballLauncher},
    {name: "Candy Cane", cost: 25, isMelee : true, action: () => currentMelee = candycane}
    
];

function applyLoadout(){
    if (storyChapter=== "training") return;
    const gun = loadoutItems.find(item => item.name === equippedGun);
    if (gun) {
        gun.action();
    }
    const melee = loadoutItems.find(item => item.name === equippedMelee);
    if (melee) {
        melee.action();
    }
}

const weapons = {
    Pistol: new Gun("Pistol", 10, 3, Infinity),
    Shotgun: new Gun("Shotgun", 12, 1, 80, 5, 5, 0.5),
    Sniper: new Gun("Sniper", 100, 0.5, 50, 10, 1),
    ExplosiveSniper: new Gun("Explosive Sniper", 100, 0.5, 40, 10, 1,0,true,120,100),
    DualWield: new Gun("Dual Wield", 9, 5, Infinity),
    AK47: new Gun("AK47", 12, 5, 300, 7, 1, 0.1),
    Tank: new Gun("Tank", 25, 0.7, Infinity, 5, 3, 0.3),
    Minigun: new Gun("Minigun", 10, 14, 400, 8, 1, 0.25),
    Flamethrower: new Gun("Flamethrower", 2, 18, 400, 8, 2, 0.4),
    GrenadeLauncher: new Gun("Grenade Launcher", 5, 1.3, 24, 5, 1 ,0, false, 100, 80),
    FireworkGun: new Gun("Firework Gun", 0, 1.5, 30, 5, 1, 0, false, 95, 55),
    StunGun: new Gun("Stun Gun", 3, 2, 100, 9, 1, 0),
    BurstRifle: new Gun("Burst Rifle", 11, 2, 240, 8, 1, 0.04),
    Railgun: new Gun("Railgun", 220, 0.7, 25, 0, 1),
    FreezeRay: new Gun("Freeze Ray", 3, 14, 350, 9, 1, 0.15),
    AcidGun: new Gun("Acid Gun", 2, 8, 240, 2, 1, 0.2),
    LaserRifle: new Gun("Laser Rifle", 6, 25, 250, 0, 1),
    DesertEagle: new Gun("Desert Eagle", 45, 1.4, 70, 11, 1, 0),
    Uzi: new Gun("Uzi", 5, 12, 320, 8, 1, 0.3),
    AA12: new Gun("AA12", 7, 3.2, 120, 6, 5, 0.45),
    None: new Gun("None", 0, 0, 0),
    DoubleBarrel: new Gun("Double Barrel", 10, 0.65, 40, 6, 7, 0.65),
    SnowballLauncher: new Gun("Snowball Launcher", 18, 1.4, 40, 6, 1, 0.05, true, 75, 25)
};

const shopItems = {
    Guns: [
        { name: "Pistol", price: 0, oneTime: true,action: () => currentWeapon = weapons.Pistol },
        { name: "Shotgun", price: 25, oneTime: true,action: () => currentWeapon = weapons.Shotgun },
        { name: "Sniper", price: 30, oneTime: true,action: () => currentWeapon = weapons.Sniper },
        { name: "Explosive Sniper", price: 180, oneTime: true,action: () => currentWeapon = weapons.ExplosiveSniper },
        { name: "Dual Wield", price: 20, oneTime: true,action: () => currentWeapon = weapons.DualWield },
        { name: "AK47", price: 75, oneTime: true,action: () => currentWeapon = weapons.AK47 },
        { name: "Katana", price: 0, oneTime: true,action: () => currentMelee= katana },
        { name: "Nodachi", price: 70, oneTime: true,action: () => currentMelee= nodachi },
        { name: "Dragon Slayer", price: 300, oneTime: true,action: () => currentMelee= dragonslayer },
        { name: "Minigun", price: 325, oneTime: true, action: () => currentWeapon = weapons.Minigun},
        { name: "Flamethrower", price: 160, oneTime: true, action: () => currentWeapon = weapons.Flamethrower},
        { name: "Grenade Launcher", price: 180, oneTime: true, action: () => currentWeapon = weapons.GrenadeLauncher},
        { name: "Stun Gun", price: 30, oneTime: true, action: () => currentWeapon = weapons.StunGun},
        { name: "Burst Rifle", price: 75, oneTime: true, action: () => currentWeapon = weapons.BurstRifle},
        { name: "Railgun", price: 450, oneTime: true, action: () => currentWeapon = weapons.Railgun},
        { name: "Freeze Ray", price: 160, oneTime: true, action: () => currentWeapon = weapons.FreezeRay},
        { name: "Acid Gun", price: 300, oneTime: true, action: () => currentWeapon = weapons.AcidGun},
        { name: "Laser Rifle", price: 400, oneTime: true, action: () => currentWeapon = weapons.LaserRifle},
        { name: "Desert Eagle", price: 65, oneTime: true, action: () => currentWeapon = weapons.DesertEagle},
        { name: "Uzi", price: 60, oneTime: true, action: () => currentWeapon = weapons.Uzi},
        { name: "AA12", price: 160, oneTime: true, action: () => currentWeapon = weapons.AA12},
        { name: "Frost Blade", price: 75, oneTime: true, action: () => currentMelee = frostblade},
        { name: "Spear", price: 15, oneTime: true, action: () => currentMelee = spear},
        { name: "Vampire Dagger", price: 70, oneTime: true, action: () => currentMelee = vampiredagger},
        { name: "Double Barrel", price: 90, oneTime: true,action: () => currentWeapon = weapons.DoubleBarrel },
        { name: "Chainsaw", price: 160, oneTime: true, action: () => currentMelee = chainsaw},
        { name: "War Hammer", price: 150, oneTime: true, action: () => currentMelee = warhammer},
        { name: "Firework Gun", price: 100, oneTime: true, action: () => currentWeapon = weapons.FireworkGun},
        { name: "Snowball Launcher", price: 75, oneTime: true, action: () => currentWeapon = weapons.SnowballLauncher},
        { name: "Candy Cane", price: 30, oneTime: true, action: () => currentMelee = candycane}

    ],

    Utility: [
        { name: "Heal Package", price: 1, oneTime: false, action: () => objects.push(new Object("heal")) },
        { name: "Big Rock", price: 2, oneTime: false, action: () => objects.push(new Object("rock")) },
        { name: "Speed Boost", price: 3, oneTime: false, action: () => objects.push(new Object("speedboost")) },
        { name: "Mine", price: 4, oneTime: false, action: () => objects.push(new Object("mine")) },
        { name: "Refill Ammo", price: 15, oneTime: false, canBuy: () => canBuyAmmo(), action: () => refillAmmo(1) },
        { name: "Refill Ammo (25%)", price: 4, oneTime: false, canBuy: () => canBuyAmmo(), action: () => refillAmmo(0.25) },
        { name: "Med Station", price: 25, oneTime: false, action: () => addMedStation(Math.max(20, Math.min(canvas.width - 54, balls[0].x - 17)), Math.max(20, Math.min(canvas.height - 54, balls[0].y - 17))) },
        { name: "Sandevistan", price: 40, oneTime: true, action: () => {} },
        { name: "Molotov", price: 25, oneTime: true, action: () => {} }
    ],
    Skins: [
        { name: "Red Ball", price: 0, oneTime: true, action: () => setSkin("red") },
        { name: "Blue Ball", price: 0, oneTime: true, action: () => setSkin("blue") },
        ...accessories.map(name => ({ name,price: name=== "Crown" ? 10 : 0, oneTime: true, action: () => wearAccessory(name)})),
        { name: "Green Ball", price: 0, oneTime: true, action: () => setSkin("green") },
        { name: "Yellow Ball", price: 0, oneTime: true, action: () => setSkin("yellow") },
    ],
    Armor: [
        { name: "Leather Armor", price: 10, oneTime: true, action: () => equipArmor(5, "Leather Armor") },
        { name: "Iron Armor", price: 20, oneTime: true, action: () => equipArmor(10, "Iron Armor") },
        { name: "Gold Armor", price: 35, oneTime: true, action: () => equipArmor(15, "Gold Armor") },
        { name: "Cool Armor", price: 50, oneTime: true, action: () => equipArmor(20, "Cool Armor") }
    ]
};

function canBuyAmmo() {
    return currentWeapon.ammo !== Infinity && currentWeapon.ammo < currentWeapon.maxammo;
}
function refillAmmo(amt) {
    const add = Math.max(10, Math.ceil(currentWeapon.maxammo * amt));
    currentWeapon.ammo = Math.min(currentWeapon.maxammo, currentWeapon.ammo + add);
}
function getMaxHealth() {
    if ((gameMode === "wave" || gameMode === "endless") && modifiers.glassCannon) return 1;
    return stats.health + stats.armor * 5;
}

function wearAccessory(accessoryName) {
    const player = balls.find(ball => ball.isPlayer);
    if (!player) return;
    player.accessory = accessoryName;
}

function drawEnemyHat(enemy) {
    if (enemy.weapon === "Giant Snowman" && !enemy.remove) {
        ctx.drawImage(snowmanImage, enemy.x - 50, enemy.y - 50, 100, 100);
        return;
    }
    if (!enemy.isEnemy || enemy.remove || !enemy.accessory) return;
    const image = accessoryImages[enemy.accessory];
    if (!image || !image.complete || image.naturalWidth === 0) return;
    
    let width = enemy.radius * enemy.size *2;
    let height = enemy.radius * enemy.size *2;
    let x = enemy.x - enemy.radius * enemy.size;
    let y = enemy.y - enemy.radius * enemy.size;

    if(enemy.accessory === "Glasses"){
        width= enemy.radius*2;
        height= enemy.radius*2;
    }
    if(enemy.accessory === "Top Hat"){
        y=enemy.y - enemy.radius-25;
        width= enemy.radius*2;
        height= enemy.radius*2;
    }
    if(enemy.accessory === "Crown"){
        y=enemy.y - enemy.radius-90;
        width= enemy.radius*5;
        height= enemy.radius*5;
    }
    if(enemy.accessory === "Monocle"){
        width= enemy.radius*2;
        height= enemy.radius*2;
    }
    if(enemy.accessory === "Shield"){
        width= enemy.radius*3;
        height= enemy.radius*3;
    }
    if (enemy.accessory === "Santa Hat" || enemy.accessory === "Elf Hat W/ Ears" || enemy.accessory === "Top Hat") {
        y = enemy.y - enemy.radius * enemy.size - 25 * enemy.size;
        width = enemy.radius * 2 * enemy.size;
        height = enemy.radius * 2 * enemy.size;
    }
    ctx.drawImage(image, x, y, width, height);
}
function getAccessory() {
    const player = balls.find(ball => ball.isPlayer);
    if (!player) return;

    if (player.armorName === "Cool Armor") {
        const armorImage = accessoryImages["Cool Armor"];

        ctx.drawImage(
            armorImage,
            player.x - player.radius,
            player.y - player.radius,
            player.radius * 2,
            player.radius * 2
        );

}

    const image = accessoryImages[player.accessory];

    if(!image||!image.complete||image.naturalWidth===0){
        return null;
    }
    let width = player.radius * 2;
    let height = player.radius * 2;
    let x = player.x - player.radius;
    let y = player.y - player.radius;

    
    if(player.accessory==="Glasses"){
        width= player.radius*2;
        height= player.radius*2;
    }
    if(player.accessory==="Top Hat"){
        y=player.y - player.radius-25;
        width= player.radius*2;
        height= player.radius*2;
    }
    if(player.accessory==="Crown"){
        y=player.y - player.radius-25;
        width= player.radius*2;
        height= player.radius*2;
    }
    if(player.accessory==="Monocle"){
        width= player.radius*2;
        height= player.radius*2;
    }
    if (player.accessory === "Santa Hat" || player.accessory === "Elf Hat" || player.accessory === "Elf Hat W/ Ears") {
        y = player.y - player.radius - 25;
        width = player.radius * 2;
        height = player.radius * 2;
    }
    ctx.drawImage(image, x, y, width, height);
}
function equipArmor(armorValue, armorName) {
    const player = balls.find(ball => ball.isPlayer);
    if (!player) return;

    const oldMaxHealth = player.maxHealth;
    player.armorName=   armorName;
    stats.armor = armorValue;
    player.maxHealth = getMaxHealth();

    player.health = Math.min(
        player.health + (player.maxHealth - oldMaxHealth),
        player.maxHealth
    );
}



let itemButtons = [];


let currentWeapon = weapons.Pistol;

function gunDraw() {
    const player = balls.find(ball => ball.isPlayer);
    if (!player) return;
    
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(currentWeapon.angle);
    if (currentWeapon.name === "Dual Wield") {
        const image = weaponImages["Pistol"];

        if (image && image.complete && image.naturalWidth > 0) {
            ctx.drawImage(image, 0, -player.radius-19, currentWeapon.width+5, currentWeapon.height+25);
            ctx.drawImage(image, 0, 10, currentWeapon.width+5, currentWeapon.height+25);
        } else {
            ctx.fillStyle = "black";
            ctx.fillRect(0, -22, currentWeapon.width, currentWeapon.height);
            ctx.fillRect(0, 10, currentWeapon.width, currentWeapon.height);
        }
    } else {
        const image = weaponImages[currentWeapon.name];

        if (image && image.complete && image.naturalWidth > 0) {
            ctx.drawImage(
                image,
                currentWeapon.offsetX,
                currentWeapon.offsetY,
                currentWeapon.width + 5,
                currentWeapon.height + 25
            );
        }
    }
    ctx.restore();
}


function buyItem(item) {
    const cost = shopFree ? 0 : item.price ?? 0;

    if (item.oneTime && Owned.includes(item.name)) {
        item.action();
        showCategory(currentCategory);
        return;
    }
    if (item.canBuy && !item.canBuy()){
        playSound();
        return;
    }
    if (money >= cost) {
        money -= cost;
        if (item.oneTime) {
            Owned.push(item.name);
        }
        item.action();
        if (currentCategory === "Guns") tutorialAction("equipWeapon");
        showCategory(currentCategory);
    } else {
        playSound();
    }
}
function sellItem(item) {
    if (shopFree || currentCategory !== "Guns") return;
    if (!item.oneTime || !Owned.includes(item.name) || (item.price ?? 0) <= 0) {
        playSound();
        return;
    }
    const refund = Math.floor(item.price / 2);
    money += refund;
    Owned = Owned.filter(name => name !== item.name);
    if (currentWeapon.name === item.name) currentWeapon = weapons.Pistol;
    if (currentMelee.name === item.name) currentMelee = katana;
    interactionMessage = `Sold ${item.name} for $${refund}`;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => {
        interactionMessage = "";
    }, 2000);
    showCategory(currentCategory);
}
function drawEnemyHealthBar(enemy) {
    if(!showEnemyHealthbars || (!enemy.isEnemy && !enemy.isAlly) || enemy.isDead || enemy.remove) return;
    
    const barWidth = enemy.radius * 2;
    const barHeight = 5;
    const barX = enemy.x - barWidth / 2;
    const barY = enemy.y - enemy.radius - 10;

    ctx.fillStyle = "red";
    ctx.fillRect(barX, barY, barWidth, barHeight);

    ctx.fillStyle = enemy.shielded ? "yellow" : "green";
    ctx.fillRect(barX, barY, barWidth * (enemy.health / enemy.maxHealth), barHeight);
}

function pauseGame() {
    paused = true;
    tutorialAction("pause");
    pausedImage = ctx.getImageData(0, 0, canvas.width, canvas.height);
    pauseMenu.visible = true;
    keybindsButton.text = "N/A during pause";
    keys = {};
}

function resumeGame() {
    paused = false;
    pausedImage = null;
    pauseMenu.visible = false;
    settings.visible = false;
    keybindsButton.text = "Keybinds";
    keys = {};
    clickedFrame = null;
}

function quitGame() {
    Owned = Owned.filter(name => shopItems.Skins.some(item => item.name === name));
    resumeGame();
    balls = balls.filter(ball => ball.isPlayer);
    const player = balls[0];
    player.health = player.maxHealth;
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
    player.dx = 0;
    player.dy = 0;
    player.isDead = false;
    for (const w of globalThis.Object.values(weapons)) w.ammo = w.maxammo;
    weapons.Pistol.maxammo = Infinity;
    weapons.Pistol.ammo = Infinity;
    weapons.DualWield.maxammo = Infinity;
    weapons.DualWield.ammo = Infinity;
    if (trainingPrevClass){
        applyClass(trainingPrevClass);
        trainingPrevClass = null;
    }
    applyClass(selectedClass);
    objects = [];
    explosions = [];
    grenades = [];
    turrets = [];
    rebinding = null;
    speedBoost = 0;
    sandevistanUntil = 0;
    blackoutActive = false;
    cutscene = null;
    combo = 0;
    comboTimer = 0;
    for (const state of globalThis.Object.values(overheat)) {
        state.heat = 0;
        state.locked = false;
    }
    for (const a of abilities) a.lastUsed = -Infinity;
    menu.visible = false;
    shopmenu.visible = false;
    skinsmenu.visible = false;
    settings.visible = false;
    keybindsmenu.visible = false;
    workbenchMenu.visible = false;
    spawnerMenu.visible = false;
    coreMenu.visible = false;
    sandboxGodMode = false;
    sandboxInfiniteAmmo = false;

    worldW = canvas.width;
    worldH = canvas.height;
    camX = 0;
    camY = 0;
    enemyCounter = 0;
    wave = 1;
    money = 0;
    waveIndicator = null;
    waveSpawnTimers.forEach(clearTimeout);
    waveSpawnTimers = [];
    pendingWaveSpawns = 0;
    waveStart = false;
    storyTimerEnd = null;
    introStart = 0;
    showUpgradePrompt = false;
    gameMode = null;
    doubleCashWave = false
    activeEvent = null
    player.maxHealth = getMaxHealth();
    player.health = player.maxHealth;
    gameScreen = "mainMenu";
    clearDialogue();
}

function updateBindText(){
    for (const [key, name] of bindNames) {
        if (rebinding === key) {
            bindButtons[key].text = name + ": ...";
        } else {
            bindButtons[key].text = name + ": " + binds[key].toUpperCase();
        }
    }
}

const info = new Frame(
    50, 50, 150, 70, "lightblue", 0, null, false, "Info"
);
const infotext1 = new Text(
    60, 60, "Ammo: Infinity", isDarkMode ? "#fffefe" : "#000000", 14
);
const infotext2 = new Text(
    60, 80, `Health: ${getMaxHealth()}`, isDarkMode ? "#fffefe" : "#000000", 14
);
info.addText(infotext1);
info.addText(infotext2);
const pauseMenu = new Frame(
    250, 250, 300, 250, "lightgray", 0.5, null, false, "Pause Menu"
);
const pauseMenuButton1 = new Button(
    300, 300, 200, 50, "Resume Game", "lightgreen", 0.5
);
const pauseMenuButton2 = new Button(
    300, 360, 200, 50, "Quit Game", "lightcoral", 0.5
);
const pauseMenuButton3 = new Button(
    300, 420, 200, 50, "Settings", "lightblue", 0.5
);
pauseMenu.addButton(pauseMenuButton2);
pauseMenu.addButton(pauseMenuButton1);
pauseMenu.addButton(pauseMenuButton3);
const mainmenu = new Frame(
    250, 250, 300, 300, "lightgray", 0.5, null, false, "Main Menu"
);
const mainmenuButton1 = new Button(
    300, 300, 200, 50, "Start Game", "lightgreen", 0.5
);
const mainmenuLoadButton = new Button(
    300, 365, 200, 50, "Start game and load data", "lightblue", 0.75
)
const festiveModeButton = new Button(
    300, 460, 200, 45, "Festive Mode: ON", "lightgreen", 0.85
);
const menubutton = new Button(
    25, 300, 50, 50, "Menu", "lightgreen", 1
);
const skipTrainingButton = new Button(
canvas.width - 120, 60, 100, 35, "Skip Stage", "orange", 0.8
)
const readyButton = new Button(canvas.width / 2 - 100, 80, 200, 45, "Start Mission", "lightgreen", 0.9);
const mobilebutton = new Button(
    canvas.width-50, canvas.height-50, 50, 50, "Mobile", "lightblue", 1
);
const mobileW = new Button(
    75, canvas.height-150, 75, 75, "W", "lightblue", 1
)
const mobileA = new Button(
    0, canvas.height-75, 75, 75, "A", "lightblue", 1
)
const mobileS = new Button(
    75, canvas.height-75, 75, 75, "S", "lightblue", 1
)
const mobileD = new Button(
    150, canvas.height-75, 75, 75, "D", "lightblue", 1
)
const mobileShoot = new Button(
    canvas.width-150, canvas.height-75, 75, 75, "Shoot", "lightyellow", 1
);
mobileW.visible=false;
mobileA.visible=false;
mobileS.visible=false;
mobileD.visible=false;
mobileShoot.visible=false;
const menu = new Frame(
    250, 250, 300, 250, "lightgray", 0.5, null, true, "Menu"
);

const settings = new Frame(
    400, 200, 300, 240, "darkgray", 0.5, null, true, "Settings"
);
let settingsTab = "game";
const settingsGameTab = new Button(
    410, 235, 135, 30, "Game", "lightgreen", 0.8
);
const settingsDataTab = new Button(
    555, 235, 135, 30, "Data", "lightgray", 0.8
)
const keybindsButton = new Button(
    610, 350, 90, 50, "Keybinds", "lightgray", 0.5
);
const globalStopFollow = new Button(
    265, 345, 130, 40, "Stop Follow", "red", 0.5
);
const bgButton = new Button(
    450, 250, 150, 50, "Change Background", "lightgray", 0.5
);
const toggleWall = new Button(
    450, 300, 150, 50, "Toggle Wall", "lightgray", 0.5
);
toggleWall.image = wallsVisible ? wallOnImage : wallOffImage;
const toggleSound = new Button(
    450, 350, 150, 50, "Toggle Sound", "lightgray", 0.5
);
toggleSound.image = soundOnImage;
const volDown = new Button(
    610, 300, 40, 50, "-", "lightgray", 0.5
);
const volUp = new Button(
    655, 300, 40, 50, "+", "lightgray", 0.5
);
const volText = new Text(
    610, 260, "Vol: 100%", "black", 14
);

// const keybindsmenu = new Frame(
//     200, 120, 400, 450, "lightgray", 0.5, null, true, "Keybinds"
// );


// for (let i=0; i<bindNames.length; i++) {
//     const [key, name] = bindNames[i];
//     const button = new Button(
//         keybindsmenu.x + 10 + Math.floor(i / 9) * 195,
//         keybindsmenu.y + 45 + (i % 9) * 40,
//         185, 32, name, "lightgray", 0.5
//     );
//     keybindsmenu.addButton(button);
//     bindButtons[key] = button;
// }
// const resetBindsButton = new Button(
//     keybindsmenu.x + 100, keybindsmenu.y + 400,
//     200, 30, "Reset to Default", "lightcoral", 0.75
// );
// keybindsmenu.addButton(resetBindsButton);
// updateBindText();

const keybindsmenu = new Frame(
    200, 120, 400, 290, "lightgray", 0.5, null, true, "Keybinds"
);
let keybindsTab = "combat";
const keybindCombatTab = new Button(210, 160, 120, 30, "Combat", "lightgreen", 0.8);
const keybindAbilityTab = new Button(340, 160, 120, 30, "Abilities", "lightgray", 0.8);
const keybindUITab = new Button(470, 160, 120, 30, "UI", "lightgray", 0.8);

const keybindTabs = {
    combat: ["up", "down", "left", "right", "shoot", "melee", "dodge", "speed"],
    abilities: ["ability", "ability1", "ability2", "ability3", "ability4", "ability5", "ability6", "ability7"],
    ui: ["menu", "shop", "health"]
}
for (let i = 0; i < bindNames.length; i++) {
    const [key, name] = bindNames[i];
    bindButtons[key] = new Button(0, 0, 180, 30, name, "lightgray", 0.5);
}
const resetBindsButton = new Button(
    keybindsmenu.x + 100, keybindsmenu.y + 240, 200, 30, "Reset to Default", "lightcoral", 0.75
)

function setKeybindsTab(tab) {
    keybindsTab = tab;
    rebinding = null;
    keybindsmenu.buttons = [];

    keybindCombatTab.x = keybindsmenu.x + 10;
    keybindCombatTab.y = keybindsmenu.y + 40;
    keybindCombatTab.color = keybindsTab === "combat" ? "lightgreen" : "lightgray";

    keybindAbilityTab.x = keybindsmenu.x + 140;
    keybindAbilityTab.y = keybindsmenu.y + 40;
    keybindAbilityTab.color = keybindsTab === "abilities" ? "lightgreen" : "lightgray";

    keybindUITab.x = keybindsmenu.x + 270;
    keybindUITab.y = keybindsmenu.y + 40;
    keybindUITab.color = keybindsTab === "ui" ? "lightgreen" : "lightgray";

    keybindsmenu.addButton(keybindCombatTab);
    keybindsmenu.addButton(keybindAbilityTab);
    keybindsmenu.addButton(keybindUITab);

    const list = keybindTabs[keybindsTab] || [];
    for (let i = 0; i < list.length; i++) {
        const key = list[i];
        const btn = bindButtons[key];
        btn.x = keybindsmenu.x + 10 + Math.floor(i / 4) * 200;
        btn.y = keybindsmenu.y + 80 + (i % 4) * 40;
        btn.width = 180;
        btn.height = 30;
        keybindsmenu.addButton(btn);
    }

    resetBindsButton.x = keybindsmenu.x + 100;
    resetBindsButton.y = keybindsmenu.y + 240;
    keybindsmenu.addButton(resetBindsButton);
    updateBindText();
}
setKeybindsTab("combat");

const button = new Button(
    265, 295, 130, 40, "Move Ball", "darkgray", 0.5
);

const button2 = new Button(
    405, 295, 130, 40, "Stop Ball", "darkgray", 0.5
);

const button3 = new Button(
    265, 445, 270, 40, "Add Moving Ball", "darkblue", 0.5
);
const button4 = new Button(
    265, 395, 130, 40, "Skins inventory", "lightyellow", 0.5
);
const clearEnemiesButton = new Button(
    265, 495, 270, 40, "Clear Enemies", "crimson", 0.5
);

const spawnerButton = new Button(
    265, 545, 270, 40, "Spawner Panel", "lightblue", 0.75
);
const spawnerMenu = new Frame(
    150, 80, 460, 470, "lightgray", 0.85, null, true, "Sandbox Spawner"
);
// const spawnerEnemies = [
//     "Katana",
//     "Nodachi",
//     "Dragon Slayer",
//     "Pistol",
//     "Shotgun",
//     "Sniper",
//     "AK47",
//     "Minigun",
//     "Bomber",
//     "Flamethrower",
//     "Summoner",
//     "Tank",
//     "Mutant",
//     "Outpost Commander",
//     "Shielder",
//     "Medic"
// ]
const spawnerTabs = {
    Normal: [
    "Katana",
    "Nodachi",
    // "Dragon Slayer",
    "Pistol",
    "Shotgun",
    "Sniper",
    "AK47",
    "Minigun",
    "Bomber",
    "Flamethrower",
    // "Summoner",
    // "Tank",
    // "Mutant",
    // "Outpost Commander",
    "Shielder",
    "Medic",
    ],
    Special: [
        "Dragon Slayer",
        "Summoner",
        "Tank",
        "Mutant",
        "Outpost Commander"
    ],
    Christmas: [
        "Evil Elf",
        "Snowman",
        "Giant Snowman",
        "Nutcracker",
        "Grinch"
    ]
};
let spawnerTab = "Normal";
let spawnerCount = 1;
let sandboxGodMode = false;
let sandboxInfiniteAmmo = false;
const buttonshop = new Button(
    405, 395, 130, 40, "Shop", "lightgreen", 0.5
);


const buttonshopGun = new Button(
    400, 450, 50, 50, "Guns", "purple", 0.5
);
const buttonshopUtil = new Button(
    450, 450, 50, 50, "Utility", "purple", 0.5
);
const buttonshopSkins = new Button(
    500, 450, 50, 50, "Skins", "purple", 0.5
);
const buttonshopArmor = new Button(
    550, 450, 50, 50, "Armor", "purple", 0.5
);

const shopNextButton = new Button(
    650, 450, 50, 50, "Next", "lightgray", 0.5
);
const shopPrevButton = new Button(
    600, 450, 50, 50, "Prev", "lightgray", 0.5
);

const shopPageText = new Text(
    475,420, "Page 1/1", "black", 14
);
const filterButton = new Button(
    410, 240, 90, 30, "Filter: All", "lightblue", 1
);
const sortButton = new Button(
    510, 240, 90, 30, "Sort: Default", "lightblue", 1
);
let shopFilter = "All";
let shopSort = "Normal";
const meleeNames = ["Katana", "Nodachi", "Dragon Slayer", "Frost Blade", "Spear", "Vampire Dagger", "Chainsaw", "War Hammer", "Candy Cane"];

// const button5 = new Button(
//     500, 500, 50, 50, "red ball", "red", 0.5
// );
// const button6 = new Button(
//     550, 500, 50, 50, "blue ball", "blue", 0.5
// );
// const button7 = new Button(
//     500, 550, 50, 50, "green ball", "green", 0.5
// );
// const button8 = new Button(
//     550, 550, 50, 50, "yellow ball", "yellow", 0.5
// );
const buttonSettings = new Button(
    405, 345, 130, 40, "Settings", "lightgray", 0.5
);

const skinsmenu = new Frame(
    400, 200, 300, 250, "orange", 0.5, null, true, "Skins Menu"

);

const shopmenu = new Frame(
    400, 200, 350, 250, "lightgreen", 0.5, null, true, "Shop Menu"

);

const coreMenu = new Frame(
    250, 160, 300, 215, "lightgray", 0.85, null, true, "Core Upgrades"
);
const coreMoneyText = new Text(265, 200, "Money: 0", "black", 14);
const coreHealthButton = new Button(265, 225, 270, 40, "", "lightgreen", 0.5);
const coreRegenButton = new Button(265, 275, 270, 40, "", "lightcoral", 0.5);
const coreShieldButton = new Button(265, 325, 270, 40, "", "lightblue", 0.5);
coreMenu.addText(coreMoneyText);
coreMenu.addButton(coreHealthButton);
coreMenu.addButton(coreRegenButton);
coreMenu.addButton(coreShieldButton);
const workbenchMenu = new Frame(
    250, 160, 300, 315, "lightgray", 0.85, null, true, "Workbench"
);
const workbenchScrapText = new Text(265, 200, "Scrap: 0", "black", 14);
const craftAmmoButton = new Button(265, 230, 270, 40, "Craft Ammo (5 Scrap)", "lightblue", 0.5);
const craftMedkitButton = new Button(265, 280, 270, 40, "Craft Medkit (10 Scrap)", "lightgreen", 0.5);
const craftGunButton = new Button(265, 330, 270, 40, "Craft Gun (20 Scrap)", "lightyellow", 0.5);
const craftArmorButton = new Button(265, 380, 270, 40, "Craft Armor (15 Scrap)", "lightcoral", 0.5);
const craftBarricadeButton = new Button(265, 430, 270, 40, "Craft Barricade (5 Scrap)", "lightgray", 0.5);
workbenchMenu.addText(workbenchScrapText);
workbenchMenu.addButton(craftAmmoButton);
workbenchMenu.addButton(craftMedkitButton);
workbenchMenu.addButton(craftGunButton);
workbenchMenu.addButton(craftArmorButton);
workbenchMenu.addButton(craftBarricadeButton);
mainmenu.addButton(mainmenuButton1);
mainmenu.visible=true;

menu.addButton(button);
menu.addButton(button2);
menu.addButton(button3);
menu.addButton(button4);
menu.addButton(buttonshop);
menu.addButton(buttonSettings);
menu.addButton(globalStopFollow);
// skinsmenu.addButton(button5);
// skinsmenu.addButton(button6);
// skinsmenu.addButton(button7);
// skinsmenu.addButton(button8);
let inventoryButtons = [];

const saveButton = new Button(410, 405, 85, 35, "Save", "lightgreen", 0.5);
const loadButton = new Button(505, 405, 85, 35, "Load", "lightblue", 0.5);
const clearButton = new Button(600, 405, 85, 35, "Clear", "lightcoral", 0.5);
const autoSaveButton = new Button(420, 445, 275, 30, "Auto Save", "lightgray", 0.5);
const mouseButton = new Button(420, 480, 275, 30, "Mouse Combat: Off", "lightgray", 0.5);
const healthbarButton = new Button(420, 515, 275, 30, "Enemy Healthbars: On", "lightgray", 0.5);
// settings.addButton(saveButton);
// settings.addButton(loadButton);
// settings.addButton(clearButton);
// settings.addButton(autoSaveButton);
// settings.addButton(mouseButton);
// settings.addButton(healthbarButton);
// settings.addButton(bgButton);
// settings.addButton(toggleWall);
// settings.addButton(toggleSound);
// settings.addButton(volDown);
// settings.addButton(volUp);
// settings.addText(volText);
// settings.addButton(keybindsButton);
function setSettingsTab(tab) {
    settingsTab = tab;
    settings.buttons = [];
    settings.texts = [];

    settingsGameTab.x = settings.x + 10;
    settingsGameTab.y = settings.y + 40;
    settingsGameTab.width = 130;
    settingsGameTab.height = 30;
    settingsGameTab.color = settingsTab === "game" ? "lightgreen" : "lightgray";

    settingsDataTab.x = settings.x + 160;
    settingsDataTab.y = settings.y + 40;
    settingsDataTab.width = 130;
    settingsDataTab.height = 30;
    settingsDataTab.color = settingsTab === "data" ? "lightgreen" : "lightgray";

    settings.addButton(settingsGameTab);
    settings.addButton(settingsDataTab);

    if (settingsTab === "game") {
        bgButton.x = settings.x + 10;
        bgButton.y = settings.y + 80;
        bgButton.width = 130;
        bgButton.height = 30;

        toggleWall.x = settings.x + 160;
        toggleWall.y = settings.y + 80;
        toggleWall.width = 130;
        toggleWall.height = 30;

        mouseButton.x = settings.x + 10;
        mouseButton.y = settings.y + 120;
        mouseButton.width = 130;
        mouseButton.height = 30;

        healthbarButton.x = settings.x + 160;
        healthbarButton.y = settings.y + 120;
        healthbarButton.width = 130;
        healthbarButton.height = 30;

        toggleSound.x = settings.x + 10;
        toggleSound.y = settings.y + 160;
        toggleSound.width = 130;
        toggleSound.height = 30;

        keybindsButton.x = settings.x + 160;
        keybindsButton.y = settings.y + 160;
        keybindsButton.width = 130;
        keybindsButton.height = 30;

        volText.x = settings.x + 10;
        volText.y = settings.y + 200;

        volDown.x = settings.x + 160;
        volDown.y = settings.y + 200;
        volDown.width = 60;
        volDown.height = 30;

        volUp.x = settings.x + 230;
        volUp.y = settings.y + 200;
        volUp.width = 60;
        volUp.height = 30;

        settings.addButton(bgButton);
        settings.addButton(toggleWall);
        settings.addButton(mouseButton);
        settings.addButton(healthbarButton);
        settings.addButton(toggleSound);
        settings.addButton(keybindsButton);
        settings.addButton(volDown);
        settings.addButton(volUp);
        settings.addText(volText);
    } else if (settingsTab === "data") {
        saveButton.x = settings.x + 10;
        saveButton.y = settings.y + 80;
        saveButton.width = 80;
        saveButton.height = 40;

        loadButton.x = settings.x + 106;
        loadButton.y = settings.y + 80;
        loadButton.width = 80;
        loadButton.height = 40;

        clearButton.x = settings.x + 210;
        clearButton.y = settings.y + 80;
        clearButton.width = 80;
        clearButton.height = 40;

        autoSaveButton.x = settings.x + 10;
        autoSaveButton.y = settings.y + 130;
        autoSaveButton.width = 280;
        autoSaveButton.height = 40;

        settings.addButton(saveButton);
        settings.addButton(loadButton);
        settings.addButton(clearButton);
        settings.addButton(autoSaveButton);
    }
}
setSettingsTab("game");
shopmenu.addButton(buttonshopGun);
shopmenu.addButton(buttonshopUtil);
shopmenu.addButton(buttonshopSkins);
shopmenu.addButton(buttonshopArmor);
shopmenu.addButton(shopNextButton);
shopmenu.addButton(shopPrevButton);
shopmenu.addText(shopPageText);
shopmenu.addButton(filterButton);
shopmenu.addButton(sortButton);

function getShopItems(category) {
    let items = shopItems[category];
    if (category === "Guns" && shopFilter === "Guns") {
        items = items.filter(item => !meleeNames.includes(item.name));
    }
    if (category === "Guns" && shopFilter === "Melee") {
        items = items.filter(item => meleeNames.includes(item.name));
    }
    if (shopFilter === "Owned") {
        items = items.filter(item => Owned.includes(item.name) || item.price === 0);
    }
    if (shopSort === "Cheap") {
        items = [...items].sort((a, b) => a.price - b.price);
    }
    if (shopSort === "Expensive") {
        items = [...items].sort((a, b) => b.price - a.price);
    }
    return items;
}

function showCategory(category) {
    currentCategory = category;

    // const items = shopItems[category];
    const items = getShopItems(category);
    const totalPages = Math.max(1, Math.ceil(items.length / SHOP_ITEMS_PER_PAGE));

    shopPage = Math.max(0, Math.min(shopPage, totalPages - 1));

    shopPageText.text = `Page ${shopPage + 1}/${totalPages}`;

    const pageItems = items.slice(
        shopPage * SHOP_ITEMS_PER_PAGE,
        (shopPage + 1) * SHOP_ITEMS_PER_PAGE
    );

    itemButtons = pageItems.map((item, index) => ({
        item,
        button: new Button(
            shopmenu.x + 10 + (index % 2) * 100,
            shopmenu.y + 80 + Math.floor(index / 2) * 45,
            90,
            35,
            (item.oneTime && Owned.includes(item.name)) ? `${item.name} (Owned)` : `${item.name} $${shopFree ? 0 : (item.price ?? 0)}`,
            (currentWeapon.name === item.name || currentMelee.name === item.name || balls[0].accessory === item.name) ? "lightgreen" : "lightgray",
            1
        )
    }));
    itemButtons.forEach(e => {
    if (currentWeapon.name === e.item.name || currentMelee.name === e.item.name || balls[0].accessory === e.item.name) {
        e.button.text = `${e.item.name} (Equipped)`;
    }
});
}

function updateShopHover() {
    hoveredShopItem = null;

    if (!shopmenu.visible) return;

    for (const entry of itemButtons) {
        const button = entry.button;
        if (
            mouseX >= button.x &&
            mouseX <= button.x + button.width &&
            mouseY >= button.y &&
            mouseY <= button.y + button.height &&
            mouseX >= shopmenu.x &&
            mouseX <= shopmenu.x + shopmenu.width &&
            mouseY >= shopmenu.y &&
            mouseY <= shopmenu.y + shopmenu.height
        ) {
            hoveredShopItem = entry.item;
            break;
        }
    }
}

function drawUpgradePrompt() {
    ctx.fillStyle = isDarkMode ? "#252525" : "#f0f0f0";
    ctx.fillRect(150, 180, 500, 220);
    ctx.fillStyle = isDarkMode ? "white" : "black";
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Upgrade stats", canvas.width / 2, 200);

    upgradeButtons[0].x = 175;
    upgradeButtons[1].x = 325;
    upgradeButtons[2].x = 475;
    for (const button of upgradeButtons) {
        button.y = 250;
        button.width = 140;
        button.height = 90;
        button.draw(ctx);
    }

    if (justClicked) {
        const player = balls.find(ball => ball.isPlayer);

        if (upgradeButtons[0].isPressed()) {
            stats.health += 25;
            if (player) {
                player.maxHealth = getMaxHealth();
                player.health += 25;
            }
        } else if (upgradeButtons[1].isPressed()) {
            stats.speed *= 1.15;
            if (player) {
                player.speed *= 1.15;
            }
        } else if (upgradeButtons[2].isPressed()) {
            stats.damage *= 1.2;
        } else return;
        showUpgradePrompt = false;
    }
}
function drawWaveIndicator() {
    if (!waveIndicator) return;
    if (waveIndicator.endsAt-Date.now() <= 0) {
        return;
    }

    const sec = Math.ceil((waveIndicator.endsAt - Date.now()) / 1000);
    ctx.save();
    ctx.fillStyle = isDarkMode ? "white" : "black";
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(`Wave ${waveIndicator.wave} - Reward: ${waveIndicator.reward} - ${sec}s`, canvas.width / 2, 100);
    ctx.restore();
}
function drawCaptureProgress(){
        if (gameMode !== "story" || storyPhase !== "capture" && storyPhase !== "talk") return;

    const stage = storyChapters[storyChapter].stages[storyStage];
    if (!stage.objective || stage.objective.type !== "capture" && stage.objective.type !== "talk") return;

    const progress = Math.min(
        captureProgress / stage.objective.duration,
        1
    );

    const width = 260;
    const height = 18;
    const x = (canvas.width - width) / 2;
    const y = 55;

    ctx.save();
    ctx.fillStyle = "black";
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = "green";
    ctx.fillRect(x, y, width * progress, height);
    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("Progress", canvas.width / 2, y - 5);

    ctx.restore();
}
function drawCaptureZone(){
    if(gameMode !== "story") return;
    if(storyPhase !== "dialogue" && storyPhase !== "capture" && storyPhase !== "talk") return;

    const stage = storyChapters[storyChapter].stages[storyStage];
    if(!stage.objective|| stage.objective.type !== "capture") return;

    let targetX = stage.objective.x;
    let targetY = stage.objective.y;
    const player = balls.find(b => b.isPlayer);
    const distance = Math.hypot(player.x - targetX, player.y - targetY);
    const inside = distance <= stage.objective.radius;

    let label = "Stand in the circle";
    if (stage.objective.type === "talk"){
        const researcher = balls.find(b => b.isEnemy && b.name === "Researcher");
        if (!researcher) return;
        targetX = researcher.x;
        targetY = researcher.y;
        label = "Talk to the researcher";
    }

    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = inside ? "green" : "red";
    ctx.beginPath();
    ctx.arc(targetX, targetY, stage.objective.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "black";
    ctx.font = "18px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(label, targetX, targetY - stage.objective.radius - 10);
    ctx.restore();
}
function drawShopTooltip() {
    if (!shopmenu.visible || !hoveredShopItem) return;
    const item = hoveredShopItem;
    const name = item.name;
    const gun = globalThis.Object.values(weapons).find(w => w.name === name);
    const meleeWeapon = [katana, nodachi, dragonslayer, frostblade, spear, vampiredagger, chainsaw, warhammer, candycane].find(w => w.name === name);
    const x = shopmenu.x + 225;
    const y = shopmenu.y + 55;
    const width = 115;
    const height = 180;
    const img = weaponImages[name] || accessoryImages[name];
    const hasImg = img && img.complete && img.naturalWidth > 0;
    ctx.save();
    ctx.globalAlpha = .75;
    ctx.fillStyle = isDarkMode ? "#252525" : "#f0f0f0";
    ctx.fillRect(x, y, width, height);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = isDarkMode ? "white" : "black";
    let textY = y + 8;
    const left = x + 7;
    ctx.font = "bold 13px Arial";
    ctx.fillText(name, left, textY, width - 14);
    textY = textY + 22;
    if(hasImg){
        const scale = Math.min(width - 7 / img.naturalWidth, 50 / img.naturalHeight);
        ctx.drawImage(img, left + (width - 14 - img.naturalWidth * scale) / 2, textY + (32 - img.naturalHeight * scale) / 2, img.naturalWidth * scale, img.naturalHeight * scale);
        textY = textY + 32 + 4;
    }
    ctx.font = "11px Arial";
    const description = weaponDescriptions[name] || UtilityDescriptions[name] || AccessoryDescriptions[name] || "";
    const words = description.split(" ");
    let line = "";

    for (const word of words) {
        const testLine = line ? line + " " + word : word;

        if (ctx.measureText(testLine).width > width - 14 && line) {
            ctx.fillText(line, left, textY);
            textY = textY + 13;
            line = word;
        } else {
            line = testLine;
        }
    }
    if (line) {
        ctx.fillText(line, left, textY);
        textY = textY + 20;
    }

    if (gun) {
        ctx.fillText(`Damage: ${gun.damage}`, left, textY);
        textY = textY + 17;
        ctx.fillText(`Rate: ${gun.fireRate}/s`, left, textY);
        textY = textY + 17;
        ctx.fillText(`Ammo: ${gun.ammo === Infinity ? "Inf." : gun.ammo}`, left, textY);
        textY = textY + 17;

        if (gun.projectileSpeed !== undefined) {
            ctx.fillText(`Speed: ${gun.projectileSpeed}`, left, textY);
            textY = textY + 17;
        }
        if (gun.bulletCount !== undefined) {
            ctx.fillText(`Bullets: ${gun.bulletCount}`, left, textY);
        }
    } else if (meleeWeapon) {
        ctx.fillText(`Damage: ${meleeWeapon.damage}`, left, textY);
        textY = textY + 17;
        ctx.fillText(`Range: ${meleeWeapon.range}`, left, textY);
    }
    if (!shopFree && currentCategory === "Guns" && Owned.includes(name) && (item.price ?? 0) > 0) {
        ctx.fillStyle = "gold";
        ctx.fillText(`Right click: sell for $${Math.floor(item.price / 2)}`, left, y + height - 16);
    }
    ctx.restore();
}
showCategory(currentCategory);



let ballFrames = [];
let frameOrder = [menu, skinsmenu, shopmenu, settings, keybindsmenu, workbenchMenu, spawnerMenu, coreMenu];
let clickedFrame = null;

function isInsideFrame(frame, x, y) {
    return frame.visible &&
        x >= frame.x &&
        x <= frame.x + frame.width &&
        y >= frame.y &&
        y <= frame.y + frame.height;
}

function getTopFrameAtMouse() {
    for (let i = frameOrder.length - 1; i >= 0; i--) {
        if (isInsideFrame(frameOrder[i], mouseX, mouseY)) {
            return frameOrder[i];
        }
    }
    return null;
}

function bringFrameToFront(frame) {
    const index = frameOrder.indexOf(frame);

    if (index !== -1) {
        frameOrder.splice(index, 1);
        frameOrder.push(frame);
    }
}
function drawVolumeBar() {
    if (!settings.visible || settingsTab !== "game") return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = isDarkMode ? "white" : "black";
    ctx.fillRect(volText.x, volText.y + 20, 130, 10);
    ctx.fillStyle = soundEnabled ? "limegreen" : "gray";
    ctx.fillRect(volText.x, volText.y + 20, 130 * Math.max(0, Math.min(1, masterVolume)), 10);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(volText.x,volText.y + 20, 130, 10);
    ctx.restore();
}
function drawFrame(frame) {
    if (frame === menu) {
        menu.height = gameMode === "sandbox" ? 350 : 250;
    }
    frame.update();
    frame.draw(ctx);
    if (frame === settings && settings.visible) drawVolumeBar();
    if (frame === menu && menu.visible && gameMode === "sandbox") {
        clearEnemiesButton.x = menu.x + 15;
        clearEnemiesButton.y = menu.y + 250;
        clearEnemiesButton.draw(ctx);
        spawnerButton.x = menu.x + 15;
        spawnerButton.y = menu.y + 300;
        spawnerButton.draw(ctx);
    }
    if (frame === spawnerMenu && spawnerMenu.visible) {
        // spawnerEnemies.forEach((type, index) => {
            globalThis.Object.keys(spawnerTabs).forEach((tab, index) => {
                const tabButton = new Button(spawnerMenu.x + 15 + index * 145, spawnerMenu.y + 40, 140, 30, tab, spawnerTab === tab ? "lightgreen" : "lightgray", 0.8);
                tabButton.draw(ctx);
                if (clickedFrame === spawnerMenu && tabButton.isPressed()) {
                    spawnerTab = tab;
                }
            });
            spawnerTabs[spawnerTab].forEach((type, index) => {
            const button = new Button(
                spawnerMenu.x + 15 + (index % 3) * 145,
                spawnerMenu.y + 85 + Math.floor(index / 3) * 50,
                140, 40, type, "lightcoral", 0.8
            );
            button.draw(ctx);
            if (clickedFrame === spawnerMenu && button.isPressed()){
                for (let k = 0; k < spawnerCount; k++) {
                    spawnEnemy(type, [worldW / 2 + (Math.random() - 0.5) * 180, 90 + Math.random() * 40]);
                }
                interactionMessage = `Spawned ${spawnerCount} ${type}${spawnerCount > 1 ? "s" : ""}`;
                clearTimeout(msgTimer);
                msgTimer = setTimeout(() => interactionMessage = "", 2000);
            }
        });
        const countBtn = new Button(
            spawnerMenu.x + 165,
            spawnerMenu.y + 300,
            140, 40, `Count: ${spawnerCount}`, "lightgray", 0.8
        );
        const resetProps = new Button(
            spawnerMenu.x + 310,
            spawnerMenu.y + 300,
            140, 40, "Reset Props", "lightgray", 0.8
        )
        const allyPistol = new Button(
            spawnerMenu.x + 15,
            spawnerMenu.y + 355,
            140, 40, "Spawn Pistol", "lightgreen", 0.8
        );
        const allyShotgun = new Button(
            spawnerMenu.x + 165,
            spawnerMenu.y + 355,
            140, 40, "Spawn Shotgun", "lightblue", 0.8
        );
        const godModeBtn = new Button(
            spawnerMenu.x + 15,
            spawnerMenu.y + 400,
            140, 40, `God Mode: ${sandboxGodMode ? "On" : "Off"}`, "lightgray", 0.8
        );
        const ammoBtn = new Button(
            spawnerMenu.x + 165,
            spawnerMenu.y + 400,
            140, 40, `Infinite Ammo: ${sandboxInfiniteAmmo ? "On" : "Off"}`, "lightgray", 0.8
        );
        countBtn.draw(ctx);
        resetProps.draw(ctx);
        allyPistol.draw(ctx);
        allyShotgun.draw(ctx);
        godModeBtn.draw(ctx);
        ammoBtn.draw(ctx);
        if (clickedFrame === spawnerMenu) {
            const p = balls.find(b => b.isPlayer);
            if (countBtn.isPressed()) {
                spawnerCount = spawnerCount === 1 ? 5 : 1;
            }
            if (resetProps.isPressed()) {
                objects = [];
                Map();
                interactionMessage = "Map props reset!";
                clearTimeout(msgTimer);
                msgTimer = setTimeout(() => interactionMessage = "", 2000);
            }
            if (allyPistol.isPressed() && p) {
                spawnAlly("Pistol", [p.x + 50, p.y]);
            }
            if (allyShotgun.isPressed() && p) {
                spawnAlly("Shotgun", [p.x + 50, p.y]);
            }
            if (godModeBtn.isPressed()) {
                sandboxGodMode = !sandboxGodMode;
                godModeBtn.text = `God Mode: ${sandboxGodMode ? "On" : "Off"}`;
            }
            if (ammoBtn.isPressed()) {
                sandboxInfiniteAmmo = !sandboxInfiniteAmmo;
                ammoBtn.text = `Infinite Ammo: ${sandboxInfiniteAmmo ? "On" : "Off"}`;
            }
        }
    
    }
    if (frame === shopmenu && shopmenu.visible) {
        for (const entry of itemButtons) {
            entry.button.draw(ctx);
            // showCategory(currentCategory);
        }
    }

    if (frame === skinsmenu && skinsmenu.visible) {
        const ownedSkins = shopItems.Skins.filter(item => Owned.includes(item.name));

        ctx.save();
        ownedSkins.forEach((item, index) => {
            const button = new Button(
                skinsmenu.x + 20 + (index % 3) * 90,
                skinsmenu.y + 50 + Math.floor(index / 3) * 60,
                80, 50,
                item.name,
                balls[0].accessory === item.name ? "lightgreen" : "lightgray",
                1
            );
            button.draw(ctx);
            if (clickedFrame === skinsmenu && button.isPressed()) {
                item.action();
            }
        });
        ctx.restore();
    }
}

let lastTime = performance.now();
let dt = 0.42;
let fpsFrames = 0;
let fpsLast = performance.now();
let fpsShown = 0;
let showFPS = false;

function animate(now = performance.now()) {
    fpsFrames++;
    if (now - fpsLast >= 1000) {
        fpsShown = fpsFrames;
        fpsFrames = 0;
        fpsLast = now;
    };
    dt = Math.min((now - lastTime) / (1000 / 144), 2.5);
    lastTime = now;
    if (paused) {
        ctx.putImageData(pausedImage, 0, 0);
        pauseMenu.draw(ctx);
        if (settings.visible) {
            settings.update();
            settings.draw(ctx);
            drawVolumeBar();
            if (clickedFrame === settings) {
                if (settingsGameTab.isPressed()) setSettingsTab("game");
                else if (settingsDataTab.isPressed()) setSettingsTab("data");
                else if (settingsTab === "data") {
                if (saveButton.isPressed()) saveGame();
                if (loadButton.isPressed()) loadGame();
                if (clearButton.isPressed()) clearGame();
                if (autoSaveButton.isPressed()) {
                    autoSave = !autoSave;
                    autoSaveButton.text = `Auto Save: ${autoSave ? "On" : "Off"}`;
            }
        } else if (settingsTab === "game") {
            if (mouseButton.isPressed()) {
                mouseCombat = !mouseCombat;
                mouseButton.text = `Mouse Combat: ${mouseCombat ? "On" : "Off"}`;
            }
            if (healthbarButton.isPressed()) {
                showEnemyHealthbars = !showEnemyHealthbars;
                healthbarButton.text = `Enemy Healthbars: ${showEnemyHealthbars ? "On" : "Off"}`;
            }
            if (bgButton.isPressed() && !bgCooldown) {
                isDarkMode = !isDarkMode;
                bgCooldown = true;
                setTimeout(() => bgCooldown = false, BG_COOLDOWN_MS);
        }
        if (toggleWall.isPressed()) {
            wallsVisible = !wallsVisible;
            toggleWall.image = wallsVisible ? wallOnImage : wallOffImage;
        }
        if (toggleSound.isPressed()) {
            toggleSound.image = soundEnabled ? soundOffImage : soundOnImage;
            soundEnabled = !soundEnabled;
        }
        if (volDown.isPressed()) {
            masterVolume = Math.max(0, masterVolume - 0.1);
            volText.text = `Vol: ${Math.round(masterVolume * 100)}%`;
        }
        if (volUp.isPressed()) {
            masterVolume = Math.min(1, masterVolume + 0.1);
            volText.text = `Vol: ${Math.round(masterVolume * 100)}%`;
        }
        
        }
    }
}
        ctx.globalAlpha = 1;

        // if (pauseMenuButton1.isPressed()) resumeGame();
        // else if (pauseMenuButton2.isPressed()) quitGame();
        if (!settings.visible || clickedFrame !== settings) {
            if (pauseMenuButton1.isPressed()) resumeGame();
            else if (pauseMenuButton2.isPressed()) quitGame();
            else if (pauseMenuButton3.isPressed()) {
                settings.visible = true;
                bringFrameToFront(settings);
            }
        }
        justClicked = false;
        // requestAnimationFrame(animate);
        setTimeout(animate, 0);
        return;
    }
    ctx.clearRect(0,0,canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.fillStyle = isDarkMode ? "#2b2828" : "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (gameScreen === "mainMenu") {
        clearDialogue();
        mainmenu.draw(ctx);

        festiveModeButton.text = `Festive Mode: ${festiveMode ? "ON" : "OFF"}`;
        festiveModeButton.color = festiveMode ? "lightgreen" : "lightcoral";
        festiveModeButton.draw(ctx);
        if (festiveModeButton.isPressed()) {
            festiveMode = !festiveMode;
        }
        if (festiveMode) {
            document.getElementById("festiveDeco").style.display = "flex";
        } else {
            document.getElementById("festiveDeco").style.display = "none";
        }

    if (mainmenuButton1.isPressed()) {
        gameScreen = "modeSelect";
    }
    if (localStorage.getItem("save")) {
        mainmenuLoadButton.draw(ctx);
        ctx.save();
        ctx.fillStyle = isDarkMode ? "#ffffff" : "#000000";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.fillText("you have data saved", canvas.width / 2, 430);
        ctx.restore();
        if (mainmenuLoadButton.isPressed()) {
        loadGame();
        gameScreen = "modeSelect";
    }
    }
    
} else if (gameScreen === "modeSelect") {
    drawModeSelect();
    } 
    else if(gameScreen === "mapSelect"){
        drawMapSelect();
    } 
    else if (gameScreen === "chapterSelect") {
        drawChapterSelect();
    }
    else if (gameScreen === "loadout"){
        drawLoadout();
    } else if (gameScreen === "skillTree"){
        drawSkillTree();
    }
    else if (gameScreen === "careerStats"){
        drawCareerStats();
    }
    else if (gameScreen === "game") {
        careerStats.time += dt / 144;
        const camPlayer = balls.find(ball => ball.isPlayer);
        if (camPlayer) {
            updateCamera(camPlayer);
            aimX = mouseX + camX;
            aimY = mouseY + camY;
        }
    ctx.save();
    ctx.translate(-camX, -camY);
    if (worldW > canvas.width || worldH > canvas.height) {
    ctx.save();
    const stripe = 40;
    ctx.fillStyle = "black";
    ctx.fillRect(-24, -24, worldW + 24 * 2, 24);
    ctx.fillRect(-24, worldH, worldW + 24 * 2, 24);
    ctx.fillRect(-24, 0, 24, worldH);
    ctx.fillRect(worldW, 0, 24, worldH);
    ctx.restore();
    ctx.fillStyle = "#2a2a2a";
    for (let x = -24; x< worldW + 24; x+= stripe * 2){
        const w = Math.min(stripe, worldW + 24 - x);
        ctx.fillRect(x, -24, w, 24);
        ctx.fillRect(x, worldH, w, 24);
    }
    for (let y = 0; y< worldH + 24; y+= stripe * 2){
        const h = Math.min(stripe, worldH + 24 - y);
        ctx.fillRect(-24, y, 24, h);
        ctx.fillRect(worldW, y, 24, h);
    }
}
    if (BackgroundImage.complete && BackgroundImage.naturalWidth > 0) {
        ctx.drawImage(BackgroundImage, 0, 0, canvas.width, canvas.height);
    }
    bushes.forEach(bush => bush.draw(ctx));
    trees.forEach(tree => tree.draw(ctx));
    floors.forEach(floor => floor.draw(ctx));
    slowZones.forEach(zone => {
        ctx.save();
        ctx.fillStyle = zone.color;
        ctx.fillRect(zone.x, zone.y, zone.width, zone.height);
        ctx.restore();
    })
    sandbags.forEach(sandbag => sandbag.draw(ctx));
    updateHazards(balls.find(ball => ball.isPlayer));
    updateConveyors();
    updateBouncePads();
    if (wallsVisible) {
        walls.forEach(wall => {
            if (bossFightActive && wall.bosswall) return;
            wall.draw(ctx);
            // if (wall.isBarrel) {
            //     ctx.fillStyle = "rgba(255,0,0,0.45)";
            //     ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
            // }
            // if (wall.isAmmoCrate){
            //     ctx.fillStyle = "rgba(0,0,255,0.45)";
            //     ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
            // }
            if (wall.hp !== undefined && !wall.isGlass) {
                drawWallBar(wall);
            }
        });
    }

    ctx.fillStyle = isDarkMode ? "#fffefe" : "#000000";
    ctx.font = "16px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    

    /*notes: will compress this later, but for now, this is fine. I want to make sure the game works first.
    enemies still need properties (health, speed, etc.) balancing for sure needed
    */
    updateTutorial();
    updateStory();
    updateScav();
    updateTraining();
    updateInteractables();
    if (airstrike && (storyPhase !== "airstrike" && storyPhase !== "cutscene")) {
        if (updateAirstrike()) {
            endAirstrike();
        }
    }
    for (const prop of interactables) {
        prop.draw(ctx);
    }
    if (nearbyInteractable) {
        ctx.fillStyle = isDarkMode ? "#ffffff" : "#000000";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.strokeStyle = isDarkMode ? "#000000" : "#ffffff";
        ctx.lineWidth = 1;
        ctx.strokeText("Press E to interact", nearbyInteractable.x, nearbyInteractable.y - 20);
        ctx.fillText("Press E to interact", nearbyInteractable.x, nearbyInteractable.y - 20);

        // screenSpace(() => {
        //     ctx.fillText(interactionMessage,canvas.width / 2, canvas.height - 30);
        // });
    }
    if (interactionMessage) {
        screenSpace(() => {
            ctx.fillStyle = isDarkMode ? "#ffffff" : "#000000";
            ctx.font = "16px Arial";
            ctx.textAlign = "center";
            ctx.fillText(interactionMessage,canvas.width / 2, gameMode === "scav" ? canvas.height - 95 : canvas.height - 30);
        });
    }
    if (Date.now() > comboTimer) {
        combo=0;
    }

    if (combo > 0) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#dd8513";
    ctx.font = `bold ${16 + Math.max(0, 150 - (Date.now() - (comboTimer)+4700)) / 15}px Arial`;
    ctx.textAlign = "right";
    ctx.fillText(`Combo: ${combo}`, canvas.width - 15, canvas.height - 30);
    ctx.restore();
    }
    if (coreMode && core && !core.isDead) {
        screenSpace(() => {
            ctx.save();
            ctx.fillStyle = "red";
            ctx.fillRect(250, 15, 300, 20);
            ctx.fillStyle = "green";
            ctx.fillRect(250, 15, 300 * (core.health / core.maxHealth), 20);
            ctx.strokeStyle = "black";
            ctx.lineWidth = 2;
            ctx.strokeRect(250, 15, 300, 20);
            ctx.fillStyle = "14px Arial";
            ctx.font = "14px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "black"
            ctx.fillText(`Core: ${Math.ceil(core.health)}/${core.maxHealth}`, 400, 25);
            ctx.restore();
        });
    }
    if (coreMode && core && core.isDead) {
        if (wave > bestCoreWave) {
            bestCoreWave = wave;
            saveGame();
        }
        balls = balls.filter(ball => ball.isPlayer);
        screenSpace(() => {
            ctx.fillStyle = "red";
            ctx.font = "bold 36px Arial";
            ctx.textAlign = "center";
            ctx.fillText("Core Destroyed!", canvas.width / 2, canvas.height / 2);
            ctx.fillStyle = "white";
            ctx.font = "20px Arial";
            ctx.fillText(`Deaths: ${deaths} | War Coins: ${warcoins}`, canvas.width / 2, canvas.height / 2 + 40);
            ctx.fillText(`Wave: ${wave} | Best Core Wave: ${bestCoreWave}`, canvas.width / 2, canvas.height / 2 + 70);
        });
        playAgain.draw(ctx);
        modeSelect.draw(ctx);

        if (justClicked && !clickedFrame) {
            if (playAgain.isPressed()) {
                objects = [];
                wave = 1;
                money = 0;
                deaths = 0;
                Owned = Owned.filter(name => shopItems.Skins.some(item => item.name === name));
                applyClass(selectedClass);
                startMap(selectedMap);
                justClicked = false;
            } else if (modeSelect.isPressed()) {
                quitGame();
                gameScreen = "modeSelect";
                justClicked = false;
            }
        }
    }
    else if (gameMode === "wave" || gameMode === "endless") {


    const maxWaves = waveConfigs[waveDifficulty] ? waveConfigs[waveDifficulty].length : 5;
    if (!waveStart && enemyCounter <= 0 && pendingWaveSpawns <= 0 &&(gameMode === "endless" || wave < maxWaves)) {        
        waveStart = true;
        careerStats.waves++;
        if (coreMode) careerStats.core++;
        money += rewards[wave - 1] ?? (50 + 15 * (wave - 5));
        warcoins += (modifiers.glassCannon ? 10 : 5);
        waveIndicator = {
            wave: wave,
            reward: rewards[wave - 1] ?? (50 + 15 * (wave - 5)),
            endsAt: Date.now() + 5000,
            extended: false
        };
        wave++;
        if (gameMode === "endless" && wave > bestEndlessWave){
            bestEndlessWave = wave;
        }
        if (autoSave) saveGame();
        if (wave%2=== 0) {
            showUpgradePrompt = true;
        }

        const player = balls.find(ball => ball.isPlayer);
        if (player) {
            player.health = player.maxHealth;
        }

        const nextWave = wave;
        // setTimeout(() => {
            const start = () => {
                if (gameScreen !== "game" || !gameMode || !waveIndicator) return;
                if (waveIndicator && Date.now() < waveIndicator.endsAt) {
                    return setTimeout(start, 100);
                }
                waveIndicator = null;
            if (gameMode === "wave") {
                startWave(nextWave);
            } else if (gameMode === "endless") {
                startEndlessWave(nextWave);
            }
        };
        setTimeout(start, 5000);
    } else if (!waveStart && enemyCounter <= 0 && pendingWaveSpawns <= 0 && gameMode === "wave" && wave >= maxWaves){
        // ctx.save()
        // ctx.setTransform(1, 0, 0, 1, 0, 0);
        // ctx.fillStyle = "gold";
        // ctx.font = "bold 36px Arial";
        // ctx.textAlign = "center";
        // ctx.fillText("You Won All Waves!", canvas.width / 2, canvas.height / 2);
        // ctx.fillStyle = "black";
        // ctx.font = "20px Arial";
        // ctx.fillText("Press esc or p to exit to main menu", canvas.width / 2, canvas.height / 2 + 50);
        // ctx.restore();

        screenSpace(() => {
        ctx.fillStyle = "gold";
        ctx.font = "bold 36px Arial";
        ctx.textAlign = "center";
        ctx.fillText("You Won All Waves!", canvas.width / 2, canvas.height / 2);

        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        ctx.fillText(`Deaths: ${deaths} | War Coins: ${warcoins}`, canvas.width / 2, canvas.height / 2 + 40);
        });

        playAgain.draw(ctx);
        nextDiff.draw(ctx);
        modeSelect.draw(ctx);

        if (justClicked && !clickedFrame) {
            if (playAgain.isPressed()) {
                balls = balls.filter(ball => ball.isPlayer);
                objects = [];
                wave = 1;
                money = 0;
                deaths = 0;
                Owned = Owned.filter(name => shopItems.Skins.some(item => item.name === name));
                applyClass(selectedClass);
                startMap(selectedMap);
                justClicked = false;
            } else if (nextDiff.isPressed()) {
                balls = balls.filter(ball => ball.isPlayer);
                objects = [];
                wave = 1;
                money = 0;
                deaths = 0;
                Owned = Owned.filter(name => shopItems.Skins.some(item => item.name === name));
                applyClass(selectedClass);

                if (waveDifficulty === "easy") {
                    waveDifficulty = "normal";
                    startMap(selectedMap);
                } else if (waveDifficulty === "normal") {
                    waveDifficulty = "hard";
                    startMap(selectedMap);
                } else if (waveDifficulty === "hard") {
                    gameMode = "endless";
                    startMap(selectedMap);
                
                }
                justClicked = false;
            } else if (modeSelect.isPressed()) {
                quitGame();
                gameScreen = "modeSelect";
                justClicked = false;
            }
            
            
        }
    }
    }




    if (mobileW.visible) {
    mobileW.draw(ctx);
}
    if (mobileA.visible) {
    mobileA.draw(ctx);
}
    if (mobileS.visible) {
    mobileS.draw(ctx);
}
    if (mobileD.visible) {
    mobileD.draw(ctx);
}
    if (mobileShoot.visible) {
    mobileShoot.draw(ctx);
}
    menubutton.draw(ctx);

    if (gameMode === "tutorial") {
    ctx.fillStyle = "black";
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    const lines = tutorialTexts[tutorialStep].split("\n");
    lines.forEach((line, i) => {
        ctx.fillText(line, canvas.width / 2, 50 + i * 25);
    });
}
    // mobilebutton.draw(ctx);
    handleWallCollision();
    for (let i = dashGhosts.length - 1; i >= 0; i--) {
        const g = dashGhosts[i];
        ctx.save();
        ctx.globalAlpha = g.alpha;
        ctx.fillStyle = g.hue !== undefined ? `hsl(${g.hue}, 100%, 55%)` : g.color;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (!g.holdUntil || Date.now() >= g.holdUntil) {
            g.alpha -= (g.decay || 0.04) * dt;
        }
        if (g.alpha <= 0) {
            dashGhosts.splice(i, 1);
        }
    }
for (const ball of balls) {
    if(!ball.isPlayer || (storyPhase !== "airstrike" && storyPhase !== "cutscene")){
    if (ball.isFlame){
    const age = Math.min((Date.now() - ball.createdAt) / ball.life, 1);
    ball.radius += 0.1 * dt;
    ball.dx *= Math.pow(0.96, dt);
    ball.dy *= Math.pow(0.96, dt);
    ball.color = age < 0.3 ? "yellow" : age < 0.7 ? "orange" : "orangered";
    ctx.globalAlpha = Math.max(0, 1-age);} else {
        ctx.globalAlpha = ball.isDead ? 0.25 : (ball.isPlayer && Date.now() < (ball.cloakUntil || 0) ? 0.3 : 1);
    }
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius*ball.size, 0, Math.PI * 2);
    ctx.fillStyle = ball.color;
    ctx.fill();
    ctx.globalAlpha = 1;
    }
    if (ball.isEnemy && !ball.isDead){
        let best = null;
        let bestDist = Infinity;
        if (ball.weapon === "Medic") {
            let lowest = 1;
            for (const b of balls) {
                if (!b.isEnemy || b === ball || b.isDead || b.remove || b.weapon === "Researcher") continue;
                const ratio = b.health / b.maxHealth;
                if (ratio < lowest) {
                    lowest = ratio;
                    best = b;
                }
            }
            if (!best) {
                for (const b of balls) {
                    if (!b.isEnemy || b === ball || b.isDead || b.remove || b.weapon === "Researcher") continue;
                    const d = Math.hypot(b.x - ball.x, b.y - ball.y);
                    if (d < bestDist) {
                        bestDist = d;
                        best = b;
                    }
                }
            }

            if (!best) {
                for (const b of balls) {
            if (!(b.isPlayer || b.isAlly) || b.isDead || b.remove) continue;
            if (b.isPlayer && Date.now() < (b.cloakUntil || 0)) continue;
            if (ball.weapon === "Researcher" && !b.isPlayer) continue;
            const d = Math.hypot(b.x - ball.x, b.y - ball.y) * (b.isPlayer ? 0.8 : 1);
            if (d < bestDist) {
                bestDist = d;
                best = b;
            }
        }
        
            }

        } else {
        for (const b of balls) {
            if (!(b.isPlayer || b.isAlly) || b.isDead || b.remove) continue;
            if (b.isPlayer && Date.now() < (b.cloakUntil || 0)) continue;
            if (ball.weapon === "Researcher" && !b.isPlayer) continue;
            const d = Math.hypot(b.x - ball.x, b.y - ball.y) * (b.isPlayer ? 0.8 : 1);
            if (d < bestDist) {
                bestDist = d;
                best = b;
            }
        }
        }
        if (coreMode && best && best.isPlayer && bestDist > 150 && Date.now() > coreShieldUntil) {
            best = core;
        }
        ball.target = best;
        if (best) {
            const swinging = ball.swingProgress > 0 && ball.swingProgress < 1;
            if (!swinging) {
                const targetAngle = Math.atan2(best.y - ball.y, best.x - ball.x);
                if (ball.aimAngle === undefined || Date.now() >= sandevistanUntil) {
                    ball.aimAngle = targetAngle;
                } else {
                    const diff = Math.atan2(Math.sin(targetAngle - ball.aimAngle), Math.cos(targetAngle - ball.aimAngle));
                    ball.aimAngle += diff * (1 - Math.pow(1 - 0.008, dt));
                }
            }
        }
    }
    if (ball.isRoamingScav && !ball.isDead) {
        const p = balls.find(b => b.isPlayer);
        const cloaked = p && Date.now() < (p.cloakUntil || 0);
        if (p && !cloaked) {
            const d = Math.hypot(p.x - ball.x, p.y - ball.y);
            if (!ball.aggro && d <= ball.detectRadius){
                ball.aggro = true;
                ball.following = true;
            } else if (ball.aggro && d > ball.detectRadius * 1.5 && Date.now() > (ball.aggroUntil || 0)){
                ball.aggro = false;
                ball.following = false;
                ball.dx = 0;
                ball.dy = 0;
            }
        }
        if (!ball.aggro){
            ball.target = null;
            wanderScav(ball);
            if (Math.hypot(ball.dx, ball.dy) > 0.1) ball.wanderAim = Math.atan2(ball.dy, ball.dx);
            ball.aimAngle = ball.wanderAim ?? 0;
        }
    
}
    if (ball.isCore){
        if (festiveMode) ctx.drawImage(xmasTreeImage, ball.x - 50, ball.y - 50, 100, 100);
        else ctx.drawImage(generatorImage, ball.x - 50, ball.y - 50, 100, 100);
        if (Date.now() < coreShieldUntil) {
            ctx.strokeStyle = "cyan";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, 75, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    drawEnemyWeapon(ball);
    drawAllyWeapon(ball);
    drawEnemyHat(ball);
    drawEnemyHealthBar(ball);
    updateAndDrawSpeech(ball);
    if (ball.isEnemy && ball.freezeUntil && Date.now() < ball.freezeUntil) {
        ctx.save();
        ctx.strokeStyle = "deepskyblue";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius * ball.size + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
    const stunned = ball.stunUntil && Date.now() < ball.stunUntil && !ball.isDead;

    if(stunned){
        ball.dx = 0;
        ball.dy = 0;
        ctx.save();
        ctx.strokeStyle = "cyan";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius * ball.size + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
    if(ball.isEnemy){
        if (!stunned){
        if (ball.weapon === "Medic") {
            healEnemies(ball);
        }else{
        if ((ball.weapon === "Sniper" || ball.weapon === "Explosive Sniper") && ball.target && ball.shootCooldown > 0 && ball.shootCooldown <= 500) {
            fireLaserRifle(ball, (ball.aimAngle ?? Math.atan2(ball.target.y - ball.y, ball.target.x - ball.x)), 0, "red", 80, 3, 1000);
        }
        enemyShoot(ball);
        mutantSlam(ball);
        enemyMelee(ball);
        bomberUpdate(ball);
        summonerUpdate(ball);
        enemyAttackWalls(ball);
        }
    }
        if (ball.target) ball.shootCooldown = Math.max(0, ball.shootCooldown - (Date.now() < sandevistanUntil ? 0.05 : 1) * dt);
        if (ball.burnUntil && Date.now() < ball.burnUntil && !ball.isDead) {
            ball.health -=0.15 * dt;
            ball.color = "orangered";
            if (ball.health <= 0){
                addCombo();
                ball.isDead = true;
                setTimeout(() => {
                    if (!ball.remove){
                        ball.remove = true;
                        payBounty(ball);
                        if (["wave","tutorial", "endless", "story", "scav"].includes(gameMode) && !ball.isRoamingScav) {
                            enemyCounter--;
                        }
                    }
                }, 800);
            }
        } else if (ball.burnUntil && !ball.isDead){
            ball.burnUntil = 0;
            ball.color = baseColorOf(ball);
        }
    }
    if (ball.isAlly){
        allyShoot(ball);
        ball.shootCooldown = Math.max(0, ball.shootCooldown - (Date.now() < sandevistanUntil ? 0.05 : 1) * dt);
    }

    if (ball === balls[0]) {
            if (keys[binds.dodge] && ball.dodgeCooldown <= 0) {
                // const dx = mouseX - ball.x;
                // const dy = mouseY - ball.y;
                const dx = aimX - ball.x;
                const dy = aimY - ball.y;
                const distance = Math.hypot(dx, dy);

                if (distance > 0) {
                    ball.dx = (dx / distance) * 6;
                    ball.dy = (dy / distance) * 6;
                }

                ball.hit = true;
                ball.dodgeCooldown = 30;
                ball.dodgeInvulUntil = Date.now() + 150 + skills.dodge * 50;

                setTimeout(() => {
                    ball.hit = false;
                }, 150);
            }
            if (ball.dodgeCooldown > 20 && (!ball.lastDashGhost || performance.now() - ball.lastDashGhost >= 16)) {
                ball.lastDashGhost = performance.now();
                dashGhosts.push({x: ball.x, y: ball.y, r: ball.radius * ball.size, color: baseColorOf(ball), alpha: 0.45});
            }
            if (Date.now() < sandevistanUntil && (keys[binds.up] || keys[binds.down] || keys[binds.left] || keys[binds.right] || Math.hypot(ball.dx, ball.dy) > 0.5)) {
                const now = Date.now();
                if (!ball.lastGhostAt || now - ball.lastGhostAt >= 35) {
                    ball.lastGhostAt = now;
                    const hue = (165 + ((now - (sandevistanUntil - 5000)) / 5000) * 195) % 360;
                    dashGhosts.push({x: ball.x, y: ball.y, r: ball.radius * ball.size, hue: hue, alpha: 0.55, decay: 0.03, holdUntil: sandevistanUntil});
                }
            }
            ball.dodgeCooldown = Math.max(0, ball.dodgeCooldown - (1 * dt));

            ball.dx *= Math.pow(0.75, dt);
            ball.dy *= Math.pow(0.75, dt);
        
        const sprint = keys[binds.speed] ? 1.5 : 1;        
        const boost = Date.now() < speedBoost ? 2 : 1;
        const minigunSlow = (keys[binds.shoot] && currentWeapon.name === "Minigun") ? 0.55 : 1;
        const run = sprint * boost * minigunSlow * getSlowFactor(ball) * getScavMods().speed;
        if (keys[binds.up] || (mobileW.visible && mobileW.update())) {
        ball.y -= 2 * stats.speed * run * dt;
    }
        if (keys[binds.down] || (mobileS.visible && mobileS.update())) {
        ball.y += 2*stats.speed * run * dt;
    }
        if (keys[binds.left] || (mobileA.visible && mobileA.update())) {
        ball.x -= 2*stats.speed * run * dt;
    }
        if (keys[binds.right] || (mobileD.visible && mobileD.update())) {
        ball.x += 2*stats.speed * run * dt;
    }
    }
    const slow = ball.isProjectile ? 1 : getSlowFactor(ball);
    const freeze = (ball.isEnemy && ball.freezeUntil && Date.now() < ball.freezeUntil) ? 0.25 : 1;
    const timeScale = (Date.now() < sandevistanUntil && (ball.isEnemy || ball.isEnemyBullet)) ? 0.05 : 1;
    ball.x += ball.dx * slow * freeze * timeScale * dt;
    ball.y += ball.dy * slow * freeze * timeScale * dt;
    const player = balls.find(b => b.isPlayer);
    if (ball.following===true&&ball.isEnemy&&!ball.isDead&&ball.target && !(ball.stunUntil && Date.now() < ball.stunUntil) && !(ball.knockbackUntil && Date.now() < ball.knockbackUntil)) {
                startFollowing(ball, ball.target);
            }
    if (ball.isAlly && ball.following && !ball.isDead && !player.isDead && player.isDead === false) {
        startFollowing(ball, getNearestEnemy(ball) || player);
    }
    if (ball.isCore) {
        ball.x = worldW / 2;
        ball.y = worldH - 300;
        ball.isAlly = Date.now() > coreShieldUntil;
        if (coreRegenLvl >0 && !ball.isDead && ball.health < ball.maxHealth) {
            ball.health += coreRegenLvl * 0.02 * dt;
        }
    }
    if (ball.x + ball.radius * ball.size > worldW) {
    ball.x = worldW - ball.radius * ball.size;
    ball.dx = -Math.abs(ball.dx);
} else if (ball.x - ball.radius * ball.size < 0) {
    ball.x = ball.radius * ball.size;
    ball.dx = Math.abs(ball.dx);
}

if (ball.y + ball.radius * ball.size > worldH) {
    ball.y = worldH - ball.radius * ball.size;
    ball.dy = -Math.abs(ball.dy);
} else if (ball.y - ball.radius * ball.size < 0) {
    ball.y = ball.radius * ball.size;
    ball.dy = Math.abs(ball.dy);
}

    
    
}






for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
        const ball1 = balls[i];
        const ball2 = balls[j];

        if (ball1.isProjectile || ball2.isProjectile) {
    let projectile = null;
    let target = null;

if (ball1.isProjectile && !ball2.isProjectile) {
        projectile = ball1;
        target = ball2;
    } else if (ball2.isProjectile && !ball1.isProjectile) {
        projectile = ball2;
        target = ball1;
    }

    if (projectile && target && !projectile.remove && !target.remove && !target.isDead) {
        if (target.isPlayer && Date.now() < (target.dodgeInvulUntil || 0)) continue;
        const correctTarget = projectile.isEnemyBullet
            ? (target.isPlayer || target.isAlly)
            : target.isEnemy;

        const dx = target.x - projectile.x;
        const dy = target.y - projectile.y;
        const distance = Math.sqrt(dx * dx + dy * dy);


        if (correctTarget && distance < projectile.radius + target.radius * target.size) {
            if (projectile.isFlame) {
                if (projectile.hitSet.has(target)) continue;
                projectile.hitSet.add(target);
            } else if (projectile.pierce > 0){
                if (projectile.hitSet.has(target)) continue;
                projectile.hitSet.add(target);
                projectile.pierce--;
            }
            else {
            projectile.remove = true;
            }
            if (target.isPlayer && !isInvulnerable(target)) {
                target.health -= projectile.damage * getScavMods().dmgTaken;
                target.health = Math.max(0, target.health);
                target.color = "lightblue";

            
                
                setTimeout(() => {
                if (!target.isDead) {
                        target.color = baseColorOf(target);
                    }
                }, 200);

            if (target.health <= 0) {
                    combo = 0;
                    target.isDead = true;

                    setTimeout(() => {
                        target.isDead = false;
                        target.invulnerableUntil = Date.now() + spawnProtectionMs;
                        target.health = target.maxHealth;
                        target.x = worldW / 2;
                        target.y = worldH / 2;
                        target.dx = 0;
                        target.dy = 0;
                        target.color = baseColorOf(target);
                    }, 2000);
                }
            } else if (target.isAlly){
                target.health = Math.max(0, target.health - projectile.damage);
                target.color = "white";
                setTimeout(() => {
                    if (!target.isDead) {
                        target.color = baseColorOf(target);
                    }
                }, 200);
                if (target.health <= 0) {
                    target.isDead = true;
                    target.transparency = 0.95;
                    target.dx = projectile.dx / 15;
                    target.dy = projectile.dy / 15;
                    setTimeout(() => target.remove = true, 800);
                }
            } else {
                aggroScav(target);
                target.hit = true;
                target.color = target.weapon === "Medic" ? "lightgreen" : "lightcoral";
                target.health -= projectile.damage * (target.shielded ? 0.3 : 1);
                if (projectile.isFlame) target.burnUntil = Date.now() + 3000;

                if (projectile.isStun) target.stunUntil = Date.now() + 2000;
                if (projectile.isFreeze) target.freezeUntil = Date.now() + 3000;
                target.health = Math.max(0, target.health);
                checkShieldBreak(target);
                if (projectile.isExplosive) {
                    createExplosion(
                        projectile.x,
                        projectile.y,
                        projectile.explosionRadius,
                        projectile.explosionDamage,
                        true,
                        1,
                        projectile.isFreeze
                    );
                }

                if (target.health <= 0) {
                    addCombo();
                    target.isDead = true;
                    target.transparency = 0.95;
                    target.dx = projectile.dx / 15;
                    target.dy = projectile.dy / 15;
                    if (Math.random() <0.3){
                            objects.push(new Object("ammo", target.x, target.y));
                    }
                    setTimeout(() => {
                        if (!target.remove) {
                            target.remove = true;
                            payBounty(target);
                            if (gameMode === "wave" || gameMode === "tutorial" || gameMode === "endless" || gameMode === "story" || gameMode === "scav" && !target.isRoamingScav) {
                                enemyCounter--;
                            }
                        }
                    }, 800);
                } else {
                    setTimeout(() => {
                        if (!target.isDead && !target.remove) {
                            target.color = baseColorOf(target);
                        }
                        target.hit = false;
                    }, 200);
                }
            }
        }
    }  

    continue;
}

        const dx = ball2.x - ball1.x;
        const dy = ball2.y - ball1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

       
        if (distance === 0) {
            ball2.x += ball1.radius * ball1.size + ball2.radius * ball2.size;
            continue;
        }

        
        if (distance < ball1.radius * ball1.size + ball2.radius * ball2.size) {
            const nx = dx / distance;
            const ny = dy / distance;

            const relativeVelocityX = ball2.dx - ball1.dx;
            const relativeVelocityY = ball2.dy - ball1.dy;

            const velocityAlongNormal =
                relativeVelocityX * nx +
                relativeVelocityY * ny;

            if (ball1.isDead || ball2.isDead) {
                    continue;
                }
            if (velocityAlongNormal < 0) {
            if (!ball1.isPlayer&&!ball1.isDead) {
                ball1.dx += velocityAlongNormal * nx;
                ball1.dy += velocityAlongNormal * ny;
            }

            if (!ball2.isPlayer&&!ball2.isDead) {
                ball2.dx -= velocityAlongNormal * nx;
                ball2.dy -= velocityAlongNormal * ny;
            }
            
        }

            const overlap =
                ball1.radius * ball1.size + ball2.radius * ball2.size - distance;
            if(ball1.isPlayer&&ball2.isEnemy&&ball1.hit==false && Date.now() >= (ball1.hookInvulUntil || 0) && !(ball2.stunUntil && Date.now() < ball2.stunUntil)){
                ball1.hit=true;
                ball1.health -= ball2.damage * getScavMods().dmgTaken;
                ball1.color = "lightblue";
                setTimeout(() => {
                    ball1.color = baseColorOf(ball1);
                    ball1.hit = false;
                }, 200);
                if(ball1.health <= 0){
                    ball1.isDead = true;
                    ball1.transparency=0.95;
                    setTimeout(() => {
                        ball1.isDead=false;
                        ball1.health = ball1.maxHealth;
                        ball1.x = worldW / 2;
                        ball1.y = worldH / 2;
                        ball1.invulnerableUntil = Date.now() + spawnProtectionMs;
                    }, 2000);
                }
            }
            const ally = ball1.isAlly ? ball1 : ball2.isAlly ? ball2 : null;
            const enemy = ball1.isEnemy ? ball1 : ball2.isEnemy ? ball2 : null;
            if (ally && enemy && enemy.damage > 0 && !ally.hit) {
                ally.hit = true;
                ally.health -= enemy.damage;
                ally.color = "white";
                setTimeout(() => {
                    ally.color = baseColorOf(ally);
                    ally.hit = false;
                }, 200);
                if(ally.health <= 0){
                    ally.isDead = true;
                    ally.transparency=0.95;
                    setTimeout(() => {
                        ally.remove = true;
                    }, 800);
                }
            }
            ball1.x -= nx * overlap / 2;
            ball1.y -= ny * overlap / 2;
            ball2.x += nx * overlap / 2;
            ball2.y += ny * overlap / 2;
        }
    }
    
 
}

       for (const explosion of explosions) {
        const progress = Math.min(
            (Date.now() - explosion.createdAt) / explosion.duration,
            1
        );

        ctx.save();
        ctx.globalAlpha = 1 - progress;
        ctx.fillStyle = explosion.color || "orange";
        ctx.beginPath();
        ctx.arc(
            explosion.x,
            explosion.y,
            explosion.radius * progress,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.strokeStyle = explosion.color ? "darkgray" : "yellow";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
    }

    explosions = explosions.filter(
        explosion => Date.now() - explosion.createdAt < explosion.duration
    );
      
    const player = balls.find(ball => ball.isPlayer);
    if (player && isInvulnerable(player)) player.health = player.maxHealth;
    if (player) {
        if (player.isDead && !player.deathCounted) {
            deaths++;
            careerStats.deaths++;
            if (gameMode === "scav") scavDied = true;
            player.deathCounted = true;
            player.respawnAt = Date.now() + 2000;
        } else if (!player.isDead) {
            player.deathCounted = false;
            player.respawnAt = null;
        }
        for (const obj of objects) {
            if (["heal", "rock", "speedboost", "mine", "ammo", "coin", "keycard"].includes(obj.type)) {
                obj.draw(ctx);
                const closestX = Math.max(
            obj.x,
            Math.min(player.x, obj.x + obj.width)
        );
            if (obj.type === "mine") {
                if (player.isDead || player.remove) continue;
                let dx = player.x - obj.x;
                let dy = player.y - obj.y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < obj.radius + player.radius * player.size) {
                    createExplosion(
                        obj.x,
                        obj.y,
                        obj.explosionRadius,
                        obj.explosionDamage
                    );

                    obj.remove = true;
                    continue;
                }

            for (const enemy of balls) {
                if (!enemy.isEnemy || enemy.isDead || enemy.remove) continue;

                const dx = enemy.x - obj.x;
                const dy = enemy.y - obj.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < obj.radius + enemy.radius * enemy.size) {
                    createExplosion(
                        obj.x,
                        obj.y,
                        obj.explosionRadius,
                        obj.explosionDamage
                    );

                    obj.remove = true;
                    break;
                }
            }

    continue;
}
        

        const closestY = Math.max(
            obj.y,
            Math.min(player.y, obj.y + obj.height)
        );

        const dx = player.x - closestX;
        const dy = player.y - closestY;

        if (dx * dx + dy * dy < player.radius * player.radius * player.size&&!player.isDead) {
            if (obj.type === "keycard") {
                storyObjectiveComplete = true;
                obj.remove = true;
                continue;
            }
            player.health = Math.max(
                0,
                Math.min(player.health + obj.healAmount, player.maxHealth)
            );
            if (obj.type === "speedboost") {
                stats.speed += obj.speedAmount;
                setTimeout(() => {
                    stats.speed -= obj.speedAmount;
                }, obj.durationBoost);
            }
            if (obj.type === "ammo") {
                if (currentWeapon.ammo !== Infinity && currentWeapon.name !== "None"){
                    currentWeapon.ammo += obj.ammoAmount;
                }
            }
            if(obj.type === "coin") {
                money += obj.coinAmount;
                warcoins += obj.coinAmount;
            }

            obj.remove = true;
            if (player.health <= 0 && !player.isDead) {
                player.isDead = true;
                player.transparency = 0.95;

                setTimeout(() => {
                    player.isDead = false;
                    player.invulnerableUntil = Date.now() + spawnProtectionMs;
                    player.health = player.maxHealth;
                    player.x = worldW / 2;
                    player.y = worldH / 2;
                    player.dx = 0;
                    player.dy = 0;
                }, 2000);
            }
        }
                
            }
        }
        objects = objects.filter(obj => !obj.remove);
    }
if (!clickedFrame && menubutton.isPressed()) {
    menu.visible = !menu.visible;
}
if (keys[binds.menu] && !mWasPressed && gameScreen === "game") {
    menu.visible = !menu.visible;
}
if (keys[binds.shop] && !nWasPressed && gameScreen === "game" && gameMode !== "scav") {
    shopmenu.visible = !shopmenu.visible;
    if (shopmenu.visible) showCategory(currentCategory);
}
if (keys[binds.health] && !hWasPressed && gameScreen === "game") {
    showEnemyHealthbars = !showEnemyHealthbars;
}

hWasPressed = keys[binds.health];
nWasPressed = keys[binds.shop];
mWasPressed = keys[binds.menu];
if (!clickedFrame && mobileShoot.visible && mobileShoot.isPressed() && player) {
    // const newProjectiles = currentWeapon.shoot(player, mouseX, mouseY);
    const newProjectiles = currentWeapon.shoot(player, aimX, aimY);
    balls.push(...newProjectiles);
}
if (!clickedFrame && mobilebutton.isPressed()) {
    // mobileW.visible = !mobileW.visible;
    // mobileA.visible = !mobileA.visible;
    // mobileS.visible = !mobileS.visible;
    // mobileD.visible = !mobileD.visible;
    // mobileShoot.visible = !mobileShoot.visible;
}
if (clickedFrame === menu && button4.isPressed()) {
    skinsmenu.visible = !skinsmenu.visible;
}
if (clickedFrame === menu && buttonshop.isPressed() && gameMode !== "scav") {
    shopmenu.visible = !shopmenu.visible;
    if (shopmenu.visible) showCategory(currentCategory);
    if (shopmenu.visible && storyChapter === "training") {
        menu.visible = false;
    }
}
if (clickedFrame === menu && buttonSettings.isPressed()) {
    settings.visible = !settings.visible;
    if (settings.visible && storyChapter === "training") {
        menu.visible = false;
    }
}





const overUI = getTopFrameAtMouse() !== null || clickedFrame !== null || showUpgradePrompt || (mouseX >= menubutton.x && mouseX <= menubutton.x + menubutton.width && mouseY >= menubutton.y && mouseY <= menubutton.y + menubutton.height);
const shootHeld = keys[binds.shoot] || (mouseCombat && leftMouseDown && !overUI);
const meleeHeld = keys[binds.melee] || (mouseCombat && rightMouseDown && !overUI);

if (player) {
    currentWeapon.x = player.x - currentWeapon.width / 2;
    currentWeapon.y = player.y - currentWeapon.height / 2;
    // currentWeapon.translate(mouseX - player.x, mouseY - player.y);
    currentWeapon.translate(aimX - player.x, aimY - player.y);
    
    if (storyPhase !== "airstrike" && storyPhase !== "cutscene") gunDraw();
    // currentMelee.update(player,mouseX, mouseY);
    // currentMelee.draw(ctx, player, mouseX, mouseY);
    currentMelee.update(player, aimX, aimY);
    currentMelee.draw(ctx, player, aimX, aimY);
    if (currentMelee.name === "Spear" && spearCharge > 0 && !player.isDead) {
        const charge = Math.min((Date.now() - spearCharge) / spearMax, 1);
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctx.fillRect(player.x - 20, player.y - 40, 40, 5);
        ctx.strokeStyle = "black";
        ctx.lineWidth = 2;
        ctx.strokeRect(player.x - 20, player.y - 40, 40, 5);
        ctx.fillStyle = "blue";
        ctx.fillRect(player.x - 20, player.y - 40, 40 * charge, 5);
        ctx.restore();
    }
        if (
        currentWeapon.name === "Dual Wield" &&
        glassesImage.complete &&
        glassesImage.naturalWidth > 0
    ) {
        ctx.drawImage(
            glassesImage,
            player.x - player.radius,
            player.y - player.radius,
            player.radius * 2,
            player.radius * 2
        );
    }
    if (storyPhase !== "airstrike" && storyPhase !== "cutscene") getAccessory();
    updateAbilities(player);
    updateTurrets(player);
    updateGrapple(player);
    updateMedicPassive(player);
    drawConsumeAnim(player);
    updateOverheat(player, shootHeld, meleeHeld);
    drawOverheatBar(player);

    if (parryText && Date.now() < parryText.until) {
        ctx.save();
        ctx.fillStyle = "gold";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText("PERFECT PARRY!", parryText.x, parryText.y);
        ctx.restore();
    }
    if (gameMode === "scav" && !keys[binds.ability] && scavSlots[scavActiveSlot]?.type === "barricade") drawBuildPreview(player);
    for (let i = 0; i < abilities.length; i++) {
        const down = keys[binds["ability" + (i + 1)]];
        if (keys[binds.ability] && down && !abilityKey[i] && !player.isDead) {
            useAbility(i, player);
        }
        abilityKey[i] = down;
    }
    if (keys[binds.ability]) {
        drawAbilityBar();
        drawBuildPreview(player);
    }
    info.visible = true;
    
    info.x = player.x +25 ;
    info.y = player.y - 30;

    infotext1.x = info.x + 10;
    infotext1.y = info.y + 10;
    infotext1.color = isDarkMode ? "#fffefe" : "#000000";
    infotext1.text = `Weapon: ${currentWeapon.name} | Ammo: ${
    currentWeapon.ammo === Infinity ? "Inf" : currentWeapon.ammo
}`;
    infotext2.x = info.x + 10;
    infotext2.y = info.y + 30;
    infotext2.color = isDarkMode ? "#fffefe" : "#000000";
    infotext2.text = `Health: ${player.health}`;
} else {
    info.visible = false;
}
//info.draw(ctx);
drawHUD(player);


// if (keys[binds.shoot] && player && !player.isDead && !((gameMode === "wave" || gameMode === "endless") && modifiers.meleeOnly)) {
if (shootHeld && player && !player.isDead && !((gameMode === "wave" || gameMode === "endless") && modifiers.meleeOnly)) {
    if (currentWeapon.name === "Burst Rifle" && !fWasPressed){
        // currentWeapon.shootBurst(player,mouseX, mouseY, 3, 75);
        currentWeapon.shootBurst(player, aimX, aimY, 3, 75);
        if (gameMode === "tutorial" && tutorialStep === 5) {
            tutorialShots++;
        }
    } else if (currentWeapon.name === "Double Barrel" && !fWasPressed) {
        currentWeapon.shootBurst(player, aimX, aimY, 2, 140);
        if (gameMode === "tutorial" && tutorialStep === 5) {
            tutorialShots++;
        }
}else if (["AK47", "Minigun", "Flamethrower", "Freeze Ray", "Acid Gun", "Laser Rifle", "Uzi", "AA12"].includes(currentWeapon.name) || !fWasPressed) {
    if (!(currentWeapon.name === "Minigun" && overheat.Minigun.locked)) {
    // const newProjectiles = currentWeapon.shoot(player, mouseX, mouseY);
    const newProjectiles = currentWeapon.shoot(player, aimX, aimY);
    balls.push(...newProjectiles);
    if (newProjectiles.length > 0 && gameMode === "tutorial" && tutorialStep === 5) {
        tutorialShots++;
    }
}
}
}
if (currentMelee.name === "Spear") {
    if (meleeHeld && !gWasPressed && player && !player.isDead) {
    spearCharge = Date.now();
    }
    if (!meleeHeld && gWasPressed && spearCharge > 0 && player && !player.isDead) {
        const charge = Math.min((Date.now() - spearCharge) / spearMax, 1);
        spearCharge = 0;

        const angle = Math.atan2(aimY - player.y, aimX - player.x);
        const power = 12 + charge * 40;
        player.dx += Math.cos(angle) * power;
        player.dy += Math.sin(angle) * power;
        currentMelee.swing(charge);
    }
} 
else if (currentMelee.name === "Chainsaw") {
    spearCharge = 0;
    if (meleeHeld && player && !player.isDead && !overheat.Chainsaw.locked) {
        currentMelee.swing();
    }
}

else {
spearCharge = 0;
if (meleeHeld && !gWasPressed && player && !player.isDead) {
    currentMelee.swing();
}
}

// fWasPressed = keys[binds.shoot];
// gWasPressed = keys[binds.melee];
fWasPressed = shootHeld;
gWasPressed = meleeHeld;

if (skinsmenu.visible) {
    // if (clickedFrame === skinsmenu && button5.isPressed()) {
    //     balls[0].color = "red";
    // }

    // if (clickedFrame === skinsmenu && button6.isPressed()) {
    //     balls[0].color = "blue";
    // }
    // if (clickedFrame === skinsmenu && button7.isPressed()) {
    //     balls[0].color = "green";
    // }
    // if (clickedFrame === skinsmenu && button8.isPressed()) {
    //     balls[0].color = "yellow";
    // }
}
if (shopmenu.visible) {
    if (waveIndicator && !waveIndicator.extended) {
        waveIndicator.extended = true;
        waveIndicator.endsAt = Date.now() + 15000;
    }
    if (buttonshopGun.isPressed()) {
        shopPage=0;
        showCategory("Guns");
    } else if (buttonshopUtil.isPressed()) {
        shopPage=0;
        showCategory("Utility");
    } else if (buttonshopSkins.isPressed()) {
        shopPage=0;
        showCategory("Skins");
    } else if (buttonshopArmor.isPressed()) {
        shopPage=0;
        showCategory("Armor");
    }
    else if (filterButton.isPressed()) {
        if (shopFilter === "All") shopFilter = "Guns";
        else if (shopFilter === "Guns") shopFilter = "Melee";
        else if (shopFilter === "Melee") shopFilter = "Owned";
        else shopFilter = "All";
        filterButton.text = `Filter: ${shopFilter}`;
        shopPage = 0;
        showCategory(currentCategory);
    } else if (sortButton.isPressed()) {
        if (shopSort === "Normal") shopSort = "Cheap";
        else if (shopSort === "Cheap") shopSort = "Expensive";
        else shopSort = "Normal";
        sortButton.text = `Sort: ${shopSort}`;
        shopPage = 0;
        showCategory(currentCategory);
    }
    if (justRightClicked && currentCategory === "Guns") {
        for (const entry of itemButtons) {
            const b = entry.button;
            if (mouseX >= b.x && mouseX <= b.x + b.width && mouseY >= b.y && mouseY <= b.y + b.height) {
                sellItem(entry.item);
                break;
            }
        }
    }

    for (const entry of itemButtons) {
        if (entry.button.isPressed()) {
            buyItem(entry.item);


            if (
            gameMode === "tutorial" &&
            tutorialStep === 4 &&
            currentCategory === "Skins" &&
            accessories.includes(entry.item.name) &&
            (entry.item.price ?? 0) === 0
        ) {
            tutorialAccessoryBought = true;
        }
    }

    }
    

    if (shopPrevButton.isPressed()) {
    shopPage = Math.max(0, shopPage - 1);
    showCategory(currentCategory);
    }

    if (shopNextButton.isPressed()) {
        const totalPages = Math.ceil(
        //     shopItems[currentCategory].length / SHOP_ITEMS_PER_PAGE
        // );
        getShopItems(currentCategory).length / SHOP_ITEMS_PER_PAGE);
        shopPage = Math.min(totalPages - 1, shopPage + 1);
        showCategory(currentCategory);
    }

}
if (coreMenu.visible) {
    const healthCost = 50 + coreHealthLvl * 50;
    const regenCost = 60 + coreRegenLvl * 60;
    coreMoneyText.text = `Money: $${money}`;
    coreHealthButton.text = `Core Health ${coreHealthLvl}/5 ($${healthCost})`;
    coreRegenButton.text = `Core Regen ${coreRegenLvl}/3 ($${regenCost})`;
    coreShieldButton.text = "Core Shield 30 sec ($100)";
    if (Date.now() < coreShieldUntil) coreShieldButton.text = `Shield: ${Math.ceil((coreShieldUntil - Date.now()) / 1000)}s left`;
    if (clickedFrame === coreMenu) {
        if (coreHealthButton.isPressed() && coreHealthLvl <5 && money >= healthCost) {
            money -= healthCost;
            coreHealthLvl++;
            core.maxHealth += 250;
            core.health += 250;
        }
        else if (coreRegenButton.isPressed() && coreRegenLvl <3 && money >= regenCost) {
            money -= regenCost;
            coreRegenLvl++;
        }
        else if (coreShieldButton.isPressed() && Date.now() > coreShieldUntil && money >= 100) {
            money -= 100;
            coreShieldUntil = Date.now() + 30000;
        }
    }
}
if (workbenchMenu.visible) {
    workbenchScrapText.text = `Scrap: ${scavScrap}`;
    if (clickedFrame === workbenchMenu) {
        const p = balls.find(b => b.isPlayer);
        const craftMessage = (txt) => {
            interactionMessage = txt;
            clearTimeout(msgTimer);
            msgTimer = setTimeout(() => {
                interactionMessage = "";
            }, 2000);
        };
            if (craftAmmoButton.isPressed()) {
                if (scavScrap >= 5 && p) {
                    scavScrap -= 5;
                    spawnScavAmmo(p.x, p.y);
                    craftMessage("Crafted Ammo Box!");
                } else {
                    craftMessage("Not enough scrap!");
                }
            }
                else if (craftMedkitButton.isPressed()) {
                    if (scavScrap >= 10 && p) {
                        scavScrap -= 10;
                        spawnScavPickup("medkit", {name: "Medkit"}, p.x, p.y);
                        craftMessage("Crafted Medkit!");
                    } else {
                        craftMessage("Not enough scrap!");
                    }
                
            } else if (craftGunButton.isPressed()) {
                if (scavScrap >= 20 && p) {
                    scavScrap -= 20;
                    const gunPool = ["Pistol", "Shotgun", "Sniper", "AK47", "Minigun", "Flamethrower", "FreezeRay", "AcidGun", "LaserRifle", "Uzi", "AA12"];
                    spawnScavPickup("gun", weapons[gunPool[Math.floor(Math.random() * gunPool.length)]], p.x, p.y);
                    craftMessage("Crafted Random Gun!");
                } else {
                    craftMessage("Not enough scrap!");
                }
            } else if (craftArmorButton.isPressed()) {
                if (scavScrap >= 15 && p) {
                    scavScrap -= 15;
                    equipArmor(10, "Iron Armor");
                    craftMessage("Crafted Iron Armor!");
                } else {
                    craftMessage("Not enough scrap!");
                }
            } else if (craftBarricadeButton.isPressed()) {
                const stack = scavSlots.find(s => s && s.type === "barricade");
                const empty = scavSlots.findIndex(s => s === null);
                if (scavScrap <5) {
                    craftMessage("Not enough scrap!");
                } else if (stack) {
                    scavScrap -= 5;
                    stack.count++;
                    craftMessage(`Crafted Barricade! (Stack: ${stack.count})`);
                } else if (empty !== -1) {
                    scavScrap -= 5;
                    scavSlots[empty] = {type: "barricade", weapon: {name: "Barricade"}, count: 1};
                    equipScavSlot(empty);
                    craftMessage("Crafted Barricade!");
                } else {
                    craftMessage("Inventory full!");
                }
            }
        }
    
}
if(settings.visible&&clickedFrame===settings){
    if (settingsGameTab.isPressed()) setSettingsTab("game");
    else if (settingsDataTab.isPressed()) setSettingsTab("data");
    else if (settingsTab === "data"){
    if(saveButton.isPressed()) saveGame();
    if(loadButton.isPressed()) loadGame();
    if(clearButton.isPressed()) clearGame();
    if(autoSaveButton.isPressed()){
        autoSave=!autoSave;
        autoSaveButton.text = `Auto Save: ${autoSave ? "On" : "Off"}`;
    }
} else if (settingsTab === "game") {
    if(mouseButton.isPressed()){
        mouseCombat=!mouseCombat;
        mouseButton.text = `Mouse Combat: ${mouseCombat ? "On" : "Off"}`;
    }
    if (healthbarButton.isPressed()){
        showEnemyHealthbars = !showEnemyHealthbars;
        healthbarButton.text = `Enemy Healthbars: ${showEnemyHealthbars ? "On" : "Off"}`;
    }
    if(bgButton.isPressed()&& !bgCooldown){
        isDarkMode=!isDarkMode;
        bgCooldown = true;
        setTimeout(() => {
            bgCooldown = false;
        }, BG_COOLDOWN_MS);
    }

    if(toggleWall.isPressed()){
        wallsVisible = !wallsVisible;
        toggleWall.image = wallsVisible ? wallOnImage : wallOffImage;
    }
    if(toggleSound.isPressed()){
        soundEnabled = !soundEnabled;
        toggleSound.image = soundEnabled ? soundOnImage : soundOffImage;
    }
    if(volDown.isPressed()){
        masterVolume = Math.max(0, masterVolume - 0.1);
        volText.text = `Vol: ${Math.round(masterVolume * 100)}%`;
    }
    if(volUp.isPressed()){
        masterVolume = Math.min(1, masterVolume + 0.1);
        volText.text = `Vol: ${Math.round(masterVolume * 100)}%`;
    }
    if(keybindsButton.isPressed()){
        keybindsmenu.visible = !keybindsmenu.visible;
        if (keybindsmenu.visible) {
            if(storyChapter === "training") settings.visible = false;
        }
        if (keybindsmenu.visible) 
            {setTimeout(() => {tutorialAction("keybinds");}, 3500);}
    }
}
}

if (keybindsmenu.visible && clickedFrame === keybindsmenu) {
    // if (resetBindsButton.isPressed()) {
    if (keybindCombatTab.isPressed()) {
        setKeybindsTab("combat");
    } else if (keybindAbilityTab.isPressed()) {
        setKeybindsTab("abilities");
    } else if (keybindUITab.isPressed()) {
        setKeybindsTab("ui");
    } else if (resetBindsButton.isPressed()) {
        binds = {...defaultBinds};
        rebinding = null;
        updateBindText();
    } else {
    for (const key of keybindTabs[keybindsTab]) {
        if (bindButtons[key].isPressed()) {
            rebinding = key;
            updateBindText();
        }
        }
    }
}

    

if (menu.visible && clickedFrame === menu) {
    if (button.isPressed()) {
        for (const ball of balls) {
            ball.dx = 2;
            ball.dy = 2;
        }
    }

    if (button2.isPressed()) {
        for (const ball of balls) {
            ball.dx = 0;
            ball.dy = 0;
        }
    }
    if (globalStopFollow.isPressed()) {
        for (const ball of balls) {
            ball.following = false;
        }
    }
    if (gameMode === "sandbox" && clearEnemiesButton.isPressed()) {
        balls = balls.filter(b => !b.isEnemy && !b.isEnemyBullet);
        enemyCounter = 0;
        interactionMessage = "Cleared all enemies!";
        clearTimeout(msgTimer);
        msgTimer = setTimeout(() => {
            interactionMessage = "";
        }, 2000);
    }
    if (gameMode === "sandbox" && spawnerButton.isPressed()){
        spawnerMenu.visible = !spawnerMenu.visible;
        if (spawnerMenu.visible) bringFrameToFront(spawnerMenu);
    }
    if (button3.isPressed()) {
        const weaponslist = ["Katana", "Nodachi", "Dragon Slayer", "Pistol", "Shotgun", "Sniper"];  
        const newBall = {
            x: canvas.width / 2,
            y: canvas.height / 2,
            dx: 0,
            dy: 0,
            color:"red",
            radius: radius,
            health: 100,
            maxHealth: 100,
            size: 1,
            speed: 1,
            damage: 10,
            isDead: false,
            isEnemy: true,
            following: false,
            strafe: false,
            stuckTimer: 0,
            weapon: null, //weaponslist[Math.floor(Math.random() * weaponslist.length)]
            shootCooldown: 0,
            shootDelay: 1000,
            accessory: null,
        };

        balls.push(newBall);

        const frameIndex = ballFrames.length;
        const frameX = 350 + (frameIndex % 2) * 230;
        const frameY = 100 + (Math.floor(frameIndex / 2) % 3) * 140;
        const newFrame = new Frame(
            frameX, frameY, 200, 120, "lightgray", 0.5, newBall, true, "Ball Frame"
        );
        newFrame.visible = true;

        const moveButton = new Button(
            newFrame.x + 25, newFrame.y + 40,
            100, 30, "Move Ball", "darkgray", .5
        );
        const followButton = new Button(
            newFrame.x + 125, newFrame.y + 40,
            50, 30, "Follow Ball", "darkgray", .5
        );

        const stopButton = new Button(
            newFrame.x + 25, newFrame.y + 75,
            150, 30, "Stop Ball", "darkgray", .5
        );

        newFrame.addButton(moveButton);
        newFrame.addButton(stopButton);
        newFrame.addButton(followButton);
        frameOrder.push(newFrame);
        ballFrames.push(newFrame);
    }
}

function rayHitsWall(x1, y1, x2, y2, wall, radius) {
    const left = wall.x - radius;
    const right = wall.x + wall.width + radius;
    const top = wall.y - radius;
    const bottom = wall.y + wall.height + radius;
    const dx = x2 - x1;
    const dy = y2 - y1;
    let tMin = 0.02;
    let tMax = 0.98;

    if(dx === 0) {
        if(x1 <= left || x1 >= right) return false;
    } else {
        const t1 = (left - x1) / dx;
        const t2 = (right - x1) / dx;

        tMin = Math.max(tMin, Math.min(t1, t2));
        tMax = Math.min(tMax, Math.max(t1, t2));
    }

    if(dy === 0) {
        if(y1 <= top || y1 >= bottom) return false;
    } else {
        const t1 = (top - y1) / dy;
        const t2 = (bottom - y1) / dy;

        tMin = Math.max(tMin, Math.min(t1, t2));
        tMax = Math.min(tMax, Math.max(t1, t2));
    }

    return tMin <= tMax;
}

function getWallWaypoint(ball, player) {
    if (!wallsVisible) return null;
    const radius = ball.radius * ball.size;
    const big = ball.size >= 1.5;
    let directBlocked = false;
    for (const wall of walls) {
        if (!wall.solid) continue;
        if (big && wall.isProp) continue;
        if (bossFightActive && wall.bosswall) continue;
        if (rayHitsWall(ball.x, ball.y, player.x, player.y, wall, radius - 2)) {
            directBlocked = true;
            break;
        }
    }
    if (!directBlocked) return null;
    const now = Date.now();
    const pc = ball.pathCache;
    if (pc && now - pc.time < 300 && Math.hypot(player.x - pc.gx, player.y - pc.gy) < 40) {
        while (pc.idx < pc.points.length - 1 && Math.hypot(pc.points[pc.idx].x - ball.x, pc.points[pc.idx].y - ball.y) < 15 ) {
            pc.idx++;
        }
        return pc.points[Math.min(pc.idx + 2, pc.points.length - 1)];
    }
    const cellSize = 10;
    const cols = Math.floor(worldW / cellSize);
    const rows = Math.floor(worldH / cellSize);
    // const isCellWalkable = (col, row) => {
    //     const x = col * cellSize + cellSize / 2;
    //     const y = row * cellSize + cellSize / 2;
    //     if (x < radius || x > worldW - radius || y < radius || y > worldH - radius) {
    //         return false;
    //     }
    //     for (const wall of walls) {
    //         if (!wall.solid || (bossFightActive && wall.bosswall)) continue;
    //         if (big && wall.isProp) continue;
    //         const closestX = Math.max(wall.x, Math.min(x, wall.x + wall.width));
    //         const closestY = Math.max(wall.y, Math.min(y, wall.y + wall.height));
    //         const dx = x - closestX;
    //         const dy = y - closestY;
    //         if (dx * dx + dy * dy < (radius + 1) * (radius + 1)) {
    //             return false;
    //         }
    //     }
    //     return true;
    // };
    const walkable = new Array(cols * rows).fill(true);
    const padding = radius - 2;
    for (const wall of walls) {
        if (!wall.solid || (bossFightActive && wall.bosswall)) continue;
        if (big && wall.isProp) continue;
        const startCol = Math.max(0, Math.floor((wall.x - padding) / cellSize));
        const endCol = Math.min(cols - 1, Math.floor((wall.x + wall.width + padding) / cellSize));
        const startRow = Math.max(0, Math.floor((wall.y - padding) / cellSize));
        const endRow = Math.min(rows - 1, Math.floor((wall.y + wall.height + padding) / cellSize));
        for (let row = startRow; row <= endRow; row++) {
            for (let col = startCol; col <= endCol; col++) {
                walkable[row * cols + col] = false;
            }
        }
    }
    const border = Math.floor(padding / cellSize);
    const isCellWalkable = (col, row) =>
        col >= border && col < cols - border && row >= border && row < rows - border && walkable[row * cols + col];
    
    const findNearestWalkableCell = (startCol, startRow) => {
        const cx = Math.max(0, Math.min(cols - 1, Math.floor(startCol / cellSize)));
        const cy = Math.max(0, Math.min(rows - 1, Math.floor(startRow / cellSize)));
        if (isCellWalkable(cx, cy)) {
            return { col: cx, row: cy };
        }

        for (let r = 1; r < Math.max(cols, rows); r++) {
            for (let dx = -r; dx <= r; dx++) {
                for (let dy = -r; dy <= r; dy++) {
                    const col = cx + dx;
                    const row = cy + dy;
                    if (col >= 0 && col < cols && row >= 0 && row < rows) {
                        if (isCellWalkable(col, row)) {
                            return { col, row };
                        }
                    }
                }
            }
        }
        return { col: cx, row: cy };
    };

    const { col: nearestCol, row: nearestRow } = findNearestWalkableCell(ball.x, ball.y);
    const { col: playerCol, row: playerRow } = findNearestWalkableCell(player.x, player.y);

    const start = nearestRow * cols + nearestCol;
    const goal = playerRow * cols + playerCol;
    if (start === goal) return null;

    const parent = new Array(cols * rows).fill(-1);
    // const visited = new Set([start]);
    const queue = [];
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    parent[start] = start;

    const directions = [
        { dx: -1, dy: 0 },
        { dx: 1, dy: 0 },
        { dx: 0, dy: -1 },
        // { dx: 0, dy: 1 }
        { dx: 0, dy: 1 },
        { dx: -1, dy: -1 },
        { dx: 1, dy: -1 },
        { dx: -1, dy: 1 },
        { dx: 1, dy: 1 }
    ];

    let found = false;
    while (head < tail) {
        const current = queue[head++];
        const currentCol = current % cols;
        const currentRow = Math.floor(current / cols);
        if (current === goal) {
            found = true;
            break;
        }

        for (const dir of directions) {
            const newCol = currentCol + dir.dx;
            const newRow = currentRow + dir.dy;
            if (newCol >= 0 && newCol < cols && newRow >= 0 && newRow < rows) {
                const newIndex = newRow * cols + newCol;
                // if (!visited.has(newIndex) && isCellWalkable(newCol, newRow)) {
                //     visited.add(newIndex);
                if (parent[newIndex] === -1 && isCellWalkable(newCol, newRow)) {
                    queue[tail++] = newIndex;
                    parent[newIndex] = current;
                }
            }
        }
    }

    if (!found) return ball.pathCache ? ball.pathCache.points[Math.min(ball.pathCache.idx + 2, ball.pathCache.points.length - 1)] : null;

    const path = [];
    let current = goal;
    while (current !== start) {
        path.unshift(current);
        current = parent[current];
    }
    path.unshift(start);

    // const targetIndex = path[Math.min(2, path.length - 1)];
    // return {
    //     x: (targetIndex % cols) * cellSize + cellSize / 2,
    //     y: Math.floor(targetIndex / cols) * cellSize + cellSize / 2
    // };
    ball.pathCache = {
        time: now,
        gx: player.x,
        gy: player.y,
        idx: 0,
        points: path.map(index => ({
            x: (index % cols) * cellSize + cellSize / 2,
            y: Math.floor(index / cols) * cellSize + cellSize / 2
        }))
    };
    return ball.pathCache.points[Math.min(2, ball.pathCache.points.length - 1)];
}
function startFollowing(ball, target = null) {
    const player = target || balls.find(b => b.isPlayer);
    if (!player || player.isDead) return;

    if (ball.stuckTimer === undefined) {
        ball.stuckTimer = 0;
        ball.lastDistance = Infinity;
    }
    if (ball.StrafeDir === undefined) {
        ball.StrafeDir = Math.random() < 0.5 ? -1 : 1;
    }

    const dx = player.x - ball.x;
    const dy = player.y - ball.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance >= ball.lastDistance - 0.2 * dt) {
        ball.stuckTimer+= dt;
    } else {
        ball.stuckTimer = 0;
    }
    ball.lastDistance = distance;

    if (Math.random() < 0.02 * dt) {
        ball.StrafeDir *= -1;
    }

    const isStuck = ball.stuckTimer > 10;
    const strafeStrength = isStuck ? 5 : 1;

    const waypoint = getWallWaypoint(ball, player);

    if (waypoint) {
        const wdx = waypoint.x - ball.x;
        const wdy = waypoint.y - ball.y;
        const wDist = Math.sqrt(wdx * wdx + wdy * wdy);

        if (wDist > 0) {
            ball.dx = (wdx / wDist) * 2 * ball.speed;
            ball.dy = (wdy / wDist) * 2 * ball.speed;
        }
        return;
    }

    const targetDx = player.x - ball.x;
    const targetDy = player.y - ball.y;
    const targetDistance = Math.sqrt(targetDx * targetDx + targetDy * targetDy);

    if (targetDistance > 0) {
        const radius = ball.radius * ball.size;
        let canStrafeSafely = true;
        if (wallsVisible) {
            for (const wall of walls) {
                if (!wall.solid) continue;
                if (ball.size >= 1.5 && wall.isProp) continue;
                if (rayHitsWall(ball.x, ball.y, player.x, player.y, wall, radius + 25)) {
                    canStrafeSafely = false;
                    break;
                }
            }
        }

        if (ball.strafe === true && canStrafeSafely && !isStuck) {
            ball.dx = (
                targetDx / targetDistance -
                (targetDy / targetDistance) * 0.8 * ball.StrafeDir
            ) * 2 * strafeStrength * ball.speed;

            ball.dy = (
                targetDy / targetDistance +
                (targetDx / targetDistance) * 0.8 * ball.StrafeDir
            ) * 2 * strafeStrength * ball.speed;
        } else {
            ball.dx = targetDx / targetDistance * 2 * ball.speed;
            ball.dy = targetDy / targetDistance * 2 * ball.speed;
        }
    }
    if(ball.isAlly && player.isPlayer && targetDistance > 0) {
        if (targetDistance < 70) {
            ball.dx = -targetDx / targetDistance * 2 * ball.speed;
            ball.dy = -targetDy / targetDistance * 2 * ball.speed;
            return;
        }
        if (targetDistance < 120) {
            ball.dx = -targetDy / targetDistance * ball.StrafeDir * 1.5;
            ball.dy = targetDx / targetDistance * ball.StrafeDir * 1.5;
            return;
        }
    }

    
    if (ball.isAlly){
        for (const other of balls) {
            if (other === ball || !other.isAlly || other.isDead) continue;
            const odx = other.x - ball.x;
            const ody = other.y - ball.y;
            const odist = Math.sqrt(odx * odx + ody * ody);
            if (odist < ball.radius * ball.size + other.radius * other.size + 10) {
                ball.dx -= odx / odist * 0.5 * dt;
                ball.dy -= ody / odist * 0.5 * dt;
            }
        }
    }
    const weaponDistance = keepDistance[ball.weapon];
    if (weaponDistance && targetDistance > 0) {
        if (targetDistance < weaponDistance - 30) {
            ball.dx = -targetDx / targetDistance * 2 * ball.speed;
            ball.dy = -targetDy / targetDistance * 2 * ball.speed;
            return;
        }
        if (targetDistance < weaponDistance + 30) {
            ball.dx = -targetDy / targetDistance * ball.StrafeDir * 1.5;
            ball.dy = targetDx / targetDistance * ball.StrafeDir * 1.5;
            return;
        }
    }
}
function startRandomMovement(ball) {
    clearTimeout(ball.randomMovementTimer);

    const changeDirection = () => {
        ball.dx = Math.random() < 0.5 ? -2 : 2;
        ball.dy = Math.random() < 0.5 ? -2 : 2;
        ball.randomMovementTimer = setTimeout(
            changeDirection,
            500 + Math.random() * 2000
        );
    };

    changeDirection();
}

for (const frame of ballFrames){
    if (frame.ball.remove || !balls.includes(frame.ball)){
        continue;
    }
    if(clickedFrame===frame){
        if(frame.buttons[0].isPressed()){
            startRandomMovement(frame.ball);
        }
        if(frame.buttons[1].isPressed()){
            clearTimeout(frame.ball.randomMovementTimer);
            frame.ball.randomMovementTimer = null;
            frame.ball.dx = 0;
            frame.ball.dy = 0;
        }
        if(frame.buttons[2].isPressed()){
            frame.ball.following=true;
        }
    }
}
frameOrder = frameOrder.filter(frame =>
    !ballFrames.includes(frame) ||
    (frame.ball && !frame.ball.remove && balls.includes(frame.ball))
);

for (const frame of frameOrder) {
    drawFrame(frame);
}
updateShopHover();
drawShopTooltip();
for (const b of balls){
    if (b.explodeOnEnd && !b.exploded && (b.remove || Date.now() - b.createdAt >= (b.life || 3000))) {
        createExplosion(b.x, b.y, b.explosionRadius, b.explosionDamage, !b.firework);
        if (b.firework) {
            explosions.at(-1).color = b.color;
            const spark = {radius: 6, color: b.color, createdAt: Date.now(), duration: 500};

            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                explosions.push({...spark, x: b.x + Math.cos(angle) * 65, y: b.y + Math.sin(angle) * 65});
            }
        }
        b.exploded = true;
    }

    if (b.isAcid && !b.splattered && (b.remove || Date.now() - b.createdAt >= (b.life || 3000))) {
        addPlayerAcid(b.x - 25, b.y - 25, 50, 50, 3 * (stats.damage / 10));
        b.splattered = true;
    }
}
balls = balls.filter(ball =>
    !ball.remove &&
    (!ball.isProjectile || Date.now() - ball.createdAt < (ball.life || 3000))
);
if (gameMode === "tutorial") {
    drawTutorialArrow();
    drawTutorialShotProgress();
    drawTutorialMeleeProgress();
}
ctx.restore();
canvas.style.cursor = "default"
}
    if (gameScreen === "game"){
        ctx.save();
        ctx.translate(-camX, -camY);
        drawCaptureZone();
        drawMutantIndicator();
        drawRailBeams();
        drawAirstrike();
        drawCutscene();
        drawScavStorm();
        drawBlackout();
        ctx.restore();


        drawWaveIndicator();
        drawDialogue();
        drawCaptureProgress();
        drawCrossHair();
        drawAlarm();
        drawIntroTitle();
        drawStoryTimer();
        drawTrainingHint();
        drawTrainingUI();
        drawTrainingArrow();
        drawScavHUD();
        drawScavHotBar();
        drawControlsHint();
        if (Date.now() < sandevistanUntil) {
            ctx.save();
            ctx.fillStyle = "rgba(0, 245, 212, 0.05)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.restore();
        }

        if ((gameMode === "wave" || gameMode === "endless") && modifiers.acidRain && Date.now() - lastAcidRain > 8000){
            lastAcidRain = Date.now();
            addAcidPool(Math.random() * (canvas.width - 50), Math.random() * (canvas.height - 50), 50, 50, 0.25);
            hazards[hazards.length - 1].expiresAt = Date.now() + 6000;
        } 
        if (activeEvent && Date.now() - activeEvent.startTime < activeEvent.duration * 1000) {
            ctx.save();
            ctx.fillStyle = "rgba(0,0,0,0.65)";
            ctx.fillRect(canvas.width / 2 - 160, 55, 320, 36);
            ctx.fillStyle = "gold";
            ctx.font = "20px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(activeEvent.text, canvas.width / 2, 73);
            ctx.restore();
        }
    }
    if (showUpgradePrompt) {
        drawUpgradePrompt();
        canvas.style.cursor = "default"
    }
    if (showFPS){
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = isDarkMode ? "white" : "black";
    ctx.font = "14px Arial";
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(`FPS: ${fpsShown}`, canvas.width - 10, 10);
    ctx.restore();
    }
    justClicked=false;
    justRightClicked = false;
    
    // requestAnimationFrame(animate);
    setTimeout(animate, 0);
}
function drawControlsHint() {
    if (!controlsHint) return;
    screenSpace(() => {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(10, (gameMode === "scav" ? canvas.height - 140 : canvas.height - 60), 450, 50);
        ctx.fillStyle = "white";
        ctx.font = "16px Arial";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        const k = (key) => key ? key.toUpperCase() : "";
        const move = `(${k(binds.up)}${k(binds.left)}${k(binds.down)}${k(binds.right)})`;
        ctx.fillText(`Controls: ${move} to move, ${k(binds.shoot)} - Shoot, ${k(binds.melee)} - Melee`,
            20, (gameMode === "scav" ? canvas.height - 115 : canvas.height - 35));

        ctx.restore();
    })
}
const asScreen = fn => (... a) => screenSpace(() => fn(...a));
drawHUD = asScreen(drawHUD);
drawAbilityBar = asScreen(drawAbilityBar);
drawWaveIndicator = asScreen(drawWaveIndicator);
drawCrossHair = asScreen(drawCrossHair);
drawDialogue = asScreen(drawDialogue);
drawCaptureProgress = asScreen(drawCaptureProgress);
drawAlarm = asScreen(drawAlarm);
drawStoryTimer = asScreen(drawStoryTimer);
drawTrainingUI = asScreen(drawTrainingUI);
drawTrainingArrow = asScreen(drawTrainingArrow);
drawUpgradePrompt = asScreen(drawUpgradePrompt);
drawShopTooltip = asScreen(drawShopTooltip);
// scav mode soon
drawScavHUD = asScreen(drawScavHUD);
drawScavHotBar = asScreen(drawScavHotBar);
for (const C of [Button, Frame]){
    const original = C.prototype.draw;
    C.prototype.draw = function(ctx) {
        return screenSpace(() => original.call(this, ctx));
    };
}

animate();