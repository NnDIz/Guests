// Цикл, темнота, финал, пауза. Переопределяет функции из game-logic.js
const STEP = 1000 / 60;
let ticks = 0, acc = 0, last = performance.now(), paused = false, ended = false;
const dark = document.createElement('canvas');
dark.width = CANVAS_WIDTH; dark.height = CANVAS_HEIGHT;
const dctx = dark.getContext('2d');

const spawnRaw = spawnGhost;
spawnGhost = () => {
    const n = enemies.length;
    spawnRaw();
    const g = enemies[n];
    if (g && Math.hypot(g.x - player.x, g.y - player.y) < 300) { enemies.pop(); spawnTimer = baseSpawnInterval; }
};

function updateTimer() {
    const left = Math.max(0, gameDuration - Math.floor(ticks * STEP / 1000));
    document.getElementById('timerText').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (left === 0) endGame(true);
}

function endGame(won) {
    if (ended) return;
    ended = true; gameStarted = false; flashlightOn = false;
    AudioManager.stopAll(); AudioManager.enabled = false;
    removeOverheatUI();
    const d = document.createElement('div');
    d.id = 'end-screen';
    d.style.cssText = "position:fixed;inset:0;z-index:999999;background:#000e;display:flex;flex-direction:column;gap:32px;align-items:center;justify-content:center;text-align:center;font-family:'Press Start 2P',monospace;color:#ddd;line-height:1.8";
    d.innerHTML = `<div style="font-size:32px;color:${won ? '#ffe9a0' : '#c22'}">${won ? 'Свет вернулся. Мама с папой дома.' : 'Ты не дождался своих'}</div>
        <div>Изгнано гостей: ${enemiesKilled}<br>Продержался: ${Math.floor(ticks / 3600)} мин ${Math.floor(ticks / 60) % 60} с</div>
        <div style="color:#888;font-size:12px">Enter — сыграть ещё раз</div>`;
    document.body.appendChild(d);
    addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        sessionStorage.setItem('skipPrologue', '1');
        location.reload();
    });
}

function drawDarkness() {
    if (prologueActive) return;
    const px = player.x + camera.x, py = player.y + camera.y;
    dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    dctx.fillStyle = 'rgba(0,0,6,0.97)';
    dctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    dctx.globalCompositeOperation = 'destination-out';
    const glow = r => {
        const g = dctx.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, '#000'); g.addColorStop(0.7, '#000c'); g.addColorStop(1, '#0000');
        dctx.fillStyle = g;
    };
    glow(80); dctx.beginPath(); dctx.arc(px, py, 80, 0, 7); dctx.fill();
    if (flashlightOn && !flashlightOverheated) {
        const walls = rooms[findRoomAt(player.x, player.y)]?.walls || [];
        glow(280); dctx.beginPath(); dctx.moveTo(px, py);
        for (let i = 0; i <= 40; i++) {
            const a = flashlightAngle + (i / 40 - 0.5) * 0.8;
            let x = player.x + Math.cos(a) * 280, y = player.y + Math.sin(a) * 280;
            for (const w of walls) {
                const hit = rayIntersectsRect(player.x, player.y, x, y, w.x, w.y, w.w, w.h);
                if (hit) ({ x, y } = hit);
            }
            dctx.lineTo(x + camera.x, y + camera.y);
        }
        dctx.fill();
    }
    // Включённые комнатные лампы вырезают безопасные светлые зоны из темноты.
    drawHouseLighting(dctx);
    ctx.drawImage(dark, 0, 0);
    // глаза гостей видны в темноте
    ctx.save();
    ctx.shadowBlur = 8;
    for (const g of enemies) {
        ctx.fillStyle = ctx.shadowColor = g.type === 'OBSERVER' ? '#cfe4ff' : g.type === 'WANDERER' ? '#ff8a00' : '#ff1515';
        for (const s of [-1, 1]) ctx.fillRect(g.x + camera.x + s * g.size / 4 - 2, g.y + camera.y - g.size / 6 - 1, 4, 3);
    }
    ctx.restore();
}

function update() {
    movePlayer(); updatePlayerDirection(); updateBlink(); updateHouseEnvironment();
    if (prologueActive) updatePrologue();
    if (gameStarted) {
        ticks++;
        gameStartTime = Date.now() - ticks * STEP;
        updateSanity();
        if (ended) return;
        spawnGhost(); updateGhosts(); checkFlashlightHit(); updateFlashlightHeat();
        updateSlowEffect(); checkBloodWave(); updateBloodWave(); updateTimer();
    }
    if (damageFlashTimer > 0) damageFlashTimer--;
    updateCamera();
    gameTime++;
}

function render() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.save();
    ctx.translate(camera.x, camera.y);
    for (const r in rooms) drawRoom(r);
    if (prologueActive && prologueStage === 'flashlight') highlightFlashlight();
    if (gameStarted) drawGhosts();
    drawPlayer();
    ctx.restore();
    drawDarkness();
    drawHouseInteractionHint();
    if (damageFlashTimer > 0) {
        ctx.fillStyle = `rgba(139,0,0,${damageFlashTimer / 40})`;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
}

function gameLoop(now = performance.now()) {
    acc += Math.min(now - last, 100); last = now;
    while (acc >= STEP) { if (!paused && !ended) update(); acc -= STEP; }
    const panel = document.getElementById('flashlight-container');
    if (panel) panel.style.display = gameStarted ? '' : 'none';
    render();
    requestAnimationFrame(gameLoop);
}

addEventListener('keydown', e => {
    if (e.code === 'KeyM') AudioManager.enabled ? (AudioManager.stopAll(), AudioManager.enabled = false) : (AudioManager.enabled = true, gameStarted && startAmbient());
    if (e.code !== 'Escape' || !gameStarted) return;
    paused = !paused;
    document.getElementById('roomName').textContent = paused ? 'ПАУЗА' : rooms[player.room].name;
    paused ? AudioManager.sounds.ambient.audio.pause() : startAmbient();
});
addEventListener('blur', () => { for (const k in keys) keys[k] = false; flashlightOn = false; });

// Настройки и исправления поверх game-logic.js
sanityDrainRate = 0.004; sanityObserverDrain = 0.012;
heatIncreaseRate = 0.25; bloodWaveMaxSpawns = 3;
GHOST_TYPES.OBSERVER.speed = 0.9; GHOST_TYPES.REAPER.speed = 2.2;

function showGameOverScreen() { endGame(false); }
const prologue = startPrologue;
startPrologue = () => sessionStorage.getItem('skipPrologue') ? startGameplay() : prologue();
const wave = startBloodWave;
startBloodWave = () => { wave(); playBloodWave(); };

// зацикленные звуки играют без клонов, чтобы их можно было остановить
AudioManager.play = function (name, volume = 1) {
    const s = this.sounds[name];
    if (!this.enabled || !s || !s.loaded) return;
    const a = s.loop || name === 'TV_active' ? s.audio : s.audio.cloneNode();
    a.volume = this.volume * volume;
    if (a !== s.audio) {
        this.activeEffects.add(a);
        a.addEventListener('ended', () => this.activeEffects.delete(a), { once: true });
    }
    a.play().catch(() => {
        if (a !== s.audio) this.activeEffects.delete(a);
    });
};

// перегрев не блокирует ходьбу и не проходится зажатым пробелом
addEventListener('keydown', e => {
    if (!flashlightOverheated) return;
    if (e.key !== ' ') keys[e.key.toLowerCase()] = true;
    else if (e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);

addEventListener('load', () => {
    initFlashlight();
    const panel = document.getElementById('flashlight-container');
    // The flashlight HUD is optional in the current game shell.
    if (panel) panel.innerHTML = panel.innerHTML.replace('ЛКМ - вкл/выкл', 'Держи ЛКМ');
});
