const AudioManager = {
    // Все звуковые эффекты
    sounds: {},
    activeEffects: new Set(),
    
    // Настройки
    enabled: true,
    volume: 0.7,
    musicVolume: 0.3,

    isLowSanityPlaying: false,     // <-- ЭТА ПЕРЕМЕННАЯ БЫЛА ПОТЕРЯНА
    lowSanityInterval: null,       // <-- И ЭТА ТОЖЕ
    
    // Инициализация звуков
    init: function() {
        console.log('🎵 Загрузка звуков...');
        
        // Звуки для призраков
        this.loadSound('ghost-attack_observer', 'Sounds/ghost-attack_observer.mp3');
        this.loadSound('ghost-attack_warderer', 'Sounds/ghost-attack_warderer.mp3');
        this.loadSound('ghost-attack_reaper', 'Sounds/ghost-attack_reaper.mp3');
        this.loadSound('ghost-death', 'Sounds/ghost-death.mp3');
        
        // Звуки для фонарика
        this.loadSound('flashlight_On', 'Sounds/flashlight_On.mp3');
        this.loadSound('flashlight_Off', 'Sounds/flashlight-Off.mp3');
        this.loadSound('flashlight-overheat', 'Sounds/flashlight-overheat.mp3');
        this.loadSound('flashlight_shake', 'Sounds/flashlight-shake.mp3');
        
        // Звуки для игрока
        this.loadSound('sanity_low', 'Sounds/sanity-low.mp3');
        
        // Звуки окружения
        this.loadSound('ambient', 'Sounds/ambient.mp3', true);
        this.loadSound('bloodwave', 'Sounds/bloodwave.mp3');
        
        // Звуки для пролога
        this.loadSound('sms', 'Sounds/sms.mp3');
        this.loadSound('energy_Off', 'Sounds/energy_Off.mp3');
        this.loadSound('TV_active', 'Sounds/TV_active.mp3');
        
        console.log('✅ Звуки загружены');
    },
    
    // Загрузка одного звука
    loadSound: function(name, path, loop = false) {
        this.sounds[name] = {
            audio: new Audio(path),
            loaded: false,
            loop: loop
        };
        
        this.sounds[name].audio.addEventListener('canplaythrough', () => {
            this.sounds[name].loaded = true;
            console.log(`✅ Звук загружен: ${name}`);
        });
        
        this.sounds[name].audio.addEventListener('error', () => {
            console.warn(`⚠️ Не удалось загрузить звук: ${name} (${path})`);
        });
        
        this.sounds[name].audio.loop = loop;
        this.sounds[name].audio.volume = this.volume;
    },
    
    // Воспроизвести звук
    play: function(name, volume = 1.0) {
        if (!this.enabled) return;
        
        const sound = this.sounds[name];
        if (!sound) {
            console.warn(`⚠️ Звук не найден: ${name}`);
            return;
        }
        
        if (!sound.loaded) {
            console.warn(`⚠️ Звук еще не загружен: ${name}`);
            return;
        }
        
        try {
            const instance = sound.loop ? sound.audio : sound.audio.cloneNode();
            instance.volume = this.volume * volume;
            if (instance !== sound.audio) {
                this.activeEffects.add(instance);
                instance.addEventListener('ended', () => this.activeEffects.delete(instance), { once: true });
            }
            instance.play().catch(() => {
                if (instance !== sound.audio) this.activeEffects.delete(instance);
            });
        } catch (e) {
            console.warn(`⚠️ Ошибка воспроизведения ${name}:`, e);
        }
    },
    
    // Остановить все звуки
    stopAll: function() {
        for (let name in this.sounds) {
            const sound = this.sounds[name];
            sound.audio.pause();
            sound.audio.currentTime = 0;
        }
        for (const effect of this.activeEffects) {
            effect.pause();
            effect.currentTime = 0;
        }
        this.activeEffects.clear();
        // Останавливаем и звук низкого рассудка
        this.stopLowSanityLoop();
    },
    
    // Включить/выключить звук
    toggle: function() {
        this.enabled = !this.enabled;
        console.log(`🔊 Звук ${this.enabled ? 'включен' : 'выключен'}`);
        return this.enabled;
    },
    
    // Изменить громкость
    setVolume: function(vol) {
        this.volume = Math.max(0, Math.min(1, vol));
        for (let name in this.sounds) {
            this.sounds[name].audio.volume = this.volume;
        }
        for (const effect of this.activeEffects) effect.volume = this.volume;
        console.log(`🔊 Громкость: ${Math.round(this.volume * 100)}%`);
    },

    // ========== МЕТОДЫ ДЛЯ НИЗКОГО РАССУДКА ==========
    
    startLowSanityLoop: function() {
        if (this.isLowSanityPlaying) return;
        
        console.log('💓 Запуск звука низкого рассудка');
        this.isLowSanityPlaying = true;
        
        // Проигрываем сразу
        this.play('sanity_low');
        
        // Запускаем интервал
        this.lowSanityInterval = setInterval(() => {
            if (this.enabled && this.isLowSanityPlaying) {
                this.play('sanity_low');
            }
        }, 3000);
    },
    
    stopLowSanityLoop: function() {
        if (!this.isLowSanityPlaying) return;
        
        console.log('💓 Остановка звука низкого рассудка');
        this.isLowSanityPlaying = false;
        
        if (this.lowSanityInterval) {
            clearInterval(this.lowSanityInterval);
            this.lowSanityInterval = null;
        }
    },
    
    // Обновление состояния по рассудку
    updateLowSanity: function(currentSanity) {
        if (currentSanity < 40 && !this.isLowSanityPlaying) {
            this.startLowSanityLoop();
        }
        else if (currentSanity >= 40 && this.isLowSanityPlaying) {
            this.stopLowSanityLoop();
        }
    }
};

// ========== ГЛОБАЛЬНЫЕ ФУНКЦИИ ДЛЯ УДОБСТВА ==========

// Звуки призраков
function playGhostAttack(ghostType) {
    switch(ghostType) {
        case 'OBSERVER':
            AudioManager.play('ghost-attack_observer', 0.8);
            break;
        case 'WANDERER':
            AudioManager.play('ghost-attack_warderer', 0.8);
            break;
        case 'REAPER':
            AudioManager.play('ghost-attack_reaper', 0.8);
            break;
    }
}

function playGhostDeath() {
    AudioManager.play('ghost-death');
}

// Звуки фонарика
function playFlashlightToggle(on) {
    AudioManager.play(on ? 'flashlight_On' : 'flashlight_Off', 0.5);
}

function playFlashlightOverheat() {
    AudioManager.play('flashlight-overheat');
}

function playFlashlightShake() {
    AudioManager.play('flashlight_shake');
}

// Звуки игрока
function playSanityLow() {
    // Эту функцию лучше не использовать напрямую,
    // используй updateLowSanitySound()
    AudioManager.play('sanity_low');
}

// Звуки окружения
function playBloodWave() {
    AudioManager.play('bloodwave', 1.2);
}

// Звуки пролога
function playSMS() {
    AudioManager.play('sms');
}

function playLightsOut() {
    AudioManager.play('energy_Off');
    // setTimeout(() => AudioManager.play('TV_active'), 1000);
}

// Запуск фоновой музыки
function startAmbient() {
    AudioManager.play('ambient');
}

function startTV() {
    console.log('📺 Попытка включить ТВ');
    
    // Проверяем, загружен ли звук
    if (AudioManager.sounds.TV_active && AudioManager.sounds.TV_active.loaded) {
        AudioManager.play('TV_active');
        console.log('📺 ТВ звук воспроизводится');
    } else {
        console.log('📺 ТВ звук еще не загружен, пробуем позже');
        // Пробуем еще раз через 500мс
        setTimeout(() => {
            if (AudioManager.sounds.TV_active && AudioManager.sounds.TV_active.loaded) {
                AudioManager.play('TV_active');
                console.log('📺 ТВ звук воспроизведен с задержкой');
            } else {
                console.log('📺 ТВ звук так и не загрузился');
            }
        }, 500);
    }
}

function stopTV() {
    if(AudioManager.sounds.TV_active) {
        AudioManager.sounds.TV_active.audio.pause();
    }
}

// Остановка фоновой музыки
function stopAmbient() {
    if (AudioManager.sounds.ambient) {
        AudioManager.sounds.ambient.audio.pause();
    }
}

// ========== ФУНКЦИИ ДЛЯ НИЗКОГО РАССУДКА ==========
function updateLowSanitySound(sanity) {
    AudioManager.updateLowSanity(sanity);
}

function stopLowSanitySound() {
    AudioManager.stopLowSanityLoop();
}

// Инициализация
AudioManager.init();