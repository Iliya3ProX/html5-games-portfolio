(() => {
  'use strict';

  // ===== 1. PREVENT DEFAULT BROWSER GESTURES =====
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dragstart', (e) => e.preventDefault());

  // ===== 2. LOCALIZATION (100% RU / EN) =====
  const I18N = {
    ru: {
      pageTitle: 'Неон-Выживач — Арена Выживания',
      genreBadge: 'АРЕНА ВЫЖИВАНИЯ',
      title: 'НЕОН-ВЫЖИВАЧ',
      subtitle: 'Уничтожай волны врагов, собирай кристаллы и прокачивай оружие',
      bestTimeLabel: 'Рекорд:',
      bestKillsLabel: 'Враги:',
      play: 'ИГРАТЬ',
      upgrades: 'УЛУЧШЕНИЯ',
      controlsHint: 'WASD / Стрелки или касание экрана • Автострельба',
      soundOn: 'Звук: ВКЛ',
      soundOff: 'Звук: ВЫКЛ',
      shopTitle: 'ПОСТОЯННЫЕ УЛУЧШЕНИЯ',
      shopSub: 'Усиления сохраняются между забегами',
      back: 'НАЗАД',
      chooseUpgrade: 'ВЫБЕРИ УЛУЧШЕНИЕ',
      paused: 'ПАУЗА',
      resume: 'ПРОДОЛЖИТЬ',
      exitToMenu: 'В МЕНЮ',
      gameOver: 'ИГРА ОКОНЧЕНА',
      timeLabel: 'Время',
      killsLabel: 'Убито',
      goldLabel: 'Золото',
      levelLabel: 'Уровень',
      goldEarnedLabel: 'Золото',
      adBadge: 'Реклама',
      reviveBtn: 'Воскреснуть (100% HP)',
      x2GoldBtn: 'x2 Золото',
      x2GoldClaimed: 'x2 Золото получено!',
      restart: 'ЗАНОВО',
      wave: 'ВОЛНА',
      lvlShort: 'УР.',
      levelFull: 'УРОВЕНЬ',
      max: 'МАКС',
      newTag: 'НОВОЕ',
      bossWarning: 'МИНИ-БОСС ПОЯВИЛСЯ!',
      bossDefeated: 'БОСС УНИЧТОЖЕН! +ЗОЛОТО',
      revivedToast: 'ВОСКРЕШЕНИЕ! 100% HP',
      notEnoughGold: 'Недостаточно золота',
      adUnavailable: 'Реклама временно недоступна',
      bossNames: ['МЕГА-ЯДРО', 'ГИПЕР-ПРИЗМА', 'НЕОН-ТИТАН', 'ОМЕГА-КУБ'],
      meta: {
        hp: { name: 'Базовое HP', desc: '+20 к макс. здоровью за уровень' },
        damage: { name: 'Урон оружия', desc: '+12% к урону всего оружия' },
        speed: { name: 'Скорость', desc: '+6% к скорости передвижения' },
        gold: { name: 'Добыча золота', desc: '+20% к получаемому золоту' }
      },
      upg: {
        blaster: { name: 'Веерный Бластер', desc: 'Автострельба веером плазменных зарядов по ближайшим врагам' },
        blades: { name: 'Орбитальные Клинки', desc: 'Вращающиеся энергетические диски кромсают врагов вокруг тебя' },
        lightning: { name: 'Цепная Молния', desc: 'Разряд бьёт врага и перескакивает по цепи на соседние цели' },
        nova: { name: 'Нова-Импульс', desc: 'Мощная неоновая волна вокруг героя наносит урон и отталкивает' },
        magnet: { name: 'Магнит', desc: 'Увеличивает радиус притяжения кристаллов опыта и золота' },
        speed: { name: 'Ускоритель', desc: '+12% к скорости движения для манёвров среди орд' },
        maxhp: { name: 'Броня Ядра', desc: '+25 макс. HP и мгновенное лечение на 35 HP' },
        overdrive: { name: 'Неон-Перегрузка', desc: '+15% урона ко всему оружию на этот забег' },
        goldpack: { name: 'Золотой Кэш', desc: 'Мгновенно получить +60 золотых монет' },
        repair: { name: 'Ремкомплект', desc: 'Восстановить 50% здоровья' }
      }
    },
    en: {
      pageTitle: 'Neon Survivors — Arena Survival',
      genreBadge: 'ARENA SURVIVAL',
      title: 'NEON SURVIVORS',
      subtitle: 'Blast through geometric waves, collect XP gems, and evolve weapons',
      bestTimeLabel: 'Best:',
      bestKillsLabel: 'Kills:',
      play: 'PLAY',
      upgrades: 'UPGRADES',
      controlsHint: 'WASD / Arrows or touch & drag • Auto-fire enabled',
      soundOn: 'Sound: ON',
      soundOff: 'Sound: OFF',
      shopTitle: 'META UPGRADES',
      shopSub: 'Permanent boosts saved between runs',
      back: 'BACK',
      chooseUpgrade: 'CHOOSE AN UPGRADE',
      paused: 'PAUSED',
      resume: 'RESUME',
      exitToMenu: 'MAIN MENU',
      gameOver: 'GAME OVER',
      timeLabel: 'Time',
      killsLabel: 'Kills',
      goldLabel: 'Gold',
      levelLabel: 'Level',
      goldEarnedLabel: 'Gold',
      adBadge: 'Ad',
      reviveBtn: 'Revive (100% HP)',
      x2GoldBtn: 'x2 Gold',
      x2GoldClaimed: 'x2 Gold Claimed!',
      restart: 'PLAY AGAIN',
      wave: 'WAVE',
      lvlShort: 'LV',
      levelFull: 'LEVEL',
      max: 'MAX',
      newTag: 'NEW',
      bossWarning: 'MINI-BOSS INCOMING!',
      bossDefeated: 'BOSS DEFEATED! +GOLD',
      revivedToast: 'REVIVED! FULL HP',
      notEnoughGold: 'Not enough gold',
      adUnavailable: 'Ad temporarily unavailable',
      bossNames: ['MEGA CORE', 'HYPER PRISM', 'NEON TITAN', 'OMEGA CUBE'],
      meta: {
        hp: { name: 'Base HP', desc: '+20 Max HP per level' },
        damage: { name: 'Weapon Damage', desc: '+12% all weapon damage' },
        speed: { name: 'Move Speed', desc: '+6% movement speed' },
        gold: { name: 'Gold Gain', desc: '+20% gold earned per run' }
      },
      upg: {
        blaster: { name: 'Spread Blaster', desc: 'Auto-fires a fan of neon plasma bolts at the nearest enemy' },
        blades: { name: 'Orbiting Blades', desc: 'Spinning energy saws orbit around you and shred foes' },
        lightning: { name: 'Chain Lightning', desc: 'Strikes a target and arcs electric bolts across nearby enemies' },
        nova: { name: 'Nova Pulse', desc: 'Emits an expanding shockwave dealing AoE damage & knockback' },
        magnet: { name: 'Magnet', desc: 'Expands pickup range for XP gems and gold coins' },
        speed: { name: 'Thruster Speed', desc: '+12% movement speed to dodge dense enemy swarms' },
        maxhp: { name: 'Core Armor', desc: '+25 Max HP and immediately restores 35 HP' },
        overdrive: { name: 'Neon Overdrive', desc: '+15% damage to all weapons for this run' },
        goldpack: { name: 'Gold Cache', desc: 'Instantly gain +60 gold coins' },
        repair: { name: 'Core Repair', desc: 'Restore 50% of your Max HP' }
      }
    }
  };

  let currentLang = 'en';
  const RU_LANGS = new Set(['ru', 'be', 'kk', 'uk', 'uz']);

  function detectLang(raw) {
    const code = String(raw || navigator.language || 'en').slice(0, 2).toLowerCase();
    return RU_LANGS.has(code) ? 'ru' : 'en';
  }

  function t(key) {
    return I18N[currentLang][key] || I18N.en[key] || key;
  }

  function applyLocalization() {
    document.documentElement.lang = currentLang;
    document.title = t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k === 'soundOn' || k === 'soundOff') {
        el.textContent = audio.muted ? t('soundOff') : t('soundOn');
      } else if (I18N[currentLang][k] !== undefined) {
        el.textContent = I18N[currentLang][k];
      }
    });
  }

  // ===== 3. PROCEDURAL WEB AUDIO API ENGINE =====
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.xpPitchStep = 0;
      this.lastXpTime = 0;
      this.lastHitSound = 0;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended' && !this.muted && !sdkState.adOpen) {
        this.ctx.resume().catch(() => {});
      }
    }

    suspend() {
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }

    resume() {
      if (this.ctx && this.ctx.state === 'suspended' && !this.muted && !sdkState.adOpen) {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.suspend();
      } else {
        this.init();
        this.resume();
      }
      updateMuteUI();
      saveProgress();
    }

    playTone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.08) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    shoot() {
      this.playTone(760, 260, 0.07, 'triangle', 0.045);
    }

    hit() {
      const now = performance.now();
      if (now - this.lastHitSound < 45) return;
      this.lastHitSound = now;
      this.playTone(220, 110, 0.045, 'square', 0.03);
    }

    kill() {
      this.playTone(320, 90, 0.11, 'sawtooth', 0.05);
    }

    xp() {
      const now = performance.now();
      if (now - this.lastXpTime < 320) {
        this.xpPitchStep = Math.min(10, this.xpPitchStep + 1);
      } else {
        this.xpPitchStep = 0;
      }
      this.lastXpTime = now;
      const base = 520 * Math.pow(1.06, this.xpPitchStep);
      this.playTone(base, base * 1.25, 0.075, 'sine', 0.055);
    }

    coin() {
      this.playTone(980, 1480, 0.1, 'sine', 0.06);
    }

    lightning() {
      this.playTone(1100, 180, 0.13, 'sawtooth', 0.05);
    }

    nova() {
      this.playTone(180, 55, 0.28, 'sine', 0.11);
    }

    hurt() {
      this.playTone(150, 55, 0.18, 'sawtooth', 0.1);
    }

    levelUp() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        setTimeout(() => this.playTone(f, f * 1.02, 0.18, 'triangle', 0.07), i * 65);
      });
    }

    bossAlert() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      this.playTone(180, 260, 0.25, 'sawtooth', 0.09);
      setTimeout(() => this.playTone(260, 140, 0.35, 'sawtooth', 0.09), 260);
    }

    click() {
      this.playTone(620, 820, 0.05, 'triangle', 0.05);
    }
  }

  const audio = new SoundEngine();

  // ===== 4. PERSISTENCE (SAFE LOCALSTORAGE + YANDEX CLOUD) =====
  const STORAGE_KEY = 'neon_survivors_save_v1';
  const META_KEYS = ['hp', 'damage', 'speed', 'gold'];
  const META_MAX_LVL = 10;

  let saveData = {
    gold: 0,
    bestTime: 0,
    bestKills: 0,
    muted: false,
    meta: { hp: 0, damage: 0, speed: 0, gold: 0 }
  };

  let saveDirty = false;
  let cloudSyncTimer = null;

  function safeLocalGet() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  }

  function safeLocalSet(obj) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch (_) {}
  }

  function mergeSaveData(incoming) {
    if (!incoming || typeof incoming !== 'object') return;
    saveData.gold = Math.max(saveData.gold, Number(incoming.gold) || 0);
    saveData.bestTime = Math.max(saveData.bestTime, Number(incoming.bestTime) || 0);
    saveData.bestKills = Math.max(saveData.bestKills, Number(incoming.bestKills) || 0);
    if (typeof incoming.muted === 'boolean') {
      saveData.muted = incoming.muted;
    }
    if (incoming.meta && typeof incoming.meta === 'object') {
      for (const k of META_KEYS) {
        saveData.meta[k] = Math.min(
          META_MAX_LVL,
          Math.max(saveData.meta[k] || 0, Number(incoming.meta[k]) || 0)
        );
      }
    }
  }

  function saveProgress(immediateCloud = false) {
    saveData.muted = audio.muted;
    safeLocalSet(saveData);
    saveDirty = true;

    if (!sdkState.yplayer) return;

    const flush = () => {
      if (!saveDirty || !sdkState.yplayer) return;
      saveDirty = false;
      sdkState.yplayer.setData({ ...saveData, meta: { ...saveData.meta } }, true).catch(() => {
        saveDirty = true;
      });
    };

    if (immediateCloud) {
      clearTimeout(cloudSyncTimer);
      flush();
    } else {
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = setTimeout(flush, 1200);
    }
  }

  // ===== 5. YANDEX GAMES SDK v2 WRAPPER =====
  const sdkState = {
    ysdk: null,
    yplayer: null,
    gameplayActive: false,
    adOpen: false,
    lastInterstitialAt: 0,
    readySent: false
  };

  function setGameplayActive(active) {
    if (sdkState.gameplayActive === active) return;
    sdkState.gameplayActive = active;
    try {
      const api = sdkState.ysdk?.features?.GameplayAPI;
      if (api) {
        if (active) api.start();
        else api.stop();
      }
    } catch (_) {}
  }

  function sendLoadingReady() {
    if (sdkState.readySent) return;
    sdkState.readySent = true;
    try {
      sdkState.ysdk?.features?.LoadingAPI?.ready();
    } catch (_) {}
  }

  function showRewardedAd(onReward) {
    if (sdkState.adOpen) return;
    if (sdkState.ysdk?.adv?.showRewardedVideo) {
      let rewarded = false;
      sdkState.adOpen = true;
      setGameplayActive(false);
      audio.suspend();
      try {
        sdkState.ysdk.adv.showRewardedVideo({
          callbacks: {
            onOpen: () => {
              sdkState.adOpen = true;
              setGameplayActive(false);
              audio.suspend();
            },
            onRewarded: () => {
              rewarded = true;
            },
            onClose: () => {
              sdkState.adOpen = false;
              audio.resume();
              if (rewarded) {
                onReward();
              }
            },
            onError: () => {
              sdkState.adOpen = false;
              audio.resume();
              showToast(t('adUnavailable'));
            }
          }
        });
      } catch (_) {
        sdkState.adOpen = false;
        audio.resume();
        showToast(t('adUnavailable'));
      }
    } else {
      // Local fallback outside Yandex Games platform for testing
      onReward();
    }
  }

  function showInterstitialAd(onDone) {
    const now = Date.now();
    if (sdkState.adOpen || now - sdkState.lastInterstitialAt < 65000) {
      onDone();
      return;
    }
    if (sdkState.ysdk?.adv?.showFullscreenAdv) {
      sdkState.adOpen = true;
      sdkState.lastInterstitialAt = now;
      setGameplayActive(false);
      audio.suspend();
      try {
        sdkState.ysdk.adv.showFullscreenAdv({
          callbacks: {
            onOpen: () => {
              sdkState.adOpen = true;
              setGameplayActive(false);
              audio.suspend();
            },
            onClose: () => {
              sdkState.adOpen = false;
              audio.resume();
              onDone();
            },
            onError: () => {
              sdkState.adOpen = false;
              audio.resume();
              onDone();
            }
          }
        });
      } catch (_) {
        sdkState.adOpen = false;
        audio.resume();
        onDone();
      }
    } else {
      onDone();
    }
  }

  async function initYandexSDK() {
    const local = safeLocalGet();
    if (local) mergeSaveData(local);
    audio.muted = !!saveData.muted;
    currentLang = detectLang(navigator.language);
    applyLocalization();
    updateMuteUI();
    refreshMenuStats();

    if (typeof window.YaGames !== 'undefined' && window.YaGames.init) {
      try {
        const ysdk = await window.YaGames.init();
        sdkState.ysdk = ysdk;
        currentLang = detectLang(ysdk.environment?.i18n?.lang);
        applyLocalization();

        // Pause / Resume lifecycle events
        if (typeof ysdk.on === 'function') {
          ysdk.on('game_api_pause', () => handleExternalPause());
          ysdk.on('game_api_resume', () => handleExternalResume());
        }

        // Cloud saves
        try {
          const yplayer = await ysdk.getPlayer({ scopes: false });
          sdkState.yplayer = yplayer;
          const cloud = await yplayer.getData();
          if (cloud && Object.keys(cloud).length > 0) {
            mergeSaveData(cloud);
            audio.muted = !!saveData.muted;
            safeLocalSet(saveData);
            updateMuteUI();
            refreshMenuStats();
          }
        } catch (_) {}
        // Sticky banner ad
        try {
          ysdk.adv?.getBannerAdvStatus?.().then(({ stickyAdvIsShowing, reason }) => {
            if (!stickyAdvIsShowing && !reason) {
              ysdk.adv.showBannerAdv();
            }
          }).catch(() => {});
        } catch (_) {}
      } catch (_) {}
    }

    sendLoadingReady();
  }

  function handleExternalPause() {
    audio.suspend();
    setGameplayActive(false);
    clearInputs();
    if (gameState === 'playing') {
      enterPause();
    }
  }

  function handleExternalResume() {
    if (!sdkState.adOpen && !audio.muted) {
      audio.resume();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      handleExternalPause();
    } else {
      handleExternalResume();
    }
  });

  window.addEventListener('blur', () => handleExternalPause());
  window.addEventListener('focus', () => handleExternalResume());

  // ===== 6. DOM REFERENCES =====
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const dom = {
    hud: document.getElementById('hud'),
    xpFill: document.getElementById('hud-xp-fill'),
    levelBadge: document.getElementById('hud-level-badge'),
    hpFill: document.getElementById('hud-hp-fill'),
    hpText: document.getElementById('hud-hp-text'),
    weapons: document.getElementById('hud-weapons'),
    timer: document.getElementById('hud-timer'),
    wave: document.getElementById('hud-wave'),
    kills: document.getElementById('hud-kills'),
    gold: document.getElementById('hud-gold'),
    bossBar: document.getElementById('boss-bar'),
    bossLabel: document.getElementById('boss-label'),
    bossFill: document.getElementById('boss-fill'),
    btnMute: document.getElementById('btn-mute'),
    muteIcon: document.getElementById('mute-icon'),
    btnPause: document.getElementById('btn-pause'),

    screenTitle: document.getElementById('screen-title'),
    titleGold: document.getElementById('title-gold'),
    titleBestTime: document.getElementById('title-best-time'),
    titleBestKills: document.getElementById('title-best-kills'),
    btnPlay: document.getElementById('btn-play'),
    btnShop: document.getElementById('btn-shop'),
    btnTitleMute: document.getElementById('btn-title-mute'),

    screenShop: document.getElementById('screen-shop'),
    shopGold: document.getElementById('shop-gold'),
    shopGrid: document.getElementById('shop-grid'),
    btnShopBack: document.getElementById('btn-shop-back'),
    btnShopPlay: document.getElementById('btn-shop-play'),

    screenLevelUp: document.getElementById('screen-levelup'),
    levelUpBadge: document.getElementById('levelup-badge'),
    upgradeCards: document.getElementById('upgrade-cards'),

    screenPause: document.getElementById('screen-pause'),
    pauseTime: document.getElementById('pause-time'),
    pauseKills: document.getElementById('pause-kills'),
    pauseGold: document.getElementById('pause-gold'),
    btnResume: document.getElementById('btn-resume'),
    btnPauseMute: document.getElementById('btn-pause-mute'),
    btnQuit: document.getElementById('btn-quit'),

    screenGameOver: document.getElementById('screen-gameover'),
    goTime: document.getElementById('go-time'),
    goKills: document.getElementById('go-kills'),
    goLevel: document.getElementById('go-level'),
    goGold: document.getElementById('go-gold'),
    btnRevive: document.getElementById('btn-revive'),
    btnX2Gold: document.getElementById('btn-x2-gold'),
    x2GoldText: document.getElementById('x2-gold-text'),
    btnRestart: document.getElementById('btn-restart'),
    btnGoShop: document.getElementById('btn-go-shop'),

    toast: document.getElementById('toast')
  };

  let toastTimer = null;
  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.add('hidden'), 2400);
  }

  function updateMuteUI() {
    dom.muteIcon.textContent = audio.muted ? '✕' : '♪';
    dom.btnTitleMute.textContent = audio.muted ? t('soundOff') : t('soundOn');
    dom.btnPauseMute.textContent = audio.muted ? t('soundOff') : t('soundOn');
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function refreshMenuStats() {
    dom.titleGold.textContent = saveData.gold;
    dom.titleBestTime.textContent = formatTime(saveData.bestTime);
    dom.titleBestKills.textContent = saveData.bestKills;
    dom.shopGold.textContent = saveData.gold;
  }

  // ===== 7. CANVAS RESIZE (DPR AWARE) =====
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // ===== 8. INPUT (KEYBOARD + SMOOTH VIRTUAL JOYSTICK) =====
  const keys = new Set();
  const joystick = {
    active: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    curX: 0,
    curY: 0,
    dx: 0,
    dy: 0,
    maxR: 54
  };

  function clearInputs() {
    keys.clear();
    joystick.active = false;
    joystick.pointerId = null;
    joystick.dx = 0;
    joystick.dy = 0;
  }

  window.addEventListener('keydown', (e) => {
    audio.init();
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    keys.add(code);

    if (code === 'Escape' || code === 'KeyP') {
      if (gameState === 'playing') enterPause();
      else if (gameState === 'paused') resumeFromPause();
    } else if (gameState === 'levelup') {
      if (code === 'Digit1') pickUpgradeByIndex(0);
      else if (code === 'Digit2') pickUpgradeByIndex(1);
      else if (code === 'Digit3') pickUpgradeByIndex(2);
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  canvas.addEventListener('pointerdown', (e) => {
    audio.init();
    if (gameState !== 'playing') return;
    if (joystick.active) return;
    canvas.setPointerCapture(e.pointerId);
    joystick.active = true;
    joystick.pointerId = e.pointerId;
    joystick.originX = e.clientX;
    joystick.originY = e.clientY;
    joystick.curX = e.clientX;
    joystick.curY = e.clientY;
    joystick.dx = 0;
    joystick.dy = 0;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!joystick.active || e.pointerId !== joystick.pointerId) return;
    const vx = e.clientX - joystick.originX;
    const vy = e.clientY - joystick.originY;
    const dist = Math.hypot(vx, vy);
    if (dist > 4) {
      const clamped = Math.min(dist, joystick.maxR);
      const nx = vx / dist;
      const ny = vy / dist;
      joystick.curX = joystick.originX + nx * clamped;
      joystick.curY = joystick.originY + ny * clamped;
      const strength = clamped / joystick.maxR;
      joystick.dx = nx * strength;
      joystick.dy = ny * strength;
    } else {
      joystick.curX = e.clientX;
      joystick.curY = e.clientY;
      joystick.dx = 0;
      joystick.dy = 0;
    }
  });

  function endJoystick(e) {
    if (joystick.active && e.pointerId === joystick.pointerId) {
      joystick.active = false;
      joystick.pointerId = null;
      joystick.dx = 0;
      joystick.dy = 0;
    }
  }
  canvas.addEventListener('pointerup', endJoystick);
  canvas.addEventListener('pointercancel', endJoystick);

  // ===== 9. GAME WORLD & ENTITIES =====
  const WORLD_SIZE = 3200;
  const HALF_WORLD = WORLD_SIZE / 2;

  let gameState = 'title'; // 'title' | 'shop' | 'playing' | 'levelup' | 'paused' | 'gameover'

  const UPGRADE_DEFS = {
    blaster: { icon: '✦', color: '#00f0ff', maxLvl: 7, weapon: true },
    blades: { icon: '✺', color: '#38bdf8', maxLvl: 6, weapon: true },
    lightning: { icon: '⚡', color: '#facc15', maxLvl: 6, weapon: true },
    nova: { icon: '◎', color: '#a855f7', maxLvl: 6, weapon: true },
    magnet: { icon: '🧲', color: '#34d399', maxLvl: 5, weapon: false },
    speed: { icon: '»', color: '#fb923c', maxLvl: 5, weapon: false },
    maxhp: { icon: '+', color: '#ff2a85', maxLvl: 5, weapon: false }
  };

  let run = null;
  let currentChoices = [];

  // Background ambient stars for menu + arena
  const bgStars = Array.from({ length: 90 }, () => ({
    x: (Math.random() - 0.5) * WORLD_SIZE,
    y: (Math.random() - 0.5) * WORLD_SIZE,
    r: 1 + Math.random() * 1.8,
    a: 0.18 + Math.random() * 0.45
  }));

  function createRun() {
    const baseHp = 100 + (saveData.meta.hp || 0) * 20;
    const baseDmgMult = 1 + (saveData.meta.damage || 0) * 0.12;
    const baseSpeed = 235 * (1 + (saveData.meta.speed || 0) * 0.06);
    const goldMult = 1 + (saveData.meta.gold || 0) * 0.2;

    return {
      time: 0,
      wave: 1,
      kills: 0,
      goldEarned: 0,
      goldMult,
      revivedUsed: false,
      x2Claimed: false,
      shake: 0,
      spawnTimer: 0.4,
      nextBossTime: 55,
      bossCount: 0,
      camX: 0,
      camY: 0,
      player: {
        x: 0,
        y: 0,
        r: 16,
        angle: 0,
        hp: baseHp,
        maxHp: baseHp,
        invuln: 0,
        xp: 0,
        xpToNext: 18,
        level: 1,
        baseSpeed,
        speed: baseSpeed,
        dmgMult: baseDmgMult,
        magnetRange: 105,
        upgrades: {
          blaster: 1,
          blades: 0,
          lightning: 0,
          nova: 0,
          magnet: 0,
          speed: 0,
          maxhp: 0
        },
        blasterCd: 0,
        lightningCd: 0,
        novaCd: 0,
        bladeAngle: 0,
        bladeHitMap: new Map()
      },
      enemies: [],
      bullets: [],
      enemyBullets: [],
      pickups: [],
      particles: [],
      texts: [],
      bolts: [],
      novas: []
    };
  }

  function showScreen(name) {
    dom.screenTitle.classList.toggle('hidden', name !== 'title');
    dom.screenShop.classList.toggle('hidden', name !== 'shop');
    dom.screenLevelUp.classList.toggle('hidden', name !== 'levelup');
    dom.screenPause.classList.toggle('hidden', name !== 'paused');
    dom.screenGameOver.classList.toggle('hidden', name !== 'gameover');
    dom.hud.classList.toggle('hidden', name === 'title' || name === 'shop');
  }

  function startNewRun() {
    audio.init();
    audio.click();
    clearInputs();
    run = createRun();
    gameState = 'playing';
    showScreen('playing');
    updateHUD();
    updateWeaponHUD();
    setGameplayActive(true);
  }

  function enterPause() {
    if (gameState !== 'playing') return;
    gameState = 'paused';
    setGameplayActive(false);
    clearInputs();
    dom.pauseTime.textContent = formatTime(run.time);
    dom.pauseKills.textContent = run.kills;
    dom.pauseGold.textContent = run.goldEarned;
    showScreen('paused');
  }

  function resumeFromPause() {
    if (gameState !== 'paused') return;
    audio.init();
    audio.click();
    audio.resume();
    gameState = 'playing';
    showScreen('playing');
    setGameplayActive(true);
  }

  function quitToMenu() {
    audio.click();
    setGameplayActive(false);
    if (run) commitRunProgress();
    gameState = 'title';
    refreshMenuStats();
    showScreen('title');
  }

  function commitRunProgress() {
    if (!run) return;
    if (run.goldEarned > 0 && !run._goldBanked) {
      saveData.gold += run.goldEarned;
      run._goldBanked = true;
    }
    if (run.time > saveData.bestTime) saveData.bestTime = Math.floor(run.time);
    if (run.kills > saveData.bestKills) saveData.bestKills = run.kills;
    saveProgress(true);
    refreshMenuStats();
  }

  function enterGameOver() {
    gameState = 'gameover';
    setGameplayActive(false);
    clearInputs();
    commitRunProgress();

    dom.goTime.textContent = formatTime(run.time);
    dom.goKills.textContent = run.kills;
    dom.goLevel.textContent = run.player.level;
    dom.goGold.textContent = `+${run.goldEarned}`;

    dom.btnRevive.classList.toggle('hidden', run.revivedUsed);
    dom.btnX2Gold.classList.toggle('hidden', run.goldEarned <= 0);
    dom.btnX2Gold.disabled = run.x2Claimed;
    dom.x2GoldText.textContent = run.x2Claimed ? t('x2GoldClaimed') : `${t('x2GoldBtn')} (+${run.goldEarned})`;

    showScreen('gameover');
  }

  // ===== 10. META UPGRADES SHOP =====
  function getMetaCost(key) {
    const lvl = saveData.meta[key] || 0;
    return Math.round(40 * Math.pow(1.55, lvl));
  }

  function openShop() {
    audio.init();
    audio.click();
    setGameplayActive(false);
    gameState = 'shop';
    renderShop();
    showScreen('shop');
  }

  function renderShop() {
    dom.shopGold.textContent = saveData.gold;
    dom.shopGrid.innerHTML = '';

    for (const key of META_KEYS) {
      const lvl = saveData.meta[key] || 0;
      const isMax = lvl >= META_MAX_LVL;
      const cost = getMetaCost(key);
      const info = I18N[currentLang].meta[key];

      const card = document.createElement('div');
      card.className = 'shop-item';

      let pipsHtml = '';
      for (let i = 0; i < META_MAX_LVL; i++) {
        pipsHtml += `<span class="shop-pip${i < lvl ? ' filled' : ''}"></span>`;
      }

      card.innerHTML = `
        <div class="shop-item-top">
          <span class="shop-item-name">${info.name}</span>
          <span class="shop-item-lvl">${lvl}/${META_MAX_LVL}</span>
        </div>
        <div class="shop-item-desc">${info.desc}</div>
        <div class="shop-pips">${pipsHtml}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary shop-buy-btn';
      btn.disabled = isMax || saveData.gold < cost;
      btn.textContent = isMax ? t('max') : `${cost} ●`;
      btn.addEventListener('click', () => {
        audio.init();
        if (isMax) return;
        if (saveData.gold < cost) {
          showToast(t('notEnoughGold'));
          return;
        }
        saveData.gold -= cost;
        saveData.meta[key] = lvl + 1;
        audio.levelUp();
        saveProgress(true);
        refreshMenuStats();
        renderShop();
      });

      card.appendChild(btn);
      dom.shopGrid.appendChild(card);
    }
  }

  // ===== 11. LEVEL-UP 1-OF-3 UPGRADE PICKER =====
  function openLevelUp() {
    gameState = 'levelup';
    setGameplayActive(false);
    clearInputs();
    audio.levelUp();

    const p = run.player;
    const pool = [];
    for (const [id, def] of Object.entries(UPGRADE_DEFS)) {
      if ((p.upgrades[id] || 0) < def.maxLvl) {
        pool.push(id);
      }
    }

    // Shuffle pool
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    currentChoices = pool.slice(0, 3);
    const fallbacks = ['overdrive', 'goldpack', 'repair'];
    let fi = 0;
    while (currentChoices.length < 3 && fi < fallbacks.length) {
      currentChoices.push(fallbacks[fi++]);
    }

    dom.levelUpBadge.textContent = `${t('levelFull')} ${p.level}`;
    dom.upgradeCards.innerHTML = '';

    currentChoices.forEach((id, idx) => {
      const info = I18N[currentLang].upg[id];
      const def = UPGRADE_DEFS[id];
      const curLvl = def ? (p.upgrades[id] || 0) : 0;
      const color = def ? def.color : '#ffd43b';
      const icon = def ? def.icon : (id === 'overdrive' ? '★' : id === 'goldpack' ? '●' : '♥');
      const lvlLabel = def
        ? (curLvl === 0 ? t('newTag') : `${t('lvlShort')} ${curLvl} → ${curLvl + 1}`)
        : 'BONUS';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-card';
      btn.style.borderColor = color;
      btn.innerHTML = `
        <div class="upgrade-icon" style="color:${color};border-color:${color}">${icon}</div>
        <div class="upgrade-card-body">
          <div class="upgrade-name">${info.name}</div>
          <div class="upgrade-lvl">${lvlLabel}</div>
          <div class="upgrade-desc">${info.desc}</div>
        </div>
      `;
      btn.addEventListener('click', () => pickUpgradeByIndex(idx));
      dom.upgradeCards.appendChild(btn);
    });

    showScreen('levelup');
  }

  function pickUpgradeByIndex(idx) {
    if (gameState !== 'levelup' || idx < 0 || idx >= currentChoices.length) return;
    const id = currentChoices[idx];
    const p = run.player;
    audio.init();
    audio.click();

    if (UPGRADE_DEFS[id]) {
      p.upgrades[id] = (p.upgrades[id] || 0) + 1;
      if (id === 'magnet') {
        p.magnetRange = 105 * (1 + p.upgrades.magnet * 0.45);
      } else if (id === 'speed') {
        p.speed = p.baseSpeed * (1 + p.upgrades.speed * 0.12);
      } else if (id === 'maxhp') {
        p.maxHp += 25;
        p.hp = Math.min(p.maxHp, p.hp + 35);
      }
    } else if (id === 'overdrive') {
      p.dmgMult += 0.15;
    } else if (id === 'goldpack') {
      run.goldEarned += 60;
    } else if (id === 'repair') {
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.5));
    }

    updateWeaponHUD();
    updateHUD();
    gameState = 'playing';
    showScreen('playing');
    setGameplayActive(true);
  }

  function updateWeaponHUD() {
    if (!run) return;
    const p = run.player;
    dom.weapons.innerHTML = '';
    for (const [id, def] of Object.entries(UPGRADE_DEFS)) {
      const lvl = p.upgrades[id] || 0;
      if (!def.weapon || lvl <= 0) continue;
      const el = document.createElement('span');
      el.className = 'weapon-pip';
      el.style.borderColor = def.color;
      el.style.color = def.color;
      el.textContent = `${def.icon}${lvl}`;
      dom.weapons.appendChild(el);
    }
  }

  // ===== 12. COMBAT, SPAWNING & SIMULATION =====
  function addParticles(x, y, color, count = 8, speed = 150) {
    if (run.particles.length > 220) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.85) * speed;
      run.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 3,
        color,
        life: 0.25 + Math.random() * 0.25,
        maxLife: 0.5
      });
    }
  }

  function addDamageText(x, y, val, color = '#ffffff') {
    if (run.texts.length > 40) run.texts.shift();
    run.texts.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y - 10,
      text: String(Math.round(val)),
      color,
      life: 0.55
    });
  }

  function spawnEnemy(isBoss = false) {
    if (!isBoss && run.enemies.length >= 130) return;
    const p = run.player;
    const dist = Math.max(viewW, viewH) * 0.58 + 70;
    const ang = Math.random() * Math.PI * 2;
    let x = p.x + Math.cos(ang) * dist;
    let y = p.y + Math.sin(ang) * dist;
    x = Math.max(-HALF_WORLD + 40, Math.min(HALF_WORLD - 40, x));
    y = Math.max(-HALF_WORLD + 40, Math.min(HALF_WORLD - 40, y));

    const scale = 1 + run.time / 85;

    if (isBoss) {
      run.bossCount++;
      const names = I18N[currentLang].bossNames;
      const bossName = names[(run.bossCount - 1) % names.length];
      run.enemies.push({
        type: 'boss',
        name: bossName,
        x, y,
        r: 40,
        hp: Math.round(520 * scale * (1 + run.bossCount * 0.45)),
        maxHp: Math.round(520 * scale * (1 + run.bossCount * 0.45)),
        speed: 82 + Math.min(35, run.bossCount * 6),
        dmg: 22,
        xp: 45,
        gold: 35 + run.bossCount * 15,
        color: '#ff2a85',
        hitFlash: 0,
        shootCd: 2.2,
        rot: 0
      });
      audio.bossAlert();
      showToast(t('bossWarning'));
      return;
    }

    const roll = Math.random();
    let type = 'swarmer';
    if (run.wave >= 2 && roll > 0.62 && roll <= 0.84) type = 'chaser';
    else if (run.wave >= 2 && roll > 0.84 && roll <= 0.93) type = 'tank';
    else if (run.wave >= 3 && roll > 0.93 && roll <= 0.97) type = 'shooter';
    else if (run.wave >= 4 && roll > 0.97) type = 'dasher';

    const specs = {
      swarmer: { r: 12, hp: 20, speed: 122, dmg: 8, xp: 4, gold: 1, color: '#ff2a85' },
      chaser:  { r: 15, hp: 38, speed: 104, dmg: 11, xp: 7, gold: 2, color: '#ff922b' },
      tank:    { r: 22, hp: 105, speed: 66, dmg: 16, xp: 14, gold: 4, color: '#ff4757' },
      shooter: { r: 15, hp: 42, speed: 84, dmg: 10, xp: 10, gold: 3, color: '#39ff14' },
      dasher:  { r: 14, hp: 36, speed: 105, dmg: 14, xp: 11, gold: 3, color: '#a855f7' }
    }[type];

    run.enemies.push({
      type,
      x, y,
      r: specs.r,
      hp: Math.round(specs.hp * scale),
      maxHp: Math.round(specs.hp * scale),
      speed: specs.speed + Math.min(45, run.wave * 3.5),
      dmg: specs.dmg,
      xp: specs.xp,
      gold: specs.gold,
      color: specs.color,
      hitFlash: 0,
      shootCd: 1.8 + Math.random() * 1.2,
      dashCd: 2.4 + Math.random(),
      dashVx: 0,
      dashVy: 0,
      dashTime: 0,
      rot: Math.random() * Math.PI * 2
    });
  }

  function damageEnemy(enemy, dmg, knockX = 0, knockY = 0) {
    enemy.hp -= dmg;
    enemy.hitFlash = 0.1;
    const kbResist = enemy.type === 'boss' ? 0.05 : enemy.type === 'tank' ? 0.25 : 1;
    enemy.x += knockX * kbResist;
    enemy.y += knockY * kbResist;
    addDamageText(enemy.x, enemy.y, dmg, enemy.type === 'boss' ? '#ffd43b' : '#ffffff');
    audio.hit();

    if (enemy.hp <= 0 && !enemy.dead) {
      enemy.dead = true;
      run.kills++;
      audio.kill();
      addParticles(enemy.x, enemy.y, enemy.color, enemy.type === 'boss' ? 28 : 9, enemy.type === 'boss' ? 260 : 155);
      if (enemy.type === 'boss') {
        run.shake = 14;
        showToast(t('bossDefeated'));
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          run.pickups.push({ type: 'gold', x: enemy.x + Math.cos(a) * 26, y: enemy.y + Math.sin(a) * 26, val: Math.ceil(enemy.gold / 6) });
          run.pickups.push({ type: 'xp', x: enemy.x + Math.cos(a + 0.5) * 34, y: enemy.y + Math.sin(a + 0.5) * 34, val: 12 });
        }
        run.pickups.push({ type: 'heal', x: enemy.x, y: enemy.y, val: 40 });
      } else {
        run.pickups.push({ type: 'xp', x: enemy.x, y: enemy.y, val: enemy.xp });
        if (Math.random() < 0.34) {
          run.pickups.push({ type: 'gold', x: enemy.x + 8, y: enemy.y - 6, val: enemy.gold });
        } else if (Math.random() < 0.025) {
          run.pickups.push({ type: 'heal', x: enemy.x, y: enemy.y, val: 25 });
        } else if (Math.random() < 0.012) {
          run.pickups.push({ type: 'magnet', x: enemy.x, y: enemy.y, val: 1 });
        }
      }
    }
  }

  function findNearestEnemy(x, y, maxDist = 720, exclude = null) {
    let best = null;
    let bestD2 = maxDist * maxDist;
    for (let i = 0; i < run.enemies.length; i++) {
      const e = run.enemies[i];
      if (e.dead || (exclude && exclude.has(e))) continue;
      const dx = e.x - x;
      const dy = e.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = e;
      }
    }
    return best;
  }

  function updatePlaying(dt) {
    const p = run.player;
    run.time += dt;
    run.wave = 1 + Math.floor(run.time / 30);
    if (run.shake > 0) run.shake = Math.max(0, run.shake - dt * 28);
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

    // 1. Movement
    let mx = 0;
    let my = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;

    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      mx /= len;
      my /= len;
    } else if (joystick.active) {
      mx = joystick.dx;
      my = joystick.dy;
    }

    if (Math.hypot(mx, my) > 0.05) {
      p.x += mx * p.speed * dt;
      p.y += my * p.speed * dt;
      p.angle = Math.atan2(my, mx);
      if (Math.random() < 0.45) {
        addParticles(p.x - mx * 14, p.y - my * 14, '#00f0ff', 1, 45);
      }
    }

    p.x = Math.max(-HALF_WORLD + p.r, Math.min(HALF_WORLD - p.r, p.x));
    p.y = Math.max(-HALF_WORLD + p.r, Math.min(HALF_WORLD - p.r, p.y));

    run.camX += (p.x - run.camX) * Math.min(1, dt * 8);
    run.camY += (p.y - run.camY) * Math.min(1, dt * 8);

    // 2. Spawning
    const spawnInterval = Math.max(0.22, 1.05 - run.time * 0.0045);
    run.spawnTimer -= dt;
    if (run.spawnTimer <= 0) {
      run.spawnTimer = spawnInterval;
      const batch = 1 + Math.floor(run.wave / 3);
      for (let i = 0; i < batch; i++) spawnEnemy(false);
    }

    if (run.time >= run.nextBossTime) {
      run.nextBossTime += 60;
      spawnEnemy(true);
    }

    // 3. Weapon: Spread Blaster
    const bLvl = p.upgrades.blaster;
    p.blasterCd -= dt;
    if (bLvl > 0 && p.blasterCd <= 0) {
      const target = findNearestEnemy(p.x, p.y, 680);
      if (target) {
        const baseAng = Math.atan2(target.y - p.y, target.x - p.x);
        const count = 1 + Math.floor(bLvl / 2);
        const spread = count > 1 ? 0.16 : 0;
        const dmg = (18 + bLvl * 7) * p.dmgMult;
        const pierce = bLvl >= 5 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const offset = (i - (count - 1) / 2) * spread;
          const a = baseAng + offset;
          run.bullets.push({
            x: p.x + Math.cos(a) * 18,
            y: p.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 640,
            vy: Math.sin(a) * 640,
            r: 5,
            dmg,
            pierce,
            hitSet: new Set(),
            life: 1.15
          });
        }
        p.blasterCd = Math.max(0.2, 0.56 - bLvl * 0.045);
        audio.shoot();
      }
    }

    // 4. Weapon: Orbiting Blades
    const bladeLvl = p.upgrades.blades;
    if (bladeLvl > 0) {
      const bladeCount = 1 + bladeLvl;
      const orbitR = 68 + bladeLvl * 7;
      const rotSpeed = 2.9 + bladeLvl * 0.32;
      p.bladeAngle += rotSpeed * dt;
      const bladeDmg = (16 + bladeLvl * 8) * p.dmgMult;
      const now = run.time;

      for (let i = 0; i < bladeCount; i++) {
        const a = p.bladeAngle + (i * Math.PI * 2) / bladeCount;
        const bx = p.x + Math.cos(a) * orbitR;
        const by = p.y + Math.sin(a) * orbitR;
        for (let j = 0; j < run.enemies.length; j++) {
          const e = run.enemies[j];
          if (e.dead) continue;
          const dx = e.x - bx;
          const dy = e.y - by;
          const rr = e.r + 14;
          if (dx * dx + dy * dy < rr * rr) {
            const lastHit = p.bladeHitMap.get(e) || -1;
            if (now - lastHit >= 0.28) {
              p.bladeHitMap.set(e, now);
              const d = Math.hypot(dx, dy) || 1;
              damageEnemy(e, bladeDmg, (dx / d) * 12, (dy / d) * 12);
            }
          }
        }
      }
    }

    // 5. Weapon: Chain Lightning
    const lLvl = p.upgrades.lightning;
    if (lLvl > 0) {
      p.lightningCd -= dt;
      if (p.lightningCd <= 0) {
        const first = findNearestEnemy(p.x, p.y, 440);
        if (first) {
          const chains = 2 + lLvl;
          const dmg = (26 + lLvl * 12) * p.dmgMult;
          const hit = new Set();
          let curX = p.x;
          let curY = p.y;
          let target = first;
          const pts = [{ x: curX, y: curY }];

          for (let c = 0; c < chains && target; c++) {
            hit.add(target);
            pts.push({ x: target.x, y: target.y });
            damageEnemy(target, dmg, 0, 0);
            curX = target.x;
            curY = target.y;
            target = findNearestEnemy(curX, curY, 240, hit);
          }
          run.bolts.push({ pts, life: 0.22 });
          audio.lightning();
          p.lightningCd = Math.max(0.85, 2.2 - lLvl * 0.2);
        }
      }
    }

    // 6. Weapon: Nova Pulse
    const nLvl = p.upgrades.nova;
    if (nLvl > 0) {
      p.novaCd -= dt;
      if (p.novaCd <= 0) {
        const maxR = 140 + nLvl * 26;
        const dmg = (24 + nLvl * 11) * p.dmgMult;
        run.novas.push({ x: p.x, y: p.y, r: 16, maxR, life: 0.32, maxLife: 0.32 });
        for (let i = 0; i < run.enemies.length; i++) {
          const e = run.enemies[i];
          if (e.dead) continue;
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          const d = Math.hypot(dx, dy);
          if (d <= maxR + e.r) {
            const nx = d > 0 ? dx / d : 1;
            const ny = d > 0 ? dy / d : 0;
            damageEnemy(e, dmg, nx * 24, ny * 24);
          }
        }
        audio.nova();
        run.shake = Math.max(run.shake, 4);
        p.novaCd = Math.max(1.4, 3.4 - nLvl * 0.3);
      }
    }

    // 7. Update Player Bullets
    for (let i = run.bullets.length - 1; i >= 0; i--) {
      const b = run.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      let remove = b.life <= 0;

      if (!remove) {
        for (let j = 0; j < run.enemies.length; j++) {
          const e = run.enemies[j];
          if (e.dead || b.hitSet.has(e)) continue;
          const dx = e.x - b.x;
          const dy = e.y - b.y;
          const rr = e.r + b.r;
          if (dx * dx + dy * dy <= rr * rr) {
            b.hitSet.add(e);
            const len = Math.hypot(b.vx, b.vy) || 1;
            damageEnemy(e, b.dmg, (b.vx / len) * 9, (b.vy / len) * 9);
            b.pierce--;
            if (b.pierce <= 0) {
              remove = true;
              break;
            }
          }
        }
      }
      if (remove) run.bullets.splice(i, 1);
    }

    // 8. Update Enemies
    let activeBoss = null;
    for (let i = run.enemies.length - 1; i >= 0; i--) {
      const e = run.enemies[i];
      if (e.dead) {
        p.bladeHitMap.delete(e);
        run.enemies.splice(i, 1);
        continue;
      }
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.rot += dt * (e.type === 'boss' ? 0.9 : 2.1);

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      if (e.type === 'shooter') {
        if (dist > 250) {
          e.x += nx * e.speed * dt;
          e.y += ny * e.speed * dt;
        } else if (dist < 170) {
          e.x -= nx * e.speed * 0.7 * dt;
          e.y -= ny * e.speed * 0.7 * dt;
        }
        e.shootCd -= dt;
        if (e.shootCd <= 0 && dist < 520) {
          e.shootCd = 2.4;
          run.enemyBullets.push({
            x: e.x, y: e.y,
            vx: nx * 240, vy: ny * 240,
            r: 6, dmg: e.dmg, color: '#39ff14', life: 2.6
          });
        }
      } else if (e.type === 'dasher') {
        if (e.dashTime > 0) {
          e.dashTime -= dt;
          e.x += e.dashVx * dt;
          e.y += e.dashVy * dt;
        } else {
          e.x += nx * e.speed * dt;
          e.y += ny * e.speed * dt;
          e.dashCd -= dt;
          if (e.dashCd <= 0 && dist < 320) {
            e.dashCd = 3.0;
            e.dashTime = 0.34;
            e.dashVx = nx * 420;
            e.dashVy = ny * 420;
          }
        }
      } else {
        e.x += nx * e.speed * dt;
        e.y += ny * e.speed * dt;
        if (e.type === 'boss') {
          activeBoss = e;
          e.shootCd -= dt;
          if (e.shootCd <= 0) {
            e.shootCd = 2.6;
            const bolts = 10;
            for (let k = 0; k < bolts; k++) {
              const a = e.rot + (k * Math.PI * 2) / bolts;
              run.enemyBullets.push({
                x: e.x, y: e.y,
                vx: Math.cos(a) * 210, vy: Math.sin(a) * 210,
                r: 7, dmg: 14, color: '#ff2a85', life: 3.0
              });
            }
          }
        }
      }

      // Soft separation between nearby enemies (sampled for performance)
      if (i > 0) {
        const other = run.enemies[i - 1];
        const sx = e.x - other.x;
        const sy = e.y - other.y;
        const sd = Math.hypot(sx, sy);
        const minD = e.r + other.r;
        if (sd > 0 && sd < minD) {
          const push = (minD - sd) * 0.35;
          e.x += (sx / sd) * push;
          e.y += (sy / sd) * push;
        }
      }

      // Collision with Player
      if (dist < e.r + p.r - 2 && p.invuln <= 0) {
        hurtPlayer(e.dmg);
      }
    }

    // Boss HUD bar
    if (activeBoss) {
      dom.bossBar.classList.remove('hidden');
      dom.bossLabel.textContent = activeBoss.name;
      dom.bossFill.style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
    } else {
      dom.bossBar.classList.add('hidden');
    }

    // 9. Update Enemy Bullets
    for (let i = run.enemyBullets.length - 1; i >= 0; i--) {
      const b = run.enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      const dist = Math.hypot(p.x - b.x, p.y - b.y);
      if (dist < p.r + b.r - 2) {
        if (p.invuln <= 0) hurtPlayer(b.dmg);
        run.enemyBullets.splice(i, 1);
      } else if (b.life <= 0) {
        run.enemyBullets.splice(i, 1);
      }
    }

    // 10. Pickups (XP, Gold, Heal, Mega Magnet)
    for (let i = run.pickups.length - 1; i >= 0; i--) {
      const pk = run.pickups[i];
      const dx = p.x - pk.x;
      const dy = p.y - pk.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (pk.magnetized || dist < p.magnetRange) {
        pk.magnetized = true;
        const pull = 460;
        pk.x += (dx / dist) * pull * dt;
        pk.y += (dy / dist) * pull * dt;
      }
      if (dist < p.r + 14) {
        if (pk.type === 'xp') {
          p.xp += pk.val;
          audio.xp();
        } else if (pk.type === 'gold') {
          const gained = Math.max(1, Math.round(pk.val * run.goldMult));
          run.goldEarned += gained;
          audio.coin();
        } else if (pk.type === 'heal') {
          p.hp = Math.min(p.maxHp, p.hp + pk.val);
          addDamageText(p.x, p.y - 12, `+${pk.val}`, '#39ff14');
          audio.coin();
        } else if (pk.type === 'magnet') {
          run.pickups.forEach((other) => {
            if (other.type === 'xp' || other.type === 'gold') other.magnetized = true;
          });
          audio.levelUp();
        }
        run.pickups.splice(i, 1);
      }
    }

    // Check Level Up
    if (p.xp >= p.xpToNext && gameState === 'playing') {
      p.xp -= p.xpToNext;
      p.level++;
      p.xpToNext = Math.round(18 + p.level * 12 + Math.pow(p.level, 1.55) * 4);
      updateHUD();
      openLevelUp();
      return;
    }

    // 11. FX Lifetimes
    for (let i = run.particles.length - 1; i >= 0; i--) {
      const pt = run.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) run.particles.splice(i, 1);
    }

    for (let i = run.texts.length - 1; i >= 0; i--) {
      const tx = run.texts[i];
      tx.y -= 36 * dt;
      tx.life -= dt;
      if (tx.life <= 0) run.texts.splice(i, 1);
    }

    for (let i = run.bolts.length - 1; i >= 0; i--) {
      run.bolts[i].life -= dt;
      if (run.bolts[i].life <= 0) run.bolts.splice(i, 1);
    }

    for (let i = run.novas.length - 1; i >= 0; i--) {
      const nv = run.novas[i];
      nv.life -= dt;
      nv.r = nv.maxR * (1 - nv.life / nv.maxLife);
      if (nv.life <= 0) run.novas.splice(i, 1);
    }

    updateHUD();
  }

  function hurtPlayer(dmg) {
    const p = run.player;
    p.hp = Math.max(0, p.hp - dmg);
    p.invuln = 0.45;
    run.shake = 9;
    audio.hurt();
    addParticles(p.x, p.y, '#ff2a85', 10, 170);
    if (p.hp <= 0) {
      enterGameOver();
    }
  }

  function updateHUD() {
    if (!run) return;
    const p = run.player;
    dom.xpFill.style.width = `${Math.min(100, (p.xp / p.xpToNext) * 100)}%`;
    dom.levelBadge.textContent = `${t('lvlShort')} ${p.level}`;
    dom.hpFill.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    dom.hpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    dom.timer.textContent = formatTime(run.time);
    dom.wave.textContent = `${t('wave')} ${run.wave}`;
    dom.kills.textContent = run.kills;
    dom.gold.textContent = run.goldEarned;
  }

  // ===== 13. RENDERING =====
  let idleAnimTime = 0;

  function drawPolygon(cx, cy, r, sides, rot) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rot + (i * Math.PI * 2) / sides;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function renderArena(camX, camY, shake) {
    ctx.fillStyle = '#060814';
    ctx.fillRect(0, 0, viewW, viewH);

    const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    const sy = shake > 0 ? (Math.random() - 0.5) * shake : 0;

    ctx.save();
    ctx.translate(viewW / 2 - camX + sx, viewH / 2 - camY + sy);

    // Subtle Starfield
    ctx.fillStyle = 'rgba(140, 220, 255, 0.35)';
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      if (Math.abs(s.x - camX) > viewW * 0.65 || Math.abs(s.y - camY) > viewH * 0.65) continue;
      ctx.globalAlpha = s.a;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Cosmic Neon Grid
    const grid = 64;
    const startX = Math.max(-HALF_WORLD, Math.floor((camX - viewW / 2) / grid) * grid);
    const endX = Math.min(HALF_WORLD, Math.ceil((camX + viewW / 2) / grid) * grid);
    const startY = Math.max(-HALF_WORLD, Math.floor((camY - viewH / 2) / grid) * grid);
    const endY = Math.min(HALF_WORLD, Math.ceil((camY + viewH / 2) / grid) * grid);

    ctx.strokeStyle = 'rgba(0, 240, 255, 0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x <= endX; x += grid) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += grid) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();

    // Arena Boundary Glow
    ctx.strokeStyle = '#ff2a85';
    ctx.lineWidth = 4;
    ctx.strokeRect(-HALF_WORLD, -HALF_WORLD, WORLD_SIZE, WORLD_SIZE);

    if (!run) {
      // Ambient idle preview pulse on title screen
      const pulse = 55 + Math.sin(idleAnimTime * 2.2) * 14;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(camX, camY, pulse * 2.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Nova Waves
    for (let i = 0; i < run.novas.length; i++) {
      const nv = run.novas[i];
      const alpha = Math.max(0, nv.life / nv.maxLife);
      ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
      ctx.lineWidth = 5 * alpha + 2;
      ctx.beginPath();
      ctx.arc(nv.x, nv.y, nv.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Pickups
    for (let i = 0; i < run.pickups.length; i++) {
      const pk = run.pickups[i];
      if (Math.abs(pk.x - camX) > viewW * 0.6 || Math.abs(pk.y - camY) > viewH * 0.6) continue;
      if (pk.type === 'xp') {
        ctx.fillStyle = pk.val >= 12 ? '#00f0ff' : '#39ff14';
        drawPolygon(pk.x, pk.y, pk.val >= 12 ? 7 : 5, 4, 0);
        ctx.fill();
      } else if (pk.type === 'gold') {
        ctx.fillStyle = '#ffd43b';
        drawPolygon(pk.x, pk.y, 6, 6, idleAnimTime * 2);
        ctx.fill();
      } else if (pk.type === 'heal') {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(pk.x - 6, pk.y - 2, 12, 4);
        ctx.fillRect(pk.x - 2, pk.y - 6, 4, 12);
      } else if (pk.type === 'magnet') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Enemies
    for (let i = 0; i < run.enemies.length; i++) {
      const e = run.enemies[i];
      if (Math.abs(e.x - camX) > viewW * 0.65 || Math.abs(e.y - camY) > viewH * 0.65) continue;
      const sides = e.type === 'swarmer' || e.type === 'dasher' ? 3 :
                    e.type === 'chaser' || e.type === 'shooter' ? 4 :
                    e.type === 'tank' ? 6 : 8;
      drawPolygon(e.x, e.y, e.r, sides, e.rot);
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : 'rgba(20, 10, 32, 0.9)';
      ctx.fill();
      ctx.strokeStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
      ctx.lineWidth = e.type === 'boss' ? 4.5 : 2.5;
      ctx.stroke();

      if (e.type === 'boss') {
        drawPolygon(e.x, e.y, e.r * 0.45, 4, -e.rot * 1.5);
        ctx.fillStyle = '#ff2a85';
        ctx.fill();
      }
    }

    // Orbiting Blades
    const p = run.player;
    const bladeLvl = p.upgrades.blades;
    if (bladeLvl > 0) {
      const count = 1 + bladeLvl;
      const orbitR = 68 + bladeLvl * 7;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, orbitR, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < count; i++) {
        const a = p.bladeAngle + (i * Math.PI * 2) / count;
        const bx = p.x + Math.cos(a) * orbitR;
        const by = p.y + Math.sin(a) * orbitR;
        drawPolygon(bx, by, 12, 6, a * 3);
        ctx.fillStyle = '#00f0ff';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // Player Bullets
    ctx.fillStyle = '#fff380';
    for (let i = 0; i < run.bullets.length; i++) {
      const b = run.bullets[i];
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Enemy Bullets
    for (let i = 0; i < run.enemyBullets.length; i++) {
      const b = run.enemyBullets[i];
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Chain Lightning Bolts
    for (let i = 0; i < run.bolts.length; i++) {
      const bolt = run.bolts[i];
      const alpha = Math.max(0, bolt.life / 0.22);
      ctx.strokeStyle = `rgba(120, 235, 255, ${alpha})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      bolt.pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else {
          const prev = bolt.pts[idx - 1];
          const midX = (prev.x + pt.x) / 2 + (Math.random() - 0.5) * 18;
          const midY = (prev.y + pt.y) / 2 + (Math.random() - 0.5) * 18;
          ctx.lineTo(midX, midY);
          ctx.lineTo(pt.x, pt.y);
        }
      });
      ctx.stroke();
    }

    // Player Ship
    ctx.save();
    ctx.translate(p.x, p.y);
    // Shield ring
    ctx.strokeStyle = p.invuln > 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 240, 255, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, p.r + 5, 0, Math.PI * 2);
    ctx.stroke();

    // Core ship triangle
    drawPolygon(0, 0, p.r, 3, p.angle);
    ctx.fillStyle = p.invuln > 0 ? '#ffffff' : '#00f0ff';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Particles
    for (let i = 0; i < run.particles.length; i++) {
      const pt = run.particles[i];
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating Damage Texts
    ctx.font = 'bold 13px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < run.texts.length; i++) {
      const tx = run.texts[i];
      ctx.globalAlpha = Math.min(1, tx.life * 2);
      ctx.fillStyle = tx.color;
      ctx.fillText(tx.text, tx.x, tx.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Virtual Joystick Overlay (screen space)
    if (joystick.active && gameState === 'playing') {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
      ctx.fillStyle = 'rgba(0, 240, 255, 0.1)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(joystick.originX, joystick.originY, joystick.maxR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(0, 240, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(joystick.curX, joystick.curY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ===== 14. MAIN LOOP =====
  let lastFrame = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    idleAnimTime += dt;

    if (gameState === 'playing' && !sdkState.adOpen) {
      updatePlaying(dt);
    }

    if (run && gameState !== 'title' && gameState !== 'shop') {
      renderArena(run.camX, run.camY, run.shake);
    } else {
      renderArena(Math.sin(idleAnimTime * 0.25) * 140, Math.cos(idleAnimTime * 0.2) * 120, 0);
    }

    requestAnimationFrame(frame);
  }

  // ===== 15. UI BUTTON HANDLERS =====
  dom.btnPlay.addEventListener('click', startNewRun);
  dom.btnShop.addEventListener('click', openShop);
  dom.btnShopBack.addEventListener('click', () => {
    audio.click();
    gameState = 'title';
    refreshMenuStats();
    showScreen('title');
  });
  dom.btnShopPlay.addEventListener('click', startNewRun);

  dom.btnMute.addEventListener('click', () => audio.toggleMute());
  dom.btnTitleMute.addEventListener('click', () => audio.toggleMute());
  dom.btnPauseMute.addEventListener('click', () => audio.toggleMute());

  dom.btnPause.addEventListener('click', () => {
    audio.click();
    enterPause();
  });
  dom.btnResume.addEventListener('click', resumeFromPause);
  dom.btnQuit.addEventListener('click', quitToMenu);

  dom.btnRevive.addEventListener('click', () => {
    if (!run || run.revivedUsed) return;
    audio.init();
    audio.click();
    showRewardedAd(() => {
      run.revivedUsed = true;
      run._goldBanked = false;
      // Subtract already-banked gold so it won't double-count on final death
      saveData.gold = Math.max(0, saveData.gold - run.goldEarned);
      run.player.hp = run.player.maxHp;
      run.player.invuln = 2.5;
      // Clear immediate danger around player
      run.enemyBullets.length = 0;
      run.enemies.forEach((e) => {
        const dx = e.x - run.player.x;
        const dy = e.y - run.player.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 260) {
          e.x += (dx / d) * (260 - d);
          e.y += (dy / d) * (260 - d);
        }
      });
      run.novas.push({ x: run.player.x, y: run.player.y, r: 20, maxR: 260, life: 0.4, maxLife: 0.4 });
      audio.levelUp();
      showToast(t('revivedToast'));
      gameState = 'playing';
      showScreen('playing');
      updateHUD();
      setGameplayActive(true);
    });
  });

  dom.btnX2Gold.addEventListener('click', () => {
    if (!run || run.x2Claimed || run.goldEarned <= 0) return;
    audio.init();
    audio.click();
    showRewardedAd(() => {
      run.x2Claimed = true;
      const bonus = run.goldEarned;
      saveData.gold += bonus;
      run.goldEarned += bonus;
      saveProgress(true);
      refreshMenuStats();
      dom.goGold.textContent = `+${run.goldEarned}`;
      dom.btnX2Gold.disabled = true;
      dom.x2GoldText.textContent = t('x2GoldClaimed');
      audio.coin();
      showToast(t('x2GoldClaimed'));
    });
  });

  dom.btnRestart.addEventListener('click', () => {
    audio.init();
    audio.click();
    showInterstitialAd(() => {
      startNewRun();
    });
  });

  dom.btnGoShop.addEventListener('click', () => {
    audio.init();
    audio.click();
    showInterstitialAd(() => {
      openShop();
    });
  });

  // ===== 16. BOOTSTRAP =====
  showScreen('title');
  initYandexSDK();
  requestAnimationFrame(frame);
})();
