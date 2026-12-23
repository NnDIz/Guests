// Получаем элементы со страницы
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const roomNameSpan = document.getElementById('roomName');
const transitionOverlay = document.getElementById('transitionOverlay');

// Устанавливаем размеры canvas
canvas.width = 1200;
canvas.height = 800;

// Отключаем сглаживание
ctx.imageSmoothingEnabled = false;

// РАЗМЕРЫ ЭКРАНА
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 800;
const ROOM_WIDTH = 800;
const ROOM_HEIGHT = 600;


let player = {
    x: 680,
    y: 300,
    size: 16,
    speed: 3,
    baseSpeed: 3,
    room: 'living2',
    visitedRooms: new Set(['living2']),
    direction: 'down',
    
    blinkTimer: 0,
    isBlinking: false,
    blinkFrame: 0,
    
    walkFrame: 0,
    walkTimer: 0,
    
    isMoving: false
};

// ========== КАМЕРА (ОПРЕДЕЛЯЕМ СРАЗУ ПОСЛЕ ИГРОКА) ==========
let camera = {
    x: -player.x + CANVAS_WIDTH/2,
    y: -player.y + CANVAS_HEIGHT/2
};

// ========== СОСТОЯНИЕ ИГРЫ ==========
let gameStarted = false;  // ← ВАЖНО: ДОЛЖНО БЫТЬ ОПРЕДЕЛЕНО ЗДЕСЬ
let isTransitioning = false;
let gameTime = 0;
let gameStartTime = 0;
let gameTimeElapsed = 0;
let gameDuration = 600;
// ========== СТАТИСТИКА ==========
let enemiesKilled = 0;
let sanityHistory = [100];

// ========== ПРОЛОГ ==========
let prologueActive = true;
let prologueStage = 'intro';
let prologueTimer = 0;
let prologueTimerMax = 60;
let messageDisplayed = false;
let flashlightTaken = false;
let parentsRoomEntered = false;
let lightsOutTriggered = false;

const prologueFlashlightPos = { x: 200, y: 500 };
let ghostsEnabled = false;

// ========== КЛАВИШИ ==========
const keys = {};

// ========== РАССУДОК ==========
let sanity = 100;
let maxSanity = 100;
let sanityDrainRate = 0.015;
let sanityObserverDrain = 0.04;

// ========== ПРИЗРАКИ ==========
let enemies = [];
let spawnTimer = 0;
let baseSpawnInterval = 240;
const MAX_GHOSTS = 20;

// ТИПЫ ПРИЗРАКОВ
const GHOST_TYPES = {
    OBSERVER: { name: 'Наблюдатель', color: '#f0f0f0', eyeColor: '#000000', size: 24, speed: 0,
                touchDamage: 8, killTime: 45, detectionRange: 250, points: 10,
                slowDuration: 45, slowIntensity: 0.4 },
    WANDERER: { name: 'Скиталец', color: '#222222', eyeColor: '#ff0000', size: 26, speed: 2.0,
                touchDamage: 20, killTime: 70, detectionRange: 200, points: 20,
                slowDuration: 75, slowIntensity: 0.6 },
    REAPER: { name: 'Жнец', color: '#8b0000', eyeColor: '#ffffff', size: 32, speed: 4.0,
              touchDamage: 35, killTime: 120, detectionRange: 600, points: 50,
              slowDuration: 150, slowIntensity: 0.8 }
};

// ========== ФОНАРИК ==========
let flashlightOn = false;
let mouseX = 0;
let mouseY = 0;
let flashlightAngle = 0;
let currentFlashlightTarget = null;
let flashlightKillProgress = 0;

// ========== ПЕРЕГРЕВ ==========
let flashlightHeat = 0;
let maxHeat = 100;
let heatIncreaseRate = 0.4;
let heatDecreaseRate = 0.7;
let flashlightOverheated = false;
let flashlightOverheatTimer = 0;
let flashlightOverheatDuration = 1200;
const COOLDOWN_KEY = 'space';
let cooldownPresses = 0;
let cooldownRequired = 15;
let cooldownKeyDisplay = 'ПРОБЕЛ';

// ========== ЗАМЕДЛЕНИЕ ==========
let slowEffect = false;
let slowTimer = 0;
let slowIntensity = 0;

// ========== КРОВАВАЯ ВОЛНА ==========
let bloodWaveActive = false;
let bloodWaveTimer = 0;
let bloodWaveDuration = 600;
let bloodWaveSpawnTimer = 0;
let bloodWaveSpawnInterval = 20;
let bloodWaveCount = 0;
let bloodWaveMaxSpawns = 12;
let bloodWaveTriggeredAt5 = false;
let bloodWaveTriggeredAt8 = false;

// ========== ВЕСА ==========
const SPAWN_WEIGHTS = { OBSERVER: 5, WANDERER: 4, REAPER: 2 };

// ========== НАГРАДА ==========
const SANITY_REWARD = { OBSERVER: 8, WANDERER: 15, REAPER: 25 };

// ========== ЭВОЛЮЦИЯ ==========
const EVOLUTION_STAGES = [
    { time: 0, reaperWeight: 0, spawnMultiplier: 1.0 },
    { time: 120, reaperWeight: 1, spawnMultiplier: 1.2 },
    { time: 240, reaperWeight: 2, spawnMultiplier: 1.4 },
    { time: 360, reaperWeight: 3, spawnMultiplier: 1.7 },
    { time: 480, reaperWeight: 4, spawnMultiplier: 2.0 }
];


//#region  МЕБЕЛЬ
const furnitureSprites = {
    // мебель для living2
    Living2_sofa: new Image(),
    Living2_chest_of_drawers: new Image(),
    Living2_tv: new Image(),
    Living2_carpet: new Image(),

    // мебель для living
    Living_sofa: new Image(),

    // стулья
    Chair: new Image(),
    Chair_1: new Image(),

    // мебель для моей спальни
    MyBedroom_carpet: new Image(),
    MyBedroom_bed: new Image(),

    // мебель для комнаты родителей
    ParentsBedroom_carpet: new Image(),
    ParentsBedroom_bed: new Image(),

    // мебель для кухни
    Kitchen_carpet: new Image(),
    Kitchen_furniture: new Image(),

    // освещение
    Lights_lamp_1: new Image(),
    Lights_lamp_2: new Image(),
    Lights_lamp_3: new Image(),

    // тумбочки
    Drawer: new Image(),
    Drawer_1: new Image(),
    Drawer_2: new Image(),
    Drawer_3: new Image(),
    Drawer_4: new Image(),
    
    // шкаф
    Wardrobe: new Image(),

    // ванная
    Bathroom_carpet: new Image(),
};

function loadFurnitureSprites() {
    const basePath = 'Sprites/Furniture/';

    furnitureSprites.Living2_sofa.src = basePath + 'living_2_sofa.png';
    furnitureSprites.Living2_chest_of_drawers.src = basePath + 'Living2_chest_of_drawers.png';
    furnitureSprites.Living2_tv.src = basePath + 'Living2_tv.png';
    furnitureSprites.Living2_carpet.src = basePath + 'Living2_carpet.png';

    furnitureSprites.Living_sofa.src = basePath + 'Living_sofa.png';

    furnitureSprites.Chair.src = basePath + 'armchair.png';
    furnitureSprites.Chair_1.src = basePath + 'chair.png';

    furnitureSprites.Drawer.src = basePath + 'drawer.png';
    furnitureSprites.Drawer_1.src = basePath + 'drawer_1.png';
    furnitureSprites.Drawer_2.src = basePath + 'drawer_2.png';
    furnitureSprites.Drawer_3.src = basePath + 'drawer_3.png';
    furnitureSprites.Drawer_4.src = basePath + 'drawer_4.png';
    
    furnitureSprites.MyBedroom_carpet.src = basePath + 'My_bedroom_carpet.png';
    furnitureSprites.MyBedroom_bed.src = basePath + 'MyBedroom_bed.png';

    furnitureSprites.ParentsBedroom_carpet.src = basePath + 'Parents-Bedroom_carpet.png';
    furnitureSprites.ParentsBedroom_bed.src = basePath + 'ParentBedroom_bed.png';

    furnitureSprites.Kitchen_carpet.src = basePath + 'Kitchen_carpet.png';
    furnitureSprites.Kitchen_furniture.src = basePath + 'Kitchen_furniture.png';

    furnitureSprites.Lights_lamp_1.src = 'Sprites/lamp_1.png';
    furnitureSprites.Lights_lamp_2.src = 'Sprites/lamp_2.png';
    furnitureSprites.Lights_lamp_3.src = 'Sprites/lamp_3.png';

    furnitureSprites.Wardrobe.src = basePath + 'Wardrobe-Photoroom.png';

    furnitureSprites.Bathroom_carpet.src = basePath + 'bathroom_carpet.png';

    let loadedCount = 0;
    const totalSprites = Object.keys(furnitureSprites).length;
    
    for (let key in furnitureSprites) {
        furnitureSprites[key].onload = () => {
            loadedCount++;
            console.log(`✅ Загружен спрайт: ${key} (${loadedCount}/${totalSprites})`);
        };
        furnitureSprites[key].onerror = () => {
            console.warn(`⚠️ Не удалось загрузить спрайт: ${key}`);
        };
    }
}

loadFurnitureSprites();


console.log('✅ game-config.js загружен');