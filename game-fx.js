// Визуал: фактуры, свет фонаря, призраки, плёночное зерно
function tex(w, h, paint) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    paint(c.getContext('2d'), w, h); return c;
}
function speckle(g, w, h, n, a) {
    for (let i = 0; i < n; i++) {
        g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,240,220'},${Math.random() * a})`;
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
}
const wood = ctx.createPattern(tex(256, 128, (g, w, h) => {
    for (let y = 0; y < h; y += 32) {
        g.fillStyle = `hsl(24,28%,${17 + Math.random() * 7}%)`; g.fillRect(0, y, w, 32);
        g.fillStyle = '#0008'; g.fillRect(0, y, w, 2); g.fillRect((y * 5) % w, y, 2, 32);
    }
    speckle(g, w, h, 1800, 0.18);
}), 'repeat');
const tile = ctx.createPattern(tex(64, 64, (g, w, h) => {
    g.fillStyle = '#59605c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#222'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
    speckle(g, w, h, 250, 0.2);
}), 'repeat');
const grain = tex(300, 300, (g, w, h) => speckle(g, w, h, 6000, 0.5));

function drawRoom(name) {
    const r = rooms[name];
    ctx.fillStyle = name === 'bathroom' || name === 'kitchen' ? tile : wood;
    ctx.fillRect(r.x, r.y, r.width, r.height);
    drawHouseBase(name);
    ctx.save();
    ctx.shadowColor = '#000d'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    r.walls.forEach((wall, index) => drawHouseWallSegment(wall, index));
    for (const f of r.furniture || []) {
        const s = furnitureSprites[f.sprite];
        if (!s?.complete || !s.naturalWidth) continue;
        ctx.save();
        if (!f.collision) ctx.shadowColor = 'transparent';
        ctx.translate(f.centerX, f.centerY);
        ctx.rotate((f.rotation || 0) * Math.PI / 180);
        ctx.drawImage(s, -f.width / 2, -f.height / 2, f.width, f.height);
        ctx.restore();
    }
    ctx.restore();
    drawHouseDecor(name);
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.fillStyle = '#0007'; ctx.beginPath(); ctx.ellipse(2, 5, 14, 11, 0, 0, 7); ctx.fill();
    ctx.rotate(flashlightAngle);
    const step = player.isMoving ? Math.sin(gameTime * 0.3) * 5 : 0;
    const oval = (c, x, y, a, b) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); };
    oval('#1c2130', step, -5, 6, 4); oval('#1c2130', -step, 5, 6, 4);
    oval('#3d5275', 0, 0, 7, 12);
    oval('#c9a283', 10, 6, 3, 3);
    oval('#c9a283', 1, 0, 7, 7); oval('#35241a', -1, 0, 7, 7);
    ctx.restore();
}

function drawGhosts() {
    const t = performance.now() / 1000;
    for (const g of enemies) {
        const reaper = g.type === 'REAPER';
        const sway = Math.sin(t * 2 + g.spawnTime) * 3;
        const jerk = Math.random() < 0.03 ? (Math.random() - 0.5) * 14 : 0;
        const sprite = typeof ghostSprites !== 'undefined' ? ghostSprites[g.type] : null;

        ctx.save();
        ctx.translate(g.x + jerk, g.y + sway);

        if (sprite && sprite.complete && sprite.naturalWidth > 0) {
            // Uploaded assets are 8-frame horizontal sprite sheets (1504 x 180).
            const frameCount = 8;
            const frameWidth = sprite.naturalWidth / frameCount;
            const frameIndex = Math.floor(t * 8 + (g.spawnTime || 0)) % frameCount;
            const drawHeight = g.size * (reaper ? 3.8 : 3.2);
            const drawWidth = drawHeight * frameWidth / sprite.naturalHeight;

            ctx.globalAlpha = g.type === 'OBSERVER'
                ? 0.78 + Math.sin(t * 2 + g.spawnTime) * 0.1
                : g.type === 'WANDERER' ? 0.94 : 1;
            ctx.shadowColor = reaper ? '#b20b16' : g.type === 'OBSERVER' ? '#b9d8ff' : '#6e9a80';
            ctx.shadowBlur = reaper ? 28 : 15;
            ctx.drawImage(
                sprite,
                frameIndex * frameWidth, 0, frameWidth, sprite.naturalHeight,
                -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight
            );
        } else {
            // Procedural fallback remains available if an image cannot be loaded.
            const s = g.size * (reaper ? 1.7 : 1.4);
            const body = ctx.createLinearGradient(0, -s, 0, s);
            body.addColorStop(0, reaper ? '#2a0505' : g.type === 'WANDERER' ? '#6d6a63' : '#dfe6ea');
            body.addColorStop(1, '#0000');
            ctx.fillStyle = body; ctx.shadowColor = reaper ? '#900' : '#aab'; ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(-s * 0.45, s);
            ctx.quadraticCurveTo(-s * 0.55, -s * 0.2, 0, -s * 0.3);
            ctx.quadraticCurveTo(s * 0.55, -s * 0.2, s * 0.45, s);
            for (let i = 3; i >= -3; i--) ctx.lineTo(i * s * 0.14, s * (0.55 + 0.3 * Math.abs(Math.sin(t * 3 + i * 2))));
            ctx.fill();
            ctx.strokeStyle = body; ctx.lineWidth = 3;
            for (const side of [-1, 1]) {
                ctx.beginPath(); ctx.moveTo(side * s * 0.3, 0);
                ctx.quadraticCurveTo(side * s * 0.9, s * 0.1, side * s * (reaper ? 0.8 : 0.55), s * 0.8 + sway);
                ctx.stroke();
            }
            ctx.fillStyle = reaper ? '#b9aca0' : '#d8d5cc';
            ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 0.27, s * 0.38, sway * 0.03, 0, 7); ctx.fill();
            ctx.shadowBlur = 0; ctx.fillStyle = '#050000';
            for (const [x, y, a, b] of [[-0.11, -0.58, 0.08, 0.1], [0.11, -0.58, 0.08, 0.1], [0, -0.3, 0.08, reaper ? 0.17 : 0.11]]) {
                ctx.beginPath(); ctx.ellipse(x * s, y * s, a * s, b * s, 0, 0, 7); ctx.fill();
            }
        }

        if (g.killProgress > 0) {
            const s = g.size * (reaper ? 1.7 : 1.4);
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#e8d9a0';
            ctx.fillRect(-s / 2, -s - 8, s * (1 - g.killProgress / g.killTime), 3);
        }
        ctx.restore();
    }
}

function drawDarkness() {
    const px = player.x + camera.x, py = player.y + camera.y;
    const near = Math.min(999, ...enemies.map(g => Math.hypot(g.x - player.x, g.y - player.y)));
    const fear = gameStarted ? 1 - sanity / 100 : 0;
    if (!prologueActive) {
        const flicker = near < 160 && Math.random() < 0.08 ? 0.35 : 1 - Math.random() * 0.06;
        dctx.globalCompositeOperation = 'source-over';
        dctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        dctx.fillStyle = 'rgba(1,2,6,0.98)';
        dctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        dctx.globalCompositeOperation = 'destination-out';
        const light = (r, a) => {
            const g = dctx.createRadialGradient(px, py, 0, px, py, r);
            g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.65, `rgba(0,0,0,${a * 0.8})`); g.addColorStop(1, '#0000');
            dctx.fillStyle = g;
        };
        light(75, 0.75); dctx.beginPath(); dctx.arc(px, py, 75, 0, 7); dctx.fill();
        if (flashlightOn && !flashlightOverheated) {
            const walls = rooms[findRoomAt(player.x, player.y)]?.walls || [];
            for (const [spread, a] of [[1, 0.45], [0.85, 0.55], [0.6, 0.7], [0.35, 0.8]]) {
                light(300, a * flicker);
                dctx.beginPath(); dctx.moveTo(px, py);
                for (let i = 0; i <= 24; i++) {
                    const ang = flashlightAngle + (i / 24 - 0.5) * spread;
                    let x = player.x + Math.cos(ang) * 300, y = player.y + Math.sin(ang) * 300;
                    for (const w of walls) {
                        const hit = rayIntersectsRect(player.x, player.y, x, y, w.x, w.y, w.w, w.h);
                        if (hit) ({ x, y } = hit);
                    }
                    dctx.lineTo(x + camera.x, y + camera.y);
                }
                dctx.fill();
            }
        }
        if (flashlightOn) {
            const warm = ctx.createRadialGradient(px, py, 0, px, py, 300);
            warm.addColorStop(0, 'rgba(255,190,100,0.16)'); warm.addColorStop(1, '#0000');
            ctx.fillStyle = warm; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }
        drawHouseLighting(dctx);
        ctx.drawImage(dark, 0, 0);
        for (const lamp of HOUSE_LIGHTS) {
            if (!lamp.enabled || lamp.battery <= 0) continue;
            const lx = lamp.x + camera.x, ly = lamp.y + camera.y;
            const warm = ctx.createRadialGradient(lx, ly, 0, lx, ly, lamp.radius);
            warm.addColorStop(0, 'rgba(255,194,120,0.16)');
            warm.addColorStop(0.55, 'rgba(255,174,104,0.07)');
            warm.addColorStop(1, 'rgba(255,160,90,0)');
            ctx.fillStyle = warm; ctx.fillRect(lx - lamp.radius, ly - lamp.radius, lamp.radius * 2, lamp.radius * 2);
        }
        ctx.save();
        ctx.shadowBlur = 10;
        for (const g of enemies) {
            if (Math.sin(performance.now() / 700 + g.spawnTime * 9) > 0.96) continue; // моргают
            ctx.fillStyle = ctx.shadowColor = g.type === 'REAPER' ? '#f21' : '#dde8ff';
            const k = g.size * (g.type === 'REAPER' ? 1.7 : 1.4);
            for (const s of [-1, 1]) ctx.fillRect(g.x + camera.x + s * k * 0.11 - 1, g.y + camera.y - k * 0.58 - 1, 2, 2);
        }
        ctx.restore();
    }
    // виньетка, пульс и зерно
    const beat = fear > 0.5 ? Math.max(0, Math.sin(performance.now() / (260 - fear * 120))) * (fear - 0.5) : 0;
    const v = ctx.createRadialGradient(600, 400, 250 - fear * 100, 600, 400, 720);
    v.addColorStop(0, '#0000'); v.addColorStop(1, `rgba(${Math.round(beat * 300)},0,0,0.85)`);
    ctx.fillStyle = v; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.save();
    ctx.globalAlpha = 0.12 + fear * 0.2;
    const ox = -Math.random() * 300, oy = -Math.random() * 300;
    for (let x = ox; x < CANVAS_WIDTH; x += 300)
        for (let y = oy; y < CANVAS_HEIGHT; y += 300) ctx.drawImage(grain, x, y);
    ctx.restore();
}
