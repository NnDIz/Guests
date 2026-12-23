// Рой: общая память и роли. Сквозь стены гости проходят, они призраки.
const swarm = { seen: null, seenAt: -9999, vx: 0, vy: 0, px: 0, py: 0, rush: 0 };

function updateGhosts() {
    const px = player.x, py = player.y;
    swarm.vx = swarm.vx * 0.9 + (px - swarm.px) * 0.1;
    swarm.vy = swarm.vy * 0.9 + (py - swarm.py) * 0.1;
    swarm.px = px; swarm.py = py;

    // Заметил один — знают все. Наблюдатели видят дальше всех
    const spotter = enemies.find(g => Math.hypot(g.x - px, g.y - py) < (g.type === 'OBSERVER' ? 450 : 220));
    if (spotter || flashlightOn) { swarm.seen = { x: px, y: py }; swarm.seenAt = ticks; }
    const alert = ticks - swarm.seenAt < 360;

    // Роли по близости: загонщик, перехватчик, два фланга, тыл
    const hunters = enemies.filter(g => g.type !== 'OBSERVER')
        .sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
    const roles = ['chase', 'cut', 'left', 'right', 'back'];
    if (ticks % 30 === 0) hunters.forEach((g, i) => g.role = roles[i % roles.length]);

    // Когда трое взяли в кольцо — общий бросок
    const near = hunters.filter(g => Math.hypot(g.x - px, g.y - py) < 210).length;
    if (near >= 3 && ticks > swarm.rush + 420) swarm.rush = ticks;
    const rushing = ticks - swarm.rush < 90 && swarm.rush > 0;
    const facing = Math.atan2(swarm.vy, swarm.vx || 0.001);

    for (let i = enemies.length - 1; i >= 0; i--) {
        const g = enemies[i];
        const dist = Math.hypot(g.x - px, g.y - py) || 1;
        let tx, ty, speed = g.speed;

        if (g.stun > 0) { g.stun--; continue; }
        if (g.type === 'OBSERVER') {
            // держится на расстоянии и наводит остальных
            tx = px + (g.x - px) / dist * 230;
            ty = py + (g.y - py) / dist * 230;
        } else if (!alert) {
            if (!g.goal || Math.hypot(g.goal.x - g.x, g.goal.y - g.y) < 20) {
                const base = swarm.seen || g;
                g.goal = { x: base.x + (Math.random() - 0.5) * 600, y: base.y + (Math.random() - 0.5) * 600 };
            }
            tx = g.goal.x; ty = g.goal.y; speed *= 0.6;
        } else {
            const role = g.role || 'chase';
            const lead = Math.min(60, dist / Math.max(speed, 1));
            const ring = dist > 130 ? 120 : 0;
            const turn = { left: -Math.PI / 2, right: Math.PI / 2, back: Math.PI }[role];
            tx = px; ty = py;
            if (role === 'cut') { tx += swarm.vx * lead; ty += swarm.vy * lead; }
            else if (turn !== undefined && !rushing) {
                tx += Math.cos(facing + turn) * ring;
                ty += Math.sin(facing + turn) * ring;
            }
            if (rushing) speed *= 1.35;
        }

        let dx = tx - g.x, dy = ty - g.y;
        const len = Math.hypot(dx, dy);
        if (len > 4) { dx = dx / len * speed; dy = dy / len * speed; } else dx = dy = 0;

        // Уходят из луча вбок
        if (flashlightOn && dist < 270) {
            const off = Math.atan2(Math.sin(Math.atan2(g.y - py, g.x - px) - flashlightAngle), Math.cos(Math.atan2(g.y - py, g.x - px) - flashlightAngle));
            if (Math.abs(off) < 0.5 && !rushing) {
                const side = off < 0 ? -1 : 1;
                dx += -(g.y - py) / dist * side * g.speed * 0.7;
                dy += (g.x - px) / dist * side * g.speed * 0.7;
            }
        }
        // Не слипаются в один комок
        for (const o of enemies) {
            const d = Math.hypot(g.x - o.x, g.y - o.y);
            if (o !== g && d > 0 && d < 50) { dx += (g.x - o.x) / d * 0.6; dy += (g.y - o.y) / d * 0.6; }
        }
        // Включённые лампы создают защитные зоны: призраки чувствуют их заранее
        // и отступают, а пересечь границу освещённой зоны не могут.
        for (const lamp of HOUSE_LIGHTS) {
            if (!lamp.enabled || lamp.battery <= 0) continue;
            const lx = g.x - lamp.x, ly = g.y - lamp.y;
            const lightDistance = Math.hypot(lx, ly) || 1;
            const warningRadius = lamp.radius + 95;
            if (lightDistance < warningRadius) {
                const influence = (warningRadius - lightDistance) / 95;
                const force = (g.speed * 1.9 + 1.2) * Math.min(1, influence);
                dx += (lx / lightDistance) * force;
                dy += (ly / lightDistance) * force;
            }
        }
        g.x += dx; g.y += dy;

        // Жёсткая граница не позволяет призраку просочиться в убежище за один кадр.
        for (const lamp of HOUSE_LIGHTS) {
            if (!lamp.enabled || lamp.battery <= 0) continue;
            const lx = g.x - lamp.x, ly = g.y - lamp.y;
            const lightDistance = Math.hypot(lx, ly) || 1;
            if (lightDistance < lamp.radius + 3) {
                g.x = lamp.x + (lx / lightDistance) * (lamp.radius + 3);
                g.y = lamp.y + (ly / lightDistance) * (lamp.radius + 3);
            }
        }

        if (!isPositionInSafeLight(px, py) && Math.hypot(g.x - px, g.y - py) < g.size / 2 + player.size && performance.now() > (window.safeUntil || 0)) {
            window.safeUntil = performance.now() + 1500;
            sanity -= g.touchDamage;
            applySlowEffect(g.type);
            playGhostAttack(g.type);
            damageFlashTimer = 30;
            if (g.type === 'REAPER') {
                const a = Math.random() * 7;
                g.x = px + Math.cos(a) * 600; g.y = py + Math.sin(a) * 600; g.stun = 300;
            } else enemies.splice(i, 1);
        }
    }
}
