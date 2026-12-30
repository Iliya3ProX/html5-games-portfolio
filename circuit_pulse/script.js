(() => {
  'use strict';

  // =========================================================================
  // 1. CONSTANTS & LOCALIZATION
  // =========================================================================
  const TOTAL_LEVELS = 120;
  const INTERSTITIAL_COOLDOWN_MS = 90000;
  const STORAGE_KEY = 'circuit_pulse_save_v1';

  const TIERS = [
    { start: 1, end: 15, size: 4 },
    { start: 16, end: 45, size: 5 },
    { start: 46, end: 85, size: 6 },
    { start: 86, end: 120, size: 7 }
  ];

  // Bitmask directions: N=1, E=2, S=4, W=8
  const DIR_N = 1;
  const DIR_E = 2;
  const DIR_S = 4;
  const DIR_W = 8;
  const DIRS = [
    { bit: DIR_N, opp: DIR_S, dx: 0, dy: -1 },
    { bit: DIR_E, opp: DIR_W, dx: 1, dy: 0 },
    { bit: DIR_S, opp: DIR_N, dx: 0, dy: 1 },
    { bit: DIR_W, opp: DIR_E, dx: -1, dy: 0 }
  ];

  const I18N = {
    ru: {
      title: 'Неоновая электросхема',
      lvlShort: (n) => `УР. ${n}`,
      lvlFull: (n) => `Уровень ${n}`,
      dailyShort: 'ВЫЗОВ',
      dailyFull: 'Ежедневный вызов',
      moves: 'ХОДЫ',
      nodes: 'УЗЛЫ',
      reset: 'Сброс',
      ad: 'Реклама',
      hint: 'Подсказка +2',
      winTitle: 'Схема собрана!',
      dailyWinTitle: 'Вызов пройден!',
      winMoves: 'Ходов',
      winPar: 'Цель (3★)',
      replay: 'Повтор',
      next: 'Далее',
      toCampaign: 'К уровням',
      pauseTitle: 'Пауза',
      pauseDesc: 'Вращайте элементы схемы, чтобы запитать все неоновые узлы от центрального ядра.',
      sfxLbl: 'Звуковые эффекты',
      humLbl: 'Фоновый гул сети',
      resume: 'Продолжить',
      chooseLevel: 'Выбор уровня',
      levelsTitle: 'Уровни',
      streakSub: (n, done) => done ? `Пройдено сегодня · Серия: ${n}` : `Серия: ${n} дн.`,
      play: 'Играть',
      done: 'Готово',
      tutorial: 'Нажимайте на плитки, чтобы повернуть их и запитать все узлы',
      toastHintApplied: (k) => `Выставлено плиток: ${k}`,
      toastNoHintNeeded: 'Все плитки уже на месте!',
      toastAdError: 'Реклама временно недоступна',
      toastAdSkipped: 'Досмотрите рекламу для получения подсказки',
      toastDailyDone: 'Ежедневный вызов уже пройден сегодня!'
    },
    en: {
      title: 'Circuit Pulse',
      lvlShort: (n) => `LVL ${n}`,
      lvlFull: (n) => `Level ${n}`,
      dailyShort: 'DAILY',
      dailyFull: 'Daily Challenge',
      moves: 'MOVES',
      nodes: 'NODES',
      reset: 'Reset',
      ad: 'Ad',
      hint: 'Hint +2',
      winTitle: 'Circuit Complete!',
      dailyWinTitle: 'Daily Complete!',
      winMoves: 'Moves',
      winPar: 'Par (3★)',
      replay: 'Replay',
      next: 'Next',
      toCampaign: 'Levels',
      pauseTitle: 'Paused',
      pauseDesc: 'Tap tiles to rotate neon circuit pieces and power every target node from the central core.',
      sfxLbl: 'Sound Effects',
      humLbl: 'Ambient Power Hum',
      resume: 'Resume',
      chooseLevel: 'Select Level',
      levelsTitle: 'Levels',
      streakSub: (n, done) => done ? `Completed today · Streak: ${n}` : `Streak: ${n}d`,
      play: 'Play',
      done: 'Done',
      tutorial: 'Tap tiles to rotate & connect all glowing nodes to the core',
      toastHintApplied: (k) => `Aligned ${k} circuit tile${k > 1 ? 's' : ''}`,
      toastNoHintNeeded: 'All tiles are already aligned!',
      toastAdError: 'Ad is currently unavailable',
      toastAdSkipped: 'Watch the full ad to receive the hint',
      toastDailyDone: 'Today\'s challenge is already completed!'
    }
  };

  let lang = 'en';
  function detectLang(sdkLang) {
    const raw = (sdkLang || navigator.language || 'en').toLowerCase();
    const ruCodes = ['ru', 'be', 'kk', 'uk', 'uz'];
    return ruCodes.some((c) => raw.startsWith(c)) ? 'ru' : 'en';
  }
  const t = () => I18N[lang];

  // =========================================================================
  // 2. PROCEDURAL WEB AUDIO ENGINE
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.humEnabled = true;
      this.suspendedBySystem = false;
      this.humGain = null;
      this.humStarted = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended' && !this.suspendedBySystem) {
        this.ctx.resume().catch(() => {});
      }
      this.updateHum();
      return this.ctx;
    }

    setSystemPaused(paused) {
      this.suspendedBySystem = paused;
      if (!this.ctx) return;
      if (paused) {
        if (this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.updateHum();
      }
    }

    updateHum() {
      if (!this.ctx) return;
      const shouldRun = this.sfxEnabled && this.humEnabled && !this.suspendedBySystem;
      if (shouldRun && !this.humStarted) {
        try {
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc1.type = 'sine';
          osc2.type = 'triangle';
          osc1.frequency.value = 55;
          osc2.frequency.value = 110.5;
          filter.type = 'lowpass';
          filter.frequency.value = 150;
          gain.gain.value = 0.022;
          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          osc1.start();
          osc2.start();
          this.humGain = gain;
          this.humStarted = true;
        } catch (e) {}
      } else if (this.humGain) {
        const now = this.ctx.currentTime;
        this.humGain.gain.cancelScheduledValues(now);
        this.humGain.gain.setTargetAtTime(shouldRun ? 0.022 : 0.0001, now, 0.08);
      }
    }

    playClick() {
      if (!this.sfxEnabled || this.suspendedBySystem) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Crisp mechanical-neon click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    playCoreTap() {
      if (!this.sfxEnabled || this.suspendedBySystem) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    playConnect(poweredCount, totalTargets) {
      if (!this.sfxEnabled || this.suspendedBySystem) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Ascending pentatonic notes
      const scale = [330, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const idx = Math.min(scale.length - 1, Math.max(0, Math.floor((poweredCount / Math.max(1, totalTargets)) * (scale.length - 1))));
      const freq = scale[idx];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    playHint() {
      if (!this.sfxEnabled || this.suspendedBySystem) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        gain.gain.setValueAtTime(0.1, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.24);
      });
    }

    playWin() {
      if (!this.sfxEnabled || this.suspendedBySystem) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Rich neon Cmaj9 arpeggio + chord
      const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];
      chord.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        const start = now + i * 0.055;
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.72);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.75);
      });
    }
  }

  const sound = new SoundEngine();

  // =========================================================================
  // 3. PERSISTENCE & YANDEX GAMES SDK v2 WRAPPER
  // =========================================================================
  const defaultSave = () => ({
    maxUnlockedLevel: 1,
    currentLevel: 1,
    stars: {},
    dailyCompleted: {},
    dailyStreak: 0,
    lastDailyDate: '',
    sfxEnabled: true,
    humEnabled: true
  });

  let saveData = defaultSave();
  let saveDirty = false;
  let ysdk = null;
  let yplayer = null;
  let gameplayActive = false;
  let adActive = false;
  let systemPaused = false;
  let lastInterstitialTime = 0;

  function loadLocalSave() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        saveData = Object.assign(defaultSave(), parsed);
        if (!saveData.stars || typeof saveData.stars !== 'object') saveData.stars = {};
        if (!saveData.dailyCompleted || typeof saveData.dailyCompleted !== 'object') saveData.dailyCompleted = {};
      }
    } catch (e) {}
  }

  function writeLocalSave() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (e) {}
  }

  function mergeSaveData(remote) {
    if (!remote || typeof remote !== 'object') return;
    if (typeof remote.maxUnlockedLevel === 'number') {
      saveData.maxUnlockedLevel = Math.min(TOTAL_LEVELS, Math.max(saveData.maxUnlockedLevel, remote.maxUnlockedLevel));
    }
    if (remote.stars && typeof remote.stars === 'object') {
      for (const [k, v] of Object.entries(remote.stars)) {
        const cur = saveData.stars[k] || 0;
        if (typeof v === 'number' && v > cur) saveData.stars[k] = v;
      }
    }
    if (remote.dailyCompleted && typeof remote.dailyCompleted === 'object') {
      for (const [k, v] of Object.entries(remote.dailyCompleted)) {
        if (v) saveData.dailyCompleted[k] = true;
      }
    }
    if (typeof remote.dailyStreak === 'number' && remote.dailyStreak > saveData.dailyStreak) {
      saveData.dailyStreak = remote.dailyStreak;
    }
    if (typeof remote.lastDailyDate === 'string' && remote.lastDailyDate > (saveData.lastDailyDate || '')) {
      saveData.lastDailyDate = remote.lastDailyDate;
    }
    writeLocalSave();
  }

  let cloudFlushTimer = null;
  function markSaveDirty(immediate = false) {
    writeLocalSave();
    saveDirty = true;
    if (!yplayer) return;
    if (immediate) {
      flushCloudSave();
    } else if (!cloudFlushTimer) {
      cloudFlushTimer = setTimeout(() => {
        cloudFlushTimer = null;
        flushCloudSave();
      }, 2500);
    }
  }

  function flushCloudSave() {
    if (!saveDirty || !yplayer) return;
    saveDirty = false;
    try {
      yplayer.setData({
        maxUnlockedLevel: saveData.maxUnlockedLevel,
        currentLevel: saveData.currentLevel,
        stars: saveData.stars,
        dailyCompleted: saveData.dailyCompleted,
        dailyStreak: saveData.dailyStreak,
        lastDailyDate: saveData.lastDailyDate
      }).catch(() => {
        saveDirty = true;
      });
    } catch (e) {
      saveDirty = true;
    }
  }

  function isAnyModalOpen() {
    return !els.modalWin.hidden || !els.modalPause.hidden || !els.modalLevels.hidden;
  }

  function syncGameplayState() {
    if (!ysdk) return;
    const shouldPlay = !isAnyModalOpen() && !adActive && !systemPaused && !document.hidden && !state.won;
    if (shouldPlay && !gameplayActive) {
      gameplayActive = true;
      try { ysdk.features?.GameplayAPI?.start(); } catch (e) {}
    } else if (!shouldPlay && gameplayActive) {
      gameplayActive = false;
      try { ysdk.features?.GameplayAPI?.stop(); } catch (e) {}
    }
  }

  function setSystemPause(paused) {
    systemPaused = paused;
    sound.setSystemPaused(paused || adActive);
    syncGameplayState();
  }

  async function initYandexSDK() {
    if (typeof window.YaGames === 'undefined') {
      lang = detectLang(null);
      applyLocalization();
      return;
    }
    try {
      ysdk = await window.YaGames.init();
      const sdkLang = ysdk?.environment?.i18n?.lang;
      lang = detectLang(sdkLang);
      applyLocalization();

      if (typeof ysdk.on === 'function') {
        ysdk.on('game_api_pause', () => setSystemPause(true));
        ysdk.on('game_api_resume', () => setSystemPause(false));
      }

      try {
        yplayer = await ysdk.getPlayer({ scopes: false });
        const remote = await yplayer.getData();
        mergeSaveData(remote);
        if (saveData.currentLevel > saveData.maxUnlockedLevel) {
          saveData.currentLevel = saveData.maxUnlockedLevel;
        }
        updateDailyUI();
      } catch (e) {
        yplayer = null;
      }

      try { ysdk.features?.LoadingAPI?.ready(); } catch (e) {}
      try {
        ysdk.adv?.getBannerAdvStatus?.().then(({ stickyAdvIsShowing, reason }) => {
          if (!stickyAdvIsShowing && !reason) {
            ysdk.adv.showBannerAdv();
          }
        }).catch(() => {});
      } catch (e) {}
      syncGameplayState();
    } catch (e) {
      lang = detectLang(null);
      applyLocalization();
    }
  }

  function showRewardedHintAd(onReward) {
    if (adActive) return;
    if (!ysdk || !ysdk.adv || typeof ysdk.adv.showRewardedVideo !== 'function') {
      // Local offline fallback (when YaGames SDK is not present)
      onReward();
      return;
    }
    adActive = true;
    sound.setSystemPaused(true);
    syncGameplayState();
    let rewarded = false;
    try {
      ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => {
            adActive = true;
            sound.setSystemPaused(true);
            syncGameplayState();
          },
          onRewarded: () => {
            rewarded = true;
          },
          onClose: () => {
            adActive = false;
            sound.setSystemPaused(systemPaused);
            syncGameplayState();
            if (rewarded) {
              onReward();
            } else {
              showToast(t().toastAdSkipped);
            }
          },
          onError: () => {
            adActive = false;
            sound.setSystemPaused(systemPaused);
            syncGameplayState();
            showToast(t().toastAdError);
          }
        }
      });
    } catch (e) {
      adActive = false;
      sound.setSystemPaused(systemPaused);
      syncGameplayState();
      showToast(t().toastAdError);
    }
  }

  function showInterstitialThen(callback) {
    const now = Date.now();
    const canShow =
      ysdk &&
      ysdk.adv &&
      typeof ysdk.adv.showFullscreenAdv === 'function' &&
      !adActive &&
      state.level >= 2 &&
      now - lastInterstitialTime >= INTERSTITIAL_COOLDOWN_MS;

    if (!canShow) {
      callback();
      return;
    }
    adActive = true;
    sound.setSystemPaused(true);
    syncGameplayState();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      adActive = false;
      lastInterstitialTime = Date.now();
      sound.setSystemPaused(systemPaused);
      syncGameplayState();
      callback();
    };
    try {
      ysdk.adv.showFullscreenAdv({
        callbacks: {
          onOpen: () => {
            adActive = true;
            sound.setSystemPaused(true);
            syncGameplayState();
          },
          onClose: () => finish(),
          onError: () => finish()
        }
      });
    } catch (e) {
      finish();
    }
  }

  // =========================================================================
  // 4. DETERMINISTIC PUZZLE GENERATOR (120+ LEVELS + DAILY CHALLENGE)
  // =========================================================================
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let tVal = Math.imul(a ^ (a >>> 15), 1 | a);
      tVal = (tVal + Math.imul(tVal ^ (tVal >>> 7), 61 | tVal)) ^ tVal;
      return ((tVal ^ (tVal >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getTodayUTC() {
    const d = new Date();
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getYesterdayUTC() {
    const d = new Date(Date.now() - 86400000);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function rotMask(mask, steps) {
    const s = ((steps % 4) + 4) % 4;
    let m = mask & 0xf;
    for (let i = 0; i < s; i++) {
      m = ((m << 1) | (m >> 3)) & 0xf;
    }
    return m;
  }

  function popcount4(m) {
    let c = 0;
    if (m & 1) c++;
    if (m & 2) c++;
    if (m & 4) c++;
    if (m & 8) c++;
    return c;
  }

  function isStraightMask(m) {
    return m === (DIR_N | DIR_S) || m === (DIR_E | DIR_W);
  }

  function getLevelSize(levelNum) {
    for (const tier of TIERS) {
      if (levelNum >= tier.start && levelNum <= tier.end) return tier.size;
    }
    return 7;
  }

  function generatePuzzle(size, baseSeed) {
    let attempt = 0;
    while (attempt < 20) {
      const rng = mulberry32((baseSeed + attempt * 9973) >>> 0);
      attempt++;

      const masks = Array.from({ length: size }, () => new Array(size).fill(0));
      const visited = Array.from({ length: size }, () => new Array(size).fill(false));

      const cx = Math.floor(size / 2);
      const cy = Math.floor(size / 2);
      visited[cy][cx] = true;
      const active = [{ x: cx, y: cy }];

      // Growing Tree spanning tree: mix of newest (corridors) and random (branches)
      while (active.length > 0) {
        const pickNewest = rng() < 0.58;
        const idx = pickNewest ? active.length - 1 : Math.floor(rng() * active.length);
        const cur = active[idx];

        const neighbors = [];
        for (const d of DIRS) {
          const nx = cur.x + d.dx;
          const ny = cur.y + d.dy;
          if (nx >= 0 && nx < size && ny >= 0 && ny < size && !visited[ny][nx]) {
            neighbors.push({ nx, ny, d });
          }
        }

        if (neighbors.length === 0) {
          active.splice(idx, 1);
          continue;
        }

        const chosen = neighbors[Math.floor(rng() * neighbors.length)];
        masks[cur.y][cur.x] |= chosen.d.bit;
        masks[chosen.ny][chosen.nx] |= chosen.d.opp;
        visited[chosen.ny][chosen.nx] = true;
        active.push({ x: chosen.nx, y: chosen.ny });
      }

      // Count targets (leaves, excluding center source)
      let targetCount = 0;
      const tiles = [];
      for (let y = 0; y < size; y++) {
        const row = [];
        for (let x = 0; x < size; x++) {
          const isSource = x === cx && y === cy;
          const solMask = masks[y][x];
          const deg = popcount4(solMask);
          const isTarget = !isSource && deg === 1;
          if (isTarget) targetCount++;
          const isCross = solMask === 15;
          row.push({
            x,
            y,
            solMask,
            rot: 0, // current clockwise offset from solMask (0 means solved)
            visualAngle: 0,
            targetAngle: 0,
            isSource,
            isTarget,
            isCross,
            locked: isSource || isCross,
            powered: isSource,
            hop: isSource ? 0 : -1,
            pulseFlash: 0
          });
        }
        tiles.push(row);
      }

      if (targetCount < 3) continue;

      // Scramble tiles deterministically
      let optimalMoves = 0;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const tile = tiles[y][x];
          if (tile.locked) continue;

          if (isStraightMask(tile.solMask)) {
            // Straight pipe: 0 or 1
            const offset = rng() < 0.7 ? 1 : 0;
            tile.rot = offset;
          } else {
            // Asymmetric pipe: bias toward scrambled (1, 2, 3)
            const r = rng();
            if (r < 0.14) tile.rot = 0;
            else if (r < 0.44) tile.rot = 1;
            else if (r < 0.72) tile.rot = 2;
            else tile.rot = 3;
          }

          tile.visualAngle = (tile.rot * Math.PI) / 2;
          tile.targetAngle = tile.visualAngle;
          optimalMoves += tileMovesToSolve(tile);
        }
      }

      // Guarantee puzzle isn't trivially solved
      if (optimalMoves < size) {
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const tile = tiles[y][x];
            if (!tile.locked && tile.rot === 0) {
              tile.rot = 1;
              tile.visualAngle = Math.PI / 2;
              tile.targetAngle = Math.PI / 2;
            }
          }
        }
        optimalMoves = computeOptimalMoves(tiles);
      }

      return {
        size,
        cx,
        cy,
        tiles,
        totalTargets: targetCount,
        optimalMoves,
        par3: Math.ceil(optimalMoves * 1.2) + 1,
        par2: Math.ceil(optimalMoves * 1.7) + 3
      };
    }
    return null;
  }

  function tileMovesToSolve(tile) {
    if (tile.locked) return 0;
    const curMask = rotMask(tile.solMask, tile.rot);
    if (curMask === tile.solMask) return 0;
    if (isStraightMask(tile.solMask)) return 1;
    return (4 - (tile.rot % 4)) % 4;
  }

  function computeOptimalMoves(tiles) {
    let sum = 0;
    for (const row of tiles) {
      for (const tile of row) {
        sum += tileMovesToSolve(tile);
      }
    }
    return sum;
  }

  // =========================================================================
  // 5. GAME STATE & POWER PROPAGATION
  // =========================================================================
  const state = {
    mode: 'campaign', // 'campaign' | 'daily'
    level: 1,
    dailyDate: getTodayUTC(),
    puzzle: null,
    moves: 0,
    poweredTargets: 0,
    won: false,
    winTime: 0,
    particles: [],
    ripples: [],
    time: 0,
    hoverCell: null
  };

  function getTileMask(tile) {
    return rotMask(tile.solMask, tile.rot);
  }

  function propagatePower(emitEffects = false) {
    const p = state.puzzle;
    if (!p) return;

    const prevPowered = new Set();
    for (let y = 0; y < p.size; y++) {
      for (let x = 0; x < p.size; x++) {
        const tile = p.tiles[y][x];
        if (tile.powered) prevPowered.add(y * p.size + x);
        tile.powered = false;
        tile.hop = -1;
      }
    }

    const queue = [{ x: p.cx, y: p.cy, hop: 0 }];
    const src = p.tiles[p.cy][p.cx];
    src.powered = true;
    src.hop = 0;

    let poweredTargets = 0;
    let newlyPoweredTargets = 0;
    let newlyPoweredAny = 0;

    while (queue.length > 0) {
      const cur = queue.shift();
      const tile = p.tiles[cur.y][cur.x];
      const mask = getTileMask(tile);

      for (const d of DIRS) {
        if (!(mask & d.bit)) continue;
        const nx = cur.x + d.dx;
        const ny = cur.y + d.dy;
        if (nx < 0 || nx >= p.size || ny < 0 || ny >= p.size) continue;
        const nb = p.tiles[ny][nx];
        if (nb.powered) continue;
        const nbMask = getTileMask(nb);
        if (nbMask & d.opp) {
          nb.powered = true;
          nb.hop = cur.hop + 1;
          if (!prevPowered.has(ny * p.size + nx)) {
            newlyPoweredAny++;
            nb.pulseFlash = 1.0;
            if (nb.isTarget) {
              newlyPoweredTargets++;
              if (emitEffects) spawnNodeSparks(nx, ny, '#00e676', 14);
            } else if (emitEffects) {
              spawnNodeSparks(nx, ny, '#00f0ff', 5);
            }
          }
          queue.push({ x: nx, y: ny, hop: nb.hop });
        }
      }
    }

    for (let y = 0; y < p.size; y++) {
      for (let x = 0; x < p.size; x++) {
        if (p.tiles[y][x].isTarget && p.tiles[y][x].powered) {
          poweredTargets++;
        }
      }
    }

    state.poweredTargets = poweredTargets;
    updateHUD();

    if (emitEffects && (newlyPoweredTargets > 0 || newlyPoweredAny > 0)) {
      if (newlyPoweredTargets > 0) {
        sound.playConnect(poweredTargets, p.totalTargets);
      }
    }

    // Check win condition
    if (!state.won && poweredTargets === p.totalTargets) {
      handleLevelWin();
    }
  }

  function calcCurrentStars() {
    if (!state.puzzle) return 3;
    if (state.moves <= state.puzzle.par3) return 3;
    if (state.moves <= state.puzzle.par2) return 2;
    return 1;
  }

  function handleLevelWin() {
    state.won = true;
    state.winTime = state.time;
    const earned = calcCurrentStars();
    sound.playWin();

    // Celebration sparks on all target nodes + core
    const p = state.puzzle;
    spawnRipple(p.cx, p.cy, '#00f0ff', 2.6);
    for (let y = 0; y < p.size; y++) {
      for (let x = 0; x < p.size; x++) {
        const tile = p.tiles[y][x];
        if (tile.isTarget || tile.isSource) {
          spawnNodeSparks(x, y, tile.isSource ? '#ffb300' : '#00e676', 18);
        }
      }
    }

    if (state.mode === 'campaign') {
      const prevStars = saveData.stars[state.level] || 0;
      if (earned > prevStars) saveData.stars[state.level] = earned;
      if (state.level >= saveData.maxUnlockedLevel && state.level < TOTAL_LEVELS) {
        saveData.maxUnlockedLevel = state.level + 1;
      }
      saveData.currentLevel = Math.min(TOTAL_LEVELS, state.level + 1);
      markSaveDirty(true);
    } else {
      const today = getTodayUTC();
      if (!saveData.dailyCompleted[today]) {
        saveData.dailyCompleted[today] = true;
        if (saveData.lastDailyDate === getYesterdayUTC()) {
          saveData.dailyStreak = (saveData.dailyStreak || 0) + 1;
        } else if (saveData.lastDailyDate !== today) {
          saveData.dailyStreak = 1;
        }
        saveData.lastDailyDate = today;
        markSaveDirty(true);
      }
      updateDailyUI();
    }

    syncGameplayState();

    // Show win modal after a short juicy celebration delay
    setTimeout(() => {
      if (!state.won) return;
      openWinModal(earned);
    }, 680);
  }

  function loadCampaignLevel(levelNum) {
    const clamped = Math.max(1, Math.min(TOTAL_LEVELS, levelNum));
    state.mode = 'campaign';
    state.level = clamped;
    saveData.currentLevel = clamped;
    writeLocalSave();

    const size = getLevelSize(clamped);
    const seed = (Math.imul(clamped, 2654435761) ^ 0x5a17c3) >>> 0;
    startPuzzle(size, seed);
  }

  function loadDailyChallenge() {
    const today = getTodayUTC();
    state.mode = 'daily';
    state.dailyDate = today;
    const dow = new Date().getUTCDay();
    const size = dow === 0 || dow === 5 || dow === 6 ? 6 : 5;
    const seed = hashString('circuit-pulse-daily-' + today);
    startPuzzle(size, seed);
  }

  function startPuzzle(size, seed) {
    state.puzzle = generatePuzzle(size, seed);
    state.moves = 0;
    state.won = false;
    state.particles = [];
    state.ripples = [];
    closeAllModals();
    propagatePower(false);
    updateHUD();
    updateDailyUI();
    els.tutorialHint.hidden = !(state.mode === 'campaign' && state.level === 1);
    syncGameplayState();
  }

  function resetCurrentLevel() {
    if (state.mode === 'daily') {
      loadDailyChallenge();
    } else {
      loadCampaignLevel(state.level);
    }
  }

  function applyHintReward() {
    const p = state.puzzle;
    if (!p || state.won) return;

    // Collect unsolved tiles, prioritizing tiles adjacent to powered frontier
    const candidates = [];
    for (let y = 0; y < p.size; y++) {
      for (let x = 0; x < p.size; x++) {
        const tile = p.tiles[y][x];
        if (tile.locked) continue;
        if (getTileMask(tile) === tile.solMask) continue;
        // Priority: adjacent to a powered tile
        let nearPowered = false;
        for (const d of DIRS) {
          const nx = x + d.dx;
          const ny = y + d.dy;
          if (nx >= 0 && nx < p.size && ny >= 0 && ny < p.size && p.tiles[ny][nx].powered) {
            nearPowered = true;
            break;
          }
        }
        candidates.push({ tile, nearPowered, dist: Math.abs(x - p.cx) + Math.abs(y - p.cy) });
      }
    }

    if (candidates.length === 0) {
      showToast(t().toastNoHintNeeded);
      return;
    }

    candidates.sort((a, b) => {
      if (a.nearPowered !== b.nearPowered) return a.nearPowered ? -1 : 1;
      return a.dist - b.dist;
    });

    const toFix = candidates.slice(0, 2);
    toFix.forEach(({ tile }) => {
      const steps = tileMovesToSolve(tile);
      tile.rot = (tile.rot + steps) % 4;
      tile.targetAngle += (steps * Math.PI) / 2;
      tile.locked = true;
      tile.pulseFlash = 1.0;
      spawnNodeSparks(tile.x, tile.y, '#ffb300', 16);
      spawnRipple(tile.x, tile.y, '#ffb300', 1.2);
    });

    sound.playHint();
    showToast(t().toastHintApplied(toFix.length));
    propagatePower(true);
  }

  // =========================================================================
  // 6. CANVAS RENDERING & PARTICLES
  // =========================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  let boardPx = 400;
  let padPx = 14;
  let cellPx = 80;
  let dpr = 1;

  function resizeCanvas() {
    const frame = document.getElementById('canvasFrame');
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const avail = Math.floor(Math.min(rect.width, rect.height));
    boardPx = Math.max(200, Math.min(avail, 660));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.style.width = boardPx + 'px';
    canvas.style.height = boardPx + 'px';
    canvas.width = Math.floor(boardPx * dpr);
    canvas.height = Math.floor(boardPx * dpr);

    padPx = Math.max(10, Math.round(boardPx * 0.03));
    if (state.puzzle) {
      cellPx = (boardPx - padPx * 2) / state.puzzle.size;
    }
  }

  function cellCenter(gx, gy) {
    return {
      x: padPx + (gx + 0.5) * cellPx,
      y: padPx + (gy + 0.5) * cellPx
    };
  }

  function spawnNodeSparks(gx, gy, color, count) {
    const c = cellCenter(gx, gy);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 130;
      state.particles.push({
        x: c.x,
        y: c.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.4,
        maxLife: 0.75,
        size: 1.8 + Math.random() * 2.6,
        color
      });
    }
  }

  function spawnRipple(gx, gy, color, scale = 1.0) {
    const c = cellCenter(gx, gy);
    state.ripples.push({
      x: c.x,
      y: c.y,
      r: cellPx * 0.18,
      maxR: cellPx * 0.75 * scale,
      life: 0.45,
      maxLife: 0.45,
      color
    });
  }

  function drawRoundedRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function renderFrame(dt) {
    const p = state.puzzle;
    if (!p) return;
    cellPx = (boardPx - padPx * 2) / p.size;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Board background
    const bgGrad = ctx.createRadialGradient(
      boardPx * 0.5, boardPx * 0.5, boardPx * 0.08,
      boardPx * 0.5, boardPx * 0.5, boardPx * 0.72
    );
    bgGrad.addColorStop(0, '#0d1930');
    bgGrad.addColorStop(1, '#070d1b');
    ctx.fillStyle = bgGrad;
    drawRoundedRect(ctx, 0, 0, boardPx, boardPx, 16);
    ctx.fill();

    // Board border
    ctx.strokeStyle = state.won ? 'rgba(0, 230, 118, 0.7)' : 'rgba(0, 240, 255, 0.28)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 1, 1, boardPx - 2, boardPx - 2, 15);
    ctx.stroke();

    // Subtle PCB corner bolts
    const boltOff = Math.max(6, padPx * 0.5);
    ctx.fillStyle = 'rgba(0, 240, 255, 0.28)';
    [[boltOff, boltOff], [boardPx - boltOff, boltOff], [boltOff, boardPx - boltOff], [boardPx - boltOff, boardPx - boltOff]].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    const gap = Math.max(3, cellPx * 0.065);
    const tileRad = Math.max(6, cellPx * 0.14);
    const wireW = Math.max(5, cellPx * 0.16);
    const coreW = Math.max(2, wireW * 0.36);

    // Render tiles
    for (let y = 0; y < p.size; y++) {
      for (let x = 0; x < p.size; x++) {
        const tile = p.tiles[y][x];

        // Smooth rotation interpolation
        const diff = tile.targetAngle - tile.visualAngle;
        if (Math.abs(diff) > 0.002) {
          tile.visualAngle += diff * Math.min(1, dt * 18);
        } else {
          tile.visualAngle = tile.targetAngle;
        }
        if (tile.pulseFlash > 0) {
          tile.pulseFlash = Math.max(0, tile.pulseFlash - dt * 2.4);
        }

        const tx = padPx + x * cellPx;
        const ty = padPx + y * cellPx;
        const cx = tx + cellPx * 0.5;
        const cy = ty + cellPx * 0.5;

        // Tile base plate
        const isHover = state.hoverCell && state.hoverCell.x === x && state.hoverCell.y === y && !tile.locked;
        ctx.fillStyle = tile.powered
          ? 'rgba(12, 28, 52, 0.94)'
          : (isHover ? 'rgba(17, 30, 54, 0.92)' : 'rgba(10, 18, 34, 0.88)');
        drawRoundedRect(ctx, tx + gap, ty + gap, cellPx - gap * 2, cellPx - gap * 2, tileRad);
        ctx.fill();

        // Tile border
        if (tile.locked && !tile.isSource && !tile.isCross) {
          ctx.strokeStyle = 'rgba(255, 179, 0, 0.55)';
          ctx.lineWidth = 1.4;
        } else if (tile.powered) {
          ctx.strokeStyle = `rgba(0, 240, 255, ${0.28 + tile.pulseFlash * 0.5})`;
          ctx.lineWidth = 1.2;
        } else {
          ctx.strokeStyle = isHover ? 'rgba(0, 240, 255, 0.32)' : 'rgba(65, 100, 145, 0.22)';
          ctx.lineWidth = 1;
        }
        ctx.stroke();

        // Draw rotated wires (base solMask rotated by visualAngle)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tile.visualAngle);

        const half = cellPx * 0.5;
        const m = tile.solMask;

        // Live electric pulse intensity radiating outward by hop distance
        const wave = tile.powered
          ? 0.5 + 0.5 * Math.sin(state.time * 5.2 - tile.hop * 0.72)
          : 0;

        // Draw wire arms
        const drawArms = (strokeColor, lineW, shadowBlur, shadowCol) => {
          ctx.save();
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = lineW;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          if (shadowBlur > 0) {
            ctx.shadowBlur = shadowBlur;
            ctx.shadowColor = shadowCol;
          }
          ctx.beginPath();
          if (m & DIR_N) { ctx.moveTo(0, 0); ctx.lineTo(0, -half); }
          if (m & DIR_E) { ctx.moveTo(0, 0); ctx.lineTo(half, 0); }
          if (m & DIR_S) { ctx.moveTo(0, 0); ctx.lineTo(0, half); }
          if (m & DIR_W) { ctx.moveTo(0, 0); ctx.lineTo(-half, 0); }
          ctx.stroke();
          ctx.restore();
        };

        if (tile.powered) {
          const glowCol = state.won ? '#00e676' : '#00f0ff';
          const outerCol = state.won
            ? `rgb(${Math.round(0 + wave * 60)}, ${Math.round(220 + wave * 35)}, ${Math.round(135 + wave * 50)})`
            : `rgb(${Math.round(0 + wave * 55)}, ${Math.round(205 + wave * 50)}, 255)`;
          drawArms(outerCol, wireW, 12 + wave * 8 + tile.pulseFlash * 10, glowCol);
          drawArms(`rgba(230, 253, 255, ${0.72 + wave * 0.28})`, coreW, 0, 'transparent');
        } else {
          drawArms('#273b59', wireW, 0, 'transparent');
          drawArms('#365178', coreW * 0.85, 0, 'transparent');
        }

        // Center hub for junctions
        if (!tile.isSource && !tile.isTarget) {
          ctx.beginPath();
          ctx.arc(0, 0, wireW * 0.56, 0, Math.PI * 2);
          ctx.fillStyle = tile.powered ? '#9ef8ff' : '#2f476b';
          ctx.fill();
        }

        // Target Node (Capacitor / Lamp)
        if (tile.isTarget) {
          const r = cellPx * 0.22;
          ctx.save();
          if (tile.powered) {
            ctx.shadowBlur = 16 + wave * 8;
            ctx.shadowColor = '#00e676';
            ctx.fillStyle = '#00e676';
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#eafff3';
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#141e36';
            ctx.strokeStyle = '#ff2e97';
            ctx.lineWidth = Math.max(2, cellPx * 0.045);
            ctx.shadowBlur = 8;
            ctx.shadowColor = 'rgba(255, 46, 151, 0.6)';
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = 'rgba(255, 46, 151, 0.45)';
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Central Power Core
        if (tile.isSource) {
          const r = cellPx * 0.29;
          const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
          ctx.save();
          // Outer hex frame
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            const px = Math.cos(a) * (r * 1.15);
            const py = Math.sin(a) * (r * 1.15);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = '#0d1a33';
          ctx.strokeStyle = '#00f0ff';
          ctx.lineWidth = 2.2;
          ctx.shadowBlur = 16 + pulse * 8;
          ctx.shadowColor = '#00f0ff';
          ctx.fill();
          ctx.stroke();

          // Inner glowing amber core
          ctx.beginPath();
          ctx.arc(0, 0, r * (0.64 + pulse * 0.08), 0, Math.PI * 2);
          ctx.fillStyle = '#ffb300';
          ctx.shadowBlur = 14;
          ctx.shadowColor = '#ffb300';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
          ctx.fillStyle = '#fff9e6';
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();

        // Golden lock dot in corner for hint-locked tiles
        if (tile.locked && !tile.isSource && !tile.isCross) {
          ctx.save();
          ctx.fillStyle = '#ffb300';
          ctx.shadowBlur = 6;
          ctx.shadowColor = '#ffb300';
          ctx.beginPath();
          ctx.arc(tx + cellPx - gap - 6, ty + gap + 6, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Render ripples
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.life -= dt;
      if (rp.life <= 0) {
        state.ripples.splice(i, 1);
        continue;
      }
      const prog = 1 - rp.life / rp.maxLife;
      const curR = rp.r + (rp.maxR - rp.r) * prog;
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = (1 - prog) * 0.7;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, curR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Render spark particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.08, dt);
      pt.vy *= Math.pow(0.08, dt);
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * alpha + 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    const dt = Math.min(rawDt, 0.05);

    if (!systemPaused && !adActive) {
      state.time += dt;
      renderFrame(dt);
    }
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // 7. INPUT HANDLING (POINTER / TOUCH / MOUSE)
  // =========================================================================
  function getCellFromClient(clientX, clientY) {
    const p = state.puzzle;
    if (!p) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const gx = Math.floor((x - padPx) / cellPx);
    const gy = Math.floor((y - padPx) / cellPx);
    if (gx < 0 || gx >= p.size || gy < 0 || gy >= p.size) return null;
    return { x: gx, y: gy };
  }

  function handleTileTap(gx, gy) {
    const p = state.puzzle;
    if (!p || state.won || isAnyModalOpen() || adActive || systemPaused) return;

    sound.ensureContext();
    const tile = p.tiles[gy][gx];
    if (tile.isSource) {
      sound.playCoreTap();
      spawnRipple(gx, gy, '#ffb300', 1.1);
      return;
    }
    if (tile.locked) {
      spawnRipple(gx, gy, '#ffb300', 0.65);
      return;
    }

    tile.rot = (tile.rot + 1) % 4;
    tile.targetAngle += Math.PI / 2;
    state.moves++;
    els.tutorialHint.hidden = true;

    sound.playClick();
    spawnRipple(gx, gy, '#00f0ff', 0.8);
    propagatePower(true);
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    const cell = getCellFromClient(e.clientX, e.clientY);
    if (cell) handleTileTap(cell.x, cell.y);
  });

  canvas.addEventListener('pointermove', (e) => {
    state.hoverCell = getCellFromClient(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoverCell = null;
  });

  // Disable context menu & dragstart globally for Yandex Games compliance
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dragstart', (e) => e.preventDefault());

  // =========================================================================
  // 8. UI BINDINGS, MODALS & LOCALIZATION
  // =========================================================================
  const els = {
    hudLevelLabel: document.getElementById('hudLevelLabel'),
    hudDailyText: document.getElementById('hudDailyText'),
    hudStreakBadge: document.getElementById('hudStreakBadge'),
    lblMoves: document.getElementById('lblMoves'),
    lblNodes: document.getElementById('lblNodes'),
    hudMoves: document.getElementById('hudMoves'),
    hudPowered: document.getElementById('hudPowered'),
    hudTotal: document.getElementById('hudTotal'),
    hudStars: document.getElementById('hudStars'),
    btnLevels: document.getElementById('btnLevels'),
    btnDaily: document.getElementById('btnDaily'),
    btnSound: document.getElementById('btnSound'),
    icoSoundOn: document.getElementById('icoSoundOn'),
    icoSoundOff: document.getElementById('icoSoundOff'),
    btnPause: document.getElementById('btnPause'),
    btnReset: document.getElementById('btnReset'),
    btnResetText: document.getElementById('btnResetText'),
    btnHint: document.getElementById('btnHint'),
    adTagText: document.getElementById('adTagText'),
    btnHintText: document.getElementById('btnHintText'),
    tutorialHint: document.getElementById('tutorialHint'),
    toast: document.getElementById('toast'),
    // Win modal
    modalWin: document.getElementById('modalWin'),
    winTitle: document.getElementById('winTitle'),
    winSubtitle: document.getElementById('winSubtitle'),
    winStars: document.getElementById('winStars'),
    winMovesLbl: document.getElementById('winMovesLbl'),
    winMovesVal: document.getElementById('winMovesVal'),
    winBestLbl: document.getElementById('winBestLbl'),
    winParVal: document.getElementById('winParVal'),
    btnWinReplay: document.getElementById('btnWinReplay'),
    btnWinNext: document.getElementById('btnWinNext'),
    // Pause modal
    modalPause: document.getElementById('modalPause'),
    pauseTitle: document.getElementById('pauseTitle'),
    pauseDesc: document.getElementById('pauseDesc'),
    setSfxLbl: document.getElementById('setSfxLbl'),
    setHumLbl: document.getElementById('setHumLbl'),
    chkSfx: document.getElementById('chkSfx'),
    chkHum: document.getElementById('chkHum'),
    btnResume: document.getElementById('btnResume'),
    btnPauseLevels: document.getElementById('btnPauseLevels'),
    // Levels modal
    modalLevels: document.getElementById('modalLevels'),
    levelsTitle: document.getElementById('levelsTitle'),
    btnCloseLevels: document.getElementById('btnCloseLevels'),
    dailyBannerTitle: document.getElementById('dailyBannerTitle'),
    dailyBannerSub: document.getElementById('dailyBannerSub'),
    btnPlayDailyModal: document.getElementById('btnPlayDailyModal'),
    tierTabs: document.getElementById('tierTabs'),
    levelsGrid: document.getElementById('levelsGrid')
  };

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function applyLocalization() {
    const tr = t();
    document.documentElement.lang = lang;
    document.title = tr.title;
    els.hudDailyText.textContent = tr.dailyShort;
    els.lblMoves.textContent = tr.moves;
    els.lblNodes.textContent = tr.nodes;
    els.btnResetText.textContent = tr.reset;
    els.adTagText.textContent = tr.ad;
    els.btnHintText.textContent = tr.hint;
    els.tutorialHint.textContent = tr.tutorial;
    els.winMovesLbl.textContent = tr.winMoves;
    els.winBestLbl.textContent = tr.winPar;
    els.btnWinReplay.textContent = tr.replay;
    els.pauseTitle.textContent = tr.pauseTitle;
    els.pauseDesc.textContent = tr.pauseDesc;
    els.setSfxLbl.textContent = tr.sfxLbl;
    els.setHumLbl.textContent = tr.humLbl;
    els.btnResume.textContent = tr.resume;
    els.btnPauseLevels.textContent = tr.chooseLevel;
    els.levelsTitle.textContent = tr.levelsTitle;
    els.dailyBannerTitle.textContent = tr.dailyFull;
    updateHUD();
    updateDailyUI();
  }

  function updateHUD() {
    const tr = t();
    els.hudLevelLabel.textContent = state.mode === 'daily' ? tr.dailyShort : tr.lvlShort(state.level);
    els.btnDaily.classList.toggle('active-daily', state.mode === 'daily');
    els.hudMoves.textContent = String(state.moves);
    if (state.puzzle) {
      els.hudPowered.textContent = String(state.poweredTargets);
      els.hudTotal.textContent = String(state.puzzle.totalTargets);
    }
    const stars = calcCurrentStars();
    const starNodes = els.hudStars.querySelectorAll('.star');
    starNodes.forEach((el, idx) => {
      el.classList.toggle('active', idx < stars);
    });
    els.btnHint.disabled = state.won;
  }

  function updateDailyUI() {
    const tr = t();
    const today = getTodayUTC();
    const doneToday = Boolean(saveData.dailyCompleted[today]);
    const streak = saveData.dailyStreak || 0;
    if (streak > 0) {
      els.hudStreakBadge.textContent = String(streak);
      els.hudStreakBadge.hidden = false;
    } else {
      els.hudStreakBadge.hidden = true;
    }
    els.dailyBannerSub.textContent = tr.streakSub(streak, doneToday);
    els.btnPlayDailyModal.textContent = doneToday ? tr.done : tr.play;
  }

  function updateSoundIcons() {
    els.icoSoundOn.hidden = !sound.sfxEnabled;
    els.icoSoundOff.hidden = sound.sfxEnabled;
    els.chkSfx.checked = sound.sfxEnabled;
    els.chkHum.checked = sound.humEnabled;
  }

  function closeAllModals() {
    els.modalWin.hidden = true;
    els.modalPause.hidden = true;
    els.modalLevels.hidden = true;
    syncGameplayState();
  }

  function openWinModal(earnedStars) {
    const tr = t();
    els.winTitle.textContent = state.mode === 'daily' ? tr.dailyWinTitle : tr.winTitle;
    els.winSubtitle.textContent = state.mode === 'daily' ? state.dailyDate : tr.lvlFull(state.level);
    els.winMovesVal.textContent = String(state.moves);
    els.winParVal.textContent = String(state.puzzle ? state.puzzle.par3 : 0);
    els.btnWinNext.textContent = state.mode === 'daily' || state.level >= TOTAL_LEVELS ? tr.toCampaign : tr.next;

    const nodes = els.winStars.querySelectorAll('.win-star');
    nodes.forEach((n, idx) => {
      n.classList.toggle('earned', idx < earnedStars);
    });

    els.modalWin.hidden = false;
    syncGameplayState();
  }

  let selectedTier = 0;
  function renderLevelsGrid(tierIdx) {
    selectedTier = tierIdx;
    const tier = TIERS[tierIdx] || TIERS[0];
    els.tierTabs.querySelectorAll('.tier-tab').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === tierIdx);
    });
    els.levelsGrid.innerHTML = '';

    for (let lvl = tier.start; lvl <= tier.end; lvl++) {
      const unlocked = lvl <= saveData.maxUnlockedLevel;
      const earned = saveData.stars[lvl] || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lvl-cell' + (unlocked ? '' : ' locked') + (state.mode === 'campaign' && state.level === lvl ? ' current' : '');
      btn.disabled = !unlocked;

      const numSpan = document.createElement('span');
      numSpan.textContent = String(lvl);
      const starsSpan = document.createElement('span');
      starsSpan.className = 'lvl-stars';
      for (let s = 1; s <= 3; s++) {
        const st = document.createElement('span');
        st.textContent = '★';
        if (s <= earned) st.className = 'lit';
        starsSpan.appendChild(st);
      }

      btn.appendChild(numSpan);
      btn.appendChild(starsSpan);
      if (unlocked) {
        btn.addEventListener('click', () => {
          sound.playClick();
          loadCampaignLevel(lvl);
        });
      }
      els.levelsGrid.appendChild(btn);
    }
  }

  function openLevelsModal() {
    updateDailyUI();
    const curTier = TIERS.findIndex((tr) => state.level >= tr.start && state.level <= tr.end);
    renderLevelsGrid(curTier >= 0 ? curTier : 0);
    els.modalPause.hidden = true;
    els.modalWin.hidden = true;
    els.modalLevels.hidden = false;
    syncGameplayState();
  }

  // Button listeners
  els.btnLevels.addEventListener('click', () => {
    sound.playClick();
    openLevelsModal();
  });

  els.btnDaily.addEventListener('click', () => {
    sound.playClick();
    loadDailyChallenge();
  });

  els.btnSound.addEventListener('click', () => {
    sound.sfxEnabled = !sound.sfxEnabled;
    saveData.sfxEnabled = sound.sfxEnabled;
    writeLocalSave();
    updateSoundIcons();
    sound.updateHum();
    if (sound.sfxEnabled) sound.playClick();
  });

  els.btnPause.addEventListener('click', () => {
    sound.playClick();
    els.modalPause.hidden = false;
    syncGameplayState();
  });

  els.btnResume.addEventListener('click', () => {
    sound.playClick();
    closeAllModals();
  });

  els.btnPauseLevels.addEventListener('click', () => {
    sound.playClick();
    openLevelsModal();
  });

  els.btnCloseLevels.addEventListener('click', () => {
    sound.playClick();
    closeAllModals();
  });

  els.btnPlayDailyModal.addEventListener('click', () => {
    sound.playClick();
    loadDailyChallenge();
  });

  els.tierTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tier-tab');
    if (!btn) return;
    sound.playClick();
    renderLevelsGrid(Number(btn.dataset.tier) || 0);
  });

  els.chkSfx.addEventListener('change', () => {
    sound.sfxEnabled = els.chkSfx.checked;
    saveData.sfxEnabled = sound.sfxEnabled;
    writeLocalSave();
    updateSoundIcons();
    sound.updateHum();
  });

  els.chkHum.addEventListener('change', () => {
    sound.humEnabled = els.chkHum.checked;
    saveData.humEnabled = sound.humEnabled;
    writeLocalSave();
    sound.updateHum();
  });

  els.btnReset.addEventListener('click', () => {
    sound.playClick();
    resetCurrentLevel();
  });

  els.btnHint.addEventListener('click', () => {
    if (state.won) return;
    sound.playClick();
    showRewardedHintAd(() => {
      applyHintReward();
    });
  });

  els.btnWinReplay.addEventListener('click', () => {
    sound.playClick();
    resetCurrentLevel();
  });

  els.btnWinNext.addEventListener('click', () => {
    sound.playClick();
    if (state.mode === 'daily' || state.level >= TOTAL_LEVELS) {
      openLevelsModal();
      return;
    }
    const nextLvl = state.level + 1;
    els.modalWin.hidden = true;
    showInterstitialThen(() => {
      loadCampaignLevel(nextLvl);
    });
  });

  // Visibility & Focus Pause / Resume (Mandatory Yandex Games compliance)
  document.addEventListener('visibilitychange', () => {
    setSystemPause(document.hidden);
  });
  window.addEventListener('blur', () => {
    setSystemPause(true);
  });
  window.addEventListener('focus', () => {
    if (!document.hidden) setSystemPause(false);
  });

  // Resize handling
  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => resizeCanvas());
    ro.observe(document.getElementById('canvasFrame'));
  }

  // =========================================================================
  // 9. BOOTSTRAP
  // =========================================================================
  loadLocalSave();
  sound.sfxEnabled = saveData.sfxEnabled !== false;
  sound.humEnabled = saveData.humEnabled !== false;
  updateSoundIcons();

  lang = detectLang(null);
  applyLocalization();

  const startLvl = Math.max(1, Math.min(saveData.maxUnlockedLevel, saveData.currentLevel || 1));
  loadCampaignLevel(startLvl);
  resizeCanvas();
  requestAnimationFrame(loop);

  initYandexSDK();
})();
