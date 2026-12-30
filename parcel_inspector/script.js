(() => {
  'use strict';

  // Prevent right-click context menu & image/element dragging
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('dragstart', (e) => e.preventDefault());

  const STORAGE_KEY = 'parcel_inspector_save_v1';

  // ---------------- Localization (100% RU + EN) ----------------
  const I18N = {
    ru: {
      title: 'ИНСПЕКТОР ПОСЫЛОК',
      customsDept: 'ТАМОЖЕННЫЙ ПОСТ #4',
      subtitle: 'Проверяй вес, штампы и содержимое на рентгене. Пропускай честные посылки — отсеивай контрабанду!',
      currentDay: 'Текущая смена',
      balance: 'Баланс',
      endlessBest: 'Рекорд (Беск.)',
      startShift: 'Начать смену',
      endlessMode: 'Бесконечный режим',
      upgrades: 'Улучшения',
      controlsHint: 'Управление: A / ← Отклонить • Space Рентген • D / → Одобрить',
      dayBadge: (d) => `День ${d}`,
      endlessBadge: 'Бесконечный',
      scaleLabel: 'ВЕСЫ',
      zoneLabel: 'ЗОНА / ШТАМП',
      xrayLabel: 'РЕНТГЕН',
      declaredPrefix: 'Декл:',
      reject: 'ОТКЛОНИТЬ',
      approve: 'ОДОБРИТЬ',
      xray: 'РЕНТГЕН',
      hint: 'Подсказка',
      adBadge: 'Реклама',
      paused: 'Пауза',
      resume: 'Продолжить',
      mainMenu: 'Главное меню',
      continueBtn: 'Продолжить',
      shiftDone: 'СМЕНА ЗАВЕРШЕНА',
      shiftReport: 'Отчёт за смену',
      endlessOver: 'СМЕНА ОКОНЧЕНА',
      processed: 'Проверено посылок',
      correct: 'Верных решений',
      mistakes: 'Ошибок / штрафов',
      accuracy: 'Точность',
      shiftEarned: 'Заработано за смену',
      nextShift: 'Следующая смена',
      retryShift: 'Повторить смену',
      doubleBonus: (amt) => `x2 Бонус (+${amt} ₽)`,
      bonusClaimed: 'Бонус получен!',
      currency: (n) => `${n} ₽`,
      kg: 'кг',
      notScanned: 'Не сканир.',
      scanning: 'Сканирование...',
      fragileYes: 'Стикер: ХРУПКОЕ',
      fragileNo: 'Без стикера',
      stampApproved: 'ОДОБРЕНО',
      stampRejected: 'ОТКЛОНЕНО',
      // Rules
      ruleWeight: (w) => `Вес ≤ ${w.toFixed(1)} кг`,
      ruleStamp: 'Штамп ≥ 2026',
      ruleZone: (z) => `Запрет зоны: ${z}`,
      ruleDecl: 'Вес = Декл.',
      ruleFragile: 'Стекло = Хрупкое',
      ruleBanned1: 'Рентген: без бомб и ножей',
      ruleBanned2: 'Рентген: без бомб, ножей, химии',
      // Items
      items: {
        book: 'Книги',
        mug: 'Кружка',
        sneakers: 'Кроссовки',
        headphones: 'Наушники',
        bear: 'Игрушка',
        camera: 'Камера',
        vase: 'Стекл. ваза',
        crystal: 'Хрусталь',
        bomb: 'Взрывчатка!',
        knife: 'Оружие!',
        toxic: 'Химикаты!',
      },
      // Reasons
      reasonOk: 'Всё в норме — ОДОБРИТЬ',
      reasonOverweight: (w, max) => `Перевес (${w.toFixed(1)} > ${max.toFixed(1)} кг)`,
      reasonExpired: (y) => `Просрочен штамп (${y})`,
      reasonZone: (z) => `Запрещённая зона ${z}`,
      reasonDeclMismatch: 'Подделка декларации веса',
      reasonContraband: (name) => `Контрабанда: ${name}`,
      reasonNoFragile: 'Хрупкое без стикера!',
      correctToast: (p) => `Верно! +${p} ₽`,
      wrongApproved: (r) => `Ошибка! Нужно отклонить: ${r}`,
      wrongRejected: 'Ошибка! Посылка была чистой',
      hintPrefix: 'Совет:',
      // Upgrades
      upgXrayName: 'Турбо-рентген',
      upgXrayDesc: 'Ускоряет сканирование посылок',
      upgWeightName: 'Авто-датчики',
      upgWeightDesc: 'Подсвечивает перевес, декларацию и штампы',
      upgSalaryName: 'Премия к ставке',
      upgSalaryDesc: '+25% к оплате за каждую посылку',
      upgTimeName: 'Доп. время смены',
      upgTimeDesc: '+10 сек к длительности смены',
      maxLevel: 'МАКС',
    },
    en: {
      title: 'PARCEL INSPECTOR',
      customsDept: 'CUSTOMS DESK #4',
      subtitle: 'Check weight, stamps, and X-ray contents. Approve valid parcels — reject contraband!',
      currentDay: 'Current Shift',
      balance: 'Balance',
      endlessBest: 'Endless Best',
      startShift: 'Start Shift',
      endlessMode: 'Endless Mode',
      upgrades: 'Upgrades',
      controlsHint: 'Controls: A / ← Reject • Space X-Ray • D / → Approve',
      dayBadge: (d) => `Day ${d}`,
      endlessBadge: 'Endless',
      scaleLabel: 'SCALE',
      zoneLabel: 'ZONE / STAMP',
      xrayLabel: 'X-RAY',
      declaredPrefix: 'Decl:',
      reject: 'REJECT',
      approve: 'APPROVE',
      xray: 'X-RAY',
      hint: 'Hint',
      adBadge: 'Ad',
      paused: 'Paused',
      resume: 'Resume',
      mainMenu: 'Main Menu',
      continueBtn: 'Continue',
      shiftDone: 'SHIFT COMPLETE',
      shiftReport: 'Shift Report',
      endlessOver: 'SHIFT OVER',
      processed: 'Parcels Inspected',
      correct: 'Correct Decisions',
      mistakes: 'Mistakes / Fines',
      accuracy: 'Accuracy',
      shiftEarned: 'Shift Earnings',
      nextShift: 'Next Shift',
      retryShift: 'Retry Shift',
      doubleBonus: (amt) => `x2 Bonus (+$${amt})`,
      bonusClaimed: 'Bonus Claimed!',
      currency: (n) => `$${n}`,
      kg: 'kg',
      notScanned: 'Not scanned',
      scanning: 'Scanning...',
      fragileYes: 'Tag: FRAGILE',
      fragileNo: 'No fragile tag',
      stampApproved: 'APPROVED',
      stampRejected: 'REJECTED',
      ruleWeight: (w) => `Weight ≤ ${w.toFixed(1)} kg`,
      ruleStamp: 'Stamp ≥ 2026',
      ruleZone: (z) => `Blocked Zone: ${z}`,
      ruleDecl: 'Weight = Decl.',
      ruleFragile: 'Glass = Fragile Tag',
      ruleBanned1: 'X-Ray: No Bombs / Knives',
      ruleBanned2: 'X-Ray: No Bombs / Knives / Chem',
      items: {
        book: 'Books',
        mug: 'Mug',
        sneakers: 'Sneakers',
        headphones: 'Headphones',
        bear: 'Plush Bear',
        camera: 'Camera',
        vase: 'Glass Vase',
        crystal: 'Crystal',
        bomb: 'Explosive!',
        knife: 'Weapon!',
        toxic: 'Chemicals!',
      },
      reasonOk: 'All clear — APPROVE',
      reasonOverweight: (w, max) => `Overweight (${w.toFixed(1)} > ${max.toFixed(1)} kg)`,
      reasonExpired: (y) => `Expired stamp (${y})`,
      reasonZone: (z) => `Blocked zone ${z}`,
      reasonDeclMismatch: 'Declared weight mismatch',
      reasonContraband: (name) => `Contraband: ${name}`,
      reasonNoFragile: 'Fragile item missing tag!',
      correctToast: (p) => `Correct! +$${p}`,
      wrongApproved: (r) => `Mistake! Should reject: ${r}`,
      wrongRejected: 'Mistake! Parcel was valid',
      hintPrefix: 'Hint:',
      upgXrayName: 'Turbo X-Ray',
      upgXrayDesc: 'Faster parcel X-ray scanning',
      upgWeightName: 'Auto-Sensors',
      upgWeightDesc: 'Auto-highlights overweight, mismatch & stamps',
      upgSalaryName: 'Salary Bonus',
      upgSalaryDesc: '+25% payout per correct parcel',
      upgTimeName: 'Overtime Shift',
      upgTimeDesc: '+10s extra shift duration',
      maxLevel: 'MAX',
    },
  };

  let lang = 'ru';
  const T = () => I18N[lang] || I18N.en;

  // ---------------- Procedural Web Audio API ----------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.suspendedByLifecycle = false;
    }

    ensure() {
      if (this.muted || this.suspendedByLifecycle) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    suspend() {
      this.suspendedByLifecycle = true;
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }

    resume() {
      this.suspendedByLifecycle = false;
      if (!this.muted && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    tone(freq, type, dur, gainVal = 0.14, freqEnd = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    slide() {
      this.tone(140, 'triangle', 0.14, 0.06, 85);
    }

    xrayStart() {
      this.tone(320, 'sine', 0.22, 0.09, 880);
    }

    xrayDone(isBad) {
      if (isBad) {
        this.tone(540, 'sawtooth', 0.12, 0.09, 420);
        setTimeout(() => this.tone(420, 'sawtooth', 0.15, 0.09, 310), 110);
      } else {
        this.tone(660, 'sine', 0.12, 0.08, 990);
      }
    }

    stamp(approved) {
      this.tone(approved ? 160 : 120, 'square', 0.08, 0.12, 55);
    }

    correct(streak) {
      const base = 520 + Math.min(streak, 10) * 35;
      this.tone(base, 'triangle', 0.11, 0.13, base * 1.25);
      setTimeout(() => this.tone(base * 1.25, 'sine', 0.15, 0.11, base * 1.5), 75);
    }

    mistake() {
      this.tone(210, 'sawtooth', 0.16, 0.13, 130);
      setTimeout(() => this.tone(150, 'sawtooth', 0.22, 0.13, 95), 120);
    }

    buy() {
      this.tone(600, 'triangle', 0.09, 0.12, 900);
      setTimeout(() => this.tone(900, 'triangle', 0.14, 0.12, 1200), 80);
    }

    shiftEnd() {
      [440, 554, 659, 880].forEach((f, i) => {
        setTimeout(() => this.tone(f, 'triangle', 0.18, 0.11), i * 95);
      });
    }
  }

  const sfx = new SoundEngine();

  // ---------------- Yandex Games SDK v2 Wrapper ----------------
  let ysdk = null;
  let yplayer = null;
  let gameplayActive = false;
  let cloudDirty = false;
  let isAdOpen = false;
  let pausedBySystem = false;

  function setGameplayActive(active) {
    if (gameplayActive === active) return;
    gameplayActive = active;
    try {
      if (ysdk && ysdk.features && ysdk.features.GameplayAPI) {
        if (active) ysdk.features.GameplayAPI.start();
        else ysdk.features.GameplayAPI.stop();
      }
    } catch (_) {}
  }

  function detectLang(raw) {
    const code = String(raw || '').toLowerCase().slice(0, 2);
    return ['ru', 'be', 'kk', 'uk', 'uz'].includes(code) ? 'ru' : 'en';
  }

  async function initYandexSDK() {
    lang = detectLang(navigator.language || 'ru');
    if (typeof window.YaGames !== 'undefined' && window.YaGames.init) {
      try {
        ysdk = await Promise.race([
          window.YaGames.init(),
          new Promise((_, rej) => setTimeout(() => rej(new Error('SDK timeout')), 4500)),
        ]);
        const sdkLang = ysdk?.environment?.i18n?.lang;
        if (sdkLang) lang = detectLang(sdkLang);

        if (ysdk.on) {
          ysdk.on('game_api_pause', () => handleSystemPause(true));
          ysdk.on('game_api_resume', () => handleSystemPause(false));
        }

        try {
          yplayer = await ysdk.getPlayer({ scopes: false });
          const cloud = await yplayer.getData();
          if (cloud && typeof cloud === 'object') {
            mergeSaveData(cloud);
          }
        } catch (_) {}

        try {
          ysdk.features?.LoadingAPI?.ready();
        } catch (_) {}

        try {
          ysdk.adv?.getBannerAdvStatus?.().then(({ stickyAdvIsShowing, reason }) => {
            if (!stickyAdvIsShowing && !reason) {
              ysdk.adv.showBannerAdv();
            }
          }).catch(() => {});
        } catch (_) {}
      } catch (_) {
        ysdk = null;
      }
    }
    applyLocalization();
    updateMenuStats();
  }

  function showInterstitial(onDone) {
    const finish = () => {
      isAdOpen = false;
      sfx.resume();
      if (onDone) onDone();
    };
    if (!ysdk || !ysdk.adv || !ysdk.adv.showFullscreenAdv) {
      finish();
      return;
    }
    try {
      isAdOpen = true;
      setGameplayActive(false);
      sfx.suspend();
      ysdk.adv.showFullscreenAdv({
        callbacks: {
          onClose: () => finish(),
          onError: () => finish(),
        },
      });
    } catch (_) {
      finish();
    }
  }

  function showRewarded(onReward, onDone) {
    let rewarded = false;
    const finish = () => {
      isAdOpen = false;
      sfx.resume();
      if (rewarded && onReward) onReward();
      if (onDone) onDone();
    };
    if (!ysdk || !ysdk.adv || !ysdk.adv.showRewardedVideo) {
      // Graceful standalone fallback for local play/testing
      isAdOpen = true;
      setGameplayActive(false);
      sfx.suspend();
      setTimeout(() => {
        rewarded = true;
        finish();
      }, 280);
      return;
    }
    try {
      isAdOpen = true;
      setGameplayActive(false);
      sfx.suspend();
      ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => {
            setGameplayActive(false);
            sfx.suspend();
          },
          onRewarded: () => {
            rewarded = true;
          },
          onClose: () => finish(),
          onError: () => finish(),
        },
      });
    } catch (_) {
      finish();
    }
  }

  // ---------------- Save & Upgrades ----------------
  const UPGRADES = [
    { id: 'xraySpeed', max: 5, baseCost: 60, mult: 1.75, nameKey: 'upgXrayName', descKey: 'upgXrayDesc' },
    { id: 'autoWeight', max: 3, baseCost: 90, mult: 2.0, nameKey: 'upgWeightName', descKey: 'upgWeightDesc' },
    { id: 'salaryMult', max: 5, baseCost: 75, mult: 1.8, nameKey: 'upgSalaryName', descKey: 'upgSalaryDesc' },
    { id: 'shiftTime', max: 4, baseCost: 80, mult: 1.85, nameKey: 'upgTimeName', descKey: 'upgTimeDesc' },
  ];

  const save = {
    day: 1,
    money: 0,
    endlessBest: 0,
    muted: false,
    upgrades: {
      xraySpeed: 0,
      autoWeight: 0,
      salaryMult: 0,
      shiftTime: 0,
    },
  };

  function loadLocalSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) mergeSaveData(JSON.parse(raw));
    } catch (_) {}
  }

  function mergeSaveData(data) {
    if (!data || typeof data !== 'object') return;
    if (typeof data.day === 'number') save.day = Math.max(save.day, Math.floor(data.day));
    if (typeof data.money === 'number') save.money = Math.max(save.money, Math.floor(data.money));
    if (typeof data.endlessBest === 'number') save.endlessBest = Math.max(save.endlessBest, Math.floor(data.endlessBest));
    if (typeof data.muted === 'boolean') save.muted = data.muted;
    if (data.upgrades && typeof data.upgrades === 'object') {
      for (const u of UPGRADES) {
        if (typeof data.upgrades[u.id] === 'number') {
          save.upgrades[u.id] = Math.min(u.max, Math.max(save.upgrades[u.id], Math.floor(data.upgrades[u.id])));
        }
      }
    }
    sfx.muted = save.muted;
  }

  function persistSave(pushCloud = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (_) {}
    cloudDirty = true;
    if (pushCloud && yplayer && yplayer.setData && cloudDirty) {
      cloudDirty = false;
      try {
        yplayer.setData(save, true).catch(() => {
          cloudDirty = true;
        });
      } catch (_) {
        cloudDirty = true;
      }
    }
  }

  function upgradeCost(u) {
    const lv = save.upgrades[u.id] || 0;
    return Math.round(u.baseCost * Math.pow(u.mult, lv) / 5) * 5;
  }

  // ---------------- DOM References ----------------
  const el = {
    hudDay: document.getElementById('hudDay'),
    hudQuota: document.getElementById('hudQuota'),
    hudStreak: document.getElementById('hudStreak'),
    hudTimer: document.getElementById('hudTimer'),
    timerFill: document.getElementById('timerFill'),
    hudMoney: document.getElementById('hudMoney'),
    btnSound: document.getElementById('btnSound'),
    btnPause: document.getElementById('btnPause'),
    rulesBar: document.getElementById('rulesBar'),
    stageWrap: document.getElementById('stageWrap'),
    canvas: document.getElementById('deskCanvas'),
    feedbackToast: document.getElementById('feedbackToast'),
    hintBanner: document.getElementById('hintBanner'),
    cardScale: document.getElementById('cardScale'),
    valScale: document.getElementById('valScale'),
    valDeclared: document.getElementById('valDeclared'),
    cardZone: document.getElementById('cardZone'),
    valZone: document.getElementById('valZone'),
    valStamp: document.getElementById('valStamp'),
    cardXray: document.getElementById('cardXray'),
    valXray: document.getElementById('valXray'),
    valFragile: document.getElementById('valFragile'),
    btnReject: document.getElementById('btnReject'),
    btnApprove: document.getElementById('btnApprove'),
    btnXray: document.getElementById('btnXray'),
    xrayProgress: document.getElementById('xrayProgress'),
    btnHint: document.getElementById('btnHint'),
    menuModal: document.getElementById('menuModal'),
    menuDayVal: document.getElementById('menuDayVal'),
    menuMoneyVal: document.getElementById('menuMoneyVal'),
    menuBestVal: document.getElementById('menuBestVal'),
    btnStartCareer: document.getElementById('btnStartCareer'),
    btnStartEndless: document.getElementById('btnStartEndless'),
    btnOpenShopMenu: document.getElementById('btnOpenShopMenu'),
    summaryModal: document.getElementById('summaryModal'),
    summaryBadge: document.getElementById('summaryBadge'),
    summaryTitle: document.getElementById('summaryTitle'),
    sumProcessed: document.getElementById('sumProcessed'),
    sumCorrect: document.getElementById('sumCorrect'),
    sumMistakes: document.getElementById('sumMistakes'),
    sumAccuracy: document.getElementById('sumAccuracy'),
    sumEarned: document.getElementById('sumEarned'),
    btnDoubleBonus: document.getElementById('btnDoubleBonus'),
    doubleBonusLabel: document.getElementById('doubleBonusLabel'),
    btnSummaryShop: document.getElementById('btnSummaryShop'),
    btnNextShift: document.getElementById('btnNextShift'),
    shopModal: document.getElementById('shopModal'),
    shopMoney: document.getElementById('shopMoney'),
    shopList: document.getElementById('shopList'),
    btnCloseShop: document.getElementById('btnCloseShop'),
    pauseModal: document.getElementById('pauseModal'),
    btnResume: document.getElementById('btnResume'),
    btnPauseMenu: document.getElementById('btnPauseMenu'),
  };

  // ---------------- Game Rules & Parcel Generator ----------------
  const SAFE_ITEMS = ['book', 'mug', 'sneakers', 'headphones', 'bear', 'camera'];
  const FRAGILE_ITEMS = ['vase', 'crystal'];
  const ZONES_OK = ['A-1', 'B-4', 'C-2', 'D-7', 'E-3'];

  function getShiftRules(day, isEndless) {
    const d = isEndless ? Math.max(5, day) : day;
    const blockedZone = d >= 3 ? (d % 2 === 1 ? 'Z-9' : 'X-7') : null;
    const bannedItems = d >= 3 ? ['bomb', 'knife', 'toxic'] : ['bomb', 'knife'];
    const maxWeight = d === 1 ? 6.0 : d <= 3 ? 5.0 : 4.5;
    return {
      day: d,
      maxWeight,
      checkStamp: d >= 2,
      minYear: 2026,
      blockedZone,
      checkDeclared: d >= 4,
      checkFragile: d >= 5,
      bannedItems,
      quota: isEndless ? 999 : Math.min(20, 7 + d * 2),
      duration: 55 + (save.upgrades.shiftTime || 0) * 10,
      basePay: 15 + Math.min(d, 10) * 3,
      fine: 12 + Math.min(d, 10) * 2,
    };
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateParcel(rules) {
    const shouldBeInvalid = Math.random() < 0.48;
    const reasonsPossible = ['overweight', 'contraband'];
    if (rules.checkStamp) reasonsPossible.push('expired');
    if (rules.blockedZone) reasonsPossible.push('zone');
    if (rules.checkDeclared) reasonsPossible.push('decl');
    if (rules.checkFragile) reasonsPossible.push('fragile');

    const violation = shouldBeInvalid ? pick(reasonsPossible) : null;

    let weight = Math.round(rand(0.8, rules.maxWeight - 0.3) * 10) / 10;
    let declaredWeight = weight;
    let stampYear = 2026;
    const stampMonth = String(Math.floor(rand(1, 13))).padStart(2, '0');
    let zone = pick(ZONES_OK);
    let item = pick(SAFE_ITEMS);
    let hasFragileSticker = Math.random() < 0.25;

    if (!violation && rules.checkFragile && Math.random() < 0.25) {
      item = pick(FRAGILE_ITEMS);
      hasFragileSticker = true;
    }

    if (violation === 'overweight') {
      weight = Math.round(rand(rules.maxWeight + 0.4, rules.maxWeight + 3.2) * 10) / 10;
      declaredWeight = weight;
    } else if (violation === 'contraband') {
      item = pick(rules.bannedItems);
    } else if (violation === 'expired') {
      stampYear = Math.random() < 0.5 ? 2024 : 2025;
    } else if (violation === 'zone') {
      zone = rules.blockedZone;
    } else if (violation === 'decl') {
      const diff = Math.round(rand(0.8, 2.2) * 10) / 10;
      declaredWeight = Math.max(0.4, Math.round((weight - diff) * 10) / 10);
      if (Math.abs(declaredWeight - weight) < 0.5) {
        weight = Math.round((declaredWeight + 1.2) * 10) / 10;
      }
    } else if (violation === 'fragile') {
      item = pick(FRAGILE_ITEMS);
      hasFragileSticker = false;
    }

    const boxPalette = [
      { main: '#c8975d', light: '#d8ab74', dark: '#926738' },
      { main: '#b98850', light: '#cc9c64', dark: '#855c2f' },
      { main: '#cfa168', light: '#e0b57e', dark: '#9a703f' },
    ];

    return {
      id: Math.random().toString(36).slice(2, 7).toUpperCase(),
      weight,
      declaredWeight,
      stampYear,
      stampMonth,
      zone,
      item,
      isFragileItem: FRAGILE_ITEMS.includes(item),
      isContraband: rules.bannedItems.includes(item),
      hasFragileSticker,
      palette: pick(boxPalette),
      widthRatio: rand(0.92, 1.08),
      heightRatio: rand(0.92, 1.06),
      scanned: false,
      scanProgress: 0,
      scanning: false,
      verdict: null, // 'approve' | 'reject'
      stampRot: rand(-0.14, 0.14),
      stampScale: 1,
      xOffset: -1.25, // normalized -1.25 -> 0 -> +1.35 or yOffset
      yOffset: 0,
      state: 'entering', // entering | ready | exiting
    };
  }

  function evaluateParcel(p, rules) {
    const reasons = [];
    const t = T();
    if (p.weight > rules.maxWeight + 0.01) {
      reasons.push(t.reasonOverweight(p.weight, rules.maxWeight));
    }
    if (rules.checkStamp && p.stampYear < rules.minYear) {
      reasons.push(t.reasonExpired(p.stampYear));
    }
    if (rules.blockedZone && p.zone === rules.blockedZone) {
      reasons.push(t.reasonZone(p.zone));
    }
    if (rules.checkDeclared && Math.abs(p.weight - p.declaredWeight) > 0.35) {
      reasons.push(t.reasonDeclMismatch);
    }
    if (p.isContraband) {
      reasons.push(t.reasonContraband(t.items[p.item] || p.item));
    }
    if (rules.checkFragile && p.isFragileItem && !p.hasFragileSticker) {
      reasons.push(t.reasonNoFragile);
    }
    return { valid: reasons.length === 0, reasons };
  }

  // ---------------- Runtime State ----------------
  const state = {
    screen: 'menu', // menu | playing | paused | summary | shop
    shopReturnTo: 'menu',
    isEndless: false,
    rules: getShiftRules(1, false),
    timeLeft: 55,
    totalTime: 55,
    processed: 0,
    correct: 0,
    mistakes: 0,
    streak: 0,
    shiftEarned: 0,
    doubleClaimed: false,
    parcel: null,
    beltOffset: 0,
    shake: 0,
    particles: [],
    popups: [],
    toastTimer: 0,
  };

  // ---------------- Canvas Renderer ----------------
  const ctx = el.canvas.getContext('2d');
  let cw = 640;
  let ch = 360;

  function resizeCanvas() {
    const rect = el.stageWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.max(100, Math.floor(rect.width));
    ch = Math.max(100, Math.floor(rect.height));
    el.canvas.width = Math.floor(cw * dpr);
    el.canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeCanvas).observe(el.stageWrap);
  }

  function spawnParticles(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = rand(50, 210);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        r: rand(2.5, 5.5),
        color,
        life: 1,
      });
    }
  }

  function spawnPopup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 1 });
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

  function drawXrayItem(c, item, cx, cy, s, isBad, isFragile) {
    c.save();
    c.translate(cx, cy);
    const stroke = isBad ? '#ff6b6b' : isFragile ? '#fbbf24' : '#67e8f9';
    const fill = isBad ? 'rgba(239, 68, 68, 0.34)' : isFragile ? 'rgba(245, 158, 11, 0.3)' : 'rgba(56, 224, 255, 0.25)';
    c.strokeStyle = stroke;
    c.fillStyle = fill;
    c.lineWidth = Math.max(2, s * 0.045);
    c.lineCap = 'round';
    c.lineJoin = 'round';

    if (item === 'bomb') {
      c.beginPath();
      c.arc(0, s * 0.08, s * 0.32, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillRect(-s * 0.1, -s * 0.32, s * 0.2, s * 0.12);
      c.strokeRect(-s * 0.1, -s * 0.32, s * 0.2, s * 0.12);
      c.beginPath();
      c.moveTo(0, -s * 0.32);
      c.quadraticCurveTo(s * 0.2, -s * 0.52, s * 0.32, -s * 0.38);
      c.stroke();
      // Spark
      c.strokeStyle = '#fde047';
      for (let a = 0; a < 6; a++) {
        const rad = (a * Math.PI) / 3;
        c.beginPath();
        c.moveTo(s * 0.32, -s * 0.38);
        c.lineTo(s * 0.32 + Math.cos(rad) * s * 0.13, -s * 0.38 + Math.sin(rad) * s * 0.13);
        c.stroke();
      }
    } else if (item === 'knife') {
      c.beginPath();
      c.moveTo(-s * 0.42, s * 0.26);
      c.lineTo(-s * 0.18, s * 0.04);
      c.lineTo(s * 0.4, -s * 0.36);
      c.quadraticCurveTo(s * 0.35, -s * 0.06, -s * 0.05, s * 0.18);
      c.lineTo(-s * 0.26, s * 0.36);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(-s * 0.22, -s * 0.02);
      c.lineTo(-s * 0.02, s * 0.22);
      c.stroke();
    } else if (item === 'toxic') {
      c.beginPath();
      c.moveTo(-s * 0.12, -s * 0.38);
      c.lineTo(s * 0.12, -s * 0.38);
      c.lineTo(s * 0.12, -s * 0.14);
      c.lineTo(s * 0.34, s * 0.32);
      c.lineTo(-s * 0.34, s * 0.32);
      c.lineTo(-s * 0.12, -s * 0.14);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(0, s * 0.14, s * 0.09, 0, Math.PI * 2);
      c.stroke();
    } else if (item === 'vase' || item === 'crystal') {
      c.beginPath();
      c.moveTo(-s * 0.14, -s * 0.38);
      c.lineTo(s * 0.14, -s * 0.38);
      c.lineTo(s * 0.1, -s * 0.15);
      c.quadraticCurveTo(s * 0.32, s * 0.05, s * 0.18, s * 0.34);
      c.lineTo(-s * 0.18, s * 0.34);
      c.quadraticCurveTo(-s * 0.32, s * 0.05, -s * 0.1, -s * 0.15);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (item === 'book') {
      c.fillRect(-s * 0.32, -s * 0.26, s * 0.64, s * 0.52);
      c.strokeRect(-s * 0.32, -s * 0.26, s * 0.64, s * 0.52);
      c.beginPath();
      c.moveTo(-s * 0.16, -s * 0.26);
      c.lineTo(-s * 0.16, s * 0.26);
      c.stroke();
    } else if (item === 'mug') {
      c.fillRect(-s * 0.28, -s * 0.22, s * 0.44, s * 0.48);
      c.strokeRect(-s * 0.28, -s * 0.22, s * 0.44, s * 0.48);
      c.beginPath();
      c.arc(s * 0.16, 0, s * 0.16, -Math.PI / 2, Math.PI / 2);
      c.stroke();
    } else if (item === 'headphones') {
      c.beginPath();
      c.arc(0, s * 0.04, s * 0.3, Math.PI, 0);
      c.stroke();
      c.fillRect(-s * 0.38, s * 0.02, s * 0.15, s * 0.28);
      c.strokeRect(-s * 0.38, s * 0.02, s * 0.15, s * 0.28);
      c.fillRect(s * 0.23, s * 0.02, s * 0.15, s * 0.28);
      c.strokeRect(s * 0.23, s * 0.02, s * 0.15, s * 0.28);
    } else if (item === 'camera') {
      c.fillRect(-s * 0.36, -s * 0.2, s * 0.72, s * 0.44);
      c.strokeRect(-s * 0.36, -s * 0.2, s * 0.72, s * 0.44);
      c.beginPath();
      c.arc(0, s * 0.02, s * 0.15, 0, Math.PI * 2);
      c.stroke();
    } else if (item === 'bear') {
      c.beginPath();
      c.arc(-s * 0.2, -s * 0.26, s * 0.1, 0, Math.PI * 2);
      c.arc(s * 0.2, -s * 0.26, s * 0.1, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(0, -s * 0.1, s * 0.22, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(0, s * 0.22, s * 0.24, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else {
      // sneakers
      c.beginPath();
      c.moveTo(-s * 0.36, s * 0.22);
      c.lineTo(s * 0.38, s * 0.22);
      c.lineTo(s * 0.34, s * 0.04);
      c.lineTo(s * 0.06, -s * 0.04);
      c.lineTo(-s * 0.08, -s * 0.24);
      c.lineTo(-s * 0.34, -s * 0.14);
      c.closePath();
      c.fill();
      c.stroke();
    }

    c.restore();
  }

  function renderCanvas() {
    ctx.save();
    if (state.shake > 0.1) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    // Background desk surface
    ctx.fillStyle = '#121b28';
    ctx.fillRect(0, 0, cw, ch);

    // Subtle grid
    ctx.strokeStyle = 'rgba(56, 86, 122, 0.14)';
    ctx.lineWidth = 1;
    const gStep = 36;
    for (let gx = 0; gx < cw; gx += gStep) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, ch);
      ctx.stroke();
    }
    for (let gy = 0; gy < ch; gy += gStep) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(cw, gy);
      ctx.stroke();
    }

    // Conveyor belt
    const beltH = Math.min(ch * 0.56, 210);
    const beltY = (ch - beltH) / 2 + ch * 0.04;
    ctx.fillStyle = '#1c2533';
    ctx.fillRect(0, beltY, cw, beltH);

    // Belt rails
    ctx.fillStyle = '#33455e';
    ctx.fillRect(0, beltY, cw, 6);
    ctx.fillRect(0, beltY + beltH - 6, cw, 6);

    // Animated chevrons
    const chevStep = 56;
    const offset = state.beltOffset % chevStep;
    ctx.strokeStyle = 'rgba(94, 122, 158, 0.22)';
    ctx.lineWidth = 5;
    for (let x = -chevStep + offset; x < cw + chevStep; x += chevStep) {
      ctx.beginPath();
      ctx.moveTo(x, beltY + 18);
      ctx.lineTo(x + 18, beltY + beltH / 2);
      ctx.lineTo(x, beltY + beltH - 18);
      ctx.stroke();
    }

    // Inspection zone frame in center
    const boxBaseW = Math.min(cw * 0.56, ch * 0.82, 290);
    const boxBaseH = Math.min(ch * 0.62, boxBaseW * 0.74, 210);
    const zoneW = boxBaseW + 34;
    const zoneH = boxBaseH + 28;
    const zx = (cw - zoneW) / 2;
    const zy = beltY + (beltH - zoneH) / 2;

    ctx.strokeStyle = 'rgba(56, 224, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    drawRoundedRect(ctx, zx, zy, zoneW, zoneH, 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // Parcel
    const p = state.parcel;
    if (p) {
      const bw = boxBaseW * p.widthRatio;
      const bh = boxBaseH * p.heightRatio;
      const cx = cw / 2 + p.xOffset * cw * 0.65;
      const cy = beltY + beltH / 2 + p.yOffset * ch * 0.6;
      const x0 = cx - bw / 2;
      const y0 = cy - bh / 2;

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      drawRoundedRect(ctx, x0 + 8, y0 + 10, bw, bh, 10);
      ctx.fill();

      // Draw cardboard parcel
      ctx.save();
      drawRoundedRect(ctx, x0, y0, bw, bh, 10);
      ctx.clip();

      // Base kraft cardboard
      ctx.fillStyle = p.palette.main;
      ctx.fillRect(x0, y0, bw, bh);

      // Top highlight
      ctx.fillStyle = p.palette.light;
      ctx.fillRect(x0, y0, bw, bh * 0.14);

      // Packing tape
      const tapeH = bh * 0.16;
      ctx.fillStyle = 'rgba(246, 222, 174, 0.85)';
      ctx.fillRect(x0, cy - tapeH / 2, bw, tapeH);

      // Shipping label (top-left)
      const lx = x0 + bw * 0.06;
      const ly = y0 + bh * 0.1;
      const lw = bw * 0.46;
      const lh = bh * 0.36;
      ctx.fillStyle = '#f5f2e8';
      ctx.fillRect(lx, ly, lw, lh);
      ctx.strokeStyle = '#5c5346';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(lx, ly, lw, lh);

      const fontSize = Math.max(10, Math.min(14, bw * 0.056));
      ctx.fillStyle = '#1e293b';
      ctx.font = `800 ${fontSize}px ui-monospace, Consolas, monospace`;
      ctx.fillText(`${p.zone}  #${p.id}`, lx + 6, ly + fontSize + 3);
      ctx.font = `700 ${Math.max(9, fontSize - 2)}px ui-monospace, Consolas, monospace`;
      ctx.fillStyle = '#475569';
      ctx.fillText(`${p.declaredWeight.toFixed(1)} ${T().kg}`, lx + 6, ly + fontSize * 2 + 5);

      // Stamp badge (bottom-left)
      const sx = x0 + bw * 0.07;
      const sy = y0 + bh * 0.6;
      const sw = bw * 0.36;
      const sh = bh * 0.27;
      ctx.save();
      ctx.translate(sx + sw / 2, sy + sh / 2);
      ctx.rotate(-0.07);
      ctx.strokeStyle = p.stampYear < 2026 ? '#991b1b' : '#1e3a8a';
      ctx.lineWidth = 2;
      ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
      ctx.fillStyle = p.stampYear < 2026 ? 'rgba(185, 28, 28, 0.15)' : 'rgba(30, 58, 138, 0.12)';
      ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
      ctx.fillStyle = p.stampYear < 2026 ? '#991b1b' : '#1e3a8a';
      ctx.font = `800 ${Math.max(9, fontSize - 1)}px ui-monospace, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${p.stampMonth}.${p.stampYear}`, 0, 0);
      ctx.restore();

      // Fragile sticker (top-right)
      if (p.hasFragileSticker) {
        const fx = x0 + bw * 0.72;
        const fy = y0 + bh * 0.1;
        const fw = bw * 0.22;
        const fh = bh * 0.3;
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(fx, fy, fw, fh);
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(fx, fy, fw, fh);
        // Glass icon
        const gx = fx + fw / 2;
        ctx.fillStyle = '#fff7ed';
        ctx.beginPath();
        ctx.moveTo(gx - fw * 0.2, fy + fh * 0.18);
        ctx.lineTo(gx + fw * 0.2, fy + fh * 0.18);
        ctx.lineTo(gx + fw * 0.08, fy + fh * 0.55);
        ctx.lineTo(gx - fw * 0.08, fy + fh * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fff7ed';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx, fy + fh * 0.55);
        ctx.lineTo(gx, fy + fh * 0.82);
        ctx.moveTo(gx - fw * 0.16, fy + fh * 0.82);
        ctx.lineTo(gx + fw * 0.16, fy + fh * 0.82);
        ctx.stroke();
      }

      // X-ray overlay (partial during scan, full when scanned)
      const xrayRatio = p.scanned ? 1 : p.scanning ? p.scanProgress : 0;
      if (xrayRatio > 0) {
        const revealW = bw * xrayRatio;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, y0, revealW, bh);
        ctx.clip();

        ctx.fillStyle = 'rgba(6, 28, 44, 0.92)';
        ctx.fillRect(x0, y0, bw, bh);

        // Scanlines
        ctx.strokeStyle = 'rgba(56, 224, 255, 0.14)';
        ctx.lineWidth = 1;
        for (let sl = y0 + 6; sl < y0 + bh; sl += 7) {
          ctx.beginPath();
          ctx.moveTo(x0, sl);
          ctx.lineTo(x0 + bw, sl);
          ctx.stroke();
        }

        // Vector X-ray item
        drawXrayItem(ctx, p.item, cx, cy, Math.min(bw, bh) * 0.72, p.isContraband, p.isFragileItem);

        // Label inside X-ray
        ctx.fillStyle = p.isContraband ? '#fca5a5' : p.isFragileItem ? '#fde68a' : '#a5f3fc';
        ctx.font = `800 ${Math.max(11, fontSize)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(T().items[p.item] || p.item, cx, y0 + bh - 12);

        ctx.restore();

        // Glowing sweep laser line while scanning
        if (p.scanning && xrayRatio < 1) {
          const lxLine = x0 + revealW;
          ctx.strokeStyle = '#38e0ff';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(lxLine, y0);
          ctx.lineTo(lxLine, y0 + bh);
          ctx.stroke();
        }
      }

      // Verdict stamp overlay
      if (p.verdict) {
        const approved = p.verdict === 'approve';
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(p.stampRot);
        ctx.scale(p.stampScale, p.stampScale);
        const stW = bw * 0.68;
        const stH = bh * 0.34;
        ctx.fillStyle = approved ? 'rgba(22, 163, 74, 0.88)' : 'rgba(220, 38, 38, 0.88)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, -stW / 2, -stH / 2, stW, stH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 ${Math.max(13, Math.min(20, bw * 0.085))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(approved ? T().stampApproved : T().stampRejected, 0, 0);
        ctx.restore();
      }

      ctx.restore(); // end clip

      // Parcel outer border
      ctx.strokeStyle = p.scanned ? (p.isContraband ? '#f87171' : '#38e0ff') : p.palette.dark;
      ctx.lineWidth = p.scanned ? 3 : 2.5;
      drawRoundedRect(ctx, x0, y0, bw, bh, 10);
      ctx.stroke();
    }

    // Particles
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating popups
    for (const pop of state.popups) {
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.font = '900 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  // ---------------- UI Updates ----------------
  function applyLocalization() {
    const t = T();
    document.documentElement.lang = lang;
    document.title = lang === 'ru' ? 'Инспектор посылок' : 'Parcel Inspector';
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (typeof t[key] === 'string') {
        node.textContent = t[key];
      }
    });
    updateHud();
    renderRulesBar();
    updateTelemetry();
    if (state.screen === 'shop') renderShop();
  }

  function renderRulesBar() {
    const r = state.rules;
    const t = T();
    const chips = [
      { cls: 'rule-cyan', txt: t.ruleWeight(r.maxWeight) },
      { cls: 'rule-danger', txt: r.bannedItems.length > 2 ? t.ruleBanned2 : t.ruleBanned1 },
    ];
    if (r.checkStamp) chips.push({ cls: 'rule-warn', txt: t.ruleStamp });
    if (r.blockedZone) chips.push({ cls: 'rule-danger', txt: t.ruleZone(r.blockedZone) });
    if (r.checkDeclared) chips.push({ cls: 'rule-warn', txt: t.ruleDecl });
    if (r.checkFragile) chips.push({ cls: 'rule-cyan', txt: t.ruleFragile });

    el.rulesBar.innerHTML = chips.map((c) => `<span class="rule-chip ${c.cls}">${c.txt}</span>`).join('');
  }

  function updateHud() {
    const t = T();
    el.hudDay.textContent = state.isEndless ? t.endlessBadge : t.dayBadge(state.rules.day);
    el.hudQuota.textContent = state.isEndless ? `${state.processed}` : `${state.processed} / ${state.rules.quota}`;
    el.hudMoney.textContent = t.currency(save.money);
    el.btnSound.textContent = save.muted ? '🔇' : '🔊';

    if (state.streak >= 2) {
      el.hudStreak.textContent = `x${Math.min(5, 1 + Math.floor(state.streak / 3))}`;
      el.hudStreak.classList.remove('hidden');
    } else {
      el.hudStreak.classList.add('hidden');
    }

    const sec = Math.max(0, Math.ceil(state.timeLeft));
    el.hudTimer.textContent = `${sec}s`;
    const pct = Math.max(0, Math.min(100, (state.timeLeft / Math.max(1, state.totalTime)) * 100));
    el.timerFill.style.width = `${pct}%`;
    el.timerFill.classList.toggle('warn', state.timeLeft <= 12);
  }

  function updateTelemetry() {
    const p = state.parcel;
    const t = T();
    const r = state.rules;
    const autoLv = save.upgrades.autoWeight || 0;

    el.cardScale.classList.remove('alert', 'ok-glow');
    el.cardZone.classList.remove('alert', 'ok-glow');
    el.cardXray.classList.remove('alert', 'ok-glow');

    if (!p) {
      el.valScale.textContent = `0.0 ${t.kg}`;
      el.valDeclared.textContent = `${t.declaredPrefix} —`;
      el.valZone.textContent = '—';
      el.valStamp.textContent = '—';
      el.valXray.textContent = '—';
      el.valFragile.textContent = '—';
      return;
    }

    el.valScale.textContent = `${p.weight.toFixed(1)} ${t.kg}`;
    el.valDeclared.textContent = `${t.declaredPrefix} ${p.declaredWeight.toFixed(1)} ${t.kg}`;
    el.valZone.textContent = p.zone;
    el.valStamp.textContent = `${p.stampMonth}.${p.stampYear}`;
    el.valFragile.textContent = p.hasFragileSticker ? t.fragileYes : t.fragileNo;

    if (p.scanned) {
      el.valXray.textContent = t.items[p.item] || p.item;
      if (p.isContraband || (r.checkFragile && p.isFragileItem && !p.hasFragileSticker)) {
        el.cardXray.classList.add('alert');
      } else {
        el.cardXray.classList.add('ok-glow');
      }
    } else if (p.scanning) {
      el.valXray.textContent = t.scanning;
    } else {
      el.valXray.textContent = t.notScanned;
    }

    // Auto-sensor upgrade highlights
    if (autoLv >= 1 && p.weight > r.maxWeight + 0.01) {
      el.cardScale.classList.add('alert');
    }
    if (autoLv >= 2 && r.checkDeclared && Math.abs(p.weight - p.declaredWeight) > 0.35) {
      el.cardScale.classList.add('alert');
    }
    if (autoLv >= 3) {
      if ((r.checkStamp && p.stampYear < r.minYear) || (r.blockedZone && p.zone === r.blockedZone)) {
        el.cardZone.classList.add('alert');
      }
    }
  }

  function showToast(text, isOk) {
    el.feedbackToast.textContent = text;
    el.feedbackToast.className = `feedback-toast ${isOk ? 'ok' : 'bad'}`;
    state.toastTimer = 1.9;
  }

  function updateMenuStats() {
    const t = T();
    el.menuDayVal.textContent = String(save.day);
    el.menuMoneyVal.textContent = t.currency(save.money);
    el.menuBestVal.textContent = String(save.endlessBest);
  }

  // ---------------- Gameplay Actions ----------------
  function spawnNextParcel() {
    el.hintBanner.classList.add('hidden');
    el.xrayProgress.style.width = '0%';
    state.parcel = generateParcel(state.rules);
    sfx.slide();
    updateTelemetry();
  }

  function startShift(isEndless) {
    state.isEndless = isEndless;
    state.rules = getShiftRules(save.day, isEndless);
    state.timeLeft = state.rules.duration;
    state.totalTime = state.rules.duration;
    state.processed = 0;
    state.correct = 0;
    state.mistakes = 0;
    state.streak = 0;
    state.shiftEarned = 0;
    state.doubleClaimed = false;
    state.particles = [];
    state.popups = [];
    state.screen = 'playing';

    el.menuModal.classList.add('hidden');
    el.summaryModal.classList.add('hidden');
    el.shopModal.classList.add('hidden');
    el.pauseModal.classList.add('hidden');
    el.feedbackToast.classList.add('hidden');

    renderRulesBar();
    updateHud();
    spawnNextParcel();
    setGameplayActive(true);
  }

  function startXray() {
    if (state.screen !== 'playing' || !state.parcel) return;
    const p = state.parcel;
    if (p.state !== 'ready' || p.scanned || p.scanning) return;
    p.scanning = true;
    p.scanProgress = 0;
    sfx.xrayStart();
    updateTelemetry();
  }

  function submitVerdict(verdict) {
    if (state.screen !== 'playing' || !state.parcel) return;
    const p = state.parcel;
    if (p.state !== 'ready') return;

    p.verdict = verdict;
    p.state = 'exiting';
    p.stampScale = 1.45;
    sfx.stamp(verdict === 'approve');
    state.shake = 7;

    const evalRes = evaluateParcel(p, state.rules);
    const isCorrect = (verdict === 'approve' && evalRes.valid) || (verdict === 'reject' && !evalRes.valid);
    state.processed += 1;

    const t = T();
    if (isCorrect) {
      state.correct += 1;
      state.streak += 1;
      const mult = 1 + (save.upgrades.salaryMult || 0) * 0.25;
      const streakMult = 1 + Math.min(4, Math.floor(state.streak / 3)) * 0.15;
      const earned = Math.round(state.rules.basePay * mult * streakMult);
      save.money += earned;
      state.shiftEarned += earned;
      if (state.isEndless) {
        state.timeLeft = Math.min(state.totalTime, state.timeLeft + 2.5);
        if (state.correct > save.endlessBest) save.endlessBest = state.correct;
      }
      sfx.correct(state.streak);
      spawnParticles(cw / 2, ch / 2, '#4ade80', 18);
      spawnPopup(cw / 2, ch * 0.36, `+${t.currency(earned)}`, '#86efac');
      showToast(t.correctToast(earned), true);
    } else {
      state.mistakes += 1;
      state.streak = 0;
      const fine = state.rules.fine;
      save.money = Math.max(0, save.money - fine);
      state.shiftEarned = Math.max(0, state.shiftEarned - fine);
      if (state.isEndless) {
        state.timeLeft = Math.max(0, state.timeLeft - 5);
      }
      sfx.mistake();
      spawnParticles(cw / 2, ch / 2, '#f87171', 20);
      spawnPopup(cw / 2, ch * 0.36, `-${t.currency(fine)}`, '#fca5a5');
      if (verdict === 'approve') {
        showToast(t.wrongApproved(evalRes.reasons[0] || ''), false);
      } else {
        showToast(t.wrongRejected, false);
      }
    }

    updateHud();
    persistSave(false);
  }

  function finishShift() {
    state.screen = 'summary';
    setGameplayActive(false);
    sfx.shiftEnd();

    const t = T();
    const acc = state.processed > 0 ? Math.round((state.correct / state.processed) * 100) : 0;
    const passed = !state.isEndless && state.correct >= Math.ceil(state.rules.quota * 0.6);

    if (passed) {
      save.day += 1;
    }
    persistSave(true);

    el.summaryBadge.textContent = state.isEndless ? t.endlessOver : t.shiftDone;
    el.summaryTitle.textContent = t.shiftReport;
    el.sumProcessed.textContent = String(state.processed);
    el.sumCorrect.textContent = String(state.correct);
    el.sumMistakes.textContent = String(state.mistakes);
    el.sumAccuracy.textContent = `${acc}%`;
    el.sumEarned.textContent = t.currency(state.shiftEarned);

    el.btnDoubleBonus.disabled = state.shiftEarned <= 0 || state.doubleClaimed;
    el.doubleBonusLabel.textContent = t.doubleBonus(state.shiftEarned);
    el.btnNextShift.textContent = state.isEndless ? t.retryShift : passed ? t.nextShift : t.retryShift;

    el.summaryModal.classList.remove('hidden');
  }

  // ---------------- Upgrades Shop ----------------
  function renderShop() {
    const t = T();
    el.shopMoney.textContent = t.currency(save.money);
    el.shopList.innerHTML = '';

    for (const u of UPGRADES) {
      const lv = save.upgrades[u.id] || 0;
      const isMax = lv >= u.max;
      const cost = upgradeCost(u);
      const canBuy = !isMax && save.money >= cost;

      const row = document.createElement('div');
      row.className = 'shop-item';

      let pipsHtml = '';
      for (let i = 0; i < u.max; i++) {
        pipsHtml += `<span class="pip ${i < lv ? 'filled' : ''}"></span>`;
      }

      row.innerHTML = `
        <div class="shop-info">
          <div class="shop-name">${t[u.nameKey]}</div>
          <div class="shop-desc">${t[u.descKey]}</div>
          <div class="shop-pips">${pipsHtml}</div>
        </div>
        <button class="buy-btn" type="button" ${canBuy ? '' : 'disabled'}>
          ${isMax ? t.maxLevel : t.currency(cost)}
        </button>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (isMax || save.money < cost) return;
        save.money -= cost;
        save.upgrades[u.id] = lv + 1;
        sfx.buy();
        persistSave(true);
        updateHud();
        updateMenuStats();
        renderShop();
      });

      el.shopList.appendChild(row);
    }
  }

  function openShop(returnTo) {
    state.shopReturnTo = returnTo;
    state.screen = 'shop';
    setGameplayActive(false);
    el.menuModal.classList.add('hidden');
    el.summaryModal.classList.add('hidden');
    renderShop();
    el.shopModal.classList.remove('hidden');
  }

  // ---------------- Pause & Lifecycle ----------------
  function setPaused(paused) {
    if (paused && state.screen === 'playing') {
      state.screen = 'paused';
      setGameplayActive(false);
      el.pauseModal.classList.remove('hidden');
    } else if (!paused && state.screen === 'paused' && !pausedBySystem && !isAdOpen) {
      state.screen = 'playing';
      el.pauseModal.classList.add('hidden');
      setGameplayActive(true);
    }
  }

  function handleSystemPause(paused) {
    pausedBySystem = paused;
    if (paused) {
      sfx.suspend();
      if (state.screen === 'playing') {
        setPaused(true);
      } else {
        setGameplayActive(false);
      }
    } else if (!isAdOpen) {
      sfx.resume();
    }
  }

  document.addEventListener('visibilitychange', () => {
    handleSystemPause(document.hidden);
  });
  window.addEventListener('blur', () => handleSystemPause(true));
  window.addEventListener('focus', () => {
    if (!document.hidden) handleSystemPause(false);
  });

  // ---------------- Event Listeners ----------------
  el.btnStartCareer.addEventListener('click', () => {
    sfx.ensure();
    startShift(false);
  });

  el.btnStartEndless.addEventListener('click', () => {
    sfx.ensure();
    startShift(true);
  });

  el.btnOpenShopMenu.addEventListener('click', () => {
    sfx.ensure();
    openShop('menu');
  });

  el.btnSummaryShop.addEventListener('click', () => {
    openShop('summary');
  });

  el.btnCloseShop.addEventListener('click', () => {
    el.shopModal.classList.add('hidden');
    if (state.shopReturnTo === 'summary') {
      state.screen = 'summary';
      el.summaryModal.classList.remove('hidden');
    } else {
      state.screen = 'menu';
      updateMenuStats();
      el.menuModal.classList.remove('hidden');
    }
  });

  el.btnNextShift.addEventListener('click', () => {
    // Interstitial ad ONLY between shifts (logical pause)
    showInterstitial(() => {
      startShift(state.isEndless);
    });
  });

  el.btnDoubleBonus.addEventListener('click', () => {
    if (state.doubleClaimed || state.shiftEarned <= 0) return;
    showRewarded(() => {
      state.doubleClaimed = true;
      save.money += state.shiftEarned;
      state.shiftEarned *= 2;
      sfx.buy();
      persistSave(true);
      el.sumEarned.textContent = T().currency(state.shiftEarned);
      el.btnDoubleBonus.disabled = true;
      el.doubleBonusLabel.textContent = T().bonusClaimed;
      updateHud();
    });
  });

  el.btnHint.addEventListener('click', () => {
    if (state.screen !== 'playing' || !state.parcel || state.parcel.state !== 'ready') return;
    const wasPlaying = state.screen === 'playing';
    state.screen = 'paused';
    setGameplayActive(false);

    showRewarded(
      () => {
        const p = state.parcel;
        if (!p) return;
        p.scanned = true;
        p.scanning = false;
        p.scanProgress = 1;
        const evalRes = evaluateParcel(p, state.rules);
        const t = T();
        const msg = evalRes.valid ? t.reasonOk : `${t.reject}: ${evalRes.reasons[0]}`;
        el.hintBanner.textContent = `${t.hintPrefix} ${msg}`;
        el.hintBanner.classList.remove('hidden');
        updateTelemetry();
      },
      () => {
        if (wasPlaying && !pausedBySystem) {
          state.screen = 'playing';
          setGameplayActive(true);
        }
      }
    );
  });

  el.btnReject.addEventListener('click', () => submitVerdict('reject'));
  el.btnApprove.addEventListener('click', () => submitVerdict('approve'));
  el.btnXray.addEventListener('click', () => startXray());

  el.btnSound.addEventListener('click', () => {
    save.muted = !save.muted;
    sfx.muted = save.muted;
    if (save.muted) sfx.suspend();
    else sfx.resume();
    persistSave(false);
    updateHud();
  });

  el.btnPause.addEventListener('click', () => {
    if (state.screen === 'playing') setPaused(true);
    else if (state.screen === 'paused') setPaused(false);
  });

  el.btnResume.addEventListener('click', () => setPaused(false));

  el.btnPauseMenu.addEventListener('click', () => {
    el.pauseModal.classList.add('hidden');
    state.screen = 'menu';
    setGameplayActive(false);
    updateMenuStats();
    el.menuModal.classList.remove('hidden');
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Escape') {
      if (state.screen === 'playing') setPaused(true);
      else if (state.screen === 'paused') setPaused(false);
      return;
    }
    if (state.screen !== 'playing') return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      submitVerdict('reject');
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      submitVerdict('approve');
    } else if (e.code === 'Space' || e.code === 'KeyX') {
      e.preventDefault();
      startXray();
    }
  });

  // ---------------- Main Loop ----------------
  let lastTs = performance.now();

  function tick(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    if (state.screen === 'playing' && !isAdOpen && !pausedBySystem) {
      // Shift timer
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        updateHud();
        finishShift();
      } else {
        updateHud();
      }

      // Parcel motion & scanning
      const p = state.parcel;
      if (p) {
        if (p.state === 'entering') {
          state.beltOffset += dt * 260;
          p.xOffset += (0 - p.xOffset) * Math.min(1, dt * 11);
          if (Math.abs(p.xOffset) < 0.01) {
            p.xOffset = 0;
            p.state = 'ready';
          }
        } else if (p.state === 'exiting') {
          state.beltOffset += dt * 320;
          p.stampScale += (1 - p.stampScale) * Math.min(1, dt * 16);
          if (p.verdict === 'approve') {
            p.xOffset += dt * 3.1;
          } else {
            p.xOffset -= dt * 2.4;
            p.yOffset += dt * 1.4;
          }
          if (Math.abs(p.xOffset) > 1.35 || p.yOffset > 1.2) {
            if (!state.isEndless && state.processed >= state.rules.quota) {
              finishShift();
            } else {
              spawnNextParcel();
            }
          }
        } else if (p.state === 'ready') {
          state.beltOffset += dt * 24;
          if (p.scanning) {
            const scanDur = Math.max(0.22, 1.05 - (save.upgrades.xraySpeed || 0) * 0.16);
            p.scanProgress += dt / scanDur;
            el.xrayProgress.style.width = `${Math.min(100, p.scanProgress * 100)}%`;
            if (p.scanProgress >= 1) {
              p.scanProgress = 1;
              p.scanning = false;
              p.scanned = true;
              sfx.xrayDone(p.isContraband);
              updateTelemetry();
            }
          }
        }
      }

      // Toast timer
      if (state.toastTimer > 0) {
        state.toastTimer -= dt;
        if (state.toastTimer <= 0) {
          el.feedbackToast.classList.add('hidden');
        }
      }
    }

    // Visual effects decay
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 32);

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt * 2.2;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 48 * dt;
      pop.life -= dt * 1.3;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    renderCanvas();
    requestAnimationFrame(tick);
  }

  // ---------------- Boot ----------------
  loadLocalSave();
  resizeCanvas();
  applyLocalization();
  updateMenuStats();
  initYandexSDK();
  requestAnimationFrame(tick);
})();
