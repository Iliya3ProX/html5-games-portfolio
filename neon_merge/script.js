(() => {
  'use strict';

  // =========================================================================
  // 1. LOCALIZATION (RU for ru/be/kk/uk/uz, EN otherwise)
  // =========================================================================
  const RU_LANGS = new Set(['ru', 'be', 'kk', 'uk', 'uz']);

  const TEXTS = {
    ru: {
      title: 'НЕОН-МЕРЖ',
      pageTitle: 'Неон-Мерж',
      score: 'СЧЁТ',
      best: 'РЕКОРД',
      next: 'ДАЛЕЕ',
      evo: 'ЭВОЛЮЦИЯ',
      boosters: 'УСИЛЕНИЯ',
      shake: 'Встряхнуть',
      zap: 'Разряд',
      secondChance: 'Второй шанс',
      ad: 'Реклама',
      sound: 'Звук',
      pause: 'Пауза',
      restart: 'Заново',
      hint: 'Двигай и отпускай, чтобы бросить сферу',
      startSub: 'Соединяй неоновые сферы до Сверхновой!',
      play: 'ИГРАТЬ',
      pauseTitle: 'ПАУЗА',
      resume: 'ПРОДОЛЖИТЬ',
      gameOver: 'ИГРА ОКОНЧЕНА',
      playAgain: 'ЗАНОВО',
      combo: 'КОМБО',
      supernova: 'СВЕРХНОВАЯ!',
    },
    en: {
      title: 'NEON MERGE',
      pageTitle: 'Neon Merge',
      score: 'SCORE',
      best: 'BEST',
      next: 'NEXT',
      evo: 'EVOLUTION',
      boosters: 'BOOSTERS',
      shake: 'Shake',
      zap: 'Zap Small',
      secondChance: 'Second Chance',
      ad: 'Ad',
      sound: 'Sound',
      pause: 'Pause',
      restart: 'Restart',
      hint: 'Drag & release to drop a neon orb',
      startSub: 'Merge glowing neon orbs up to the Supernova!',
      play: 'PLAY',
      pauseTitle: 'PAUSED',
      resume: 'RESUME',
      gameOver: 'GAME OVER',
      playAgain: 'PLAY AGAIN',
      combo: 'COMBO',
      supernova: 'SUPERNOVA!',
    },
  };

  let currentLang = 'en';
  let T = TEXTS.en;

  function detectInitialLang() {
    const raw = (navigator.language || navigator.userLanguage || 'en').toLowerCase().slice(0, 2);
    return RU_LANGS.has(raw) ? 'ru' : 'en';
  }

  function applyLanguage(langCode) {
    const code = (langCode || '').toLowerCase().slice(0, 2);
    currentLang = RU_LANGS.has(code) ? 'ru' : 'en';
    T = TEXTS[currentLang];
    document.documentElement.lang = currentLang;
    document.title = T.pageTitle;

    const map = {
      'ui-title': T.title,
      'ui-start-title': T.title,
      'ui-start-sub': T.startSub,
      'btn-play': T.play,
      'ui-score-label': T.score,
      'ui-best-label': T.best,
      'ui-next-label': T.next,
      'ui-evo-label': T.evo,
      'ui-boosters-label': T.boosters,
      'ui-shake-text': T.shake,
      'ui-zap-text': T.zap,
      'ui-second-chance-text': T.secondChance,
      'ui-ad-badge-1': T.ad,
      'ui-ad-badge-2': T.ad,
      'ui-ad-badge-3': T.ad,
      'ui-sound-text': T.sound,
      'ui-pause-btn-text': T.pause,
      'ui-restart-text': T.restart,
      'ui-hint': T.hint,
      'ui-pause-title': T.pauseTitle,
      'btn-resume': T.resume,
      'ui-go-title': T.gameOver,
      'ui-go-score-label': T.score,
      'ui-go-best-label': T.best,
      'btn-go-restart': T.playAgain,
    };
    for (const [id, val] of Object.entries(map)) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    }
  }

  // =========================================================================
  // 2. SAFE STORAGE + YANDEX GAMES SDK v2 WRAPPER
  // =========================================================================
  const STORAGE_KEY = 'neon_merge_v1_state';

  function safeStorageGet() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // Ignore storage quota or private mode errors
    }
  }

  const sdkState = {
    ysdk: null,
    player: null,
    readyCalled: false,
    gameplayRunning: false,
    adOpen: false,
    sdkPaused: false,
    cloudDirty: false,
    lastCloudSave: 0,
    lastInterstitialAt: 0,
  };

  function syncGameplayAPI() {
    if (!sdkState.ysdk) return;
    const shouldRun =
      game.started &&
      !game.gameOver &&
      !game.userPaused &&
      !sdkState.sdkPaused &&
      !sdkState.adOpen &&
      !document.hidden &&
      windowFocused;

    if (shouldRun && !sdkState.gameplayRunning) {
      sdkState.gameplayRunning = true;
      try {
        sdkState.ysdk?.features?.GameplayAPI?.start();
      } catch (_) {}
    } else if (!shouldRun && sdkState.gameplayRunning) {
      sdkState.gameplayRunning = false;
      try {
        sdkState.ysdk?.features?.GameplayAPI?.stop();
      } catch (_) {}
    }
  }

  function flushCloudSave(force = false) {
    if (!sdkState.cloudDirty || !sdkState.player) return;
    const now = performance.now();
    if (!force && now - sdkState.lastCloudSave < 5000) return;
    sdkState.cloudDirty = false;
    sdkState.lastCloudSave = now;
    try {
      sdkState.player.setData({ bestScore: game.bestScore }, true).catch(() => {});
    } catch (_) {}
  }

  function showRewardedAd(onRewarded) {
    if (sdkState.adOpen) return;
    if (!sdkState.ysdk || !sdkState.ysdk.adv) {
      // Offline / local fallback: grant reward directly so game is testable locally
      onRewarded();
      return;
    }
    let rewarded = false;
    sdkState.adOpen = true;
    audio.suspend();
    syncGameplayAPI();

    try {
      sdkState.ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => {
            sdkState.adOpen = true;
            audio.suspend();
            syncGameplayAPI();
          },
          onRewarded: () => {
            rewarded = true;
          },
          onClose: () => {
            sdkState.adOpen = false;
            audio.resumeIfAllowed();
            if (rewarded) onRewarded();
            syncGameplayAPI();
          },
          onError: () => {
            sdkState.adOpen = false;
            audio.resumeIfAllowed();
            syncGameplayAPI();
          },
        },
      });
    } catch (_) {
      sdkState.adOpen = false;
      audio.resumeIfAllowed();
      syncGameplayAPI();
    }
  }

  function showInterstitialAd(onDone) {
    const finish = () => {
      if (typeof onDone === 'function') onDone();
    };
    if (sdkState.adOpen || !sdkState.ysdk || !sdkState.ysdk.adv) {
      finish();
      return;
    }
    const now = performance.now();
    if (now - sdkState.lastInterstitialAt < 45000) {
      finish();
      return;
    }
    sdkState.lastInterstitialAt = now;
    sdkState.adOpen = true;
    audio.suspend();
    syncGameplayAPI();

    try {
      sdkState.ysdk.adv.showFullscreenAdv({
        callbacks: {
          onOpen: () => {
            sdkState.adOpen = true;
            audio.suspend();
            syncGameplayAPI();
          },
          onClose: () => {
            sdkState.adOpen = false;
            audio.resumeIfAllowed();
            syncGameplayAPI();
            finish();
          },
          onError: () => {
            sdkState.adOpen = false;
            audio.resumeIfAllowed();
            syncGameplayAPI();
            finish();
          },
        },
      });
    } catch (_) {
      sdkState.adOpen = false;
      audio.resumeIfAllowed();
      syncGameplayAPI();
      finish();
    }
  }

  async function initYandexSDK() {
    if (typeof window.YaGames === 'undefined') {
      return;
    }
    try {
      const ysdk = await window.YaGames.init();
      sdkState.ysdk = ysdk;

      const sdkLang = ysdk?.environment?.i18n?.lang;
      if (sdkLang) applyLanguage(sdkLang);

      ysdk.on('game_api_pause', () => {
        sdkState.sdkPaused = true;
        audio.suspend();
        syncGameplayAPI();
      });

      ysdk.on('game_api_resume', () => {
        sdkState.sdkPaused = false;
        audio.resumeIfAllowed();
        syncGameplayAPI();
      });

      try {
        const player = await ysdk.getPlayer({ scopes: false });
        sdkState.player = player;
        const data = await player.getData(['bestScore']);
        if (data && typeof data.bestScore === 'number' && data.bestScore > game.bestScore) {
          game.bestScore = Math.floor(data.bestScore);
          updateScoreUI();
          safeStorageSet({ bestScore: game.bestScore, muted: audio.muted });
        }
      } catch (_) {}

      if (!sdkState.readyCalled) {
        sdkState.readyCalled = true;
        try {
          ysdk.features?.LoadingAPI?.ready();
        } catch (_) {}
      }
      try {
        ysdk.adv?.getBannerAdvStatus?.().then(({ stickyAdvIsShowing, reason }) => {
          if (!stickyAdvIsShowing && !reason) {
            ysdk.adv.showBannerAdv();
          }
        }).catch(() => {});
      } catch (_) {}
      syncGameplayAPI();
    } catch (_) {
      // Graceful offline fallback
    }
  }

  // =========================================================================
  // 3. PROCEDURAL WEB AUDIO SYNTHESIZER (ZERO external audio assets)
  // =========================================================================
  class NeonAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended' && !isLoopPaused()) {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    suspend() {
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }

    resumeIfAllowed() {
      if (this.muted || isLoopPaused()) return;
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    playDrop() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.09);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    playBounce(intensity) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const vol = Math.min(0.07, intensity * 0.00018);
      if (vol < 0.012) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + Math.random() * 45, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.055);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    playMerge(tier, combo) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Pentatonic ascending scale across 10 tiers + combo pitch lift
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
      const baseFreq = scale[Math.min(tier, scale.length - 1)] * (1 + Math.min(combo - 1, 5) * 0.06);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq * 0.85, now);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.14);

      osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.0, now + 0.18);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.25);
      osc2.stop(now + 0.25);
    }

    playZap() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    playShake() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.linearRampToValueAtTime(52, now + 0.26);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);
    }

    playWarning() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    playGameOver() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [392, 330, 261.6, 196];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.11);
        gain.gain.setValueAtTime(0.11, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 0.22);
      });
    }
  }

  const audio = new NeonAudio();

  // =========================================================================
  // 4. ORB TIERS (10 NEON COSMIC TIERS)
  // =========================================================================
  const TIERS = [
    { name: 'Cyan Spark',    r: 15, score: 2,    core: '#e0ffff', mid: '#00f5ff', rim: '#005e80', glow: '#00f5ff', style: 'spark' },
    { name: 'Cobalt Pulse',  r: 21, score: 6,    core: '#d4e8ff', mid: '#2979ff', rim: '#0a2575', glow: '#2979ff', style: 'pulse' },
    { name: 'Violet Nova',   r: 28, score: 14,   core: '#f3d9ff', mid: '#b537f2', rim: '#3f0c73', glow: '#b537f2', style: 'ring' },
    { name: 'Magenta Core',  r: 35, score: 28,   core: '#ffd6ea', mid: '#ff2a85', rim: '#6e0835', glow: '#ff2a85', style: 'core' },
    { name: 'Coral Flare',   r: 43, score: 50,   core: '#ffe0d4', mid: '#ff5e3a', rim: '#781908', glow: '#ff5e3a', style: 'bands' },
    { name: 'Amber Star',    r: 52, score: 85,   core: '#fff7cc', mid: '#ffb800', rim: '#784400', glow: '#ffb800', style: 'star' },
    { name: 'Lime Quasar',   r: 61, score: 140,  core: '#eaffcc', mid: '#7dff2b', rim: '#1d6600', glow: '#7dff2b', style: 'bands' },
    { name: 'Emerald Ring',  r: 71, score: 240,  core: '#d4fff0', mid: '#00e699', rim: '#00593d', glow: '#00e699', style: 'saturn' },
    { name: 'Plasma Giant',  r: 82, score: 420,  core: '#fff2b2', mid: '#ff4800', rim: '#6b0014', glow: '#ff6a00', style: 'corona' },
    { name: 'Supernova Sun', r: 94, score: 800,  core: '#ffffff', mid: '#ffe47a', rim: '#ff8800', glow: '#ffea80', style: 'supernova' },
  ];

  // =========================================================================
  // 5. WORLD & PHYSICS CONSTANTS
  // =========================================================================
  const WORLD_W = 420;
  const WORLD_H = 560;
  const WALL_PAD = 14;
  const FLOOR_Y = WORLD_H - 14;
  const LEFT_X = WALL_PAD;
  const RIGHT_X = WORLD_W - WALL_PAD;
  const SPAWN_Y = 50;
  const DANGER_Y = 104;
  const GRAVITY = 1080;
  const SUBSTEPS = 6;
  const FIXED_DT = 1 / 60;
  const DANGER_LIMIT = 3.0; // seconds above danger line -> Game Over

  // =========================================================================
  // 6. GAME STATE
  // =========================================================================
  const game = {
    started: false,
    userPaused: false,
    gameOver: false,
    score: 0,
    bestScore: 0,
    orbs: [],
    particles: [],
    shockwaves: [],
    popups: [],
    bolts: [],
    stars: [],
    currentTier: 0,
    nextTier: 1,
    aimX: WORLD_W / 2,
    dropCooldown: 0,
    dangerTimer: 0,
    lastWarningSec: 4,
    comboCount: 0,
    comboTimer: 0,
    shakeMag: 0,
    shakeX: 0,
    shakeY: 0,
    secondChanceUsed: false,
    nextOrbId: 1,
    time: 0,
  };

  // Generate subtle background starfield
  for (let i = 0; i < 42; i++) {
    game.stars.push({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      r: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.8,
    });
  }

  let windowFocused = true;
  let isPointerDown = false;

  function isLoopPaused() {
    return (
      !game.started ||
      game.userPaused ||
      sdkState.sdkPaused ||
      sdkState.adOpen ||
      document.hidden ||
      !windowFocused
    );
  }

  function pickSpawnTier() {
    const maxTier = game.score < 60 ? 2 : game.score < 220 ? 3 : 4;
    const weights = [38, 28, 18, 11, 5];
    let total = 0;
    for (let i = 0; i <= maxTier; i++) total += weights[i];
    let r = Math.random() * total;
    for (let i = 0; i <= maxTier; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }
    return 0;
  }

  function clampAimX(x, tier) {
    const rad = TIERS[tier].r;
    return Math.max(LEFT_X + rad + 2, Math.min(RIGHT_X - rad - 2, x));
  }

  function addScore(points) {
    game.score += points;
    if (game.score > game.bestScore) {
      game.bestScore = game.score;
      sdkState.cloudDirty = true;
      safeStorageSet({ bestScore: game.bestScore, muted: audio.muted });
      flushCloudSave(false);
    }
    updateScoreUI();
  }

  function resetRun() {
    game.orbs = [];
    game.particles = [];
    game.shockwaves = [];
    game.popups = [];
    game.bolts = [];
    game.score = 0;
    game.gameOver = false;
    game.userPaused = false;
    game.dangerTimer = 0;
    game.lastWarningSec = 4;
    game.comboCount = 0;
    game.comboTimer = 0;
    game.shakeMag = 0;
    game.secondChanceUsed = false;
    game.dropCooldown = 0.15;
    game.currentTier = 0;
    game.nextTier = 1;
    game.aimX = WORLD_W / 2;

    updateScoreUI();
    drawNextPreview();
    document.getElementById('gameover-overlay').classList.add('hidden');
    document.getElementById('pause-overlay').classList.add('hidden');
    document.getElementById('danger-badge').classList.add('hidden');
    document.getElementById('btn-second-chance').classList.remove('hidden');
    syncGameplayAPI();
  }

  function dropOrb() {
    if (!game.started || game.gameOver || isLoopPaused() || game.dropCooldown > 0) return;

    const tier = game.currentTier;
    const spec = TIERS[tier];
    const x = clampAimX(game.aimX, tier);
    const mass = spec.r * spec.r;

    game.orbs.push({
      id: game.nextOrbId++,
      tier,
      x,
      y: SPAWN_Y,
      vx: (Math.random() - 0.5) * 6,
      vy: 35,
      r: spec.r,
      mass,
      invMass: 1 / mass,
      angle: Math.random() * Math.PI * 2,
      omega: (Math.random() - 0.5) * 0.6,
      age: 0,
      scaleAnim: 0.78,
      merged: false,
    });

    audio.playDrop();
    game.dropCooldown = 0.42;
    game.currentTier = game.nextTier;
    game.nextTier = pickSpawnTier();
    game.aimX = clampAimX(game.aimX, game.currentTier);
    drawNextPreview();
  }

  // =========================================================================
  // 7. VISUAL EFFECTS (PARTICLES, SHOCKWAVES, FLOATING POPUPS, LIGHTNING)
  // =========================================================================
  function spawnBurst(x, y, color, count, speedMax) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 65 + Math.random() * speedMax;
      game.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        r: 2 + Math.random() * 3.2,
        color,
        life: 0.38 + Math.random() * 0.32,
        maxLife: 0.7,
      });
    }
  }

  function spawnShockwave(x, y, maxR, color) {
    game.shockwaves.push({
      x,
      y,
      r: 8,
      maxR,
      color,
      life: 0.36,
      maxLife: 0.36,
    });
  }

  function spawnPopup(x, y, text, color, scale = 1) {
    game.popups.push({
      x,
      y,
      text,
      color,
      scale,
      life: 0.85,
      maxLife: 0.85,
    });
  }

  // =========================================================================
  // 8. BOOSTERS (REWARDED VIDEO ACTIONS)
  // =========================================================================
  function triggerShakeBooster() {
    if (!game.started || game.gameOver || game.orbs.length === 0) return;
    showRewardedAd(() => {
      audio.playShake();
      game.shakeMag = Math.max(game.shakeMag, 14);
      for (const orb of game.orbs) {
        orb.vx += (Math.random() - 0.5) * 340;
        orb.vy -= 220 + Math.random() * 210;
        orb.omega += (Math.random() - 0.5) * 8;
      }
      spawnShockwave(WORLD_W / 2, FLOOR_Y - 120, 220, '#00f5ff');
    });
  }

  function triggerZapBooster() {
    if (!game.started || game.gameOver || game.orbs.length === 0) return;
    showRewardedAd(() => {
      // Find lowest 2 tiers currently present (preferring tier 0 & 1)
      let minTier = 9;
      for (const o of game.orbs) {
        if (o.tier < minTier) minTier = o.tier;
      }
      const maxZapTier = Math.min(minTier + 1, 3);
      const targets = game.orbs.filter((o) => o.tier <= maxZapTier);
      if (targets.length === 0) return;

      audio.playZap();
      game.shakeMag = Math.max(game.shakeMag, 8);
      let bonus = 0;

      for (const t of targets) {
        const spec = TIERS[t.tier];
        bonus += spec.score;
        spawnBurst(t.x, t.y, '#00f5ff', 12, 180);
        spawnShockwave(t.x, t.y, spec.r * 2.1, '#00f5ff');
        game.bolts.push({
          x1: WORLD_W / 2,
          y1: 0,
          x2: t.x,
          y2: t.y,
          life: 0.28,
          maxLife: 0.28,
        });
      }

      game.orbs = game.orbs.filter((o) => o.tier > maxZapTier);
      if (bonus > 0) {
        addScore(bonus);
        spawnPopup(WORLD_W / 2, WORLD_H * 0.45, `+${bonus}`, '#00f5ff', 1.25);
      }
    });
  }

  function triggerSecondChance() {
    if (!game.gameOver || game.secondChanceUsed) return;
    showRewardedAd(() => {
      game.secondChanceUsed = true;
      game.gameOver = false;
      game.dangerTimer = 0;
      game.lastWarningSec = 4;

      // Clear orbs in the upper half of the container
      const cutY = DANGER_Y + (FLOOR_Y - DANGER_Y) * 0.48;
      const kept = [];
      for (const o of game.orbs) {
        if (o.y < cutY) {
          spawnBurst(o.x, o.y, TIERS[o.tier].glow, 14, 210);
          spawnShockwave(o.x, o.y, o.r * 2, '#ff2a85');
        } else {
          kept.push(o);
        }
      }
      // Guarantee at least 3 highest orbs cleared if all were somehow below cutY
      if (kept.length === game.orbs.length && kept.length > 0) {
        kept.sort((a, b) => a.y - b.y);
        const removed = kept.splice(0, Math.min(4, kept.length));
        for (const o of removed) {
          spawnBurst(o.x, o.y, TIERS[o.tier].glow, 14, 210);
        }
      }
      game.orbs = kept;
      audio.playZap();
      game.shakeMag = 10;

      document.getElementById('gameover-overlay').classList.add('hidden');
      document.getElementById('danger-badge').classList.add('hidden');
      syncGameplayAPI();
    });
  }

  // =========================================================================
  // 9. RIGID-BODY 2D CIRCLE PHYSICS (SUB-STEPPED, JITTER-FREE, ZERO TUNNELING)
  // =========================================================================
  function stepPhysics(dt) {
    if (game.dropCooldown > 0) {
      game.dropCooldown = Math.max(0, game.dropCooldown - dt);
    }
    if (game.comboTimer > 0) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) game.comboCount = 0;
    }

    const subDt = dt / SUBSTEPS;
    const mergePairs = [];

    for (let s = 0; s < SUBSTEPS; s++) {
      const orbs = game.orbs;
      const n = orbs.length;

      // 1. Integrate forces & velocities
      for (let i = 0; i < n; i++) {
        const o = orbs[i];
        o.vy += GRAVITY * subDt;
        o.vx *= 0.9985;
        o.vy *= 0.9985;
        o.omega *= 0.992;

        // Clamp max speed to prevent tunneling
        const speedSq = o.vx * o.vx + o.vy * o.vy;
        if (speedSq > 1400 * 1400) {
          const inv = 1400 / Math.sqrt(speedSq);
          o.vx *= inv;
          o.vy *= inv;
        }

        o.x += o.vx * subDt;
        o.y += o.vy * subDt;
        o.angle += o.omega * subDt;

        // Floor & Wall constraints
        if (o.x - o.r < LEFT_X) {
          o.x = LEFT_X + o.r;
          if (o.vx < 0) o.vx = -o.vx * 0.22;
        } else if (o.x + o.r > RIGHT_X) {
          o.x = RIGHT_X - o.r;
          if (o.vx > 0) o.vx = -o.vx * 0.22;
        }

        if (o.y + o.r > FLOOR_Y) {
          o.y = FLOOR_Y - o.r;
          if (o.vy > 0) {
            if (o.vy > 140 && s === 0) audio.playBounce(o.vy);
            o.vy = -o.vy * 0.16;
            if (Math.abs(o.vy) < 12) o.vy = 0;
          }
          // Floor rolling friction
          o.vx *= 0.988;
          o.omega = o.vx / Math.max(o.r, 1);
        }
      }

      // 2. Circle-circle collision detection & resolution
      for (let i = 0; i < n; i++) {
        const a = orbs[i];
        if (a.merged) continue;
        for (let j = i + 1; j < n; j++) {
          const b = orbs[j];
          if (b.merged) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.r + b.r;
          const distSq = dx * dx + dy * dy;

          if (distSq < minDist * minDist) {
            // Same-tier merge!
            if (a.tier === b.tier) {
              a.merged = true;
              b.merged = true;
              mergePairs.push([a, b]);
              continue;
            }

            let dist = Math.sqrt(distSq);
            let nx = 0;
            let ny = 1;
            if (dist > 0.0001) {
              nx = dx / dist;
              ny = dy / dist;
            } else {
              dist = 0.0001;
              nx = Math.random() > 0.5 ? 1 : -1;
              ny = 0;
            }

            const overlap = minDist - dist;
            const totalInvMass = a.invMass + b.invMass;

            // Smooth positional correction (prevents sinking & jitter)
            const slop = 0.12;
            const percent = 0.82;
            const corrMag = (Math.max(overlap - slop, 0) / totalInvMass) * percent;
            a.x -= nx * corrMag * a.invMass;
            a.y -= ny * corrMag * a.invMass;
            b.x += nx * corrMag * b.invMass;
            b.y += ny * corrMag * b.invMass;

            // Relative velocity along normal
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              const restitution = velAlongNormal < -90 ? 0.16 : 0.0;
              const jImp = (-(1 + restitution) * velAlongNormal) / totalInvMass;
              const impX = jImp * nx;
              const impY = jImp * ny;

              a.vx -= impX * a.invMass;
              a.vy -= impY * a.invMass;
              b.vx += impX * b.invMass;
              b.vy += impY * b.invMass;

              // Tangential friction (prevents perpetual sliding)
              const tx = -ny;
              const ty = nx;
              const vt = rvx * tx + rvy * ty;
              const jt = (-vt * 0.12) / totalInvMass;
              a.vx -= jt * tx * a.invMass;
              a.vy -= jt * ty * a.invMass;
              b.vx += jt * tx * b.invMass;
              b.vy += jt * ty * b.invMass;

              // Subtle spin transfer
              a.omega += (vt / Math.max(a.r, 1)) * 0.04;
              b.omega -= (vt / Math.max(b.r, 1)) * 0.04;
            }
          }
        }
      }
    }

    // 3. Process merges outside substeps
    if (mergePairs.length > 0) {
      game.orbs = game.orbs.filter((o) => !o.merged);

      for (const [a, b] of mergePairs) {
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        game.comboCount += 1;
        game.comboTimer = 1.45;
        const mult = Math.min(game.comboCount, 6);

        if (a.tier === TIERS.length - 1) {
          // Twin Supernova Explosion!
          const pts = 2000 * mult;
          addScore(pts);
          audio.playMerge(9, mult);
          game.shakeMag = Math.max(game.shakeMag, 16);
          spawnBurst(mx, my, '#ffea80', 42, 340);
          spawnBurst(mx, my, '#ffffff', 22, 260);
          spawnShockwave(mx, my, 240, '#ffea80');
          spawnPopup(mx, my, `${T.supernova} +${pts}`, '#ffea80', 1.45);
        } else {
          const nextTier = a.tier + 1;
          const spec = TIERS[nextTier];
          const clampedX = Math.max(LEFT_X + spec.r, Math.min(RIGHT_X - spec.r, mx));
          const clampedY = Math.min(FLOOR_Y - spec.r, my);
          const mass = spec.r * spec.r;

          game.orbs.push({
            id: game.nextOrbId++,
            tier: nextTier,
            x: clampedX,
            y: clampedY,
            vx: (a.vx + b.vx) * 0.35,
            vy: Math.min((a.vy + b.vy) * 0.35, -55),
            r: spec.r,
            mass,
            invMass: 1 / mass,
            angle: (a.angle + b.angle) * 0.5,
            omega: (Math.random() - 0.5) * 1.4,
            age: 0.5,
            scaleAnim: 0.45,
            merged: false,
          });

          const pts = spec.score * mult;
          addScore(pts);
          audio.playMerge(nextTier, mult);
          game.shakeMag = Math.max(game.shakeMag, Math.min(11, 2.5 + nextTier * 0.9));
          spawnBurst(clampedX, clampedY, spec.glow, 12 + nextTier * 3, 120 + nextTier * 22);
          spawnShockwave(clampedX, clampedY, spec.r * 2.2, spec.glow);

          const label = mult > 1 ? `+${pts} ${T.combo} x${mult}!` : `+${pts}`;
          spawnPopup(clampedX, clampedY - spec.r * 0.5, label, spec.glow, mult > 1 ? 1.18 : 1.0);
        }
      }
    }

    // 4. Update orb animations & danger check
    let inDanger = false;
    for (const o of game.orbs) {
      o.age += dt;
      if (o.scaleAnim < 1) {
        o.scaleAnim = Math.min(1, o.scaleAnim + dt * 5.2);
      }
      // Settle tiny micro-velocities
      if (Math.abs(o.vx) < 2.2 && Math.abs(o.vy) < 2.2 && o.y + o.r >= FLOOR_Y - 1) {
        o.vx = 0;
        o.vy = 0;
        o.omega = 0;
      }
      // Danger zone: settled / aged orb protruding above DANGER_Y
      if (o.age > 0.85 && o.y - o.r < DANGER_Y) {
        inDanger = true;
      }
    }

    const badge = document.getElementById('danger-badge');
    const dangerText = document.getElementById('danger-text');

    if (inDanger) {
      game.dangerTimer += dt;
      const remain = Math.max(0, DANGER_LIMIT - game.dangerTimer);
      badge.classList.remove('hidden');
      dangerText.textContent = remain.toFixed(1) + 's';

      const secInt = Math.ceil(remain);
      if (secInt < game.lastWarningSec && secInt > 0) {
        game.lastWarningSec = secInt;
        audio.playWarning();
      }

      if (game.dangerTimer >= DANGER_LIMIT) {
        triggerGameOver();
      }
    } else {
      game.dangerTimer = Math.max(0, game.dangerTimer - dt * 2.2);
      if (game.dangerTimer <= 0.05) {
        game.dangerTimer = 0;
        game.lastWarningSec = 4;
        badge.classList.add('hidden');
      } else {
        dangerText.textContent = Math.max(0, DANGER_LIMIT - game.dangerTimer).toFixed(1) + 's';
      }
    }

    // 5. Update FX
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.vx *= 0.96;
      p.life -= dt;
      if (p.life <= 0) game.particles.splice(i, 1);
    }

    for (let i = game.shockwaves.length - 1; i >= 0; i--) {
      const sw = game.shockwaves[i];
      sw.life -= dt;
      const t = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.r = 8 + (sw.maxR - 8) * (1 - Math.pow(1 - t, 3));
      if (sw.life <= 0) game.shockwaves.splice(i, 1);
    }

    for (let i = game.popups.length - 1; i >= 0; i--) {
      const pop = game.popups[i];
      pop.y -= 42 * dt;
      pop.life -= dt;
      if (pop.life <= 0) game.popups.splice(i, 1);
    }

    for (let i = game.bolts.length - 1; i >= 0; i--) {
      game.bolts[i].life -= dt;
      if (game.bolts[i].life <= 0) game.bolts.splice(i, 1);
    }

    // 6. Screen shake decay
    if (game.shakeMag > 0.1) {
      game.shakeX = (Math.random() - 0.5) * 2 * game.shakeMag;
      game.shakeY = (Math.random() - 0.5) * 2 * game.shakeMag;
      game.shakeMag *= Math.pow(0.001, dt);
    } else {
      game.shakeMag = 0;
      game.shakeX = 0;
      game.shakeY = 0;
    }
  }

  function triggerGameOver() {
    game.gameOver = true;
    audio.playGameOver();
    flushCloudSave(true);

    document.getElementById('ui-go-score').textContent = String(game.score);
    document.getElementById('ui-go-best').textContent = String(game.bestScore);
    const scBtn = document.getElementById('btn-second-chance');
    if (game.secondChanceUsed) {
      scBtn.classList.add('hidden');
    } else {
      scBtn.classList.remove('hidden');
    }
    document.getElementById('gameover-overlay').classList.remove('hidden');
    document.getElementById('danger-badge').classList.add('hidden');
    syncGameplayAPI();

    // Interstitial ad at logical Game Over pause
    showInterstitialAd();
  }

  // =========================================================================
  // 10. RENDERING (CRISP NEON ORBS, CONTAINER, AIM LINE, NEXT & EVO PREVIEWS)
  // =========================================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const nextCanvas = document.getElementById('next-canvas');
  const nextCtx = nextCanvas.getContext('2d');
  const evoCanvas = document.getElementById('evo-canvas');
  const evoCtx = evoCanvas.getContext('2d');

  let canvasScale = 1;
  let canvasDpr = 1;

  function drawNeonOrb(c, x, y, r, tierIdx, angle = 0, alpha = 1) {
    const spec = TIERS[tierIdx];
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);

    // Outer glow halo
    const halo = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.42);
    halo.addColorStop(0, spec.glow + '55');
    halo.addColorStop(1, spec.glow + '00');
    c.fillStyle = halo;
    c.beginPath();
    c.arc(0, 0, r * 1.42, 0, Math.PI * 2);
    c.fill();

    // Supernova rays (tier 9) or plasma corona (tier 8)
    if (spec.style === 'supernova' || spec.style === 'corona') {
      c.save();
      c.rotate(angle * 0.5 + game.time * 0.6);
      const spikes = spec.style === 'supernova' ? 12 : 8;
      c.strokeStyle = spec.glow + '88';
      c.lineWidth = spec.style === 'supernova' ? 3 : 2;
      for (let i = 0; i < spikes; i++) {
        const a = (Math.PI * 2 * i) / spikes;
        c.beginPath();
        c.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
        c.lineTo(Math.cos(a) * r * 1.24, Math.sin(a) * r * 1.24);
        c.stroke();
      }
      c.restore();
    }

    // Core sphere body
    const body = c.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.08, 0, 0, r);
    body.addColorStop(0, spec.core);
    body.addColorStop(0.55, spec.mid);
    body.addColorStop(1, spec.rim);
    c.fillStyle = body;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();

    // Rotating internal cosmic motifs
    c.save();
    c.beginPath();
    c.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    c.clip();
    c.rotate(angle);

    if (spec.style === 'spark') {
      c.strokeStyle = 'rgba(255,255,255,0.85)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-r * 0.45, 0); c.lineTo(r * 0.45, 0);
      c.moveTo(0, -r * 0.45); c.lineTo(0, r * 0.45);
      c.stroke();
    } else if (spec.style === 'pulse' || spec.style === 'core') {
      c.strokeStyle = 'rgba(255,255,255,0.45)';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      c.stroke();
    } else if (spec.style === 'bands') {
      c.fillStyle = 'rgba(255,255,255,0.18)';
      c.fillRect(-r, -r * 0.35, r * 2, r * 0.22);
      c.fillRect(-r, r * 0.14, r * 2, r * 0.16);
    } else if (spec.style === 'star' || spec.style === 'supernova') {
      c.fillStyle = 'rgba(255,255,255,0.72)';
      c.beginPath();
      const pts = spec.style === 'supernova' ? 6 : 4;
      for (let i = 0; i < pts * 2; i++) {
        const rr = i % 2 === 0 ? r * 0.52 : r * 0.2;
        const a = (Math.PI * i) / pts;
        if (i === 0) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
    }
    c.restore();

    // Orbital ring for ring / saturn tiers
    if (spec.style === 'ring' || spec.style === 'saturn') {
      c.save();
      c.rotate(angle * 0.35 - 0.35);
      c.strokeStyle = spec.style === 'saturn' ? 'rgba(212,255,240,0.75)' : 'rgba(243,217,255,0.6)';
      c.lineWidth = spec.style === 'saturn' ? 3.2 : 2;
      c.beginPath();
      c.ellipse(0, 0, r * 1.18, r * 0.32, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // Bright neon rim
    c.strokeStyle = spec.core + 'aa';
    c.lineWidth = Math.max(1.2, r * 0.045);
    c.beginPath();
    c.arc(0, 0, r - 0.8, 0, Math.PI * 2);
    c.stroke();

    // Specular glass highlight (fixed light source top-left)
    c.fillStyle = 'rgba(255, 255, 255, 0.42)';
    c.beginPath();
    c.ellipse(-r * 0.32, -r * 0.34, r * 0.28, r * 0.14, -Math.PI / 4, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  function renderMain() {
    ctx.save();
    ctx.setTransform(canvasDpr * canvasScale, 0, 0, canvasDpr * canvasScale, 0, 0);

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    bg.addColorStop(0, '#090f26');
    bg.addColorStop(1, '#050814');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Subtle twinkling stars
    for (const st of game.stars) {
      const a = 0.2 + 0.35 * Math.sin(game.time * st.speed + st.phase);
      ctx.fillStyle = `rgba(180, 225, 255, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(game.shakeX, game.shakeY);

    // Container interior glow
    ctx.fillStyle = 'rgba(10, 18, 44, 0.55)';
    ctx.fillRect(LEFT_X, DANGER_Y, RIGHT_X - LEFT_X, FLOOR_Y - DANGER_Y);

    // Danger threshold line
    const dangerPulse = game.dangerTimer > 0 ? 0.55 + 0.45 * Math.sin(game.time * 14) : 0.38;
    ctx.save();
    ctx.strokeStyle = game.dangerTimer > 0
      ? `rgba(255, 42, 102, ${dangerPulse.toFixed(2)})`
      : 'rgba(255, 94, 138, 0.35)';
    ctx.lineWidth = game.dangerTimer > 0 ? 2.5 : 1.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(LEFT_X + 2, DANGER_Y);
    ctx.lineTo(RIGHT_X - 2, DANGER_Y);
    ctx.stroke();
    ctx.restore();

    // Glowing container walls (left, bottom, right)
    ctx.save();
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(LEFT_X, DANGER_Y - 12);
    ctx.lineTo(LEFT_X, FLOOR_Y);
    ctx.lineTo(RIGHT_X, FLOOR_Y);
    ctx.lineTo(RIGHT_X, DANGER_Y - 12);
    ctx.stroke();
    ctx.restore();

    // Aim laser line + poised orb at top
    if (game.started && !game.gameOver && game.dropCooldown <= 0.08) {
      const ax = clampAimX(game.aimX, game.currentTier);
      const spec = TIERS[game.currentTier];

      ctx.save();
      const laser = ctx.createLinearGradient(ax, SPAWN_Y, ax, FLOOR_Y);
      laser.addColorStop(0, spec.glow + '99');
      laser.addColorStop(1, spec.glow + '08');
      ctx.strokeStyle = laser;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(ax, SPAWN_Y + spec.r);
      ctx.lineTo(ax, FLOOR_Y);
      ctx.stroke();
      ctx.restore();

      drawNeonOrb(ctx, ax, SPAWN_Y, spec.r, game.currentTier, 0, 0.94);
    }

    // Shockwaves
    for (const sw of game.shockwaves) {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.85;
      ctx.lineWidth = 3 * a + 1;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Orbs
    for (const o of game.orbs) {
      // Elastic overshoot on merge pop
      const s = o.scaleAnim < 1 ? 0.55 + 0.52 * Math.sin(o.scaleAnim * Math.PI * 0.65) : 1;
      drawNeonOrb(ctx, o.x, o.y, o.r * s, o.tier, o.angle, 1);
    }

    // Lightning bolts (Zap booster)
    for (const b of game.bolts) {
      const a = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = '#00f5ff';
      ctx.shadowBlur = 14;
      ctx.globalAlpha = a;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      const segs = 5;
      for (let k = 1; k < segs; k++) {
        const t = k / segs;
        const jx = b.x1 + (b.x2 - b.x1) * t + (Math.random() - 0.5) * 26;
        const jy = b.y1 + (b.y2 - b.y1) * t + (Math.random() - 0.5) * 16;
        ctx.lineTo(jx, jy);
      }
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of game.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score / combo popups
    for (const pop of game.popups) {
      const a = Math.max(0, pop.life / pop.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${Math.round(18 * pop.scale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = pop.color;
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 6;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawNextPreview() {
    const w = nextCanvas.width;
    const h = nextCanvas.height;
    nextCtx.clearRect(0, 0, w, h);
    const tier = game.nextTier;
    const drawR = Math.min(24, Math.max(12, TIERS[tier].r * 0.62));
    drawNeonOrb(nextCtx, w / 2, h / 2, drawR, tier, 0, 1);
  }

  function drawEvolutionStrip() {
    const w = evoCanvas.width;
    const h = evoCanvas.height;
    evoCtx.clearRect(0, 0, w, h);
    const count = TIERS.length;
    const step = w / count;
    for (let i = 0; i < count; i++) {
      const cx = step * i + step * 0.5;
      const cy = h * 0.5;
      const r = 4.2 + i * 0.55;
      drawNeonOrb(evoCtx, cx, cy, r, i, 0, 1);
    }
  }

  function updateScoreUI() {
    document.getElementById('ui-score').textContent = String(game.score);
    document.getElementById('ui-best').textContent = String(game.bestScore);
  }

  function updateSoundIcons() {
    document.querySelectorAll('.ico-sound-on').forEach((el) => el.classList.toggle('hidden', audio.muted));
    document.querySelectorAll('.ico-sound-off').forEach((el) => el.classList.toggle('hidden', !audio.muted));
  }

  // =========================================================================
  // 11. RESPONSIVE CANVAS SIZING (ZERO SCROLLBARS ON ALL VIEWPORTS)
  // =========================================================================
  function resizeCanvas() {
    const stage = document.getElementById('stage-wrap');
    const shell = document.getElementById('canvas-shell');
    const rect = stage.getBoundingClientRect();
    const availW = Math.max(120, rect.width - 4);
    const availH = Math.max(160, rect.height - 4);

    const aspect = WORLD_W / WORLD_H;
    let cssW = availW;
    let cssH = cssW / aspect;
    if (cssH > availH) {
      cssH = availH;
      cssW = cssH * aspect;
    }

    cssW = Math.floor(cssW);
    cssH = Math.floor(cssH);

    canvasDpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasScale = cssW / WORLD_W;

    shell.style.width = `${cssW}px`;
    shell.style.height = `${cssH}px`;

    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * canvasDpr);
    canvas.height = Math.round(cssH * canvasDpr);
  }

  // =========================================================================
  // 12. INPUT HANDLING (MOUSE + TOUCH + KEYBOARD)
  // =========================================================================
  function clientToWorldX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return WORLD_W / 2;
    const norm = (clientX - rect.left) / rect.width;
    return clampAimX(norm * WORLD_W, game.currentTier);
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!game.started || game.gameOver || isLoopPaused()) return;
    e.preventDefault();
    audio.ensureContext();
    isPointerDown = true;
    game.aimX = clientToWorldX(e.clientX);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!game.started || game.gameOver || isLoopPaused()) return;
    if (e.pointerType === 'mouse' || isPointerDown) {
      game.aimX = clientToWorldX(e.clientX);
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!isPointerDown) return;
    isPointerDown = false;
    game.aimX = clientToWorldX(e.clientX);
    dropOrb();
  });

  canvas.addEventListener('pointercancel', () => {
    isPointerDown = false;
  });

  window.addEventListener('keydown', (e) => {
    if (!game.started || game.gameOver || isLoopPaused()) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      game.aimX = clampAimX(game.aimX - 24, game.currentTier);
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      game.aimX = clampAimX(game.aimX + 24, game.currentTier);
    } else if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') {
      e.preventDefault();
      audio.ensureContext();
      dropOrb();
    }
  });

  // Disable context menu & dragstart globally (Yandex Games requirement)
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dragstart', (e) => e.preventDefault());

  // Lifecycle & visibility pause/resume
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      audio.suspend();
    } else {
      audio.resumeIfAllowed();
    }
    syncGameplayAPI();
  });

  window.addEventListener('blur', () => {
    windowFocused = false;
    audio.suspend();
    syncGameplayAPI();
  });

  window.addEventListener('focus', () => {
    windowFocused = true;
    audio.resumeIfAllowed();
    syncGameplayAPI();
  });

  window.addEventListener('resize', resizeCanvas);

  // =========================================================================
  // 13. UI BUTTON HANDLERS
  // =========================================================================
  function toggleSound() {
    audio.muted = !audio.muted;
    if (audio.muted) {
      audio.suspend();
    } else {
      audio.ensureContext();
    }
    updateSoundIcons();
    safeStorageSet({ bestScore: game.bestScore, muted: audio.muted });
  }

  function handleRestartClick() {
    if (!game.started) return;
    audio.ensureContext();
    showInterstitialAd(() => {
      resetRun();
    });
  }

  document.getElementById('btn-play').addEventListener('click', () => {
    audio.ensureContext();
    game.started = true;
    document.getElementById('start-overlay').classList.add('hidden');
    resetRun();
  });

  document.getElementById('btn-resume').addEventListener('click', () => {
    game.userPaused = false;
    document.getElementById('pause-overlay').classList.add('hidden');
    audio.resumeIfAllowed();
    syncGameplayAPI();
  });

  document.getElementById('btn-pause').addEventListener('click', () => {
    if (!game.started || game.gameOver) return;
    game.userPaused = true;
    document.getElementById('pause-overlay').classList.remove('hidden');
    audio.suspend();
    syncGameplayAPI();
  });

  document.getElementById('btn-go-restart').addEventListener('click', () => {
    audio.ensureContext();
    resetRun();
  });

  document.getElementById('btn-restart').addEventListener('click', handleRestartClick);
  document.getElementById('btn-restart-m').addEventListener('click', handleRestartClick);

  document.getElementById('btn-sound').addEventListener('click', toggleSound);
  document.getElementById('btn-sound-m').addEventListener('click', toggleSound);

  document.getElementById('btn-shake').addEventListener('click', triggerShakeBooster);
  document.getElementById('btn-zap').addEventListener('click', triggerZapBooster);
  document.getElementById('btn-second-chance').addEventListener('click', triggerSecondChance);

  // =========================================================================
  // 14. MAIN LOOP (FIXED TIMESTEP ACCUMULATOR)
  // =========================================================================
  let lastTime = performance.now();
  let accumulator = 0;

  function loop(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    if (!isLoopPaused() && !game.gameOver) {
      game.time += rawDt;
      accumulator += rawDt;
      while (accumulator >= FIXED_DT) {
        stepPhysics(FIXED_DT);
        accumulator -= FIXED_DT;
      }
    }

    renderMain();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // 15. BOOTSTRAP
  // =========================================================================
  function boot() {
    applyLanguage(detectInitialLang());

    const saved = safeStorageGet();
    if (saved) {
      if (typeof saved.bestScore === 'number' && saved.bestScore >= 0) {
        game.bestScore = Math.floor(saved.bestScore);
      }
      if (typeof saved.muted === 'boolean') {
        audio.muted = saved.muted;
      }
    }

    updateScoreUI();
    updateSoundIcons();
    resizeCanvas();
    drawNextPreview();
    drawEvolutionStrip();

    initYandexSDK();
    requestAnimationFrame(loop);
  }

  boot();
})();
