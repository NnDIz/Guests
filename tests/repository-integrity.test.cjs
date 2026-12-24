const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
const exists = (file) => fs.existsSync(path.join(process.cwd(), file));

test('HTML entry points reference existing local scripts and styles', () => {
    for (const htmlFile of ['index.html', 'mainMenu.html', 'game.html']) {
        const html = read(htmlFile);
        const refs = [
            ...[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((match) => match[1]),
            ...[...html.matchAll(/<link[^>]+href=["']([^"']+\.css)["']/gi)].map((match) => match[1])
        ];
        for (const ref of refs) {
            if (/^(?:https?:)?\/\//i.test(ref)) continue;
            const localPath = ref.split(/[?#]/, 1)[0];
            assert.ok(exists(localPath), `${htmlFile} references missing file: ${ref}`);
        }
    }
});

test('game script order preserves dependencies and overrides', () => {
    const html = read('game.html');
    const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)]
        .map((match) => match[1].split(/[?#]/, 1)[0]);
    assert.deepEqual(scripts, [
        'game-config.js',
        'game-rooms.js',
        'game-audio.js',
        'game-logic.js',
        'game-environment.js',
        'game-core.js',
        'game-ai.js',
        'game-fx.js',
        'mobile-controls.js'
    ]);
});

test('all configured audio and furniture assets exist', () => {
    const audio = read('game-audio.js');
    const audioPaths = [...audio.matchAll(/loadSound\([^,]+,\s*["']([^"']+)["']/g)].map((match) => match[1]);
    assert.ok(audioPaths.length > 0);
    for (const asset of audioPaths) assert.ok(exists(asset), `Missing audio asset: ${asset}`);

    const config = read('game-config.js');
    const base = config.match(/const basePath\s*=\s*["']([^"']+)["']/);
    assert.ok(base, 'Furniture base path must exist');
    const furniture = [...config.matchAll(/\.src\s*=\s*basePath\s*\+\s*["']([^"']+)["']/g)]
        .map((match) => base[1] + match[1]);
    const direct = [...config.matchAll(/\.src\s*=\s*["']((?:Sprites|Sounds)\/[^"']+)["']/g)]
        .map((match) => match[1]);
    for (const asset of [...furniture, ...direct]) {
        assert.ok(exists(asset), `Missing image asset: ${asset}`);
    }
});

test('flashlight shake effect is registered and loaded', () => {
    const audio = read('game-audio.js');
    assert.match(audio, /loadSound\(['"]flashlight_shake['"],\s*['"]Sounds\/flashlight-shake\.mp3['"]\)/);
    assert.match(audio, /function playFlashlightShake\(\)/);
});

test('main menu declares Russian and responsive styles are present', () => {
    assert.match(read('mainMenu.html'), /<html lang="ru">/);
    assert.match(read('MainMenu_style.css'), /@media \(max-width: 700px\)/);
    assert.match(read('MainMenu_style.css'), /orientation: landscape/);
    assert.match(read('game_css.css'), /@media \(max-width: 850px\)/);
});

test('house environment provides battery lamps and safe-light AI hooks', () => {
    const environment = read('game-environment.js');
    assert.match(environment, /const HOUSE_LIGHTS = \[/);
    assert.equal((environment.match(/id:'[^']+-lamp'/g) || []).length, 7);
    assert.match(environment, /function toggleNearestHouseLight\(/);
    assert.match(environment, /function isPositionInSafeLight\(/);
    assert.match(environment, /function drawHouseDecor\(/);
    assert.match(environment, /function drawHouseWallSegment\(/);
    assert.match(read('game-ai.js'), /warningRadius = lamp\.radius \+ 95/);
    assert.match(read('game-ai.js'), /lightDistance < lamp\.radius \+ 3/);
    assert.match(read('game-core.js'), /updateHouseEnvironment\(\)/);
    assert.match(read('game-core.js'), /drawHouseLighting\(dctx\)/);
    assert.match(environment, /globalCompositeOperation='destination-out'/);
});

test('mobile game controls and viewport adaptation are wired', () => {
    const html = read('game.html');
    assert.match(html, /viewport-fit=cover/);
    assert.match(html, /href="mobile\.css"/);
    assert.match(html, /src="mobile-controls\.js"/);
    const controls = read('mobile-controls.js');
    for (const id of ['mobile-stick', 'mobile-interact', 'mobile-pause', 'mobile-fullscreen']) {
        assert.match(controls, new RegExp(id));
    }
    assert.match(controls, /pointerdown/);
    assert.match(controls, /aimAtPointer/);
    assert.match(controls, /pointerType !== 'touch'/);
    assert.match(controls, /pointercancel/);
    assert.match(controls, /setFlashlight\(true\)/);
    assert.match(controls, /mobileFacingActive/);
    assert.match(read('mobile.css'), /orientation:portrait/);
    assert.match(read('mobile.css'), /content:\s*[\"']ПОВЕРНИТЕ ЭКРАН/);
    assert.match(read('mobile.css'), /\.game-wrapper\s*\{\s*display:\s*none\s*!important;\s*\}/);
    assert.match(read('mobile.css'), /orientation:landscape/);
    const menuCss = read('MainMenu_style.css');
    assert.match(menuCss, /max-width: 700px/);
    assert.match(menuCss, /max-width: 700px\) and \(orientation: landscape\)/);
    const menu = read('mainMenu.html');
    assert.match(menu, /<a class="start-button" href="\.\/game\.html" id="start-game">/);
    assert.match(menu, /НАЧАТЬ ИГРУ/);
    assert.match(menu, /portrait-rotate/);
    assert.match(read('MainMenu_style.css'), /\.ceiling-lamp/);
    assert.match(menu, /ПОВЕРНИТЕ ЭКРАН[\s\S]*ГОРИЗОНТАЛЬНО/);
    assert.match(read('game-logic.js'), /addEventListener\('pointerdown', startHandler/);
});

test('ghost sprite sheets are present and rendered as animated 8-frame strips', () => {
    for (const asset of [
        'Sprites/Ghosts/observer.png',
        'Sprites/Ghosts/wanderer.png',
        'Sprites/Ghosts/reaper.png'
    ]) assert.ok(exists(asset), `Missing ghost sprite sheet: ${asset}`);

    const logic = read('game-logic.js');
    assert.match(logic, /const frameCount = 8/);
    assert.match(logic, /frameIndex \* frameWidth, 0, frameWidth, sprite\.naturalHeight/);
    assert.match(logic, /ghostSprites\.OBSERVER\.src/);
    assert.match(logic, /ghostSprites\.WANDERER\.src/);
    assert.match(logic, /ghostSprites\.REAPER\.src/);
});


test('the final drawGhosts override in game-fx uses animated ghost sprites', () => {
    const fx = read('game-fx.js');
    const start = fx.lastIndexOf('function drawGhosts()');
    assert.notEqual(start, -1, 'game-fx.js must define the final drawGhosts function');
    const draw = fx.slice(start, fx.indexOf('\nfunction ', start + 1) === -1 ? fx.length : fx.indexOf('\nfunction ', start + 1));
    assert.match(draw, /ghostSprites\[g\.type\]/);
    assert.match(draw, /const frameCount = 8/);
    assert.match(draw, /ctx\.drawImage\(/);
});
