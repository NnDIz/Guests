//#region Пролог
let isGameOver = false;
let userInteracted = false;

// Функция показа начального экрана
function showStartScreen() {
    const startDiv = document.createElement('div');
    startDiv.id = 'start-screen';
    startDiv.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: black;
        z-index: 40000;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        font-family: 'Press Start 2P', monospace;
        color: #00ff00;
        cursor: pointer;
    `;
    
    startDiv.innerHTML = `
        <div style="font-size: 36px; margin-bottom: 50px; animation: pulse 2s infinite;">ПРОЛОГ</div>
        <div style="font-size: 18px; margin-bottom: 30px; color: #ffff00;">КОСНИТЕСЬ ЭКРАНА / НАЖМИТЕ ЛЮБУЮ КЛАВИШУ</div>
    `;
    
    document.body.appendChild(startDiv);
    
    // The first user gesture starts the prologue on desktop and touch devices.
    const startHandler = (event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        if (!startDiv.isConnected) return;
        userInteracted = true;
        startDiv.remove();
        document.removeEventListener('keydown', startHandler);
        document.removeEventListener('click', startHandler);
        startDiv.removeEventListener('pointerdown', startHandler);
        startDiv.removeEventListener('touchstart', startHandler);

        // Start audio and the prologue directly inside the user's gesture.
        startPrologue();
    };

    startDiv.style.touchAction = 'manipulation';
    startDiv.style.webkitTapHighlightColor = 'transparent';
    startDiv.addEventListener('pointerdown', startHandler, { passive: false });
    startDiv.addEventListener('touchstart', startHandler, { passive: false });
    document.addEventListener('keydown', startHandler);
    document.addEventListener('click', startHandler);
}

function startPrologue() {
    console.log('🎬 Запуск пролога после взаимодействия');
    
    // Сбрасываем состояние пролога
    gameStarted = false;
    prologueActive = true;
    prologueStage = 'intro';
    messageDisplayed = false;
    flashlightTaken = false;
    parentsRoomEntered = false;
    
    roomNameSpan.textContent = rooms.living.name;
    camera.x = -player.x + CANVAS_WIDTH/2;
    camera.y = -player.y + CANVAS_HEIGHT/2;
    playSMS();
    setTimeout(() => {
        AudioManager.play('TV_active');
    }, 100);

}




function showSMSMessage() {
    
    const smsDiv = document.createElement('div');
    smsDiv.id = 'sms-message';
    smsDiv.style.cssText = `
        position: fixed;
        bottom: 50px;
        left: 50%;
        transform: translateX(-50%);
        width: min(500px, calc(100vw - 32px));
        box-sizing: border-box;
        max-height: calc(100dvh - 32px);
        overflow-y: auto;
        background: rgba(0, 30, 0, 0.98);
        border: 4px solid #00ff00;
        border-radius: 15px;
        padding: 20px 25px;
        font-family: 'Press Start 2P', monospace;
        color: #00ff00;
        font-size: clamp(11px, 2.5vw, 16px);
        z-index: 20000;
        box-shadow: 0 0 50px #00ff00;
        text-shadow: 0 0 5px #00ff00;
        animation: smsAppear 0.3s ease;
    `;
    
    smsDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px; border-bottom: 1px solid #00ff00; padding-bottom: 10px;">
            <span style="font-size: 30px;">📱</span>
            <span style="color: #ffffff; font-size: 18px;">МАМА: НОВОЕ СООБЩЕНИЕ</span>
        </div>
        <div style="background: rgba(0, 20, 0, 0.9); padding: 20px; border-radius: 10px; border: 1px solid #00ff00;">
            <span style="color: #ffffff; font-size: 18px; line-height: 1.5;">Сынок, мы с папой приедем через 10 минут. В нашем районе скоро отключат свет. У нас в гостиной на тумбочке лежит фонарик, он, конечно, довольно древний, но пока нас не будет, воспользуйся им, чтоб страшно не было.</span>
        </div>
        <button id="sms-continue" type="button" style="display:block;width:100%;box-sizing:border-box;margin-top:16px;padding:18px 12px;background:#062006;border:3px solid #00ff00;border-radius:8px;color:#ffff00;font-family:inherit;font-size:clamp(11px,2.8vw,16px);line-height:1.6;cursor:pointer;touch-action:manipulation;pointer-events:auto;position:relative;z-index:2;">
            ${matchMedia('(pointer: coarse)').matches ? '▶ КОСНУТЬСЯ — ПРОДОЛЖИТЬ' : 'ПРОБЕЛ / ENTER — ПРОДОЛЖИТЬ'}
        </button>
    `;
    
    document.body.appendChild(smsDiv);
    // A dedicated, high-contrast button is the single touch/keyboard target.
    const closeSMS = (event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        if (!smsDiv.isConnected || prologueStage !== 'message') return;
        smsDiv.remove();
        prologueStage = 'flashlight';
        showSpeech("Нужно взять фонарик...", 2000);
        console.log('📱 Сообщение закрыто');
    };
    const continueButton = smsDiv.querySelector('#sms-continue');
    continueButton.addEventListener('click', closeSMS);
    continueButton.addEventListener('pointerup', (event) => {
        // iOS Safari can deliver pointerup before synthesizing click.
        if (event.pointerType === 'touch') closeSMS(event);
    });
    continueButton.addEventListener('touchend', closeSMS, { passive: false });

    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes smsAppear {
            0% { transform: translateX(-50%) translateY(100px) scale(0.5); opacity: 0; }
            100% { transform: translateX(-50%) translateY(0) scale(1); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    console.log('📱 SMS показано');
}


function drawPrologueLighting() {
    ctx.save();
    
    ctx.fillStyle = 'rgba(255, 255, 200, 0.3)';
    ctx.fillRect(-5000, -5000, 10000, 10000);
    
    const gradient = ctx.createRadialGradient(
        player.x, player.y, 50,
        player.x, player.y, 300
    );
    gradient.addColorStop(0, 'rgba(255, 255, 200, 0.4)');
    gradient.addColorStop(1, 'rgba(255, 255, 200, 0)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 300, 0, Math.PI * 2);
    ctx.fill();
    
    if (prologueStage === 'flashlight' && !flashlightTaken) {
        const flashlightGradient = ctx.createRadialGradient(
            prologueFlashlightPos.x, prologueFlashlightPos.y, 20,
            prologueFlashlightPos.x, prologueFlashlightPos.y, 150
        );
        flashlightGradient.addColorStop(0, 'rgba(255, 255, 0, 0.6)');
        flashlightGradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
        
        ctx.fillStyle = flashlightGradient;
        ctx.beginPath();
        ctx.arc(prologueFlashlightPos.x, prologueFlashlightPos.y, 150, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

function showSpeech(text, duration = 3000) {
    const speechDiv = document.createElement('div');
    speechDiv.id = 'speech-bubble';
    speechDiv.style.cssText = `
        position: fixed;
        bottom: 150px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.95);
        border: 4px solid #ffffff;
        border-radius: 30px;
        padding: 20px 40px;
        font-family: 'Press Start 2P', monospace;
        color: white;
        font-size: 18px;
        z-index: 20000;
        box-shadow: 0 0 50px rgba(255, 255, 255, 0.8);
        white-space: nowrap;
        animation: speechAppear 0.2s ease;
        text-shadow: 2px 2px 0 #000;
    `;
    
    speechDiv.textContent = text;
    document.body.appendChild(speechDiv);
    
    setTimeout(() => {
        if (speechDiv.parentNode) {
            speechDiv.style.animation = 'speechDisappear 0.2s ease';
            setTimeout(() => {
                if (speechDiv.parentNode) speechDiv.remove();
            }, 200);
        }
    }, duration);
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes speechAppear {
            0% { transform: translateX(-50%) scale(0.5); opacity: 0; }
            100% { transform: translateX(-50%) scale(1); opacity: 1; }
        }
        @keyframes speechDisappear {
            0% { transform: translateX(-50%) scale(1); opacity: 1; }
            100% { transform: translateX(-50%) scale(0.5); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

function highlightFlashlight() {
    ctx.save();
    
    const pulse = Math.sin(Date.now() * 0.005) * 10 + 20;
    
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 30;
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(prologueFlashlightPos.x, prologueFlashlightPos.y, 30 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.shadowBlur = 50;
    ctx.strokeStyle = '#ffaa00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(prologueFlashlightPos.x, prologueFlashlightPos.y, 40 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffff00';
    ctx.font = '16px "Press Start 2P"';
    ctx.fillText('ФОНАРИК', prologueFlashlightPos.x - 50, prologueFlashlightPos.y - 50);
    
    ctx.restore();
}

function turnOffLights() {
    playLightsOut();
    stopTV();
    
    const darkOverlay = document.createElement('div');
    darkOverlay.id = 'dark-overlay';
    darkOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: black;
        opacity: 0;
        pointer-events: none;
        z-index: 9000;
        transition: opacity 2s ease;
    `;
    document.body.appendChild(darkOverlay);
    
    setTimeout(() => {
        darkOverlay.style.opacity = '0.9';
    }, 100);
    
    setTimeout(() => {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.restore();
    }, 2100);
}

function updatePrologue() {
    if (!prologueActive) return;
    
    const playerRoom = findRoomAt(player.x, player.y);
    
    switch(prologueStage) {
        case 'intro':
            if (!messageDisplayed) {
                showSMSMessage();
                messageDisplayed = true;
                prologueStage = 'message';
            }
            break;
            
        case 'message':
            break;
            
        case 'flashlight':
            const distToFlashlight = Math.sqrt(
                Math.pow(player.x - prologueFlashlightPos.x, 2) + 
                Math.pow(player.y - prologueFlashlightPos.y, 2)
            );
            
            if (distToFlashlight < 50 && !flashlightTaken) {
                flashlightTaken = true;
                
                ctx.save();
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.fillStyle = '#ffff00';
                ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
                ctx.restore();
                
                showSpeech("Это из комнаты родителей?", 3000);
                
                prologueStage = 'parents_room';
                prologueTimer = 0;
            }
            break;
            
        case 'parents_room':
            prologueTimer++;
            
            if (playerRoom === 'parents_bedroom' && !parentsRoomEntered) {
                parentsRoomEntered = true;
                prologueTimer = 0;
            }
            
            if (parentsRoomEntered && prologueTimer > 180) {
                turnOffLights();
                prologueStage = 'lights_out';
                prologueTimer = 0;
            }
            break;
            
        case 'lights_out':
            prologueTimer++;
            
            if (prologueTimer > 120) {
                prologueActive = false;
                
                const darkOverlay = document.getElementById('dark-overlay');
                if (darkOverlay) darkOverlay.remove();
                
                startGameplay();
            }
            break;
    }
}
//#endregion

//#region GameOver
function showGameOverScreen() {
    console.log('📺 showGameOverScreen ВЫЗВАН!');

    const old = document.getElementById('gameover-overlay');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'gameover-overlay';
    overlay.style.cssText = `
        position: fixed;
        inset: 0;
        width: 100%;
        min-height: 100%;
        min-height: 100dvh;
        box-sizing: border-box;
        padding: 24px;
        background: rgba(0,0,0,0.96);
        z-index: 999999;
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: 'Press Start 2P', monospace;
        text-align: center;
    `;

    overlay.innerHTML = `
        <div style="max-width: 680px; width: 100%; color: #ff3030;">
            <div style="font-size: clamp(30px, 8vw, 52px); margin-bottom: 28px;">GAME OVER</div>
            <div style="font-size: clamp(11px, 2.8vw, 16px); line-height: 1.8; color: #c9c9c9; margin-bottom: 30px;">
                ТЫ НЕ СМОГ ПЕРЕЖИТЬ ЭТУ НОЧЬ
            </div>
            <button id="gameover-restart" type="button"
                style="font: inherit; font-size: clamp(11px, 2.8vw, 16px); line-height: 1.6;
                color: #fff; background: #651515; border: 2px solid #ff4545;
                padding: 18px 22px; min-height: 58px; width: min(100%, 360px);
                cursor: pointer; touch-action: manipulation;">
                ИГРАТЬ СНОВА
            </button>
            <div style="font-size: 10px; color: #888; margin-top: 20px;">
                ENTER / ПРОБЕЛ — ПРОДОЛЖИТЬ
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    let restarting = false;
    const restart = () => {
        if (restarting) return;
        restarting = true;
        document.removeEventListener('keydown', handler);
        overlay.remove();
        restartGame();
    };
    const handler = (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault();
            restart();
        }
    };
    overlay.querySelector('#gameover-restart').addEventListener('click', restart);
    document.addEventListener('keydown', handler);
}
function restartGame() {
    console.log('🔄 Перезапуск игры...');
    
    // Удаляем оверлей
    const overlay = document.getElementById('gameover-overlay');
    if (overlay) overlay.remove();
    
    // Сбрасываем флаги
    isGameOver = false;
    gameStarted = true;
    gameStartTime = Date.now();
    gameTimeElapsed = 0;
    sanity = 100;
    enemies = [];
    enemiesKilled = 0;
    sanityHistory = [100];
    
    player.x = 400;
    player.y = 300;
    player.room = 'living';
    
    prologueActive = false;
    prologueStage = 'intro';
    messageDisplayed = false;
    flashlightTaken = false;
    parentsRoomEntered = false;
    
    flashlightOn = true;
    flashlightHeat = 0;
    flashlightOverheated = false;
    
    const sanityContainer = document.getElementById('sanityContainer');
    const timerContainer = document.getElementById('timerContainer');
    const flashlightContainer = document.getElementById('flashlightContainer');
    
    if (sanityContainer) sanityContainer.style.opacity = '1';
    if (timerContainer) timerContainer.style.opacity = '1';
    if (flashlightContainer) flashlightContainer.style.opacity = '1';
    
    updateFlashlightUI();
    
    console.log('✅ Игра перезапущена');
}

function gameOver() {
    if (isGameOver) return; // Защита от повторного вызова
    isGameOver = true;
    
    console.log('💀 GAME OVER');
    gameStarted = false;
    
    stopAmbient();
    stopLowSanitySound();
    
    const sanityContainer = document.getElementById('sanityContainer');
    const timerContainer = document.getElementById('timerContainer');
    const flashlightContainer = document.getElementById('flashlightContainer');
    
    if (sanityContainer) sanityContainer.style.opacity = '0';
    if (timerContainer) timerContainer.style.opacity = '0';
    if (flashlightContainer) flashlightContainer.style.opacity = '0';
    
    // Очищаем врагов, чтобы они не мешали
    enemies = [];
    
    // Показываем экран Game Over
    showGameOverScreen();
}
//#endregion

//#region ЗАПУСК ИГРЫ
function startGameplay() {
    if (gameStarted) return;
    
    console.log('🚀 ИГРА НАЧАЛАСЬ!');
    
    gameStarted = true;
    gameStartTime = Date.now();
    sanity = 100;
    enemies = [];
    enemiesKilled = 0;
    sanityHistory = [100];
    
    prologueActive = false;
    
    flashlightHeat = 0;
    flashlightOverheated = false;
    flashlightOverheatTimer = 0;
    
    const sanityContainer = document.getElementById('sanityContainer');
    const timerContainer = document.getElementById('timerContainer');
    const flashlightContainer = document.getElementById('flashlightContainer');
    
    if (sanityContainer) sanityContainer.style.opacity = '1';
    if (timerContainer) timerContainer.style.opacity = '1';
    if (flashlightContainer) flashlightContainer.style.opacity = '1';
    
    updateFlashlightUI();
    startAmbient();
}

// ========== ОСНОВНЫЕ ФУНКЦИИ ДВИЖЕНИЯ ==========

function findRoomAt(x, y) {
    for (let roomName in rooms) {
        const r = rooms[roomName];
        if (x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height) {
            return roomName;
        }
    }
    return null;
}

function updateRoomByPosition() {
    if (isTransitioning) return;
    
    let newRoom = player.room;
    const x = player.x;
    const y = player.y;
    
    if (x >= 0 && x < ROOM_WIDTH) {
        if (y >= -ROOM_HEIGHT && y < 0) newRoom = 'living';
        else if (y >= 0 && y < ROOM_HEIGHT) newRoom = 'living2';
        else if (y >= ROOM_HEIGHT && y < ROOM_HEIGHT * 2) newRoom = 'hall';
        else if (y >= -ROOM_HEIGHT * 2 && y < -ROOM_HEIGHT) newRoom = 'bathroom';
    } 
    else if (x >= -ROOM_WIDTH && x < 0) {
        if (y >= -ROOM_HEIGHT && y < 0) newRoom = 'parents_bedroom';
        else if (y >= ROOM_HEIGHT - 600 && y < ROOM_HEIGHT - 600 + ROOM_HEIGHT) newRoom = 'my_bedroom';
    } 
    else if (x >= ROOM_WIDTH && x < ROOM_WIDTH * 2) {
        if (y >= -ROOM_HEIGHT && y < 0) newRoom = 'kitchen';
    }
    
    if (newRoom !== player.room) {
        player.room = newRoom;
        roomNameSpan.textContent = rooms[newRoom].name;
    }
}

function checkCollision(x, y, room) {
    const roomData = rooms[room];
    if (!roomData) return true;
    
    const playerHalf = 8;
    
    // Проверка стен
    for (let wall of roomData.walls) {
        if (x + playerHalf > wall.x &&
            x - playerHalf < wall.x + wall.w &&
            y + playerHalf > wall.y &&
            y - playerHalf < wall.y + wall.h) {
            return true;
        }
    }
    
    // Проверка мебели - ПРОСТАЯ И ПОНЯТНАЯ
    if (roomData.furniture) {
        for (let item of roomData.furniture) {
            if (!item.collision) continue;
            
            // Используем специальные размеры для коллизии если есть
            const colWidth = item.collisionWidth || item.width || item.w;
            const colHeight = item.collisionHeight || item.height || item.h;
            
            // Центр предмета
            const centerX = item.centerX !== undefined ? item.centerX : (item.x + (item.w || 0)/2);
            const centerY = item.centerY !== undefined ? item.centerY : (item.y + (item.h || 0)/2);
            
            // Границы коллизии (всегда прямоугольник, без поворотов!)
            const left = centerX - colWidth/2;
            const right = centerX + colWidth/2;
            const top = centerY - colHeight/2;
            const bottom = centerY + colHeight/2;
            
            // Проверка
            if (x + playerHalf > left && 
                x - playerHalf < right && 
                y + playerHalf > top && 
                y - playerHalf < bottom) {
                console.log(`⚡ Коллизия с ${item.sprite}`);
                return true;
            }
        }
    }
    
    return false;
}


// ========== ИСПРАВЛЕННАЯ ФУНКЦИЯ ДВИЖЕНИЯ ==========
function movePlayer() {
    let dx = 0, dy = 0;
    let currentSpeed = keys['shift'] ? player.speed * 1.8 : player.speed;
    
    if (keys['w'] || keys['ц']) { dy -= 1; player.direction = 'up'; }
    if (keys['s'] || keys['ы']) { dy += 1; player.direction = 'down'; }
    if (keys['a'] || keys['ф']) { dx -= 1; player.direction = 'left'; }
    if (keys['d'] || keys['в']) { dx += 1; player.direction = 'right'; }
    
    player.isMoving = dx !== 0 || dy !== 0;
    
    if (!player.isMoving) return;
    
    // Нормализация диагонального движения
    if (dx !== 0 && dy !== 0) {
        const length = Math.sqrt(dx*dx + dy*dy);
        dx = dx / length * currentSpeed;
        dy = dy / length * currentSpeed;
    } else {
        dx *= currentSpeed;
        dy *= currentSpeed;
    }
    
    // ДВИЖЕНИЕ ПО ОСИ X (отдельно)
    let newX = player.x + dx;
    
    // Проверяем X
    if (!checkCollision(newX, player.y, player.room)) {
        player.x = newX; // Можно двигаться по X
    }
    
    // ДВИЖЕНИЕ ПО ОСИ Y (отдельно)
    let newY = player.y + dy;
    
    // Проверяем Y
    if (!checkCollision(player.x, newY, player.room)) {
        player.y = newY; // Можно двигаться по Y
    }
    
    // Анимация
    player.walkTimer++;
    if (player.walkTimer > 8) {
        player.walkTimer = 0;
        player.walkFrame = (player.walkFrame + 1) % 4;
    }
    
    updateRoomByPosition();
}

function updateCamera() {
    if (isTransitioning) return;
    
    let targetCamX = -player.x + CANVAS_WIDTH/2;
    let targetCamY = -player.y + CANVAS_HEIGHT/2;
    
    camera.x += (targetCamX - camera.x) * 0.1;
    camera.y += (targetCamY - camera.y) * 0.1;
}

//#endregion


//#region ПРИЗРАКИ
function spawnGhost() {
    if (!gameStarted) return;
    if (enemies.length >= MAX_GHOSTS) return;
    
    spawnTimer++;
    
    let currentInterval = baseSpawnInterval;
    if (enemies.length > MAX_GHOSTS * 0.7) {
        currentInterval = baseSpawnInterval * 1.5;
    }
    
    if (spawnTimer < currentInterval) return;
    spawnTimer = 0;
    
    const currentTime = Math.floor((Date.now() - gameStartTime) / 1000);
    
    let spawnMultiplier = 1.0;
    let reaperWeight = 0;
    
    for (let stage of EVOLUTION_STAGES) {
        if (currentTime >= stage.time) {
            reaperWeight = stage.reaperWeight;
            spawnMultiplier = stage.spawnMultiplier;
        }
    }
    
    let availableTypes, weights;
    
    if (reaperWeight === 0) {
        availableTypes = ['OBSERVER', 'WANDERER'];
        weights = [SPAWN_WEIGHTS.OBSERVER, SPAWN_WEIGHTS.WANDERER];
    } else {
        availableTypes = ['OBSERVER', 'WANDERER', 'REAPER'];
        weights = [
            SPAWN_WEIGHTS.OBSERVER,
            SPAWN_WEIGHTS.WANDERER,
            reaperWeight
        ];
    }
    
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;
    let selectedType;
    
    if (random < weights[0]) selectedType = availableTypes[0];
    else if (random < weights[0] + weights[1]) selectedType = availableTypes[1];
    else selectedType = availableTypes[2];
    
    const ghostData = GHOST_TYPES[selectedType];
    
    const roomNames = Object.keys(rooms);
    const randomRoomName = roomNames[Math.floor(Math.random() * roomNames.length)];
    const randomRoom = rooms[randomRoomName];
    
    const padding = 50;
    const x = randomRoom.x + padding + Math.random() * (randomRoom.width - padding * 2);
    const y = randomRoom.y + padding + Math.random() * (randomRoom.height - padding * 2);
    
    enemies.push({
        x, y,
        type: selectedType,
        name: ghostData.name,
        color: ghostData.color,
        eyeColor: ghostData.eyeColor,
        size: ghostData.size,
        speed: ghostData.speed,
        touchDamage: ghostData.touchDamage,
        killTime: ghostData.killTime,
        killProgress: 0,
        detectionRange: ghostData.detectionRange,
        points: ghostData.points,
        slowDuration: ghostData.slowDuration,
        slowIntensity: ghostData.slowIntensity,
        spawnTime: currentTime,
        homeRoom: randomRoomName,
        targetX: x,
        targetY: y,
        wanderTimer: 0,
        state: 'idle',
        lastSeenPlayer: 0
    });
}

function spawnReaperForBloodWave() {
    const roomNames = Object.keys(rooms);
    const randomRoom = rooms[roomNames[Math.floor(Math.random() * roomNames.length)]];
    
    const padding = 50;
    const side = Math.floor(Math.random() * 4);
    let x, y;
    
    switch(side) {
        case 0: x = randomRoom.x + padding + Math.random() * (randomRoom.width - padding * 2); y = randomRoom.y + padding; break;
        case 1: x = randomRoom.x + padding + Math.random() * (randomRoom.width - padding * 2); y = randomRoom.y + randomRoom.height - padding; break;
        case 2: x = randomRoom.x + padding; y = randomRoom.y + padding + Math.random() * (randomRoom.height - padding * 2); break;
        case 3: x = randomRoom.x + randomRoom.width - padding; y = randomRoom.y + padding + Math.random() * (randomRoom.height - padding * 2); break;
    }
    
    enemies.push({
        x, y,
        type: 'REAPER',
        name: GHOST_TYPES.REAPER.name,
        color: GHOST_TYPES.REAPER.color,
        eyeColor: GHOST_TYPES.REAPER.eyeColor,
        size: GHOST_TYPES.REAPER.size,
        speed: GHOST_TYPES.REAPER.speed,
        touchDamage: GHOST_TYPES.REAPER.touchDamage,
        killTime: GHOST_TYPES.REAPER.killTime,
        killProgress: 0,
        detectionRange: GHOST_TYPES.REAPER.detectionRange,
        points: GHOST_TYPES.REAPER.points,
        slowDuration: GHOST_TYPES.REAPER.slowDuration,
        slowIntensity: GHOST_TYPES.REAPER.slowIntensity,
        spawnTime: Math.floor((Date.now() - gameStartTime) / 1000),
        fromBloodWave: true,
        targetX: x,
        targetY: y,
        wanderTimer: 0,
        state: 'idle',
        lastSeenPlayer: 0
    });
}

function updateGhosts() {
    if (!gameStarted) return;
    
    const playerX = player.x;
    const playerY = player.y;
    const currentTime = Date.now();
    
    // ========== ГЛОБАЛЬНЫЙ РАЗУМ РОЯ ==========
    if (!window.ghostHiveMind) {
        window.ghostHiveMind = {
            playerHistory: [],
            playerPatterns: {},
            preferredRooms: {},
            tacticalPoints: [],
            lastCoordinatedAttack: 0,
            threatLevel: 0,
            
            analyzePlayer: function(x, y, time) {
                this.playerHistory.push({ x, y, time });
                if (this.playerHistory.length > 100) this.playerHistory.shift();
                
                if (this.playerHistory.length > 20) {
                    const room = findRoomAt(x, y);
                    this.preferredRooms[room] = (this.preferredRooms[room] || 0) + 1;
                    
                    const recent = this.playerHistory.slice(-10);
                    let dx = 0, dy = 0;
                    for (let i = 1; i < recent.length; i++) {
                        dx += recent[i].x - recent[i-1].x;
                        dy += recent[i].y - recent[i-1].y;
                    }
                    this.playerPatterns.avgDirection = { x: dx/9, y: dy/9 };
                    
                    const roomData = rooms[room];
                    if (roomData) {
                        const distToLeft = x - roomData.x;
                        const distToRight = roomData.x + roomData.width - x;
                        const distToTop = y - roomData.y;
                        const distToBottom = roomData.y + roomData.height - y;
                        this.playerPatterns.wallAffinity = Math.min(distToLeft, distToRight, distToTop, distToBottom);
                    }
                }
            },
            
            getAmbushPoint: function(playerX, playerY) {
                const playerRoom = findRoomAt(playerX, playerY);
                if (!playerRoom) return null;
                
                const roomData = rooms[playerRoom];
                const pattern = this.playerPatterns;
                
                if (pattern.wallAffinity && pattern.wallAffinity < 100) {
                    const walls = [
                        { x: roomData.x + 50, y: playerY },
                        { x: roomData.x + roomData.width - 50, y: playerY },
                        { x: playerX, y: roomData.y + 50 },
                        { x: playerX, y: roomData.y + roomData.height - 50 }
                    ];
                    return walls[Math.floor(Math.random() * walls.length)];
                }
                
                return null;
            },
            
            predictPlayerPosition: function(currentX, currentY) {
                const pattern = this.playerPatterns;
                if (!pattern.avgDirection) return { x: currentX, y: currentY };
                
                return {
                    x: currentX + pattern.avgDirection.x * 2,
                    y: currentY + pattern.avgDirection.y * 2
                };
            }
        };
    }
    
    const hive = window.ghostHiveMind;
    hive.analyzePlayer(playerX, playerY, currentTime);
    
    for (let i = enemies.length - 1; i >= 0; i--) {
        const ghost = enemies[i];
        
        if (Math.abs(ghost.x - playerX) > 2000 || Math.abs(ghost.y - playerY) > 2000) {
            enemies.splice(i, 1);
            continue;
        }
        
        // ========== ИНТЕЛЛЕКТУАЛЬНОЕ ЯДРО ==========
        if (!ghost.brain) {
            ghost.brain = {
                memory: {
                    playerPositions: [],
                    playerActions: [],
                    successfulTactics: [],
                    failedTactics: [],
                    lastEncounter: 0,
                    playerHealthHistory: [],
                    flashlightPatterns: []
                },
                
                personality: {
                    aggression: 0.5 + Math.random() * 0.5,
                    cunning: 0.3 + Math.random() * 0.7,
                    patience: 0.2 + Math.random() * 0.8,
                    curiosity: 0.4 + Math.random() * 0.6
                },
                
                state: 'analyzing',
                subState: 'observing',
                stateTimer: 0,
                
                currentTactic: null,
                tacticProgress: 0,
                lastTacticChange: 0,
                
                teamRole: null,
                targetCoordinate: null,
                
                playerSpeed: 0,
                playerDirection: 0,
                playerRoomAffinity: {},
                
                decisionMatrix: {},
                confidenceLevel: 0,
                
                visualHint: null,
                hintTimer: 0
            };
        }
        
        const brain = ghost.brain;
        const personality = brain.personality;
        
        // ========== ПОСТОЯННЫЙ АНАЛИЗ ==========
        brain.memory.playerPositions.push({ 
            x: playerX, y: playerY, 
            time: currentTime,
            room: findRoomAt(playerX, playerY),
            flashlight: flashlightOn
        });
        if (brain.memory.playerPositions.length > 50) brain.memory.playerPositions.shift();
        
        if (brain.memory.playerPositions.length > 5) {
            const recent = brain.memory.playerPositions.slice(-5);
            let totalDx = 0, totalDy = 0;
            for (let j = 1; j < recent.length; j++) {
                totalDx += recent[j].x - recent[j-1].x;
                totalDy += recent[j].y - recent[j-1].y;
            }
            brain.playerSpeed = Math.sqrt(totalDx*totalDx + totalDy*totalDy) / 4;
            brain.playerDirection = Math.atan2(totalDy, totalDx);
        }
        
        const currentRoom = findRoomAt(playerX, playerY);
        brain.playerRoomAffinity[currentRoom] = (brain.playerRoomAffinity[currentRoom] || 0) + 1;
        
        const distToPlayer = Math.sqrt(
            Math.pow(playerX - ghost.x, 2) + 
            Math.pow(playerY - ghost.y, 2)
        );
        
        // ========== ПОВЕДЕНИЕ ПРИЗРАКОВ ==========
        brain.stateTimer++;
        
        // ========== 1. НАБЛЮДАТЕЛЬ ==========
        if (ghost.type === 'OBSERVER') {
            if (brain.stateTimer > 100) {
                brain.stateTimer = 0;
                
                const rand = Math.random();
                if (rand < personality.curiosity * 0.5) {
                    brain.state = 'analyzing';
                    brain.subState = 'watching';
                } else if (rand < personality.curiosity * 0.8) {
                    brain.state = 'analyzing';
                    brain.subState = 'tracking';
                } else {
                    brain.state = 'coordinating';
                    brain.subState = 'warning';
                }
            }
            
            if (brain.state === 'analyzing') {
                if (brain.subState === 'watching') {
                    const watchDistance = 350 + personality.cunning * 100;
                    const angleToPlayer = Math.atan2(playerY - ghost.y, playerX - ghost.x);
                    
                    let watchAngle;
                    if (personality.cunning > 0.7) {
                        watchAngle = angleToPlayer + Math.PI;
                    } else {
                        watchAngle = angleToPlayer + Math.PI / 2 * (Math.sin(currentTime * 0.001) > 0 ? 1 : -1);
                    }
                    
                    ghost.targetX = playerX + Math.cos(watchAngle) * watchDistance;
                    ghost.targetY = playerY + Math.sin(watchAngle) * watchDistance;
                    
                    const room = rooms[findRoomAt(playerX, playerY)] || rooms.living;
                    ghost.targetX = Math.max(room.x + 50, Math.min(room.x + room.width - 50, ghost.targetX));
                    ghost.targetY = Math.max(room.y + 50, Math.min(room.y + room.height - 50, ghost.targetY));
                    
                } else if (brain.subState === 'tracking') {
                    const predicted = hive.predictPlayerPosition(playerX, playerY);
                    const ambush = hive.getAmbushPoint(playerX, playerY);
                    
                    if (ambush && personality.cunning > 0.6) {
                        ghost.targetX = ambush.x;
                        ghost.targetY = ambush.y;
                    } else {
                        ghost.targetX = predicted.x;
                        ghost.targetY = predicted.y;
                    }
                }
                
                const dx = ghost.targetX - ghost.x;
                const dy = ghost.targetY - ghost.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist > 20) {
                    ghost.x += (dx / dist) * ghost.speed * 0.7;
                    ghost.y += (dy / dist) * ghost.speed * 0.7;
                }
            }
        }
        
        // ========== 2. СКИТАЛЕЦ ==========
        else if (ghost.type === 'WANDERER') {
            const seesPlayer = distToPlayer < ghost.detectionRange;
            
            if (seesPlayer) {
                brain.memory.lastEncounter = currentTime;
            }
            
            if (brain.stateTimer > 30) {
                brain.stateTimer = 0;
                
                const timeSinceLastEncounter = currentTime - brain.memory.lastEncounter;
                
                if (!seesPlayer) {
                    if (timeSinceLastEncounter < 4000) {
                        brain.state = 'hunting';
                        brain.subState = 'searching';
                    } else {
                        brain.state = 'patrolling';
                        brain.subState = 'wandering';
                    }
                } else {
                    if (distToPlayer < 150) {
                        if (personality.aggression > 0.6) {
                            brain.state = 'attacking';
                            brain.subState = 'direct';
                        } else {
                            brain.state = 'attacking';
                            brain.subState = 'flanking';
                        }
                    } else if (distToPlayer < 300) {
                        brain.state = 'maneuvering';
                        brain.subState = 'circling';
                    } else {
                        brain.state = 'approaching';
                        brain.subState = 'closing';
                    }
                }
            }
            
            brain.stateTimer++;
    
            if (brain.state === 'hunting') {
                if (brain.memory.playerPositions.length > 0) {
                    const lastPos = brain.memory.playerPositions[brain.memory.playerPositions.length - 1];
                    const dx = lastPos.x - ghost.x;
                    const dy = lastPos.y - ghost.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    
                    if (dist > 10) {
                        ghost.x += (dx / dist) * ghost.speed;
                        ghost.y += (dy / dist) * ghost.speed;
                    }
                } else {
                    if (!ghost.targetX || Math.random() < 0.01) {
                        ghost.targetX = ghost.x + (Math.random() - 0.5) * 200;
                        ghost.targetY = ghost.y + (Math.random() - 0.5) * 200;
                    }
                    
                    const dx = ghost.targetX - ghost.x;
                    const dy = ghost.targetY - ghost.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    if (dist > 10) {
                        ghost.x += (dx / dist) * ghost.speed * 0.8;
                        ghost.y += (dy / dist) * ghost.speed * 0.8;
                    }
                }
            }
            
            else if (brain.state === 'patrolling') {
                if (!ghost.targetX || Math.random() < 0.005) {
                    const room = rooms[findRoomAt(ghost.x, ghost.y)] || rooms.living;
                    ghost.targetX = room.x + 50 + Math.random() * (room.width - 100);
                    ghost.targetY = room.y + 50 + Math.random() * (room.height - 100);
                }
                
                const dx = ghost.targetX - ghost.x;
                const dy = ghost.targetY - ghost.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist > 10) {
                    ghost.x += (dx / dist) * ghost.speed * 0.7;
                    ghost.y += (dy / dist) * ghost.speed * 0.7;
                }
            }
            
            else if (brain.state === 'attacking') {
                let speed = ghost.speed;
                
                if (brain.subState === 'direct') {
                    const dx = playerX - ghost.x;
                    const dy = playerY - ghost.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    if (dist > 20) {
                        ghost.x += (dx / dist) * speed * 1.5;
                        ghost.y += (dy / dist) * speed * 1.5;
                    }
                }
                
                else if (brain.subState === 'flanking') {
                    const angleToPlayer = Math.atan2(playerY - ghost.y, playerX - ghost.x);
                    const flankAngle = angleToPlayer + Math.PI / 2 * (Math.sin(currentTime * 0.01) > 0 ? 1 : -1);
                    const flankX = playerX + Math.cos(flankAngle) * 100;
                    const flankY = playerY + Math.sin(flankAngle) * 100;
                    
                    const dx = flankX - ghost.x;
                    const dy = flankY - ghost.y;
                    const distToFlank = Math.sqrt(dx*dx + dy*dy);
                    
                    if (distToFlank > 20) {
                        ghost.x += (dx / distToFlank) * speed;
                        ghost.y += (dy / distToFlank) * speed;
                    } else {
                        const dxAttack = playerX - ghost.x;
                        const dyAttack = playerY - ghost.y;
                        const distToPlayer = Math.sqrt(dxAttack*dxAttack + dyAttack*dyAttack);
                        
                        if (distToPlayer > 20) {
                            ghost.x += (dxAttack / distToPlayer) * speed * 1.3;
                            ghost.y += (dyAttack / distToPlayer) * speed * 1.3;
                        }
                    }
                }
            }
            
            else if (brain.state === 'maneuvering') {
                const angleToPlayer = Math.atan2(playerY - ghost.y, playerX - ghost.x);
                const orbitAngle = angleToPlayer + Math.PI / 2;
                const orbitRadius = 150;
                
                const orbitX = playerX + Math.cos(orbitAngle) * orbitRadius;
                const orbitY = playerY + Math.sin(orbitAngle) * orbitRadius;
                
                const dx = orbitX - ghost.x;
                const dy = orbitY - ghost.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist > 15) {
                    ghost.x += (dx / dist) * ghost.speed;
                    ghost.y += (dy / dist) * ghost.speed;
                }
            }
            
            else if (brain.state === 'approaching') {
                const dx = playerX - ghost.x;
                const dy = playerY - ghost.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                
                if (dist > 100) {
                    ghost.x += (dx / dist) * ghost.speed * 0.9;
                    ghost.y += (dy / dist) * ghost.speed * 0.9;
                } else {
                    brain.state = 'maneuvering';
                    brain.subState = 'circling';
                }
            }
            
            if (!ghost.trail) ghost.trail = [];
            ghost.trail.push({ 
                x: ghost.x, 
                y: ghost.y + Math.sin(currentTime * 0.003 + ghost.spawnTime) * 3,
                alpha: 0.3 + (brain.personality?.aggression || 0.5) * 0.4
            });
            if (ghost.trail.length > 10) ghost.trail.shift();
        }
        
        // ========== 3. ЖНЕЦ ==========
        else if (ghost.type === 'REAPER') {
            const predictions = [];
            for (let p = 0; p < 5; p++) {
                const timeOffset = p * 0.2;
                predictions.push({
                    x: playerX + (playerX - (ghost.lastPlayerPos?.x || playerX)) * timeOffset * 2,
                    y: playerY + (playerY - (ghost.lastPlayerPos?.y || playerY)) * timeOffset * 2
                });
            }
            
            let bestPrediction = null;
            let bestScore = -Infinity;
            
            predictions.forEach(pred => {
                const distToPred = Math.sqrt(Math.pow(pred.x - ghost.x, 2) + Math.pow(pred.y - ghost.y, 2));
                const distToPlayer = Math.sqrt(Math.pow(pred.x - playerX, 2) + Math.pow(pred.y - playerY, 2));
                
                const score = (1000 / distToPred) + (500 / (distToPlayer + 1));
                if (score > bestScore) {
                    bestScore = score;
                    bestPrediction = pred;
                }
            });
            
            if (bestPrediction) {
                const dx = bestPrediction.x - ghost.x;
                const dy = bestPrediction.y - ghost.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist > 0) {
                    ghost.x += (dx / dist) * ghost.speed * 1.3;
                    ghost.y += (dy / dist) * ghost.speed * 1.3;
                }
            }
            
            if (distToPlayer < ghost.size + player.size * 2) {
                const canAttack = !flashlightOn || sanity < 30;
                
                if (canAttack && distToPlayer < ghost.size + player.size) {
                    sanity -= ghost.touchDamage;
                    console.log('💀 Жнец атаковал!');
                    
                    player.x += (playerX - ghost.x) / distToPlayer * 150;
                    player.y += (playerY - ghost.y) / distToPlayer * 150;
                    
                    enemies.splice(i, 1);
                    setTimeout(() => {
                        if (gameStarted) {
                            const playerRoom = findRoomAt(playerX, playerY);
                            const roomData = rooms[playerRoom] || rooms.living;
                            
                            const behindX = playerX + Math.cos(brain.playerDirection + Math.PI) * 150;
                            const behindY = playerY + Math.sin(brain.playerDirection + Math.PI) * 150;
                            
                            enemies.push({
                                ...ghost,
                                x: Math.max(roomData.x + 50, Math.min(roomData.x + roomData.width - 50, behindX)),
                                y: Math.max(roomData.y + 50, Math.min(roomData.y + roomData.height - 50, behindY))
                            });
                        }
                    }, 2000);
                }
            }
            
            ghost.lastPlayerPos = { x: playerX, y: playerY };
            
            if (!ghost.trail) ghost.trail = [];
            ghost.trail.push({ 
                x: ghost.x, 
                y: ghost.y + Math.sin(currentTime * 0.003 + ghost.spawnTime) * 3,
                alpha: 0.7
            });
            if (ghost.trail.length > 8) ghost.trail.shift();
        }
        
        // ========== ПРОВЕРКА СТОЛКНОВЕНИЯ ==========
        const dxCollision = playerX - ghost.x;
        const dyCollision = playerY - ghost.y;
        const distCollision = Math.sqrt(dxCollision*dxCollision + dyCollision*dyCollision);
        
        if (distCollision < ghost.size + player.size) {
            sanity -= ghost.touchDamage;
            applySlowEffect(ghost.type);
            playGhostAttack(ghost.type);
            console.log(`💥 Удар от ${ghost.name}! -${ghost.touchDamage} рассудка`);
            
            camera.x += (Math.random() - 0.5) * 10;
            camera.y += (Math.random() - 0.5) * 10;
            damageFlashTimer = 30;
            
            if (ghost.type === 'REAPER') {
                enemies.splice(i, 1);
                setTimeout(() => {
                    if (gameStarted) {
                        const roomNames = Object.keys(rooms);
                        const randomRoom = rooms[roomNames[Math.floor(Math.random() * roomNames.length)]];
                        enemies.push({
                            ...ghost,
                            x: randomRoom.x + 100 + Math.random() * (randomRoom.width - 200),
                            y: randomRoom.y + 100 + Math.random() * (randomRoom.height - 200)
                        });
                    }
                }, 5000);
            } else {
                enemies.splice(i, 1);
            }
        }
        
        if (Math.random() < 0.02) {
            createHauntEffect(ghost);
        }
    }
}
//#endregion

//#region ФОНАРИК
function initFlashlight() {
    createFlashlightUI();

    // Удаляем старые обработчики
    if (window.handleMouseMove) {
        document.removeEventListener('mousemove', window.handleMouseMove);
    }
    if (window.handleMouseDown) {
        document.removeEventListener('mousedown', window.handleMouseDown);
    }
    if (window.handleMouseUp) {
        document.removeEventListener('mouseup', window.handleMouseUp);
    }
    
    // Создаем новые обработчики
    window.handleMouseMove = function(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        mouseX = (e.clientX - rect.left) * scaleX - camera.x;
        mouseY = (e.clientY - rect.top) * scaleY - camera.y;
    };
    
    window.handleMouseDown = function(e) {
        // Только ЛКМ
        if (e.button !== 0) return;
        
        // В прологе нельзя включать фонарик
        if (prologueActive) {
            console.log('🔦 Пролог - фонарик недоступен');
            return;
        }
        
        // Проверяем условия для включения
        if (gameStarted && !flashlightOverheated) {
            flashlightOn = true;  // Включаем при нажатии
            playFlashlightToggle(true);
            updateFlashlightUI();
            console.log('🔦 Фонарик включен');
        } else if (flashlightOverheated) {
            console.log('🔥 Фонарик перегрет, нельзя включить');
        }
    };
    
    window.handleMouseUp = function(e) {
        // Только ЛКМ
        if (e.button !== 0) return;
        
        if (gameStarted && !flashlightOverheated && flashlightOn) {
            flashlightOn = false;  // Выключаем при отпускании
            playFlashlightToggle(false);
            updateFlashlightUI();
            console.log('🔦 Фонарик выключен');
        }
    };

    // Добавляем новые обработчики
    document.addEventListener('mousemove', window.handleMouseMove);
    document.addEventListener('mousedown', window.handleMouseDown);
    document.addEventListener('mouseup', window.handleMouseUp);

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    
    // console.log('🖱️ Обработчики мыши инициализированы');
}

function createFlashlightUI() {
    // Удаляем старый UI если есть
    const oldUI = document.getElementById('flashlight-container');
    if (oldUI) oldUI.remove();
    
    const container = document.createElement('div');
    container.id = 'flashlight-container';  // ID для контейнера
    container.style.cssText = `
        position: fixed; 
        bottom: 30px; 
        left: 30px;
        background: rgba(0,0,0,0.7); 
        border: 2px solid #ffff00;
        padding: 15px 25px; 
        z-index: 5000; 
        backdrop-filter: blur(5px);
        border-radius: 10px;
        box-shadow: 0 0 20px rgba(255,255,0,0.3);
        font-family: 'Press Start 2P', monospace;
    `;
    
    container.innerHTML = `
        <div style="display:flex; align-items:center; gap:20px; margin-bottom:10px;">
            <div id="flashlight-icon" style="font-size:48px; filter:drop-shadow(0 0 5px #ffff00); opacity:0.4;">🔦</div>
            <div style="color:#ffff00; font-size:12px;">
                <div>ЛКМ - вкл/выкл</div>
                <div style="font-size:8px; color:#aaaaaa; margin-top:5px;">Мышь - направление</div>
            </div>
        </div>
        <div style="margin-top:5px;">
            <div style="color:#ffff00; font-size:10px; margin-bottom:3px;">НАГРЕВ</div>
            <div id="flashlight-heat-bar" style="width:100%; height:8px; background:#333; border-radius:4px; overflow:hidden;">
                <div id="flashlight-heat-fill" style="width:0%; height:100%; background:linear-gradient(90deg,#00ff00,#ffff00,#ff0000); transition:width 0.1s;"></div>
            </div>
        </div>
    `;
    
    document.body.appendChild(container);
    
    // Сразу обновляем UI
    updateFlashlightUI();
    updateHeatUI();
    
    // console.log('🔦 UI фонарика создан');
}

function updatePlayerDirection() {
    // The beam follows the pointer/touch target. Character facing is platform-specific.
    const dx = mouseX - player.x;
    const dy = mouseY - player.y;
    flashlightAngle = Math.atan2(dy, dx);

    if (document.documentElement.classList.contains('is-touch-device')) {
        const fx = window.mobileFacingX || 0;
        const fy = window.mobileFacingY || 0;
        if (window.mobileFacingActive && Math.hypot(fx, fy) > 0.16) {
            if (Math.abs(fx) > Math.abs(fy)) player.direction = fx > 0 ? 'right' : 'left';
            else player.direction = fy > 0 ? 'down' : 'up';
        }
        return;
    }

    if (Math.abs(dx) > Math.abs(dy)) player.direction = dx > 0 ? 'right' : 'left';
    else player.direction = dy > 0 ? 'down' : 'up';
}

function updateFlashlightHeat() {
    if (!gameStarted) return;
    
    if (flashlightOverheated) {
        flashlightOverheatTimer--;
        if (flashlightOverheatTimer <= 0) {
            flashlightOverheated = false;
            flashlightHeat = 0;
            removeOverheatUI();
            updateFlashlightUI();
            updateHeatUI();  // ВАЖНО: обновляем UI
            console.log('🔥 Фонарик остыл, можно включать');
        }
        return;
    }
    
    if (flashlightOn) {
        flashlightHeat += heatIncreaseRate;
        
        // Обновляем UI нагрева
        updateHeatUI();
        
        if (flashlightHeat >= maxHeat) {
            flashlightOverheated = true;
            flashlightOn = false;
            flashlightHeat = maxHeat;
            flashlightOverheatTimer = flashlightOverheatDuration;
            cooldownPresses = 0;
            
            playFlashlightOverheat();
            startOverheatMinigame();
            updateFlashlightUI();
            updateHeatUI();  // ВАЖНО: обновляем UI
            
            console.log('🔥 Фонарик перегрелся! Нажимай ПРОБЕЛ');
        }
    } else {
        // Остывает когда выключен
        flashlightHeat = Math.max(0, flashlightHeat - heatDecreaseRate);
        updateHeatUI();  // ВАЖНО: обновляем UI даже при остывании
    }
}

function checkFlashlightHit() {
    if (!flashlightOn || !gameStarted || flashlightOverheated) return;
    
    const flashlightLength = 250;
    const beamWidth = 0.8;
    
    let closestGhost = null;
    let closestDistance = Infinity;
    
    const playerRoom = findRoomAt(player.x, player.y);
    const playerRoomData = rooms[playerRoom];
    if (!playerRoomData) return;
    
    const walls = playerRoomData.walls.filter(w => !w.color);
    
    for (let ghost of enemies) {
        const dx = ghost.x - player.x;
        const dy = ghost.y - player.y;
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        if (distance > flashlightLength) continue;
        
        let canSee = true;
        
        for (let wall of walls) {
            if (lineIntersectsRect(
                player.x, player.y, ghost.x, ghost.y,
                wall.x, wall.y, wall.w, wall.h
            )) {
                canSee = false;
                break;
            }
        }
        
        if (!canSee) continue;
        
        const angleToGhost = Math.atan2(dy, dx);
        let angleDiff = Math.abs(angleToGhost - flashlightAngle);
        if (angleDiff > Math.PI) angleDiff = 2 * Math.PI - angleDiff;
        
        if (angleDiff < beamWidth / 2) {
            if (distance < closestDistance) {
                closestDistance = distance;
                closestGhost = ghost;
            }
        }
    }
    
    if (closestGhost) {
        const index = enemies.indexOf(closestGhost);
        if (index === -1) return;
        
        if (!enemies[index].killProgress) {
            enemies[index].killProgress = 0;
        }
        
        const distanceFactor = 1 - (closestDistance / flashlightLength) * 0.5;
        enemies[index].killProgress += distanceFactor;
        
        currentFlashlightTarget = closestGhost;
        flashlightKillProgress = enemies[index].killProgress;
        
        if (enemies[index].killProgress >= enemies[index].killTime) {
            playGhostDeath();
            const reward = SANITY_REWARD[enemies[index].type] || 5;
            sanity = Math.min(100, sanity + reward);
        
            enemiesKilled = (enemiesKilled || 0) + 1;
        
            console.log(`✨ Убит ${enemies[index].name}! +${reward} рассудка (всего: ${enemiesKilled})`);
        
            enemies.splice(index, 1);
            
            currentFlashlightTarget = null;
            flashlightKillProgress = 0;
            
            transitionOverlay.style.backgroundColor = '#ffffff';
            transitionOverlay.style.opacity = '0.5';
            setTimeout(() => {
                transitionOverlay.style.opacity = '0';
            }, 150);
        }
    } else {
        currentFlashlightTarget = null;
        flashlightKillProgress = 0;
    }
}
//#endregion


//#region ЭФФЕКТ ЗАМЕДЛЕНИЯ
function applySlowEffect(ghostType) {
    const duration = GHOST_TYPES[ghostType].slowDuration || 60;
    const intensity = GHOST_TYPES[ghostType].slowIntensity || 0.5;
    
    slowEffect = true;
    slowTimer = duration;
    slowIntensity = intensity;
    player.speed = player.baseSpeed * (1 - intensity);
}

function updateSlowEffect() {
    if (slowEffect) {
        slowTimer--;
        if (slowTimer <= 0) {
            slowEffect = false;
            player.speed = player.baseSpeed;
        }
    }
}
//#endregion


//#region КРОВАВАЯ ВОЛНА
function checkBloodWave() {
    if (!gameStarted || bloodWaveActive) return;
    
    const currentTime = Math.floor((Date.now() - gameStartTime) / 1000);
    
    if (currentTime >= 300 && !bloodWaveTriggeredAt5 && enemies.length > 6) {
        bloodWaveTriggeredAt5 = true;
        startBloodWave();
    }
    
    if (currentTime >= 480 && !bloodWaveTriggeredAt8 && enemies.length > 6) {
        bloodWaveTriggeredAt8 = true;
        startBloodWave();
    }
}

function startBloodWave() {
    bloodWaveActive = true;
    bloodWaveTimer = bloodWaveDuration;
    bloodWaveSpawnTimer = 0;
    bloodWaveCount = 0;
    
    transitionOverlay.style.backgroundColor = '#8b0000';
    transitionOverlay.style.opacity = '0.7';
}

function updateBloodWave() {
    if (!bloodWaveActive) return;
    
    bloodWaveTimer--;
    bloodWaveSpawnTimer++;
    
    if (bloodWaveSpawnTimer >= bloodWaveSpawnInterval && bloodWaveCount < bloodWaveMaxSpawns) {
        bloodWaveSpawnTimer = 0;
        bloodWaveCount++;
        spawnReaperForBloodWave();
    }
    
    if (bloodWaveTimer <= 0) {
        bloodWaveActive = false;
        transitionOverlay.style.opacity = '0';
    }
}

//#endregion


//#region UI ЭЛЕМЕНТЫ
function startOverheatMinigame() {
    createOverheatUI();
    flashlightOn = false;
}

function createOverheatUI() {
    const old = document.getElementById('overheat-container');
    if (old) old.remove();
    
    const container = document.createElement('div');
    container.id = 'overheat-container';
    container.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.95); border: 4px solid #ff6600;
        padding: 30px 50px; z-index: 10000; text-align: center;
        font-family: 'Press Start 2P', monospace; box-shadow: 0 0 100px #ff6600;
        animation: pulse 1s infinite;
    `;
    
    container.innerHTML = `
        <div style="color:#ff6600; font-size:36px; margin-bottom:20px;">ПЕРЕГРЕВ!</div>
        <div style="color:white; font-size:48px; margin:20px; padding:20px 40px; border:4px solid #ff6600; background:#333; display:inline-block; animation:keyBlink 0.3s infinite;">ПРОБЕЛ</div>
        <div style="width:300px; height:30px; background:#333; border:2px solid #ff6600; margin:20px auto;">
            <div id="overheat-progress" style="width:0%; height:100%; background:linear-gradient(90deg,#ff6600,#ff0000); transition:width 0.1s;"></div>
        </div>
        <div id="overheat-count" style="color:#ff6600; font-size:24px; margin-top:10px;">0/${cooldownRequired}</div>
        <div style="color:#ff0000; font-size:20px; margin-top:20px; animation:textBlink 0.2s infinite;">НАЖМИ ПРОБЕЛ!</div>
    `;
    
    document.body.appendChild(container);
}

function removeOverheatUI() {
    const container = document.getElementById('overheat-container');
    if (container) container.remove();
}

function updateOverheatUI() {
    const progressBar = document.getElementById('overheat-progress');
    const countDisplay = document.getElementById('overheat-count');
    
    if (progressBar) {
        progressBar.style.width = `${(cooldownPresses / cooldownRequired) * 100}%`;
    }
    if (countDisplay) {
        countDisplay.textContent = `${cooldownPresses}/${cooldownRequired}`;
    }
}

function updateHeatUI() {
    // Ищем элемент при каждом обновлении (на случай, если он пересоздался)
    const heatFill = document.getElementById('flashlight-heat-fill');
    
    if (heatFill) {
        // Вычисляем процент нагрева
        const percent = (flashlightHeat / maxHeat) * 100;
        
        // Ограничиваем от 0 до 100
        const clampedPercent = Math.min(100, Math.max(0, percent));
        
        // Обновляем ширину
        heatFill.style.width = `${clampedPercent}%`;
        
        // Меняем цвет в зависимости от нагрева
        if (clampedPercent < 50) {
            heatFill.style.background = 'linear-gradient(90deg, #00ff00, #ffff00)';
        } else if (clampedPercent < 80) {
            heatFill.style.background = 'linear-gradient(90deg, #ffff00, #ff6600)';
        } else {
            heatFill.style.background = 'linear-gradient(90deg, #ff6600, #ff0000)';
        }
        
        // Отладка - каждые 60 кадров
        if (gameTime % 60 === 0) {
            console.log(`🌡️ Нагрев: ${clampedPercent.toFixed(1)}%`);
        }
    } else {
        // Если элемент не найден, пробуем пересоздать UI
        console.warn('⚠️ Элемент нагрева не найден, пересоздаем UI');
        createFlashlightUI();
    }
}

function updateFlashlightUI() {
    const icon = document.getElementById('flashlight-icon');
    if (!icon) return;
    
    if (flashlightOverheated) {
        icon.style.opacity = '0.2';
        icon.style.filter = 'brightness(0.5)';
        icon.style.color = '#ff0000';
        icon.style.textShadow = '0 0 5px #ff0000';
    } else if (flashlightOn) {
        icon.style.opacity = '1';
        icon.style.filter = 'brightness(1.5) drop-shadow(0 0 10px #ffff00)';
        icon.style.color = '#ffff00';
        icon.style.textShadow = '0 0 10px #ffff00';
    } else {
        icon.style.opacity = '0.4';
        icon.style.filter = 'brightness(1)';
        icon.style.color = '#aaaaaa';
        icon.style.textShadow = 'none';
    }
}
//#endregion

//#region БАЗОВЫЕ МЕХАНИКИ
function updateSanity() {
    if (!gameStarted) return;
    
    let drainRate = sanityDrainRate;
    
    if (!flashlightOn && !flashlightOverheated) {
        drainRate *= 1.5;
    }
    
    const ghostCount = enemies.length;
    if (ghostCount > 5) {
        drainRate *= (1 + (ghostCount - 5) * 0.05);
    }
    
    sanity -= drainRate;
    
    for (let ghost of enemies) {
        if (ghost.type === 'OBSERVER') {
            const dx = ghost.x - player.x;
            const dy = ghost.y - player.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 250) {
                sanity -= sanityObserverDrain;
            }
        }
    }
    
    if (bloodWaveActive) {
        sanity -= 0.03;
    }
    
    sanity = Math.max(0, Math.min(100, sanity));
    
    if (!sanityHistory) sanityHistory = [100];
    sanityHistory.push(sanity);
    if (sanityHistory.length > 100) sanityHistory.shift();
    
    updateLowSanitySound(sanity);
    
    const bar = document.getElementById('sanityBar');
    if (bar) {
        bar.style.width = `${sanity}%`;
        
        if (sanity > 70) {
            bar.style.background = 'linear-gradient(90deg, #00ff00, #00aa00)';
        } else if (sanity > 40) {
            bar.style.background = 'linear-gradient(90deg, #ffff00, #ffaa00)';
        } else {
            bar.style.background = 'linear-gradient(90deg, #ff0000, #8b0000)';
        }
    }
    
    if (sanity <= 0 && gameStarted) {
        console.log('💀 Рассудок 0, вызываем gameOver');
        showGameOverScreen();
    }
}

function updateTimer() {
    if (!gameStarted) return;
    
    const currentTime = Math.floor((Date.now() - gameStartTime) / 1000);
    gameTimeElapsed = currentTime; 
    const timeLeft = Math.max(0, gameDuration - currentTime);
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    
    const timer = document.getElementById('timerText');
    if (timer) timer.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    return timeLeft;
}

function gameOver() {
    gameStarted = false;
    console.log('💀 GAME OVER');
    
    const sanityContainer = document.getElementById('sanityContainer');
    if (sanityContainer) sanityContainer.style.opacity = '0';
}



//#region АНИМАЦИИ
function updateBlink() {
    player.blinkTimer++;
    
    if (player.isBlinking) {
        player.blinkFrame++;
        if (player.blinkFrame > 6) {
            player.isBlinking = false;
            player.blinkFrame = 0;
            player.blinkTimer = 0;
        }
    } else if (player.blinkTimer > 120) {
        player.isBlinking = true;
        player.blinkTimer = 0;
    }
}
//#endregion


//#region ОТРИСОВКА








//#region комнат
function drawRoom(room) {
    const roomData = rooms[room];
    if (!roomData) return;
    
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(roomData.x, roomData.y, roomData.width, roomData.height);
    
    ctx.fillStyle = '#222';
    for (let i = 0; i < roomData.width; i += 16) {
        for (let j = 0; j < roomData.height; j += 16) {
            if ((i + j) % 32 === 0) {
                ctx.fillRect(roomData.x + i, roomData.y + j, 8, 8);
            }
        }
    }
    
    for (let item of roomData.walls || []) {
        ctx.fillStyle = item.color || '#6b4a2a';
        ctx.fillRect(item.x, item.y, item.w, item.h);
    }

        if(roomData.furniture) {
        for (let item of roomData.furniture) {
            // Определяем, используем ли мы centerX/centerY или x/y
            const useCenter = item.centerX !== undefined && item.centerY !== undefined;
            
            // Координаты для отрисовки
            let drawX, drawY, drawWidth, drawHeight;
            
            if(useCenter) {
                // Используем центр
                drawX = item.centerX - item.width/2;
                drawY = item.centerY - item.height/2;
                drawWidth = item.width;
                drawHeight = item.height;
            } else {
                // Старый формат (левый верхний угол)
                drawX = item.x;
                drawY = item.y;
                drawWidth = item.w;
                drawHeight = item.h;
            }
            
            // Рисуем объект
            if(item.sprite) {
                const sprite = furnitureSprites[item.sprite];
                if(sprite && sprite.complete && sprite.naturalWidth > 0) {
                    try {
                        if(item.rotation && item.rotation !== 0) {
                            ctx.save();
                            
                            if(useCenter) {
                                // Поворот вокруг центра
                                ctx.translate(item.centerX, item.centerY);
                                ctx.rotate(item.rotation * Math.PI / 180);
                                ctx.drawImage(
                                    sprite,
                                    -drawWidth/2, -drawHeight/2,
                                    drawWidth, drawHeight
                                );
                            } else {
                                // Для обратной совместимости - поворот вокруг левого верхнего угла
                                ctx.translate(drawX + drawWidth/2, drawY + drawHeight/2);
                                ctx.rotate(item.rotation * Math.PI / 180);
                                ctx.drawImage(
                                    sprite,
                                    -drawWidth/2, -drawHeight/2,
                                    drawWidth, drawHeight
                                );
                            }
                            
                            ctx.restore();
                        } else {
                            // Без поворота
                            ctx.drawImage(sprite, drawX, drawY, drawWidth, drawHeight);
                        }
                    } catch (e) {
                        console.warn(`Ошибка отрисовки спрайта ${item.sprite}:`, e);
                        // drawPlaceholder(drawX, drawY, drawWidth, drawHeight, item.sprite, item.rotation, useCenter ? item.centerX : null);
                    }
                } else {
                    // drawPlaceholder(drawX, drawY, drawWidth, drawHeight, item.sprite, item.rotation, useCenter ? item.centerX : null);
                }
            }
            }
    }
    
    for (let light of roomData.lights || []) {
        if (light.sprite === 'Lamp' && Lamp && Lamp.complete) {
            ctx.drawImage(Lamp, light.x - light.width/2, light.y - light.height/2, light.width, light.height);
        }
        
        for (let i = -light.radius; i < light.radius; i += 8) {
            for (let j = -light.radius; j < light.radius; j += 8) {
                const dist = Math.sqrt(i*i + j*j);
                if (dist < light.radius) {
                    const alpha = (1 - dist/light.radius) * light.intensity * 0.3;
                    ctx.fillStyle = `rgba(255, 255, 200, ${alpha})`;
                    ctx.fillRect(light.x + i - 4, light.y + j - 4, 8, 8);
                }
            }
        }
    }
}
//#endregion

//#region игрока
function drawPlayer() {
    const size = player.size;
    const x = player.x - size/2;
    const y = player.y - size/2;
    
    ctx.fillStyle = '#6a8cff';
    ctx.fillRect(x, y + 4, size, size - 8);
    ctx.fillStyle = '#5a7cef';
    ctx.fillRect(x + 2, y + 6, 4, size - 12);
    
    ctx.fillStyle = '#f0d0a0';
    ctx.fillRect(x + 2, y - 2, size - 4, size - 6);
    
    ctx.fillStyle = '#4a2a1a';
    ctx.fillRect(x + 4, y - 4, size - 8, 4);
    
    ctx.fillStyle = '#000';
    if (player.isBlinking && player.blinkFrame < 4) {
        ctx.fillRect(x + 4, y, 2, 2);
        ctx.fillRect(x + 10, y, 2, 2);
    } else {
        ctx.fillRect(x + 4, y, 2, 4);
        ctx.fillRect(x + 10, y, 2, 4);
        
        ctx.fillStyle = '#fff';
        if (player.direction === 'right') {
            ctx.fillRect(x + 6, y + 1, 1, 1);
            ctx.fillRect(x + 12, y + 1, 1, 1);
        } else if (player.direction === 'left') {
            ctx.fillRect(x + 4, y + 1, 1, 1);
            ctx.fillRect(x + 10, y + 1, 1, 1);
        } else {
            ctx.fillRect(x + 5, y + 1, 1, 1);
            ctx.fillRect(x + 11, y + 1, 1, 1);
        }
    }
    
    ctx.fillStyle = '#a55';
    ctx.fillRect(x + 6, y + 8, 4, 2);
    
    ctx.fillStyle = '#3a5aaf';
    if (player.isMoving) {
        const step = player.walkFrame < 2 ? 2 : -2;
        ctx.fillRect(x, y + size - 4, 4, 4 + step);
        ctx.fillRect(x + size - 4, y + size - 4, 4, 4 - step);
    } else {
        ctx.fillRect(x, y + size - 4, 4, 4);
        ctx.fillRect(x + size - 4, y + size - 4, 4, 4);
    }
    
    ctx.fillStyle = '#b55a3a';
    ctx.fillRect(x + size - 2, y + 6, 4, 8);
}
//#endregion

//#region призраков
// Спрайты трёх типов гостей. При ошибке загрузки используется прежняя процедурная отрисовка.
const ghostSprites = {
    OBSERVER: new Image(),
    WANDERER: new Image(),
    REAPER: new Image()
};
for (const [type, sprite] of Object.entries(ghostSprites)) {
    sprite.onload = () => console.info(`[Guests] Спрайт ${type} загружен: ${sprite.naturalWidth}x${sprite.naturalHeight}`);
    sprite.onerror = () => console.error(`[Guests] Не удалось загрузить спрайт ${type}:`, sprite.src);
}
ghostSprites.OBSERVER.src = './Sprites/Ghosts/observer.png';
ghostSprites.WANDERER.src = './Sprites/Ghosts/wanderer.png';
ghostSprites.REAPER.src = './Sprites/Ghosts/reaper.png';

function drawGhosts() {
    if (!gameStarted || prologueActive) return;
    
    const time = Date.now();
    
    for (let i = 0; i < enemies.length; i++) {
        const ghost = enemies[i];
        
        const floatOffset = Math.sin(time * 0.003 + ghost.spawnTime) * 3;
        const ghostY = ghost.y + floatOffset;
        
        const killProgress = ghost.killProgress || 0;
        
        const sprite = ghostSprites[ghost.type];
        if (sprite && sprite.complete && sprite.naturalWidth > 0) {
            // Все три PNG — горизонтальные sprite sheets из 8 отдельных кадров.
            const frameCount = 8;
            const frameWidth = sprite.naturalWidth / frameCount;
            const frameIndex = Math.floor(time / 125 + (ghost.spawnTime || 0)) % frameCount;
            const seesPlayer = ghost.type === 'WANDERER'
                && Math.hypot(player.x - ghost.x, player.y - ghostY) < 200;
            const drawHeight = ghost.size * (ghost.type === 'REAPER' ? 3.8 : 3.2)
                * (seesPlayer ? 1.12 : 1);
            const drawWidth = drawHeight * (frameWidth / sprite.naturalHeight);
            const alpha = ghost.type === 'OBSERVER'
                ? 0.72 + Math.sin(time * 0.005 + ghost.spawnTime) * 0.12
                : ghost.type === 'WANDERER' ? (seesPlayer ? 1 : 0.92) : 1;

            // Сохраняем характерные следы Скитальца и Жнеца поверх новых спрайтов.
            if (ghost.type === 'WANDERER' || ghost.type === 'REAPER') {
                if (!ghost.trail) ghost.trail = [];
                ghost.trail.push({ x: ghost.x, y: ghostY, alpha: ghost.type === 'REAPER' ? 0.7 : (seesPlayer ? 0.5 : 0.2) });
                const maxTrail = ghost.type === 'REAPER' ? 8 : (seesPlayer ? 10 : 5);
                while (ghost.trail.length > maxTrail) ghost.trail.shift();
                ctx.save();
                for (let j = 0; j < ghost.trail.length; j++) {
                    const point = ghost.trail[j];
                    ctx.globalAlpha = (j / ghost.trail.length) * (ghost.type === 'REAPER' ? 0.5 : point.alpha);
                    ctx.fillStyle = ghost.type === 'REAPER' ? '#8b0000' : '#ff3300';
                    ctx.shadowColor = ghost.type === 'REAPER' ? '#ff0000' : '#ff3300';
                    ctx.shadowBlur = ghost.type === 'REAPER' ? 30 : 15;
                    ctx.beginPath();
                    ctx.arc(point.x, point.y, ghost.size / (ghost.type === 'REAPER' ? 2.5 : 3), 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.shadowColor = ghost.type === 'REAPER' ? '#b20b16'
                : ghost.type === 'OBSERVER' ? '#b9d8ff' : '#6e9a80';
            ctx.shadowBlur = ghost.type === 'REAPER' ? 28 : 15;
            // Берём только один кадр из полосы, а не растягиваем всю полосу целиком.
            ctx.drawImage(
                sprite,
                frameIndex * frameWidth, 0, frameWidth, sprite.naturalHeight,
                ghost.x - drawWidth / 2, ghostY - drawHeight / 2, drawWidth, drawHeight
            );
            ctx.restore();
        } else {
        // ========== 1. НАБЛЮДАТЕЛЬ ==========
        if (ghost.type === 'OBSERVER') {
            ctx.save();
            
            ctx.globalAlpha = 0.5 + Math.sin(time * 0.005) * 0.1;
            ctx.shadowColor = 'rgba(200, 220, 255, 0.8)';
            ctx.shadowBlur = 25;
            ctx.fillStyle = '#f0f0f0';
            
            ctx.beginPath();
            ctx.arc(ghost.x, ghostY - ghost.size/4, ghost.size/2, 0, Math.PI, true);
            ctx.fill();
            ctx.fillRect(ghost.x - ghost.size/2, ghostY - ghost.size/4, ghost.size, ghost.size/2);
            
            ctx.beginPath();
            ctx.arc(ghost.x - ghost.size/3, ghostY + ghost.size/4, ghost.size/6, 0, Math.PI, false);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x, ghostY + ghost.size/4, ghost.size/6, 0, Math.PI, false);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + ghost.size/3, ghostY + ghost.size/4, ghost.size/6, 0, Math.PI, false);
            ctx.fill();
            
            ctx.shadowBlur = 15;
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = 0.9;
            
            ctx.beginPath();
            ctx.arc(ghost.x - ghost.size/4, ghostY - ghost.size/6, ghost.size/5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + ghost.size/4, ghostY - ghost.size/6, ghost.size/5, 0, Math.PI * 2);
            ctx.fill();
            
            const dx = player.x - ghost.x;
            const dy = player.y - ghostY;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            let pupilX = 0, pupilY = 0;
            if (dist > 0) {
                pupilX = (dx / dist) * 2;
                pupilY = (dy / dist) * 2;
            }
            
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(ghost.x - ghost.size/4 + pupilX, ghostY - ghost.size/6 + pupilY, ghost.size/10, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + ghost.size/4 + pupilX, ghostY - ghost.size/6 + pupilY, ghost.size/10, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
        
        // ========== 2. СКИТАЛЕЦ ==========
        else if (ghost.type === 'WANDERER') {
            ctx.save();
            
            const dx = player.x - ghost.x;
            const dy = player.y - ghostY;
            const distToPlayer = Math.sqrt(dx*dx + dy*dy);
            const seesPlayer = distToPlayer < 200;
            
            const sizeMultiplier = seesPlayer ? 1.2 : 1.0;
            const currentSize = ghost.size * sizeMultiplier;
            
            if (!ghost.trail) ghost.trail = [];
            
            ghost.trail.push({ 
                x: ghost.x, 
                y: ghostY,
                alpha: seesPlayer ? 0.5 : 0.2
            });
            
            if (ghost.trail.length > (seesPlayer ? 10 : 5)) {
                ghost.trail.shift();
            }
            
            for (let j = 0; j < ghost.trail.length; j++) {
                const point = ghost.trail[j];
                const alpha = (j / ghost.trail.length) * point.alpha;
                ctx.globalAlpha = alpha;
                ctx.fillStyle = '#ff3300';
                ctx.shadowColor = '#ff3300';
                ctx.shadowBlur = 15;
                ctx.beginPath();
                ctx.arc(point.x, point.y, currentSize/3, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.globalAlpha = seesPlayer ? 1 : 0.8;
            ctx.fillStyle = '#222222';
            ctx.shadowColor = seesPlayer ? '#ff3300' : '#666666';
            ctx.shadowBlur = seesPlayer ? 30 : 20;
            
            ctx.beginPath();
            ctx.arc(ghost.x, ghostY - currentSize/4, currentSize/2, 0, Math.PI, true);
            ctx.fill();
            ctx.fillRect(ghost.x - currentSize/2, ghostY - currentSize/4, currentSize, currentSize/2);
            
            ctx.beginPath();
            ctx.arc(ghost.x - currentSize/3, ghostY + currentSize/4, currentSize/6, 0, Math.PI, false);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x, ghostY + currentSize/4, currentSize/6, 0, Math.PI, false);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + currentSize/3, ghostY + currentSize/4, currentSize/6, 0, Math.PI, false);
            ctx.fill();
            
            ctx.shadowBlur = 15;
            ctx.fillStyle = '#ffffff';
            
            ctx.beginPath();
            ctx.arc(ghost.x - currentSize/4, ghostY - currentSize/6, currentSize/5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + currentSize/4, ghostY - currentSize/6, currentSize/5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = seesPlayer ? '#ff0000' : '#ff6600';
            ctx.shadowColor = seesPlayer ? '#ff0000' : '#ff6600';
            
            let pupilX = 0, pupilY = 0;
            if (distToPlayer > 0) {
                pupilX = (dx / distToPlayer) * 2;
                pupilY = (dy / distToPlayer) * 2;
            }
            
            ctx.beginPath();
            ctx.arc(ghost.x - currentSize/4 + pupilX, ghostY - currentSize/6 + pupilY, currentSize/10, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + currentSize/4 + pupilX, ghostY - currentSize/6 + pupilY, currentSize/10, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
        
        // ========== 3. ЖНЕЦ ==========
        else if (ghost.type === 'REAPER') {
            ctx.save();
            
            const pulse = Math.sin(time * 0.02) * 15;
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 60 + pulse;
            
            if (!ghost.trail) ghost.trail = [];
            
            ghost.trail.push({ 
                x: ghost.x, 
                y: ghostY,
                alpha: 0.7
            });
            
            if (ghost.trail.length > 8) {
                ghost.trail.shift();
            }
            
            for (let j = 0; j < ghost.trail.length; j++) {
                const point = ghost.trail[j];
                const alpha = (j / ghost.trail.length) * 0.5;
                ctx.globalAlpha = alpha;
                ctx.fillStyle = '#8b0000';
                ctx.shadowColor = '#ff0000';
                ctx.shadowBlur = 30;
                ctx.beginPath();
                ctx.arc(point.x, point.y, ghost.size/2.5, 0, Math.PI * 2);
                ctx.fill();
            }
            
            const giantSize = ghost.size * 1.3;
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#ff0000';
            
            ctx.beginPath();
            ctx.arc(ghost.x, ghostY - giantSize/4, giantSize/2, 0, Math.PI, true);
            ctx.fill();
            ctx.fillRect(ghost.x - giantSize/2, ghostY - giantSize/4, giantSize, giantSize/2);
            
            const wildOffset = Math.sin(time * 0.03) * 8;
            
            ctx.beginPath();
            ctx.arc(ghost.x - giantSize/3, ghostY + giantSize/4 + wildOffset, giantSize/6, 0, Math.PI, false);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x, ghostY + giantSize/4 - wildOffset, giantSize/6, 0, Math.PI, false);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + giantSize/3, ghostY + giantSize/4 + wildOffset, giantSize/6, 0, Math.PI, false);
            ctx.fill();
            
            ctx.shadowBlur = 30;
            ctx.fillStyle = '#ffffff';
            
            ctx.beginPath();
            ctx.arc(ghost.x - giantSize/4, ghostY - giantSize/6, giantSize/5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + giantSize/4, ghostY - giantSize/6, giantSize/5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ffff00';
            ctx.shadowColor = '#ffff00';
            
            const dx = player.x - ghost.x;
            const dy = player.y - ghostY;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            let pupilX = 0, pupilY = 0;
            if (dist > 0) {
                pupilX = (dx / dist) * 4;
                pupilY = (dy / dist) * 4;
            }
            
            ctx.beginPath();
            ctx.arc(ghost.x - giantSize/4 + pupilX, ghostY - giantSize/6 + pupilY, giantSize/10, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ghost.x + giantSize/4 + pupilX, ghostY - giantSize/6 + pupilY, giantSize/10, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.shadowBlur = 20;
            ctx.fillStyle = '#330000';
            
            ctx.restore();
        }
        
        }
        
        // ========== ПОЛОСКА ЗДОРОВЬЯ ==========
        if (killProgress > 0) {
            const healthPercent = 1 - (killProgress / ghost.killTime);
            const barWidth = ghost.size;
            const barX = ghost.x - barWidth/2;
            const barY = ghostY - ghost.size/2 - 15;
            
            ctx.save();
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = '#333333';
            ctx.fillRect(barX, barY, barWidth, 5);
            
            ctx.globalAlpha = 0.9;
            ctx.fillStyle = '#ff3333';
            ctx.fillRect(barX, barY, barWidth * healthPercent, 5);
            ctx.restore();
        }
        
        // ========== ИНДИКАТОР ЦЕЛИ ==========
        if (currentFlashlightTarget === ghost) {
            const progress = killProgress / ghost.killTime;
            
            ctx.save();
            ctx.shadowColor = '#ffff00';
            ctx.shadowBlur = 10;
            ctx.fillStyle = '#ffffff';
            ctx.font = '10px "Press Start 2P"';
            ctx.fillText(
                `${Math.floor(progress * 100)}%`,
                ghost.x - 15,
                ghostY - ghost.size/2 - 20
            );
            ctx.restore();
        }
    }
    
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}
//#endregion

//#region атмосфера
function createHauntEffect(ghost) {
    if (!gameStarted) return;
    if (Math.random() > 0.1) return;
    
    const HAUNT_EFFECTS = [
        { type: 'shadow', intensity: 0.3 },
        { type: 'whisper', text: '👁️' },
        { type: 'cold' },
        { type: 'footsteps' },
        { type: 'breath' }
    ];
    
    const effect = HAUNT_EFFECTS[Math.floor(Math.random() * HAUNT_EFFECTS.length)];
    
    switch(effect.type) {
        case 'shadow':
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = `rgba(0, 0, 0, ${effect.intensity})`;
            ctx.fillRect(Math.random() * 200, Math.random() * 200, 100, 100);
            ctx.restore();
            break;
            
        case 'whisper':
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = `rgba(255, 255, 255, 0.2)`;
            ctx.font = '48px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText(effect.text, 
                CANVAS_WIDTH/2 + (Math.random() - 0.5) * 200,
                CANVAS_HEIGHT/2 + (Math.random() - 0.5) * 200);
            ctx.restore();
            break;
            
        case 'cold':
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = 'rgba(200, 230, 255, 0.1)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            ctx.restore();
            break;
            
        case 'footsteps':
            console.log('👣');
            break;
            
        case 'breath':
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.beginPath();
            ctx.arc(
                CANVAS_WIDTH/2 + (Math.random() - 0.5) * 100,
                CANVAS_HEIGHT/2 + (Math.random() - 0.5) * 100,
                50, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            break;
    }
}
//#endregion

//#region фонарика
function drawFlashlight() {
    // Проверяем все условия
    if (!gameStarted) return;
    if (prologueActive) return;
    if (!flashlightOn) return;
    if (flashlightOverheated) return;
    if (flashlightAngle === undefined) return; // Добавить проверку
    
    const length = 250;
    const width = 0.8;
    
    ctx.save();
    
    const playerRoom = findRoomAt(player.x, player.y);
    const playerRoomData = rooms[playerRoom];
    
    for (let i = 0; i < 30; i++) {
        const t = (i / 29 - 0.5);
        const angle = flashlightAngle + t * width;
        
        const startX = player.x;
        const startY = player.y;
        
        let endX = player.x + Math.cos(angle) * length;
        let endY = player.y + Math.sin(angle) * length;
        
        if (playerRoomData) {
            let minDist = length;
            
            for (let wall of playerRoomData.walls) {
                if (wall.color) continue;
                
                const intersection = rayIntersectsRect(
                    startX, startY, endX, endY,
                    wall.x, wall.y, wall.w, wall.h
                );
                
                if (intersection) {
                    const dx = intersection.x - startX;
                    const dy = intersection.y - startY;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    
                    if (dist < minDist) {
                        minDist = dist;
                        endX = intersection.x;
                        endY = intersection.y;
                    }
                }
            }
        }
        
        const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
        gradient.addColorStop(0, 'rgba(255, 255, 200, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.lineWidth = 8 * (1 - Math.abs(t));
        ctx.strokeStyle = gradient;
        ctx.stroke();
    }
    
    ctx.restore();
}     
//#endregion


//#region темнота
function drawDarkness() {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
    // В прологе - светлее
    if (prologueActive) {
        // Легкое затемнение по краям
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(0, 0, 100, CANVAS_HEIGHT);
        ctx.fillRect(CANVAS_WIDTH - 100, 0, 100, CANVAS_HEIGHT);
        ctx.fillRect(0, 0, CANVAS_WIDTH, 100);
        ctx.fillRect(0, CANVAS_HEIGHT - 100, CANVAS_WIDTH, 100);
        
        ctx.restore();
        ctx.save();
        ctx.translate(camera.x, camera.y);
        drawPrologueLighting();
        ctx.restore();
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
    } else {
        // В игре - темнота
        ctx.fillStyle = '#000';
        for (let i = 0; i < 100; i += 8) {
            const alpha = 0.9 - i/150;
            if (alpha > 0) {
                ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
                ctx.fillRect(i, 0, 8, CANVAS_HEIGHT);
                ctx.fillRect(CANVAS_WIDTH - i - 8, 0, 8, CANVAS_HEIGHT);
                ctx.fillRect(0, i, CANVAS_WIDTH, 8);
                ctx.fillRect(0, CANVAS_HEIGHT - i - 8, CANVAS_WIDTH, 8);
            }
        }
    }
    
    ctx.restore();
}

function drawShadows() {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
    const time = Date.now();
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(0, 0, 100, CANVAS_HEIGHT);
    ctx.fillRect(CANVAS_WIDTH - 100, 0, 100, CANVAS_HEIGHT);
    ctx.fillRect(0, 0, CANVAS_WIDTH, 100);
    ctx.fillRect(0, CANVAS_HEIGHT - 100, CANVAS_WIDTH, 100);
    
    const shadowX = 100 + Math.sin(time * 0.001) * 50;
    const shadowY = 100 + Math.cos(time * 0.0012) * 50;
     
    ctx.restore();
}

function whisperInDarkness() {
    if (!gameStarted) return;
    if (flashlightOn) return;
    if (Math.random() > 0.005) return;
    
    const whispers = ['👁️', '🌑', '👻', '💀', '🕳️', '📝', '🔪', '⏳'];
    const whisper = whispers[Math.floor(Math.random() * whispers.length)];
    
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.font = '48px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(whisper, CANVAS_WIDTH/2, CANVAS_HEIGHT/2);
    ctx.restore();
}
//#endregion
//#endregion

//#region ПРОВЕРКИ
function lineIntersectsRect(x1, y1, x2, y2, rx, ry, rw, rh) {
    if ((x1 < rx && x2 < rx) || (x1 > rx + rw && x2 > rx + rw)) return false;
    if ((y1 < ry && y2 < ry) || (y1 > ry + rh && y2 > ry + rh)) return false;
    
    const left = lineIntersectsLine(x1, y1, x2, y2, rx, ry, rx, ry + rh);
    const right = lineIntersectsLine(x1, y1, x2, y2, rx + rw, ry, rx + rw, ry + rh);
    const top = lineIntersectsLine(x1, y1, x2, y2, rx, ry, rx + rw, ry);
    const bottom = lineIntersectsLine(x1, y1, x2, y2, rx, ry + rh, rx + rw, ry + rh);
    
    return left || right || top || bottom;
}

function lineIntersectsLine(x1, y1, x2, y2, x3, y3, x4, y4) {
    const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
    if (Math.abs(denom) < 0.0001) return false;
    
    const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
    const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;
    
    return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1;
}

function rayIntersectsRect(x1, y1, x2, y2, rx, ry, rw, rh) {
    const sides = [
        { x1: rx, y1: ry, x2: rx + rw, y2: ry },
        { x1: rx, y1: ry + rh, x2: rx + rw, y2: ry + rh },
        { x1: rx, y1: ry, x2: rx, y2: ry + rh },
        { x1: rx + rw, y1: ry, x2: rx + rw, y2: ry + rh }
    ];
    
    let closestIntersection = null;
    let minDistance = Infinity;
    
    for (let side of sides) {
        const intersection = lineIntersection(x1, y1, x2, y2, side.x1, side.y1, side.x2, side.y2);
        
        if (intersection) {
            const dx = intersection.x - x1;
            const dy = intersection.y - y1;
            const dist = dx*dx + dy*dy;
            
            if (dist < minDistance) {
                minDistance = dist;
                closestIntersection = intersection;
            }
        }
    }
    
    return closestIntersection;
}

function lineIntersection(x1, y1, x2, y2, x3, y3, x4, y4) {
    const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
    if (Math.abs(denom) < 0.0001) return null;
    
    const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
    const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;
    
    if (ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1) {
        return {
            x: x1 + ua * (x2 - x1),
            y: y1 + ua * (y2 - y1)
        };
    }
    
    return null;
}
//#endregion



//#region ГЛАВНЫЙ ЦИКЛ ИГРЫ
// -------------------- ГЛАВНЫЙ ЦИКЛ --------------------

let lastFrameTime = performance.now();
let frameCount = 0;
let damageFlashTimer = 0;

function gameLoop() {
    const now = performance.now();
    const deltaTime = now - lastFrameTime;
    
    lastFrameTime = now;
    frameCount++;
    
    try {
        // Движение всегда работает
        
        movePlayer();
        updatePlayerDirection();
        updateBlink();
        
        // Пролог
        if (prologueActive) {
            updatePrologue();
        }
        
        // Игра
        if (gameStarted) {
            updateSanity();
            spawnGhost();
            updateGhosts();
            checkFlashlightHit();
            updateFlashlightHeat();
            updateSlowEffect();
            checkBloodWave();
            updateBloodWave();
            updateTimer();
        }
        initFlashlight();
        updateCamera();
        
        if (gameTime % 30 === 0) updateRoomByPosition();
        gameTime++;
        
        // Отрисовка
        ctx.save();
        ctx.translate(camera.x, camera.y);
        
        ctx.fillStyle = '#000';
        ctx.fillRect(-5000, -5000, 10000, 10000);
        
        for (let room in rooms) drawRoom(room);
        
        // Рисуем фонарик в прологе
        if (prologueActive && prologueStage === 'flashlight' && !flashlightTaken) {
            ctx.fillStyle = '#ffaa00';
            ctx.shadowColor = '#ffff00';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.arc(prologueFlashlightPos.x, prologueFlashlightPos.y, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        
        // В игре рисуем призраков и фонарик
        if (gameStarted) {
            drawGhosts();
            drawFlashlight();
        }
        
        drawPlayer();
        
        ctx.restore();
        
        drawDarkness();
        drawShadows();
        
        if (damageFlashTimer > 0) {
            damageFlashTimer--;
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = `rgba(139, 0, 0, ${damageFlashTimer / 30})`;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            ctx.restore();
        }
        
    } catch (error) {
        console.error('❌ Ошибка в gameLoop:', error);
    }
    
    requestAnimationFrame(gameLoop);
}
//#endregion

//#region ЗАПУСК 
window.addEventListener('load', async () => {
    console.log('📦 Страница загружена, подготавливаем игру');
    // Finish asynchronous audio setup and world initialization before accepting
    // the first tap. Otherwise an early mobile tap can start the prologue and
    // then be overwritten by the remaining load handler.
    await AudioManager.init();
    if (typeof rooms === 'undefined') {
        console.error('❌ rooms не определен! Проверь game-rooms.js');
        return;
    }
    
    if (!rooms.living) {
        console.error('❌ rooms.living не найден!');
        return;
    }
    
    roomNameSpan.textContent = rooms.living.name;
    
    if (typeof player === 'undefined') {
        console.error('❌ player не определен!');
        return;
    }
    
    camera.x = -player.x + CANVAS_WIDTH/2;
    camera.y = -player.y + CANVAS_HEIGHT/2;
    startTV();
    
    // Сбрасываем состояние пролога
    gameStarted = false;
    prologueActive = false;
    prologueStage = 'intro';
    messageDisplayed = false;
    flashlightTaken = false;
    parentsRoomEntered = false;
    
    console.log('🎬 Пролог инициализирован, этап:', prologueStage);
    console.log('👤 Игрок на позиции:', player.x, player.y);
    console.log('📷 Камера на позиции:', camera.x, camera.y);

    // Show the start overlay only after all initialization is complete.
    showStartScreen();
    gameLoop();
});
//#endregion



//#region ОБРАБОТЧИК КЛАВИШ
window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    
    // Обработка перегрева
    if (flashlightOverheated) {
        if (key === ' ' || key === 'space') {
            e.preventDefault();
            cooldownPresses++;
            updateOverheatUI();
            
            if (cooldownPresses >= cooldownRequired) {
                flashlightOverheated = false;
                flashlightHeat = 0;
                removeOverheatUI();
                
                transitionOverlay.style.backgroundColor = '#00ff00';
                transitionOverlay.style.opacity = '0.5';
                setTimeout(() => {
                    transitionOverlay.style.opacity = '0';
                }, 300);
            }
        } else {
            transitionOverlay.style.backgroundColor = '#ff0000';
            transitionOverlay.style.opacity = '0.2';
            setTimeout(() => {
                transitionOverlay.style.opacity = '0';
            }, 50);
        }
        return;
    }
    
    // Записываем клавиши для движения
    keys[key] = true;
    
    // Обработка сообщения в прологе
    if (prologueActive && prologueStage === 'message' && (key === ' ' || key === 'space' || key === 'enter')) {
        e.preventDefault();
        const sms = document.getElementById('sms-message');
        if (sms) { const button = sms.querySelector('#sms-continue'); if (button) button.click(); }
    }
    
    // Блокируем стандартное поведение для клавиш движения
    if (['w','a','s','d','shift',' '].includes(key)) {
        e.preventDefault();
    }
});

window.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    keys[key] = false;
});

// Добавляем CSS анимации
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: translate(-50%, -50%) scale(1); opacity: 0.9; }
        50% { transform: translate(-50%, -50%) scale(1.05); opacity: 1; }
        100% { transform: translate(-50%, -50%) scale(1); opacity: 0.9; }
    }
    
    @keyframes keyBlink {
        0% { transform: scale(1); background: #333; color: white; }
        50% { transform: scale(1.1); background: #ff6600; color: black; }
        100% { transform: scale(1); background: #333; color: white; }
    }
    
    @keyframes textBlink {
        0% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.5; transform: scale(1.1); color: #ff6600; }
        100% { opacity: 1; transform: scale(1); }
    }
`;
//#endregion
document.head.appendChild(style);