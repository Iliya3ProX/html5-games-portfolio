'use strict';

// ========================
// ЛОКАЛИЗАЦИЯ (RU / EN)
// ========================

const I18N = {
    ru: {
        title: '67 — Неоновый кликер',
        adBadge: 'Реклама',
        boostPrefix: '+',
        clickUnit: '/ клик',
        ppsUnit: '/ сек',
        superBoss: 'СУПЕР БОСС — 50M',
        infinity: 'БЕСКОНЕЧНОСТЬ',
        loseTitle: 'ВРЕМЯ ВЫШЛО!',
        loseText: 'Босс выжил! 50M сгорели!',
        winTitle: 'БОСС ПОВЕРЖЕН!',
        winText: 'Режим бесконечности открыт!',
        ok: 'ОК',
        adWarning: (sec) => `Реклама через ${sec}...`
    },
    en: {
        title: '67 — Neon Clicker',
        adBadge: 'Ad',
        boostPrefix: '+',
        clickUnit: '/ click',
        ppsUnit: '/ sec',
        superBoss: 'SUPER BOSS — 50M',
        infinity: 'INFINITY',
        loseTitle: "TIME'S UP!",
        loseText: 'The boss survived! 50M lost!',
        winTitle: 'BOSS DEFEATED!',
        winText: 'Infinity mode unlocked!',
        ok: 'OK',
        adWarning: (sec) => `Ad in ${sec}...`
    }
};

let currentLang = 'ru';

function resolveLang(rawLang) {
    const code = String(rawLang || '').toLowerCase().slice(0, 2);
    const ruGroup = ['ru', 'be', 'kk', 'uk', 'uz'];
    return ruGroup.includes(code) ? 'ru' : 'en';
}

function t(key) {
    const dict = I18N[currentLang] || I18N.en;
    return dict[key];
}

function applyLanguage(rawLang) {
    currentLang = resolveLang(rawLang);
    document.documentElement.lang = currentLang;
    document.title = t('title');

    document.getElementById('boost-ad-label').textContent = t('adBadge');
    document.getElementById('lose-modal-title').textContent = t('loseTitle');
    document.getElementById('lose-modal-text').textContent = t('loseText');
    document.getElementById('lose-modal-btn').textContent = t('ok');
    document.getElementById('win-modal-title').textContent = t('winTitle');
    document.getElementById('win-modal-text').textContent = t('winText');
    document.getElementById('win-modal-btn').textContent = t('ok');

    if (state.ultimate) {
        ultimateBtn.textContent = t('infinity');
    } else {
        ultimateBtn.textContent = t('superBoss');
    }

    renderShop();
    updateUI();
}

// ========================
// ГЛОБАЛЬНОЕ СОСТОЯНИЕ И SDK
// ========================

let ysdk = null;
let yplayer = null;

const SAVE_KEY = 'meme67Save';
const MUTE_KEY = 'meme67Muted';
const BOSS_COST = 50000000;
const INTERSTITIAL_COOLDOWN_MS = 90000;

let state = {
    score: 0,
    pps: 0,
    clickPower: 1,
    upgrades: [
        // Левая колонка (фокус на клики + пассив)
        { id: 'l1', baseCost: 150, cost: 150, count: 0, ppsBonus: 3, clickBonus: 2, costMultiplier: 1.5, side: 'left' },
        { id: 'l2', baseCost: 4000, cost: 4000, count: 0, ppsBonus: 60, clickBonus: 100, costMultiplier: 1.5, side: 'left' },
        { id: 'l3', baseCost: 100000, cost: 100000, count: 0, ppsBonus: 1000, clickBonus: 2000, costMultiplier: 1.5, side: 'left' },
        { id: 'l4', baseCost: 3000000, cost: 3000000, count: 0, ppsBonus: 20000, clickBonus: 40000, costMultiplier: 1.5, side: 'left' },
        // Правая колонка (фокус на пассив + клики)
        { id: 'r1', baseCost: 20, cost: 20, count: 0, ppsBonus: 1, clickBonus: 1, costMultiplier: 1.5, side: 'right' },
        { id: 'r2', baseCost: 800, cost: 800, count: 0, ppsBonus: 20, clickBonus: 10, costMultiplier: 1.5, side: 'right' },
        { id: 'r3', baseCost: 20000, cost: 20000, count: 0, ppsBonus: 300, clickBonus: 200, costMultiplier: 1.5, side: 'right' },
        { id: 'r4', baseCost: 500000, cost: 500000, count: 0, ppsBonus: 15000, clickBonus: 3000, costMultiplier: 1.5, side: 'right' },
        { id: 'r5', baseCost: 15000000, cost: 15000000, count: 0, ppsBonus: 150000, clickBonus: 50000, costMultiplier: 1.5, side: 'right' }
    ],
    ultimate: false
};

// DOM элементы
const scoreDisplay = document.getElementById('score-display');
const clickStatEl = document.getElementById('click-stat');
const ppsStatEl = document.getElementById('pps-stat');
const bossCharacter = document.getElementById('boss-character');
const upgradesLeft = document.getElementById('upgrades-left');
const upgradesRight = document.getElementById('upgrades-right');
const particlesContainer = document.getElementById('particles-container');
const muteBtn = document.getElementById('mute-btn');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const ultimateBtn = document.getElementById('ultimate-btn');
const boostBtn = document.getElementById('boost-btn');
const boostText = document.getElementById('boost-text');
const loseModal = document.getElementById('lose-modal');
const winModal = document.getElementById('win-modal');
const adWarningModal = document.getElementById('ad-warning-modal');
const adWarningText = document.getElementById('ad-warning-text');

// Флаги состояния
let isMuted = false;
let isPausedGame = false;
let isAdOpen = false;
let isAdWarning = false;
let isModalOpen = false;
let isSdkPaused = false;
let isGameplayStarted = false;
let isDirty = false;
let purchaseCount = 0;
let lastInterstitialTime = 0;
let adWarningTimer = null;

let bossBattle = {
    active: false,
    hp: 100,
    maxHp: 100,
    timeLeft: 10.0
};

// ========================
// БЕЗОПАСНОЕ ХРАНИЛИЩЕ
// ========================

function safeStorageGet(key) {
    try {
        return window.localStorage.getItem(key);
    } catch (_) {
        return null;
    }
}

function safeStorageSet(key, value) {
    try {
        window.localStorage.setItem(key, value);
    } catch (_) {
        // Игнорируем в приватном режиме / при запрещённых cookies
    }
}

// ========================
// ЧИСТЫЙ WEB AUDIO (0 КБ, БЕЗ АП)
// ========================

let audioCtx = null;
let clickPitchStep = 0;
let hypeLevel = 0; // 0..100 разгон комбо и психоделики
let faceRotation = 0;
let glitchTimeout = null;

function ensureAudioCtx() {
    if (isMuted || isPausedGame || document.hidden) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
        audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
}

function suspendAudio() {
    if (audioCtx && audioCtx.state === 'running') {
        audioCtx.suspend().catch(() => {});
    }
}

function playTone(freqStart, freqEnd, duration, type, volume) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
    } catch (_) {}
}

function playClickSound(isBossHit) {
    if (isBossHit) {
        playTone(180, 65, 0.09, 'sawtooth', 0.16);
        return;
    }
    clickPitchStep = (clickPitchStep + 1) % 12;
    const baseFreq = 260 + clickPitchStep * 36 + hypeLevel * 2.2;
    playTone(baseFreq, baseFreq * 1.45, 0.065, 'triangle', 0.12);
    // Басовый панч на каждый клик
    playTone(135, 55, 0.055, 'sine', 0.14);
}

function playBuySound() {
    playTone(440, 660, 0.09, 'sine', 0.14);
    setTimeout(() => playTone(660, 880, 0.11, 'sine', 0.12), 65);
}

function playWinSound() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((f, idx) => {
        setTimeout(() => playTone(f, f * 1.02, 0.18, 'triangle', 0.14), idx * 90);
    });
}

function playLoseSound() {
    playTone(300, 120, 0.25, 'sawtooth', 0.12);
}

function updateMuteUI() {
    iconSoundOn.style.display = isMuted ? 'none' : 'block';
    iconSoundOff.style.display = isMuted ? 'block' : 'none';
}

muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    safeStorageSet(MUTE_KEY, isMuted ? '1' : '0');
    updateMuteUI();
    if (isMuted) {
        suspendAudio();
    } else {
        playClickSound(false);
    }
});

// ========================
// ПАУЗА И GAMEPLAY API
// ========================

function syncPauseState() {
    const shouldPause = document.hidden || isAdOpen || isAdWarning || isModalOpen || isSdkPaused;
    isPausedGame = shouldPause;

    if (shouldPause) {
        suspendAudio();
        if (isGameplayStarted && ysdk && ysdk.features && ysdk.features.GameplayAPI) {
            try {
                ysdk.features.GameplayAPI.stop();
            } catch (_) {}
            isGameplayStarted = false;
        }
    } else {
        if (!isGameplayStarted && ysdk && ysdk.features && ysdk.features.GameplayAPI) {
            try {
                ysdk.features.GameplayAPI.start();
            } catch (_) {}
            isGameplayStarted = true;
        }
    }
}

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        saveGame(true);
    }
    syncPauseState();
});

window.addEventListener('blur', () => {
    suspendAudio();
    isSdkPaused = true;
    syncPauseState();
});

window.addEventListener('focus', () => {
    isSdkPaused = false;
    syncPauseState();
});

// ========================
// РЕКЛАМА ЯНДЕКС (п. 4.1–4.7)
// ========================

function StickyAdActivity(show) {
    if (!ysdk || !ysdk.adv) return;
    try {
        ysdk.adv.getBannerAdvStatus().then(({ stickyAdvIsShowing, reason }) => {
            if (stickyAdvIsShowing) {
                if (!show) ysdk.adv.hideBannerAdv();
            } else if (!reason && show) {
                ysdk.adv.showBannerAdv();
            }
        }).catch(() => {});
    } catch (_) {}
}

function showAdNow() {
    if (!ysdk || !ysdk.adv) return;
    if (isAdOpen) return;

    lastInterstitialTime = Date.now();
    try {
        ysdk.adv.showFullscreenAdv({
            callbacks: {
                onOpen: () => {
                    isAdOpen = true;
                    syncPauseState();
                },
                onClose: () => {
                    isAdOpen = false;
                    syncPauseState();
                },
                onError: () => {
                    isAdOpen = false;
                    syncPauseState();
                }
            }
        });
    } catch (_) {
        isAdOpen = false;
        syncPauseState();
    }
}

// 2-секундное предупреждение перед рекламой во время геймплея (п. 4.4)
function showAdWithWarning() {
    if (!ysdk || !ysdk.adv) return;
    if (isAdOpen || isAdWarning || bossBattle.active || isModalOpen) return;
    if (Date.now() - lastInterstitialTime < INTERSTITIAL_COOLDOWN_MS) return;

    isAdWarning = true;
    syncPauseState();

    let sec = 2;
    adWarningText.textContent = t('adWarning')(sec);
    adWarningModal.style.display = 'flex';

    if (adWarningTimer) clearInterval(adWarningTimer);
    adWarningTimer = setInterval(() => {
        sec--;
        if (sec > 0) {
            adWarningText.textContent = t('adWarning')(sec);
        } else {
            clearInterval(adWarningTimer);
            adWarningTimer = null;
            adWarningModal.style.display = 'none';
            isAdWarning = false;
            showAdNow();
        }
    }, 1000);
}

// Кнопка буста за видео (Rewarded Video, п. 4.5)
boostBtn.addEventListener('click', () => {
    if (!ysdk || !ysdk.adv) return;
    if (isAdOpen || isAdWarning || bossBattle.active || isModalOpen) return;

    try {
        ysdk.adv.showRewardedVideo({
            callbacks: {
                onOpen: () => {
                    isAdOpen = true;
                    syncPauseState();
                },
                onRewarded: () => {
                    const reward = Math.max(1000, Math.floor(state.pps * 120), state.clickPower * 100);
                    state.score += reward;
                    isDirty = true;
                    spawnParticle(window.innerWidth / 2, window.innerHeight / 2, reward);
                    updateUI();
                    saveGame(true);
                },
                onClose: () => {
                    isAdOpen = false;
                    syncPauseState();
                },
                onError: () => {
                    isAdOpen = false;
                    syncPauseState();
                }
            }
        });
    } catch (_) {
        isAdOpen = false;
        syncPauseState();
    }
});

// ========================
// СОХРАНЕНИЯ (ОБЛАКО + LOCALSTORAGE)
// ========================

function serializeState() {
    return JSON.stringify({
        score: Math.floor(state.score),
        ultimate: state.ultimate,
        upgrades: state.upgrades.map(u => ({ count: u.count, cost: u.cost })),
        version: 2
    });
}

function saveGame(syncCloud = false) {
    const data = serializeState();
    safeStorageSet(SAVE_KEY, data);

    if (syncCloud && yplayer) {
        try {
            yplayer.setData({ save: data }, true).catch(() => {});
            isDirty = false;
        } catch (_) {}
    }
}

function applyParsedSave(parsed) {
    if (!parsed || !parsed.version || parsed.version < 2) return;

    state.score = Number(parsed.score) || 0;
    state.ultimate = Boolean(parsed.ultimate);
    if (Array.isArray(parsed.upgrades)) {
        state.upgrades.forEach((upg, index) => {
            if (parsed.upgrades[index]) {
                upg.count = Math.max(0, Number(parsed.upgrades[index].count) || 0);
                upg.cost = Math.max(upg.baseCost, Number(parsed.upgrades[index].cost) || upg.baseCost);
            }
        });
    }
}

function loadLocalSave() {
    const saved = safeStorageGet(SAVE_KEY);
    if (saved) {
        try {
            applyParsedSave(JSON.parse(saved));
        } catch (_) {}
    }
}

async function loadCloudSave() {
    if (!yplayer) return;
    try {
        const cloudData = await yplayer.getData();
        if (cloudData && cloudData.save) {
            const parsed = JSON.parse(cloudData.save);
            if ((parsed.score || 0) > state.score || (parsed.ultimate && !state.ultimate)) {
                applyParsedSave(parsed);
                recalculateStats();
                renderShop();
                if (state.ultimate) applyUltimateUI();
                updateUI();
                applyVisualEffects();
            }
        }
    } catch (_) {}
}

// ========================
// БИТВА С БОССОМ
// ========================

ultimateBtn.addEventListener('click', () => {
    if (isPausedGame || bossBattle.active || state.ultimate) return;
    const boughtCount = state.upgrades.filter(u => u.count > 0).length;
    const requirementsMet = boughtCount >= (state.upgrades.length - 2);

    if (state.score >= BOSS_COST && requirementsMet) {
        state.score -= BOSS_COST;
        isDirty = true;
        updateUI();
        saveGame(true);
        startBossBattle();
    }
});

function startBossBattle() {
    bossBattle.active = true;
    bossBattle.hp = bossBattle.maxHp;
    bossBattle.timeLeft = 10.0;

    document.getElementById('boss-battle-ui').style.display = 'block';
    document.getElementById('score-container').style.display = 'none';
    document.getElementById('left-panel').classList.add('hidden-for-finale');
    document.getElementById('right-panel').classList.add('hidden-for-finale');
    ultimateBtn.style.display = 'none';

    updateBossUI();
}

function updateBossUI() {
    const timerEl = document.getElementById('boss-timer');
    timerEl.textContent = Math.max(0, bossBattle.timeLeft).toFixed(1);

    if (bossBattle.timeLeft <= 3.0) {
        timerEl.classList.add('timer-panic');
    } else {
        timerEl.classList.remove('timer-panic');
    }

    const hpBar = document.getElementById('boss-hp-bar');
    const hpText = document.getElementById('boss-hp-text');
    const hpPercent = Math.max(0, (bossBattle.hp / bossBattle.maxHp) * 100);
    hpBar.style.width = hpPercent + '%';
    hpText.textContent = `${Math.max(0, bossBattle.hp)} / ${bossBattle.maxHp}`;
}

function winBossBattle() {
    bossBattle.active = false;
    document.getElementById('boss-battle-ui').style.display = 'none';

    state.ultimate = true;
    state.score += 1000000000000000;
    isDirty = true;
    playWinSound();
    applyUltimateUI();
    saveGame(true);

    isModalOpen = true;
    winModal.style.display = 'flex';
    syncPauseState();
}

function loseBossBattle() {
    bossBattle.active = false;

    document.getElementById('boss-battle-ui').style.display = 'none';
    document.getElementById('score-container').style.display = 'block';
    document.getElementById('left-panel').classList.remove('hidden-for-finale');
    document.getElementById('right-panel').classList.remove('hidden-for-finale');

    playLoseSound();
    updateUI();

    isModalOpen = true;
    loseModal.style.display = 'flex';
    syncPauseState();
}

document.getElementById('lose-modal-btn').addEventListener('click', () => {
    loseModal.style.display = 'none';
    isModalOpen = false;
    syncPauseState();
    showAdNow(); // Логическая пауза после проигрыша
});

document.getElementById('win-modal-btn').addEventListener('click', () => {
    winModal.style.display = 'none';
    isModalOpen = false;
    syncPauseState();
    showAdNow(); // Логическая пауза после победы
});

function applyUltimateUI() {
    document.getElementById('score-container').style.display = 'block';
    ultimateBtn.textContent = t('infinity');
    ultimateBtn.style.background = 'linear-gradient(45deg, #ffd600, #ffab00)';
    ultimateBtn.style.color = '#000000';
    ultimateBtn.style.display = 'block';
    ultimateBtn.classList.remove('disabled');

    document.getElementById('left-panel').classList.remove('hidden-for-finale');
    document.getElementById('right-panel').classList.remove('hidden-for-finale');
    updateUI();
}

// ========================
// ИНИЦИАЛИЗАЦИЯ YANDEX SDK
// ========================

async function initYandexGames() {
    if (typeof YaGames === 'undefined') {
        applyLanguage(navigator.language || 'ru');
        return;
    }

    try {
        ysdk = await YaGames.init();

        // Обязательное автоопределение языка (п. 2.14)
        const sdkLang = ysdk.environment && ysdk.environment.i18n ? ysdk.environment.i18n.lang : 'ru';
        applyLanguage(sdkLang);

        // События паузы и возобновления (п. 1.19.4)
        const onPause = () => {
            isSdkPaused = true;
            syncPauseState();
        };
        const onResume = () => {
            isSdkPaused = false;
            syncPauseState();
        };

        if (typeof ysdk.on === 'function') {
            ysdk.on('game_api_pause', onPause);
            ysdk.on('game_api_resume', onResume);
        } else if (typeof ysdk.onEvent === 'function' && YaGames.EVENTS) {
            ysdk.onEvent(YaGames.EVENTS.GAME_API_PAUSE, onPause);
            ysdk.onEvent(YaGames.EVENTS.GAME_API_RESUME, onResume);
        }

        // Облачные сохранения
        try {
            yplayer = await ysdk.getPlayer({ scopes: false });
            await loadCloudSave();
        } catch (_) {}

        // Game Ready API (п. 1.19.2)
        if (ysdk.features && ysdk.features.LoadingAPI) {
            ysdk.features.LoadingAPI.ready();
        }

        // Gameplay API start (п. 1.19.3)
        syncPauseState();

        // Стики-баннер
        StickyAdActivity(true);
    } catch (_) {
        applyLanguage(navigator.language || 'ru');
    }
}

// ========================
// ФОРМАТИРОВАНИЕ И UI
// ========================

function formatNumber(num) {
    if (num < 10000) return String(Math.floor(num));
    if (num < 10000000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    if (num < 10000000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (num < 10000000000000) return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
    return (num / 1000000000000).toFixed(1).replace(/\.0$/, '') + 'T';
}

function renderShop() {
    upgradesLeft.innerHTML = '';
    upgradesRight.innerHTML = '';

    state.upgrades.forEach(upg => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'upgrade-item';
        item.id = 'btn-' + upg.id;

        if (state.score < upg.cost) {
            item.classList.add('disabled');
        }

        const costEl = document.createElement('span');
        costEl.className = 'upgrade-cost';
        costEl.id = 'cost-' + upg.id;
        costEl.textContent = formatNumber(upg.cost);

        const metaEl = document.createElement('span');
        metaEl.className = 'upgrade-meta';
        metaEl.id = 'meta-' + upg.id;
        const primaryBonus = upg.side === 'left'
            ? `+${formatNumber(upg.clickBonus)} ${t('clickUnit')}`
            : `+${formatNumber(upg.ppsBonus)} ${t('ppsUnit')}`;
        metaEl.textContent = `${primaryBonus} • ×${upg.count}`;

        item.appendChild(costEl);
        item.appendChild(metaEl);

        item.addEventListener('click', () => buyUpgrade(upg.id));

        if (upg.side === 'left') {
            upgradesLeft.appendChild(item);
        } else {
            upgradesRight.appendChild(item);
        }
    });
}

function updateUI() {
    if (bossBattle.active) return;

    scoreDisplay.textContent = formatNumber(state.score);
    clickStatEl.textContent = `+${formatNumber(state.clickPower)} ${t('clickUnit')}`;
    ppsStatEl.textContent = `${formatNumber(state.pps)} ${t('ppsUnit')}`;

    const boostReward = Math.max(1000, Math.floor(state.pps * 120), state.clickPower * 100);
    boostText.textContent = t('boostPrefix') + formatNumber(boostReward);

    state.upgrades.forEach(upg => {
        const item = document.getElementById('btn-' + upg.id);
        if (item) {
            if (state.score >= upg.cost) {
                item.classList.remove('disabled');
            } else {
                item.classList.add('disabled');
            }
        }
    });

    const boughtCount = state.upgrades.filter(u => u.count > 0).length;
    const requirementsMet = boughtCount >= (state.upgrades.length - 2);

    if (requirementsMet || state.ultimate) {
        ultimateBtn.style.display = 'block';
        if (state.score >= BOSS_COST || state.ultimate) {
            ultimateBtn.classList.remove('disabled');
        } else {
            ultimateBtn.classList.add('disabled');
        }
    } else {
        ultimateBtn.classList.add('disabled');
        ultimateBtn.style.display = 'none';
    }
}

function applyVisualEffects() {
    const l2 = state.upgrades.find(u => u.id === 'l2').count > 0;
    const l3 = state.upgrades.find(u => u.id === 'l3').count > 0;
    const l4 = state.upgrades.find(u => u.id === 'l4').count > 0;
    const r1 = state.upgrades.find(u => u.id === 'r1').count > 0;
    const r2 = state.upgrades.find(u => u.id === 'r2').count > 0;
    const r4 = state.upgrades.find(u => u.id === 'r4').count > 0;

    const bossFace = document.getElementById('boss-face');
    const gameArea = document.getElementById('game-area');

    if (l2) bossFace.classList.add('spin');
    if (l3) document.body.classList.add('rainbow-bg');
    if (l4) document.getElementById('app').classList.add('shake');
    if (r1) bossCharacter.classList.add('glow');
    if (r4) gameArea.classList.add('tilt-wobble');

    if (r2 && !document.querySelector('.mini-character')) {
        for (let i = 0; i < 5; i++) {
            const mini = document.createElement('div');
            mini.className = 'mini-character';
            mini.style.left = (10 + Math.random() * 80) + 'vw';
            mini.style.animationDelay = (Math.random() * 8) + 's';
            mini.style.animationDuration = (6 + Math.random() * 8) + 's';
            particlesContainer.appendChild(mini);
        }
    }
}

// ========================
// ПОКУПКИ И ПАРТИКЛЫ
// ========================

function buyUpgrade(upgradeId) {
    if (isPausedGame || bossBattle.active) return;
    const upg = state.upgrades.find(u => u.id === upgradeId);
    if (!upg || state.score < upg.cost) return;

    state.score -= upg.cost;
    upg.count++;
    upg.cost = Math.ceil(upg.cost * upg.costMultiplier);
    isDirty = true;

    recalculateStats();
    playBuySound();

    const costEl = document.getElementById('cost-' + upg.id);
    const metaEl = document.getElementById('meta-' + upg.id);
    if (costEl) costEl.textContent = formatNumber(upg.cost);
    if (metaEl) {
        const primaryBonus = upg.side === 'left'
            ? `+${formatNumber(upg.clickBonus)} ${t('clickUnit')}`
            : `+${formatNumber(upg.ppsBonus)} ${t('ppsUnit')}`;
        metaEl.textContent = `${primaryBonus} • ×${upg.count}`;
    }

    updateUI();
    applyVisualEffects();
    saveGame(true);

    purchaseCount++;
    if (purchaseCount % 6 === 0) {
        showAdWithWarning();
    }
}

function recalculateStats() {
    state.pps = 0;
    state.clickPower = 1;
    state.upgrades.forEach(upg => {
        state.pps += upg.ppsBonus * upg.count;
        state.clickPower += upg.clickBonus * upg.count;
    });
}

const NEON_COLORS = ['#00e5ff', '#ff2e93', '#ffe600', '#00ff88', '#c850ff', '#ff6d00'];

function spawnShockwave(x, y, color) {
    const ring = document.createElement('div');
    ring.className = 'shockwave';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    ring.style.borderColor = color;
    ring.style.boxShadow = `0 0 18px ${color}`;
    particlesContainer.appendChild(ring);

    const anim = ring.animate([
        { transform: 'scale(0.6)', opacity: 0.95 },
        { transform: 'scale(6.2)', opacity: 0 }
    ], {
        duration: 460,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
    });
    anim.onfinish = () => ring.remove();
}

function spawnParticle(x, y, amount, isDamage = false) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.textContent = isDamage ? '-1' : '+' + formatNumber(amount);

    const color = isDamage ? '#ff2222' : NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)];
    particle.style.color = color;
    particle.style.textShadow = `0 0 14px ${color}, 2px 2px 0 #000, -2px -2px 0 #000`;

    const clampedX = Math.max(24, Math.min(window.innerWidth - 80, x + (Math.random() - 0.5) * 70));
    const clampedY = Math.max(40, Math.min(window.innerHeight - 80, y + (Math.random() - 0.5) * 50));

    particle.style.left = clampedX + 'px';
    particle.style.top = clampedY + 'px';
    particlesContainer.appendChild(particle);

    const rot = (Math.random() - 0.5) * 48;
    const endY = isDamage ? 130 : -170;
    const animation = particle.animate([
        { transform: 'translate(0, 0) scale(0.85) rotate(0deg)', opacity: 1 },
        { transform: `translate(${(Math.random() - 0.5) * 110}px, ${endY}px) scale(1.35) rotate(${rot}deg)`, opacity: 0 }
    ], {
        duration: isDamage ? 520 : 720,
        easing: 'cubic-bezier(0.2, 1, 0.3, 1)'
    });

    animation.onfinish = () => particle.remove();
}

// ========================
// КЛИК ПО ИГРОВОМУ ПОЛЮ
// ========================

function triggerPsychedelicPunch(x, y, isDamage) {
    hypeLevel = Math.min(100, hypeLevel + 14);
    const spinSpeed = Math.max(0.45, 3.5 - (hypeLevel / 100) * 3.0);
    bossCharacter.style.setProperty('--spin-speed', spinSpeed.toFixed(2) + 's');

    // Закручиваем и подбрасываем саму эмблему при каждом клике
    faceRotation += 24 + hypeLevel * 0.4;
    const bossFace = document.getElementById('boss-face');
    if (bossFace) {
        bossFace.style.transform = `rotate(${faceRotation}deg) scale(${(1 + hypeLevel * 0.0018).toFixed(3)})`;
    }

    // Ударная волна
    const waveColor = isDamage ? '#ff1744' : NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)];
    spawnShockwave(x, y, waveColor);

    // Глитч-вспышка и микро-толчок
    document.body.classList.add('glitch-hit');
    if (hypeLevel >= 55) {
        document.body.classList.add('trip-mode');
    }
    if (glitchTimeout) clearTimeout(glitchTimeout);
    glitchTimeout = setTimeout(() => {
        document.body.classList.remove('glitch-hit');
    }, 110);
}

function handleGameClick(x, y) {
    if (isPausedGame || isAdOpen || isAdWarning || isModalOpen) return;

    bossCharacter.classList.remove('clicked', 'big-click');
    document.body.classList.remove('invert');
    void bossCharacter.offsetWidth;
    bossCharacter.classList.add('clicked');

    triggerPsychedelicPunch(x, y, bossBattle.active);

    if (bossBattle.active) {
        bossBattle.hp--;
        playClickSound(true);
        updateBossUI();
        spawnParticle(x, y, 1, true);

        if (bossBattle.hp <= 0) {
            winBossBattle();
        }
        return;
    }

    state.score += state.clickPower;
    isDirty = true;
    playClickSound(false);

    const r3 = state.upgrades.find(u => u.id === 'r3').count > 0;
    const r5 = state.upgrades.find(u => u.id === 'r5').count > 0;
    if (r3) bossCharacter.classList.add('big-click');
    if (r5) document.body.classList.add('invert');

    spawnParticle(x, y, state.clickPower, false);
    updateUI();
}

document.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('button') || e.target.closest('.modal-overlay') || e.target.closest('#boss-battle-ui')) {
        return;
    }
    handleGameClick(e.clientX, e.clientY);
});

document.addEventListener('pointerup', () => {
    bossCharacter.classList.remove('clicked', 'big-click');
    document.body.classList.remove('invert');
});

document.addEventListener('pointercancel', () => {
    bossCharacter.classList.remove('clicked', 'big-click');
    document.body.classList.remove('invert');
});

// Поддержка пробела/Enter на десктопе
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
        e.preventDefault();
        const rect = bossCharacter.getBoundingClientRect();
        handleGameClick(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
});

// Запрет контекстного меню и перетаскивания (п. 1.6.1.8)
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('dragstart', (e) => e.preventDefault());

window.addEventListener('beforeunload', () => saveGame(true));

// ========================
// ИГРОВОЙ ЦИКЛ
// ========================

let lastTime = performance.now();
let localSaveTimer = 0;
let cloudSaveTimer = 0;

function gameLoop(currentTime) {
    const rawDelta = (currentTime - lastTime) / 1000;
    const deltaTime = Math.min(Math.max(rawDelta, 0), 0.1); // Защита от скачков после паузы
    lastTime = currentTime;

    if (!isPausedGame) {
        // Плавное затухание комбо-разгона, если игрок перестал кликать
        if (hypeLevel > 0) {
            hypeLevel = Math.max(0, hypeLevel - deltaTime * 28);
            const spinSpeed = Math.max(0.45, 3.5 - (hypeLevel / 100) * 3.0);
            bossCharacter.style.setProperty('--spin-speed', spinSpeed.toFixed(2) + 's');
            if (hypeLevel < 35) {
                document.body.classList.remove('trip-mode');
            }
        }

        if (bossBattle.active) {
            bossBattle.timeLeft -= deltaTime;
            updateBossUI();
            if (bossBattle.timeLeft <= 0) {
                loseBossBattle();
            }
        } else if (state.pps > 0) {
            state.score += state.pps * deltaTime;
            isDirty = true;
            updateUI();
        }
    }

    localSaveTimer += deltaTime;
    if (localSaveTimer >= 3 && isDirty) {
        saveGame(false);
        localSaveTimer = 0;
    }

    cloudSaveTimer += deltaTime;
    if (cloudSaveTimer >= 12 && isDirty) {
        saveGame(true);
        cloudSaveTimer = 0;
    }

    requestAnimationFrame(gameLoop);
}

// ========================
// СТАРТ
// ========================

isMuted = safeStorageGet(MUTE_KEY) === '1';
updateMuteUI();
loadLocalSave();
recalculateStats();
applyLanguage(navigator.language || 'ru');
if (state.ultimate) applyUltimateUI();
applyVisualEffects();
initYandexGames();
requestAnimationFrame(gameLoop);
