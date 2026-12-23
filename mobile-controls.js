/* Mobile controls for Guests. Keeps the original keyboard/mouse controls intact. */
(() => {
    const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    if (!isTouchDevice()) return;
    document.documentElement.classList.add('is-touch-device');

    const styleId = 'mobile-controls-style';
    if (document.getElementById(styleId)) return;

    const root = document.createElement('div');
    root.id = 'mobile-controls';
    root.setAttribute('aria-label', 'Сенсорное управление');
    root.innerHTML = `
      <div class="mobile-left">
        <div class="mobile-stick" id="mobile-stick" aria-label="Джойстик движения">
          <div class="mobile-stick-ring"></div>
          <div class="mobile-stick-knob" id="mobile-stick-knob"></div>
        </div>
      </div>
      <button class="mobile-fullscreen" id="mobile-fullscreen" type="button" aria-label="Полноэкранный режим" title="Полноэкранный режим">⛶</button>
      <div class="mobile-right">
        <button class="mobile-action mobile-flashlight" id="mobile-flashlight" type="button" aria-label="Удерживайте, чтобы включить фонарик">ФОНАРЬ</button>
        <button class="mobile-action mobile-interact" id="mobile-interact" type="button">ДЕЙСТВИЕ</button>
        <button class="mobile-action mobile-sprint" id="mobile-sprint" type="button">БЕГ</button>
        <button class="mobile-action mobile-pause" id="mobile-pause" type="button" aria-label="Пауза">Ⅱ</button>
      </div>
      <div class="mobile-rotate-hint" id="mobile-rotate-hint">Для лучшего обзора поверните телефон горизонтально</div>
    `;
    document.body.appendChild(root);

    const stick = root.querySelector('#mobile-stick');
    const knob = root.querySelector('#mobile-stick-knob');
    const flashlightButton = root.querySelector('#mobile-flashlight');
    const sprintButton = root.querySelector('#mobile-sprint');
    const interactButton = root.querySelector('#mobile-interact');
    const pauseButton = root.querySelector('#mobile-pause');
    const fullscreenButton = root.querySelector('#mobile-fullscreen');

    let stickPointer = null;
    let axisX = 0;
    let axisY = 0;
    let sprintPointer = null;
    let flashlightPointer = null;
    let aimPointer = null;
    const canvas = document.getElementById('gameCanvas');

    const aimAtPointer = (event) => {
        if (!canvas || typeof player === 'undefined') return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        mouseX = (event.clientX - rect.left) * scaleX - camera.x;
        mouseY = (event.clientY - rect.top) * scaleY - camera.y;
    };
    if (canvas) {
        canvas.addEventListener('pointerdown', event => {
            if (event.pointerType !== 'touch') return;
            aimPointer = event.pointerId;
            try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
            aimAtPointer(event);
        });
        canvas.addEventListener('pointermove', event => {
            if (aimPointer === event.pointerId) aimAtPointer(event);
        });
        const releaseAim = event => {
            if (aimPointer !== event.pointerId) return;
            aimPointer = null;
            try {
                if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
            } catch (_) {}
        };
        canvas.addEventListener('pointerup', releaseAim);
        canvas.addEventListener('pointercancel', releaseAim);
    }

    const setKey = (key, value) => {
        if (typeof keys !== 'undefined') keys[key] = value;
    };

    const emitKey = (key) => {
        const code = key === 'e' ? 'KeyE' : key === 'Escape' ? 'Escape' : key === ' ' ? 'Space' : '';
        window.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true }));
        window.dispatchEvent(new KeyboardEvent('keyup', { key, code, bubbles: true, cancelable: true }));
    };

    const updateAim = () => {
        if (aimPointer !== null) return;
        if (typeof player === 'undefined' || typeof mouseX === 'undefined') return;
        let x = axisX;
        let y = axisY;
        if (Math.hypot(x, y) < 0.18) {
            const rect = stick.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            x = (window.innerWidth * 0.72 - cx) / Math.max(1, window.innerWidth * 0.28);
            y = (window.innerHeight * 0.5 - cy) / Math.max(1, window.innerHeight * 0.5);
            const length = Math.hypot(x, y) || 1;
            x /= length;
            y /= length;
        }
        mouseX = player.x + x * 320;
        mouseY = player.y + y * 320;
    };

    const applyMovement = () => {
        setKey('a', axisX < -0.22);
        setKey('d', axisX > 0.22);
        setKey('w', axisY < -0.22);
        setKey('s', axisY > 0.22);
        updateAim();
        requestAnimationFrame(applyMovement);
    };
    requestAnimationFrame(applyMovement);

    const moveStick = (event) => {
        const rect = stick.getBoundingClientRect();
        const radius = Math.min(rect.width, rect.height) * 0.34;
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const distance = Math.hypot(dx, dy);
        const scale = distance > radius ? radius / distance : 1;
        const px = dx * scale;
        const py = dy * scale;
        axisX = px / radius;
        axisY = py / radius;
        knob.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px))`;
    };

    const releaseStick = (event) => {
        if (stickPointer !== event.pointerId) return;
        stickPointer = null;
        axisX = axisY = 0;
        knob.style.transform = 'translate(-50%, -50%)';
        ['w', 'a', 's', 'd'].forEach(key => setKey(key, false));
    };

    stick.addEventListener('pointerdown', event => {
        if (stickPointer !== null) return;
        stickPointer = event.pointerId;
        stick.setPointerCapture(event.pointerId);
        moveStick(event);
    });
    stick.addEventListener('pointermove', event => {
        if (stickPointer === event.pointerId) moveStick(event);
    });
    stick.addEventListener('pointerup', releaseStick);
    stick.addEventListener('pointercancel', releaseStick);
    stick.addEventListener('lostpointercapture', releaseStick);

    sprintButton.addEventListener('pointerdown', event => {
        sprintPointer = event.pointerId;
        sprintButton.setPointerCapture(event.pointerId);
        setKey('shift', true);
        sprintButton.classList.add('is-active');
    });
    const releaseSprint = event => {
        if (sprintPointer !== event.pointerId) return;
        sprintPointer = null;
        setKey('shift', false);
        sprintButton.classList.remove('is-active');
    };
    sprintButton.addEventListener('pointerup', releaseSprint);
    sprintButton.addEventListener('pointercancel', releaseSprint);
    sprintButton.addEventListener('lostpointercapture', releaseSprint);

    flashlightButton.addEventListener('pointerdown', event => {
        event.preventDefault();
        flashlightPointer = event.pointerId;
        flashlightButton.setPointerCapture(event.pointerId);
        if (typeof gameStarted !== 'undefined' && gameStarted &&
            !prologueActive && !flashlightOverheated && !flashlightOn) {
            flashlightOn = true;
            if (typeof playFlashlightToggle === 'function') playFlashlightToggle(true);
            if (typeof updateFlashlightUI === 'function') updateFlashlightUI();
        }
        flashlightButton.classList.add('is-active');
    });
    const releaseFlashlight = event => {
        if (flashlightPointer !== event.pointerId) return;
        flashlightPointer = null;
        if (typeof gameStarted !== 'undefined' && gameStarted &&
            !flashlightOverheated && flashlightOn) {
            flashlightOn = false;
            if (typeof playFlashlightToggle === 'function') playFlashlightToggle(false);
            if (typeof updateFlashlightUI === 'function') updateFlashlightUI();
        }
        flashlightButton.classList.remove('is-active');
    };
    flashlightButton.addEventListener('pointerup', releaseFlashlight);
    flashlightButton.addEventListener('pointercancel', releaseFlashlight);
    flashlightButton.addEventListener('lostpointercapture', releaseFlashlight);

    interactButton.addEventListener('click', () => {
        if (typeof prologueActive !== 'undefined' && prologueActive &&
            prologueStage === 'message') {
            emitKey(' ');
        } else {
            emitKey('e');
        }
    });
    pauseButton.addEventListener('click', () => emitKey('Escape'));

    // Android and iPad can enter element fullscreen. iPhone Safari currently
    // does not expose Fullscreen API for ordinary page elements; explain the
    // supported standalone-mode workaround instead of silently doing nothing.
    fullscreenButton.addEventListener('click', async () => {
        const target = document.documentElement;
        const request = target.requestFullscreen || target.webkitRequestFullscreen;
        if (request) {
            try {
                await request.call(target);
                if (screen.orientation && screen.orientation.lock) {
                    try { await screen.orientation.lock('landscape'); } catch (_) {}
                }
                fullscreenButton.classList.add('is-active');
                return;
            } catch (error) {
                console.warn('Fullscreen request was rejected:', error);
            }
        }
        let notice = document.getElementById('mobile-fullscreen-notice');
        if (!notice) {
            notice = document.createElement('div');
            notice.id = 'mobile-fullscreen-notice';
            notice.setAttribute('role', 'status');
            notice.textContent = 'На iPhone откройте «Поделиться» в Safari → «На экран Домой», затем запускайте игру с новой иконки. Так игра откроется без панели браузера.';
            document.body.appendChild(notice);
            window.setTimeout(() => notice && notice.remove(), 6500);
        }
    });
    document.addEventListener('fullscreenchange', () => {
        fullscreenButton.classList.toggle('is-active', Boolean(document.fullscreenElement));
    });

    window.addEventListener('blur', () => {
        axisX = axisY = 0;
        ['w', 'a', 's', 'd', 'shift'].forEach(key => setKey(key, false));
        if (flashlightPointer !== null) {
            flashlightPointer = null;
            if (typeof flashlightOn !== 'undefined' && flashlightOn) {
                flashlightOn = false;
                if (typeof updateFlashlightUI === 'function') updateFlashlightUI();
            }
        }
        sprintPointer = null;
        flashlightButton.classList.remove('is-active');
        sprintButton.classList.remove('is-active');
        knob.style.transform = 'translate(-50%, -50%)';
    });

    document.addEventListener('contextmenu', event => {
        if (root.contains(event.target)) event.preventDefault();
    });
})();
