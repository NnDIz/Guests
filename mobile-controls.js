/* Mobile controls: left stick movement/facing, canvas touch aims and holds flashlight. */
(() => {
    const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    if (!isTouchDevice()) return;
    document.documentElement.classList.add('is-touch-device');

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
        <button class="mobile-action mobile-interact" id="mobile-interact" type="button">ДЕЙСТВИЕ</button>
        <button class="mobile-action mobile-pause" id="mobile-pause" type="button" aria-label="Пауза">Ⅱ</button>
      </div>
      <div class="mobile-rotate-hint" id="mobile-rotate-hint">Для лучшего обзора поверните телефон горизонтально</div>
    `;
    document.body.appendChild(root);

    const stick = root.querySelector('#mobile-stick');
    const knob = root.querySelector('#mobile-stick-knob');
    const interactButton = root.querySelector('#mobile-interact');
    const pauseButton = root.querySelector('#mobile-pause');
    const fullscreenButton = root.querySelector('#mobile-fullscreen');
    const canvas = document.getElementById('gameCanvas');

    let stickPointer = null;
    let axisX = 0, axisY = 0;
    let aimPointer = null;

    const setKey = (key, value) => {
        if (typeof keys !== 'undefined') keys[key] = value;
    };
    const emitKey = (key) => {
        const code = key === 'e' ? 'KeyE' : key === 'Escape' ? 'Escape' : key === ' ' ? 'Space' : '';
        window.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true }));
        window.dispatchEvent(new KeyboardEvent('keyup', { key, code, bubbles: true, cancelable: true }));
    };

    const aimAtPointer = event => {
        if (!canvas || typeof player === 'undefined') return;
        const rect = canvas.getBoundingClientRect();
        mouseX = (event.clientX - rect.left) * (canvas.width / rect.width) - camera.x;
        mouseY = (event.clientY - rect.top) * (canvas.height / rect.height) - camera.y;
    };

    const setFlashlight = enabled => {
        if (typeof gameStarted === 'undefined' || !gameStarted || prologueActive || flashlightOverheated) return;
        if (flashlightOn === enabled) return;
        flashlightOn = enabled;
        if (typeof playFlashlightToggle === 'function') playFlashlightToggle(enabled);
        if (typeof updateFlashlightUI === 'function') updateFlashlightUI();
    };

    // Touching/dragging the play field aims the beam at that exact point.
    // The beam is on only while the finger is held on the field.
    if (canvas) {
        canvas.addEventListener('pointerdown', event => {
            if (event.pointerType !== 'touch' || aimPointer !== null) return;
            aimPointer = event.pointerId;
            aimAtPointer(event);
            try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
            setFlashlight(true);
        });
        canvas.addEventListener('pointermove', event => {
            if (aimPointer === event.pointerId) aimAtPointer(event);
        });
        const releaseAim = event => {
            if (aimPointer !== event.pointerId) return;
            aimPointer = null;
            setFlashlight(false);
            try { if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId); } catch (_) {}
        };
        canvas.addEventListener('pointerup', releaseAim);
        canvas.addEventListener('pointercancel', releaseAim);
    }

    const moveStick = event => {
        const rect = stick.getBoundingClientRect();
        const radius = Math.min(rect.width, rect.height) * 0.34;
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const distance = Math.hypot(dx, dy);
        const scale = distance > radius ? radius / distance : 1;
        const px = dx * scale, py = dy * scale;
        axisX = px / radius;
        axisY = py / radius;
        knob.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px))`;
    };

    const applyMovement = () => {
        const magnitude = Math.hypot(axisX, axisY);
        const deadZone = 0.16;
        setKey('a', axisX < -deadZone);
        setKey('d', axisX > deadZone);
        setKey('w', axisY < -deadZone);
        setKey('s', axisY > deadZone);

        // Gradual stick pressure: walking below 70%, running above it.
        setKey('shift', magnitude >= 0.70);
        if (magnitude >= deadZone) {
            window.mobileFacingX = axisX;
            window.mobileFacingY = axisY;
            window.mobileFacingActive = true;
        }
        requestAnimationFrame(applyMovement);
    };
    requestAnimationFrame(applyMovement);

    const releaseStick = event => {
        if (stickPointer !== event.pointerId) return;
        stickPointer = null;
        axisX = axisY = 0;
        setKey('w', false); setKey('a', false); setKey('s', false); setKey('d', false); setKey('shift', false);
        knob.style.transform = 'translate(-50%, -50%)';
    };
    stick.addEventListener('pointerdown', event => {
        if (stickPointer !== null) return;
        stickPointer = event.pointerId;
        stick.setPointerCapture(event.pointerId);
        moveStick(event);
    });
    stick.addEventListener('pointermove', event => { if (stickPointer === event.pointerId) moveStick(event); });
    stick.addEventListener('pointerup', releaseStick);
    stick.addEventListener('pointercancel', releaseStick);
    stick.addEventListener('lostpointercapture', releaseStick);

    interactButton.addEventListener('click', () => {
        if (typeof prologueActive !== 'undefined' && prologueActive && prologueStage === 'message') emitKey(' ');
        else emitKey('e');
    });
    pauseButton.addEventListener('click', () => emitKey('Escape'));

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
            } catch (error) { console.warn('Fullscreen request was rejected:', error); }
        }
        let notice = document.getElementById('mobile-fullscreen-notice');
        if (!notice) {
            notice = document.createElement('div');
            notice.id = 'mobile-fullscreen-notice';
            notice.setAttribute('role', 'status');
            notice.textContent = 'На iPhone откройте «Поделиться» в Safari → «На экран Домой», затем запускайте игру с новой иконки.';
            document.body.appendChild(notice);
            window.setTimeout(() => notice.remove(), 6500);
        }
    });
    document.addEventListener('fullscreenchange', () => fullscreenButton.classList.toggle('is-active', Boolean(document.fullscreenElement)));

    window.addEventListener('blur', () => {
        axisX = axisY = 0;
        ['w', 'a', 's', 'd', 'shift'].forEach(key => setKey(key, false));
        setFlashlight(false);
        aimPointer = null;
        stickPointer = null;
        knob.style.transform = 'translate(-50%, -50%)';
    });
    document.addEventListener('contextmenu', event => { if (root.contains(event.target)) event.preventDefault(); });
})();
