(() => {
  'use strict';

  /* =========================================================
   * 1. DATA & CONSTANTS
   * ========================================================= */
  const DATA = window.POCKET_ALCHEMY_DATA || { ELEMENTS: [], RECIPES: [] };
  const ELEMENTS = DATA.ELEMENTS;
  const RAW_RECIPES = DATA.RECIPES;

  const ELEMENT_MAP = new Map(ELEMENTS.map((e) => [e.id, e]));
  const BASE_IDS = ['water', 'fire', 'earth', 'air'];
  const CIS_LANGS = new Set(['ru', 'be', 'kk', 'uk', 'uz']);
  const STORAGE_KEY = 'pocket_alchemy_save_v2';
  const INTERSTITIAL_COOLDOWN_MS = 75000;

  const CAT_COLORS = {
    base: '#38bdf8',
    nature: '#4ade80',
    life: '#a3e635',
    food: '#fb923c',
    tech: '#22d3ee',
    magic: '#c084fc',
    space: '#818cf8',
    society: '#facc15',
    meme: '#f472b6'
  };

  function pairKey(a, b) {
    return a <= b ? `${a}|${b}` : `${b}|${a}`;
  }

  const RECIPE_MAP = new Map();
  const RECIPES_BY_RESULT = new Map();
  const RECIPES_BY_ING = new Map();

  for (const [a, b, res] of RAW_RECIPES) {
    const k = pairKey(a, b);
    if (!RECIPE_MAP.has(k)) {
      RECIPE_MAP.set(k, res);
    }
    if (!RECIPES_BY_RESULT.has(res)) {
      RECIPES_BY_RESULT.set(res, []);
    }
    RECIPES_BY_RESULT.get(res).push([a, b]);

    if (!RECIPES_BY_ING.has(a)) RECIPES_BY_ING.set(a, []);
    RECIPES_BY_ING.get(a).push([a, b, res]);
    if (b !== a) {
      if (!RECIPES_BY_ING.has(b)) RECIPES_BY_ING.set(b, []);
      RECIPES_BY_ING.get(b).push([a, b, res]);
    }
  }

  /* =========================================================
   * 2. SHOP CATALOG (HINTS, SKINS, THEMES, UPGRADES)
   * ========================================================= */
  const HINT_SPARK_COST = 35;
  const HINT_MEME_COST = 50;
  const COMPASS_COST = 120;
  const AD_REWARD_COINS = 80;

  const CAULDRON_SKINS = [
    { id: 'iron', cost: 0, icon: '🫕', swatch: 'linear-gradient(135deg,#475569,#1e293b)', ru: 'Чугунный', en: 'Cast Iron', ruSub: 'Классика алхимика', enSub: 'Classic alchemist' },
    { id: 'emerald', cost: 90, icon: '💚', swatch: 'linear-gradient(135deg,#10b981,#064e3b)', ru: 'Изумрудный', en: 'Emerald', ruSub: 'Малахитовый блеск', enSub: 'Malachite luster' },
    { id: 'gold', cost: 160, icon: '👑', swatch: 'linear-gradient(135deg,#fde047,#b45309)', ru: 'Золотой', en: 'Golden', ruSub: 'Королевское литьё', enSub: 'Royal gold cast' },
    { id: 'cosmos', cost: 240, icon: '🌌', swatch: 'linear-gradient(135deg,#6366f1,#1e1b4b)', ru: 'Космический', en: 'Cosmic', ruSub: 'Звёздная туманность', enSub: 'Nebula starfield' },
    { id: 'meme', cost: 320, icon: '😎', swatch: 'linear-gradient(135deg,#f472b6,#22d3ee,#facc15)', ru: 'Мемный', en: 'Meme Edition', ruSub: 'Неон + пиксель-очки', enSub: 'Neon + deal-with-it' }
  ];

  const LAB_THEMES = [
    { id: 'tower', cost: 0, icon: '🔮', swatch: 'linear-gradient(135deg,#312054,#130c24)', ru: 'Башня алхимика', en: 'Alchemist Tower', ruSub: 'Аметист и золото', enSub: 'Amethyst & gold' },
    { id: 'greenhouse', cost: 110, icon: '🌿', swatch: 'linear-gradient(135deg,#14532d,#062016)', ru: 'Изумрудная оранжерея', en: 'Emerald Greenhouse', ruSub: 'Тёплая листва', enSub: 'Botanical glow' },
    { id: 'cyber', cost: 180, icon: '⚡', swatch: 'linear-gradient(135deg,#0e7490,#080d22)', ru: 'Кибер-лаба', en: 'Cyber Lab', ruSub: 'Неон и матрица', enSub: 'Neon & matrix' },
    { id: 'goldhall', cost: 260, icon: '🏛️', swatch: 'linear-gradient(135deg,#881337,#2c121b)', ru: 'Золотой зал', en: 'Golden Hall', ruSub: 'Бургунди и янтарь', enSub: 'Burgundy & amber' }
  ];

  const UPGRADE_CONFIG = [
    { id: 'discovery', icon: '✨', maxLevel: 5, baseCost: 60, mult: 1.85 },
    { id: 'orders', icon: '📜', maxLevel: 5, baseCost: 75, mult: 1.9 },
    { id: 'milestone', icon: '🏆', maxLevel: 5, baseCost: 90, mult: 1.95 }
  ];

  /* =========================================================
   * 3. LOCALIZATION (RU + EN)
   * ========================================================= */
  const I18N = {
    ru: {
      title: 'Карманная алхимия',
      almanac: 'Альманах',
      shop: 'Лавка',
      almanacTitle: 'Альманах алхимика',
      shopTitle: 'Лавка алхимика',
      shopSubtitle: 'Подсказки, облики котла, темы и улучшения',
      shopTabHints: '💡 Подсказки',
      shopTabStyle: '🎨 Оформление',
      shopTabUpgrades: '⚡ Улучшения',
      orderPrompt: 'Заказ:',
      newOrder: 'Сменить',
      clear: 'Очистить',
      quickHint: 'Подсказка',
      adBadge: 'РЕКЛАМА',
      adCoinsBtn: `+${AD_REWARD_COINS} монет`,
      searchPlaceholder: 'Поиск элементов...',
      compassShort: 'Компас',
      catAll: 'Все',
      catMeme: '😂 Мемы',
      catBase: 'Стихии',
      catNature: 'Природа',
      catLife: 'Жизнь',
      catFood: 'Еда',
      catTech: 'Техника',
      catMagic: 'Магия',
      catSpace: 'Космос',
      catSociety: 'Мир',
      tabAll: 'Все',
      tabDiscovered: 'Открытые',
      tabLocked: 'Неоткрытые',
      tabMemes: '😂 Мемы',
      emptyPalette: 'Ничего не найдено',
      discoveredCount: (n, total) => `Открыто ${n} из ${total}`,
      badgeNew: 'НОВОЕ ОТКРЫТИЕ!',
      badgeMeme: '😂 МЕМ ОТКРЫТ!',
      badgeOrder: 'ЗАКАЗ ВЫПОЛНЕН!',
      badgeMilestone: (n) => `МИЛСТОУН: ${n} ЭЛЕМЕНТОВ!`,
      badgeKnown: 'УЖЕ ОТКРЫТО',
      knownSub: 'Повторная варка · 0 монет',
      badgeFail: 'НЕ СМЕШАЛОСЬ',
      failSub: 'Попробуйте другое сочетание',
      goldGain: (n) => `+${n} монет`,
      adRewardTitle: 'Награда за рекламу!',
      notEnoughGold: 'Недостаточно монет',
      notEnoughGoldSub: 'Открывайте новые элементы или выполните заказ',
      baseRecipe: 'Базовая стихия',
      unknownName: '???',
      unknownRecipe: 'Неизвестный рецепт',
      hintText: (a, b) => `Подсказка: соедините «${a}» + «${b}»`,
      memeHintText: (a, b) => `Мем-подсказка: «${a}» + «${b}»`,
      allDiscovered: 'Все элементы открыты! Вы — Великий Алхимик!',
      noMemeReady: 'Нет мема в 1 шаг — подсказываем шаг к новому элементу!',
      adUnavailable: 'Реклама сейчас недоступна',
      maxLevel: 'МАКС.',
      lvl: (n) => `Ур. ${n}`,
      buy: (c) => `${c} 🪙`,
      equip: 'Выбрать',
      equipped: 'Выбрано',
      toggleOn: 'Включён',
      toggleOff: 'Выключен',
      secSkins: 'Облики котла (5)',
      secThemes: 'Темы лаборатории (4)',
      sparkHintName: 'Искра-подсказка',
      sparkHintDesc: 'Показывает пару из ваших элементов для нового открытия',
      memeHintName: 'Мем-подсказка',
      memeHintDesc: 'Подсказывает пару для неоткрытого мемного рецепта',
      compassName: 'Компас новинок',
      compassDesc: 'Подсвечивает зелёной точкой элементы с неоткрытыми рецептами',
      customers: [
        { name: 'Чародей', emoji: '🧙' },
        { name: 'Рыцарь', emoji: '🛡️' },
        { name: 'Травница', emoji: '🌿' },
        { name: 'Купец', emoji: '🧳' },
        { name: 'Космонавт', emoji: '👨‍🚀' },
        { name: 'Мемолог', emoji: '😎' }
      ],
      upgradesList: {
        discovery: {
          name: 'Золотой половник',
          desc: (lvl) => `+${lvl * 20}% монет за каждое новое открытие`
        },
        orders: {
          name: 'Печать купца',
          desc: (lvl) => `+${lvl * 25}% монет за выполнение заказов`
        },
        milestone: {
          name: 'Искра достижений',
          desc: (lvl) => `+${lvl * 30}% бонус к наградам за каждые 25 элементов`
        }
      }
    },
    en: {
      title: 'Pocket Alchemy',
      almanac: 'Almanac',
      shop: 'Shop',
      almanacTitle: 'Alchemist Almanac',
      shopTitle: 'Alchemist Shop',
      shopSubtitle: 'Hints, cauldron skins, lab themes & upgrades',
      shopTabHints: '💡 Hints',
      shopTabStyle: '🎨 Cosmetics',
      shopTabUpgrades: '⚡ Upgrades',
      orderPrompt: 'Order:',
      newOrder: 'Skip',
      clear: 'Clear',
      quickHint: 'Hint',
      adBadge: 'AD',
      adCoinsBtn: `+${AD_REWARD_COINS} coins`,
      searchPlaceholder: 'Search elements...',
      compassShort: 'Compass',
      catAll: 'All',
      catMeme: '😂 Memes',
      catBase: 'Base',
      catNature: 'Nature',
      catLife: 'Life',
      catFood: 'Food',
      catTech: 'Tech',
      catMagic: 'Magic',
      catSpace: 'Space',
      catSociety: 'World',
      tabAll: 'All',
      tabDiscovered: 'Discovered',
      tabLocked: 'Undiscovered',
      tabMemes: '😂 Memes',
      emptyPalette: 'No elements found',
      discoveredCount: (n, total) => `Discovered ${n} of ${total}`,
      badgeNew: 'NEW DISCOVERY!',
      badgeMeme: '😂 MEME UNLOCKED!',
      badgeOrder: 'ORDER COMPLETE!',
      badgeMilestone: (n) => `MILESTONE: ${n} ELEMENTS!`,
      badgeKnown: 'ALREADY DISCOVERED',
      knownSub: 'Duplicate brew · 0 coins',
      badgeFail: 'NO REACTION',
      failSub: 'Try another combination',
      goldGain: (n) => `+${n} coins`,
      adRewardTitle: 'Ad Reward!',
      notEnoughGold: 'Not enough coins',
      notEnoughGoldSub: 'Discover new elements or complete an order',
      baseRecipe: 'Base element',
      unknownName: '???',
      unknownRecipe: 'Undiscovered recipe',
      hintText: (a, b) => `Hint: combine "${a}" + "${b}"`,
      memeHintText: (a, b) => `Meme Hint: "${a}" + "${b}"`,
      allDiscovered: 'All elements discovered! You are a Grand Alchemist!',
      noMemeReady: 'No meme 1 step away — showing a fresh discovery pair!',
      adUnavailable: 'Ad is currently unavailable',
      maxLevel: 'MAX',
      lvl: (n) => `Lv. ${n}`,
      buy: (c) => `${c} 🪙`,
      equip: 'Equip',
      equipped: 'Equipped',
      toggleOn: 'Active',
      toggleOff: 'Off',
      secSkins: 'Cauldron Skins (5)',
      secThemes: 'Lab Themes (4)',
      sparkHintName: 'Spark Hint',
      sparkHintDesc: 'Reveals a pair from your elements that creates a new one',
      memeHintName: 'Meme Hint',
      memeHintDesc: 'Reveals a pair for an undiscovered Meme recipe',
      compassName: 'Discovery Compass',
      compassDesc: 'Marks elements with undiscovered combinations with a green dot',
      customers: [
        { name: 'Wizard', emoji: '🧙' },
        { name: 'Knight', emoji: '🛡️' },
        { name: 'Herbalist', emoji: '🌿' },
        { name: 'Merchant', emoji: '🧳' },
        { name: 'Astronaut', emoji: '👨‍🚀' },
        { name: 'Memer', emoji: '😎' }
      ],
      upgradesList: {
        discovery: {
          name: 'Golden Ladle',
          desc: (lvl) => `+${lvl * 20}% coins on every new discovery`
        },
        orders: {
          name: "Merchant's Seal",
          desc: (lvl) => `+${lvl * 25}% coins from customer orders`
        },
        milestone: {
          name: 'Milestone Spark',
          desc: (lvl) => `+${lvl * 30}% bonus to every 25-element milestone`
        }
      }
    }
  };

  /* =========================================================
   * 4. WEB AUDIO SOUND SYNTHESIZER
   * ========================================================= */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensure() {
      if (this.muted) return null;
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

    setMuted(flag) {
      this.muted = Boolean(flag);
      if (this.ctx) {
        if (this.muted && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        } else if (!this.muted && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      }
    }

    tone(freq, dur, type = 'sine', vol = 0.08, delay = 0, slideTo = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playSelect() {
      this.tone(540, 0.075, 'triangle', 0.07, 0, 700);
    }

    playClear() {
      this.tone(360, 0.08, 'sine', 0.06, 0, 230);
    }

    playBrewStart() {
      this.tone(240, 0.14, 'sine', 0.07, 0, 420);
      this.tone(340, 0.14, 'triangle', 0.06, 0.09, 580);
    }

    playDiscovery() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone(f, 0.18, 'triangle', 0.085, i * 0.055);
      });
    }

    playMemeDiscovery() {
      [587.33, 739.99, 880, 1174.66, 1318.5].forEach((f, i) => {
        this.tone(f, 0.19, 'square', 0.055, i * 0.05);
      });
    }

    playKnown() {
      this.tone(440, 0.1, 'sine', 0.055, 0, 490);
    }

    playFizzle() {
      this.tone(210, 0.18, 'sawtooth', 0.05, 0, 120);
    }

    playOrderComplete() {
      [659.25, 880, 1174.66].forEach((f, i) => {
        this.tone(f, 0.17, 'triangle', 0.09, i * 0.065);
      });
    }

    playUpgrade() {
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        this.tone(f, 0.13, 'triangle', 0.08, i * 0.045);
      });
    }
  }

  /* =========================================================
   * 5. RICH ATMOSPHERIC CAULDRON CANVAS STAGE
   * ========================================================= */
  function hexToRgb(hex) {
    const clean = (hex || '#5ef2d6').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  const RUNES = ['✦', '◈', '✧', '⬡', '❂', '✴', '⋆', '☽'];

  class CauldronStage {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.w = 400;
      this.h = 300;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.time = 0;
      this.lastTs = 0;
      this.paused = false;
      this.skin = 'iron';
      this.theme = 'tower';

      this.curRgb = hexToRgb('#34d399');
      this.targetRgb = hexToRgb('#34d399');
      this.boilBoost = 0;
      this.flashAlpha = 0;
      this.flashColor = '#ffd166';
      this.waveRing = 0;
      this.waveColor = '#ffd166';
      this.shakeTime = 0;

      this.bubbles = Array.from({ length: 22 }, () => this.makeBubble(true));
      this.steam = Array.from({ length: 14 }, () => this.makeSteam(true));
      this.embers = Array.from({ length: 18 }, () => this.makeEmber(true));
      this.floatingRunes = Array.from({ length: 10 }, (_, i) => ({
        char: RUNES[i % RUNES.length],
        x: Math.random(),
        y: 0.1 + Math.random() * 0.65,
        speed: 0.015 + Math.random() * 0.025,
        phase: Math.random() * Math.PI * 2,
        size: 11 + Math.random() * 9
      }));
      this.confetti = [];
      this.throwAnims = [];

      this.resize();
      requestAnimationFrame((ts) => this.loop(ts));
    }

    setSkin(skinId) {
      this.skin = skinId || 'iron';
    }

    setTheme(themeId) {
      this.theme = themeId || 'tower';
    }

    setLiquidColor(hex) {
      this.targetRgb = hexToRgb(hex || '#34d399');
    }

    setPaused(flag) {
      this.paused = Boolean(flag);
      if (!this.paused) this.lastTs = performance.now();
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.w = Math.max(200, Math.floor(rect.width));
      this.h = Math.max(120, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
    }

    makeBubble(randomY = false) {
      return {
        ox: (Math.random() - 0.5) * 1.4,
        y: randomY ? Math.random() : 0,
        r: 2.2 + Math.random() * 5.2,
        speed: 0.45 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2
      };
    }

    makeSteam(randomY = false) {
      return {
        ox: (Math.random() - 0.5) * 1.2,
        y: randomY ? Math.random() : 0,
        r: 10 + Math.random() * 18,
        speed: 0.22 + Math.random() * 0.28,
        drift: (Math.random() - 0.5) * 0.4
      };
    }

    makeEmber(randomY = false) {
      return {
        ox: (Math.random() - 0.5) * 1.5,
        y: randomY ? Math.random() : 0,
        r: 1.5 + Math.random() * 2.4,
        speed: 0.55 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2
      };
    }

    triggerThrow(emojiA, emojiB, liquidHex) {
      this.setLiquidColor(liquidHex);
      this.boilBoost = 1.4;
      this.throwAnims = [
        { emoji: emojiA, side: -1, t: 0 },
        { emoji: emojiB, side: 1, t: 0 }
      ];
    }

    triggerDiscovery(color, isMeme = false) {
      this.boilBoost = 2.0;
      this.flashAlpha = 0.85;
      this.flashColor = isMeme ? '#f472b6' : '#ffd166';
      this.waveRing = 0.01;
      this.waveColor = isMeme ? '#f472b6' : (color || '#ffd166');
      const count = isMeme ? 58 : 38;
      const palette = isMeme
        ? ['#f472b6', '#38bdf8', '#fde047', '#4ade80', '#c084fc', '#fb7185']
        : ['#ffd166', '#5ef2d6', color || '#a78bfa', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const spd = 85 + Math.random() * 185;
        this.confetti.push({
          x: this.w * 0.5,
          y: this.h * 0.42,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 70,
          size: 3.5 + Math.random() * 5,
          color: palette[i % palette.length],
          life: 1,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 8
        });
      }
    }

    triggerKnown(color) {
      this.boilBoost = 0.9;
      this.waveRing = 0.01;
      this.waveColor = color || '#5ef2d6';
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 75;
        this.confetti.push({
          x: this.w * 0.5,
          y: this.h * 0.44,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: 2.5 + Math.random() * 3,
          color: color || '#5ef2d6',
          life: 0.75,
          rot: 0,
          vrot: 3
        });
      }
    }

    triggerFizzle() {
      this.shakeTime = 0.32;
      this.boilBoost = 0.4;
      for (let i = 0; i < 12; i++) {
        this.confetti.push({
          x: this.w * 0.5 + (Math.random() - 0.5) * 50,
          y: this.h * 0.44,
          vx: (Math.random() - 0.5) * 60,
          vy: -30 - Math.random() * 45,
          size: 4 + Math.random() * 5,
          color: '#94a3b8',
          life: 0.65,
          rot: 0,
          vrot: 1
        });
      }
    }

    loop(ts) {
      requestAnimationFrame((t) => this.loop(t));
      if (this.paused) return;
      const dt = Math.min(0.05, (ts - (this.lastTs || ts)) / 1000);
      this.lastTs = ts;
      this.update(dt);
      this.draw();
    }

    update(dt) {
      this.time += dt;
      for (let i = 0; i < 3; i++) {
        this.curRgb[i] = lerp(this.curRgb[i], this.targetRgb[i], Math.min(1, dt * 4.5));
      }
      this.boilBoost = Math.max(0, this.boilBoost - dt * 1.4);
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.1);
      if (this.waveRing > 0) {
        this.waveRing += dt * 2.1;
        if (this.waveRing > 1) this.waveRing = 0;
      }
      this.shakeTime = Math.max(0, this.shakeTime - dt);

      const boilMult = 1 + this.boilBoost * 1.6;
      for (const b of this.bubbles) {
        b.y += dt * b.speed * boilMult;
        if (b.y > 1) Object.assign(b, this.makeBubble(false));
      }
      for (const s of this.steam) {
        s.y += dt * s.speed * (1 + this.boilBoost * 0.9);
        if (s.y > 1) Object.assign(s, this.makeSteam(false));
      }
      for (const em of this.embers) {
        em.y += dt * em.speed;
        if (em.y > 1) Object.assign(em, this.makeEmber(false));
      }
      for (const r of this.floatingRunes) {
        r.y -= dt * r.speed;
        if (r.y < 0.05) {
          r.y = 0.78;
          r.x = 0.08 + Math.random() * 0.84;
        }
      }
      for (let i = this.throwAnims.length - 1; i >= 0; i--) {
        this.throwAnims[i].t += dt * 3.1;
        if (this.throwAnims[i].t >= 1) this.throwAnims.splice(i, 1);
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const p = this.confetti[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 290 * dt;
        p.rot += p.vrot * dt;
        p.life -= dt * 1.05;
        if (p.life <= 0) this.confetti.splice(i, 1);
      }
    }

    getSkinPalette() {
      switch (this.skin) {
        case 'emerald':
          return { body1: '#0f5132', body2: '#052e1e', rim1: '#6ee7b7', rim2: '#059669', accent: '#34d399', spec: 'rgba(167,243,208,0.28)' };
        case 'gold':
          return { body1: '#b45309', body2: '#451a03', rim1: '#fef08a', rim2: '#d97706', accent: '#fde047', spec: 'rgba(254,249,195,0.4)' };
        case 'cosmos':
          return { body1: '#312e81', body2: '#0f0a29', rim1: '#a5b4fc', rim2: '#4f46e5', accent: '#818cf8', spec: 'rgba(199,210,254,0.32)' };
        case 'meme': {
          const hue = (this.time * 90) % 360;
          return {
            body1: '#3b1c5a',
            body2: '#150c2b',
            rim1: `hsl(${hue}, 95%, 68%)`,
            rim2: `hsl(${(hue + 90) % 360}, 90%, 54%)`,
            accent: `hsl(${(hue + 180) % 360}, 95%, 65%)`,
            spec: 'rgba(255,255,255,0.32)'
          };
        }
        default: // iron
          return { body1: '#3a324d', body2: '#171226', rim1: '#ffd166', rim2: '#9a6b1d', accent: '#e2e8f0', spec: 'rgba(255,255,255,0.2)' };
      }
    }

    draw() {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + (this.shakeTime > 0 ? Math.sin(this.time * 55) * 6 : 0);
      const scale = Math.min(w / 380, h / 270);
      const potR = Math.max(46, Math.min(78, 66 * scale));
      const potY = h * 0.49;
      const rimY = potY - potR * 0.54;
      const rimRx = potR * 0.86;
      const rimRy = potR * 0.24;

      const [lr, lg, lb] = this.curRgb.map((v) => Math.round(v));
      const liqStr = `rgb(${lr},${lg},${lb})`;
      const liqGlow = `rgba(${lr},${lg},${lb},0.42)`;

      // 1. Background floating runes & ambient aura
      const aura = ctx.createRadialGradient(cx, potY - potR * 0.2, potR * 0.2, cx, potY, potR * 2.4);
      aura.addColorStop(0, `rgba(${lr},${lg},${lb},${0.22 + this.boilBoost * 0.08})`);
      aura.addColorStop(0.55, 'rgba(139, 92, 246, 0.07)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const r of this.floatingRunes) {
        const alpha = Math.sin(this.time * 1.4 + r.phase) * 0.14 + 0.18;
        ctx.fillStyle = this.theme === 'cyber'
          ? `rgba(34,211,238,${alpha})`
          : this.theme === 'greenhouse'
            ? `rgba(74,222,128,${alpha})`
            : `rgba(255,209,102,${alpha})`;
        ctx.font = `${Math.round(r.size)}px serif`;
        ctx.fillText(r.char, r.x * w, r.y * h);
      }
      ctx.restore();

      // 2. Hearth / Living Fire & Embers under cauldron
      const fireY = potY + potR * 0.94;
      const hearthGlow = ctx.createRadialGradient(cx, fireY, 4, cx, fireY, potR * 1.35);
      hearthGlow.addColorStop(0, 'rgba(255, 145, 36, 0.55)');
      hearthGlow.addColorStop(0.55, 'rgba(239, 68, 68, 0.22)');
      hearthGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hearthGlow;
      ctx.beginPath();
      ctx.ellipse(cx, fireY, potR * 1.35, potR * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing coals
      for (let i = -3; i <= 3; i++) {
        const ex = cx + i * potR * 0.22;
        const ey = fireY + Math.abs(i) * 1.8;
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 5 + i * 1.4);
        ctx.fillStyle = `rgba(255, ${Math.round(90 + 70 * pulse)}, 20, ${0.75 * pulse})`;
        ctx.beginPath();
        ctx.ellipse(ex, ey, potR * 0.14, potR * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Animated flames
      for (let i = -2; i <= 2; i++) {
        const fx = cx + i * potR * 0.23;
        const fh = potR * (0.36 + 0.12 * Math.sin(this.time * 9 + i * 2.1) + this.boilBoost * 0.08);
        const fw = potR * 0.17;
        const grad = ctx.createLinearGradient(fx, fireY, fx, fireY - fh);
        grad.addColorStop(0, '#ff3d00');
        grad.addColorStop(0.55, '#ff9e00');
        grad.addColorStop(1, 'rgba(255, 240, 150, 0.1)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(fx - fw, fireY);
        ctx.quadraticCurveTo(fx - fw * 0.4, fireY - fh * 0.6, fx + Math.sin(this.time * 11 + i) * 4, fireY - fh);
        ctx.quadraticCurveTo(fx + fw * 0.4, fireY - fh * 0.6, fx + fw, fireY);
        ctx.closePath();
        ctx.fill();
      }

      // Rising fire embers
      for (const em of this.embers) {
        const x = cx + em.ox * potR * 0.75 + Math.sin(this.time * 4 + em.phase) * 8;
        const y = fireY - em.y * potR * 1.25;
        ctx.fillStyle = `rgba(255, 196, 86, ${(1 - em.y) * 0.75})`;
        ctx.beginPath();
        ctx.arc(x, y, em.r * (1 - em.y * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Steam plumes behind rim
      for (const s of this.steam) {
        const sx = cx + s.ox * rimRx * 0.75 + Math.sin(this.time * 1.6 + s.y * 4) * 10 + s.drift * 22 * s.y;
        const sy = rimY - s.y * potR * 1.55;
        const alpha = Math.sin(s.y * Math.PI) * 0.18;
        ctx.fillStyle = `rgba(${Math.min(255, lr + 80)},${Math.min(255, lg + 80)},${Math.min(255, lb + 80)},${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r * (0.65 + s.y * 0.8), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Cauldron Body (with Skin)
      const pal = this.getSkinPalette();

      // Side handles
      ctx.strokeStyle = pal.rim2;
      ctx.lineWidth = Math.max(4, potR * 0.085);
      ctx.beginPath();
      ctx.arc(cx - potR * 0.94, potY - potR * 0.12, potR * 0.22, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + potR * 0.94, potY - potR * 0.12, potR * 0.22, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();

      // Legs
      ctx.fillStyle = pal.body2;
      ctx.beginPath();
      ctx.roundRect(cx - potR * 0.58, potY + potR * 0.62, potR * 0.18, potR * 0.34, 6);
      ctx.roundRect(cx + potR * 0.4, potY + potR * 0.62, potR * 0.18, potR * 0.34, 6);
      ctx.fill();

      // Main spherical pot body
      const bodyGrad = ctx.createRadialGradient(cx - potR * 0.32, potY - potR * 0.18, potR * 0.1, cx, potY + potR * 0.1, potR * 1.15);
      bodyGrad.addColorStop(0, pal.body1);
      bodyGrad.addColorStop(1, pal.body2);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(cx, potY + potR * 0.1, potR, potR * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();

      // Under-belly fire bounce light
      const bounceGrad = ctx.createLinearGradient(cx, potY + potR * 0.3, cx, potY + potR * 0.95);
      bounceGrad.addColorStop(0, 'rgba(255,120,20,0)');
      bounceGrad.addColorStop(1, 'rgba(255,120,20,0.34)');
      ctx.fillStyle = bounceGrad;
      ctx.beginPath();
      ctx.ellipse(cx, potY + potR * 0.1, potR * 0.98, potR * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Specular metallic highlight
      ctx.fillStyle = pal.spec;
      ctx.beginPath();
      ctx.ellipse(cx - potR * 0.45, potY + potR * 0.02, potR * 0.16, potR * 0.36, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Skin-specific details
      if (this.skin === 'cosmos') {
        for (let i = 0; i < 9; i++) {
          const sx = cx + Math.sin(i * 2.3 + 0.5) * potR * 0.62;
          const sy = potY + Math.cos(i * 1.9) * potR * 0.42 + potR * 0.12;
          const twinkle = 0.4 + 0.6 * Math.sin(this.time * 4 + i * 1.7);
          ctx.fillStyle = `rgba(224,231,255,${twinkle})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.5 + (i % 2), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (this.skin === 'meme') {
        // Pixel Deal-With-It sunglasses on the cauldron!
        const gw = potR * 0.86;
        const gh = potR * 0.22;
        const gx = cx - gw * 0.5;
        const gy = potY + potR * 0.02;
        ctx.fillStyle = '#09090b';
        ctx.fillRect(gx, gy, gw * 0.42, gh);
        ctx.fillRect(gx + gw * 0.58, gy, gw * 0.42, gh);
        ctx.fillRect(gx + gw * 0.38, gy + gh * 0.15, gw * 0.24, gh * 0.3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx + gw * 0.07, gy + gh * 0.22, gw * 0.09, gh * 0.26);
        ctx.fillRect(gx + gw * 0.65, gy + gh * 0.22, gw * 0.09, gh * 0.26);
      } else {
        // Engraved alchemical emblem on pot belly
        ctx.strokeStyle = pal.accent;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, potY + potR * 0.18, potR * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, potY - potR * 0.02);
        ctx.lineTo(cx - potR * 0.2, potY + potR * 0.3);
        ctx.lineTo(cx + potR * 0.2, potY + potR * 0.3);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // 5. Outer Metallic Rim
      const rimGrad = ctx.createLinearGradient(cx - rimRx, rimY, cx + rimRx, rimY);
      rimGrad.addColorStop(0, pal.rim2);
      rimGrad.addColorStop(0.5, pal.rim1);
      rimGrad.addColorStop(1, pal.rim2);
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(cx, rimY, rimRx * 1.07, rimRy * 1.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inner dark mouth
      ctx.fillStyle = '#0d0919';
      ctx.beginPath();
      ctx.ellipse(cx, rimY, rimRx * 0.94, rimRy * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();

      // 6. Boiling Liquid Surface
      const liqGrad = ctx.createRadialGradient(cx, rimY - 2, 4, cx, rimY, rimRx);
      liqGrad.addColorStop(0, `rgba(${Math.min(255, lr + 75)},${Math.min(255, lg + 75)},${Math.min(255, lb + 75)},1)`);
      liqGrad.addColorStop(0.7, liqStr);
      liqGrad.addColorStop(1, `rgba(${Math.max(0, lr - 45)},${Math.max(0, lg - 45)},${Math.max(0, lb - 45)},1)`);
      ctx.fillStyle = liqGrad;
      ctx.beginPath();
      ctx.ellipse(cx, rimY + 1, rimRx * 0.88, rimRy * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();

      // Surface wave glow
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.6;
      const waveW = rimRx * (0.35 + 0.12 * Math.sin(this.time * 4));
      ctx.beginPath();
      ctx.ellipse(cx, rimY + 1, waveW, rimRy * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 7. Rising Liquid Bubbles
      for (const b of this.bubbles) {
        const bx = cx + b.ox * rimRx * 0.65 + Math.sin(this.time * 3 + b.phase) * 5;
        const by = rimY - b.y * potR * 1.15;
        const alpha = (1 - b.y) * 0.85;
        ctx.fillStyle = `rgba(${Math.min(255, lr + 90)},${Math.min(255, lg + 90)},${Math.min(255, lb + 90)},${alpha})`;
        ctx.beginPath();
        ctx.arc(bx, by, b.r * (0.7 + 0.4 * Math.sin(b.y * Math.PI)), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(bx - b.r * 0.28, by - b.r * 0.28, b.r * 0.26, 0, Math.PI * 2);
        ctx.fill();
      }

      // 8. Thrown Ingredients Arc Animation
      if (this.throwAnims.length > 0) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${Math.round(28 * scale)}px sans-serif`;
        for (const tr of this.throwAnims) {
          const t = Math.min(1, tr.t);
          const startX = cx + tr.side * Math.min(115, w * 0.28);
          const startY = h - 55;
          const x = lerp(startX, cx, t);
          const arcY = Math.sin(t * Math.PI) * potR * 1.35;
          const y = lerp(startY, rimY, t) - arcY;
          ctx.globalAlpha = 1 - t * 0.35;
          ctx.fillText(tr.emoji, x, y);
        }
        ctx.restore();
      }

      // 9. Expanding Magic Wave Ring & Flash
      if (this.waveRing > 0) {
        ctx.save();
        ctx.strokeStyle = this.waveColor;
        ctx.globalAlpha = (1 - this.waveRing) * 0.8;
        ctx.lineWidth = 4 * (1 - this.waveRing) + 1;
        ctx.beginPath();
        ctx.arc(cx, rimY, potR * 0.4 + this.waveRing * potR * 2.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (this.flashAlpha > 0.01) {
        const fg = ctx.createRadialGradient(cx, rimY, 4, cx, rimY, potR * 2.2);
        fg.addColorStop(0, this.flashColor);
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = this.flashAlpha * 0.5;
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // 10. Confetti & Sparkles
      for (const p of this.confetti) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.65);
        ctx.restore();
      }

      // Subtle liquid glow over rim
      ctx.fillStyle = liqGlow;
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.ellipse(cx, rimY - 2, rimRx * 0.85, rimRy * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  /* =========================================================
   * 6. GAME STATE & PERSISTENCE
   * ========================================================= */
  const state = {
    lang: 'ru',
    gold: 0,
    discovered: [...BASE_IDS],
    slots: [null, null],
    brewing: false,
    activeCategory: 'all',
    searchQuery: '',
    almanacFilter: 'all',
    shopTab: 'hints',
    muted: false,
    ordersCompleted: 0,
    streak: 0,
    currentOrder: null,
    activeHint: null,
    ownedSkins: ['iron'],
    activeSkin: 'iron',
    ownedThemes: ['tower'],
    activeTheme: 'tower',
    compassOwned: false,
    compassEnabled: true,
    claimedMilestones: [],
    upgrades: { discovery: 0, orders: 0, milestone: 0 },
    savedAt: 0
  };

  let ysdk = null;
  let yplayer = null;
  let stage = null;
  const sound = new SoundEngine();
  let openModalId = null;
  let pausedBySdk = false;
  let pausedByAd = false;
  let pausedByVisibility = false;
  let pausedByBlur = false;
  let gameplayActive = false;
  let lastInterstitialTs = 0;
  let toastTimer = null;
  let cloudSaveTimer = null;

  const dom = {
    gameTitle: document.getElementById('game-title'),
    progressBarFill: document.getElementById('progress-bar-fill'),
    progressText: document.getElementById('progress-text'),
    memeCountText: document.getElementById('meme-count-text'),
    goldPill: document.getElementById('gold-pill'),
    goldValue: document.getElementById('gold-value'),
    shopGoldValue: document.getElementById('shop-gold-value'),
    btnAlmanac: document.getElementById('btn-almanac'),
    btnShop: document.getElementById('btn-shop'),
    shopDot: document.getElementById('shop-dot'),
    btnSound: document.getElementById('btn-sound'),
    soundIconOn: document.getElementById('sound-icon-on'),
    soundIconOff: document.getElementById('sound-icon-off'),
    orderCard: document.getElementById('order-card'),
    customerAvatar: document.getElementById('customer-avatar'),
    orderCustomerName: document.getElementById('order-customer-name'),
    orderStreak: document.getElementById('order-streak'),
    orderTargetIcon: document.getElementById('order-target-icon'),
    orderTargetName: document.getElementById('order-target-name'),
    orderRewardValue: document.getElementById('order-reward-value'),
    btnSkipOrder: document.getElementById('btn-skip-order'),
    hintBanner: document.getElementById('hint-banner'),
    hintBannerText: document.getElementById('hint-banner-text'),
    btnCloseHint: document.getElementById('btn-close-hint'),
    cauldronDropzone: document.getElementById('cauldron-dropzone'),
    cauldronCanvas: document.getElementById('cauldron-canvas'),
    stageToast: document.getElementById('stage-toast'),
    stageToastIcon: document.getElementById('stage-toast-icon'),
    stageToastBadge: document.getElementById('stage-toast-badge'),
    stageToastTitle: document.getElementById('stage-toast-title'),
    stageToastSub: document.getElementById('stage-toast-sub'),
    slot0: document.getElementById('slot-0'),
    slot1: document.getElementById('slot-1'),
    btnClear: document.getElementById('btn-clear'),
    btnQuickHint: document.getElementById('btn-quick-hint'),
    btnAdCoins: document.getElementById('btn-ad-coins'),
    paletteSearch: document.getElementById('palette-search'),
    btnClearSearch: document.getElementById('btn-clear-search'),
    btnCompassToggle: document.getElementById('btn-compass-toggle'),
    paletteFilters: document.getElementById('palette-filters'),
    elementsGrid: document.getElementById('elements-grid'),
    dragGhost: document.getElementById('drag-ghost'),
    modalAlmanac: document.getElementById('modal-almanac'),
    almanacSubtitle: document.getElementById('almanac-subtitle'),
    almanacTabs: document.getElementById('almanac-tabs'),
    almanacList: document.getElementById('almanac-list'),
    modalShop: document.getElementById('modal-shop'),
    shopSubtitle: document.getElementById('shop-subtitle'),
    shopTabs: document.getElementById('shop-tabs'),
    shopBody: document.getElementById('shop-body')
  };

  function t() {
    return I18N[state.lang] || I18N.ru;
  }

  function elemName(id) {
    const el = ELEMENT_MAP.get(id);
    if (!el) return id;
    return state.lang === 'en' ? el.en : el.ru;
  }

  function detectLanguage(sdkLang) {
    const params = new URLSearchParams(window.location.search);
    const paramLang = (params.get('lang') || '').toLowerCase().slice(0, 2);
    if (paramLang === 'en') return 'en';
    if (paramLang && CIS_LANGS.has(paramLang)) return 'ru';
    const candidate = (sdkLang || navigator.language || 'ru').toLowerCase().slice(0, 2);
    return CIS_LANGS.has(candidate) ? 'ru' : 'en';
  }

  function serializeState() {
    return {
      gold: state.gold,
      discovered: state.discovered,
      muted: state.muted,
      ordersCompleted: state.ordersCompleted,
      streak: state.streak,
      ownedSkins: state.ownedSkins,
      activeSkin: state.activeSkin,
      ownedThemes: state.ownedThemes,
      activeTheme: state.activeTheme,
      compassOwned: state.compassOwned,
      compassEnabled: state.compassEnabled,
      claimedMilestones: state.claimedMilestones,
      upgrades: state.upgrades,
      savedAt: Date.now()
    };
  }

  function applyLoadedData(data) {
    if (!data || typeof data !== 'object') return;
    if (typeof data.gold === 'number' && Number.isFinite(data.gold)) {
      state.gold = Math.max(0, Math.floor(data.gold));
    }
    if (Array.isArray(data.discovered)) {
      const set = new Set(BASE_IDS);
      for (const id of data.discovered) {
        if (ELEMENT_MAP.has(id)) set.add(id);
      }
      state.discovered = Array.from(set);
    }
    if (typeof data.muted === 'boolean') {
      state.muted = data.muted;
      sound.setMuted(state.muted);
    }
    if (typeof data.ordersCompleted === 'number') state.ordersCompleted = Math.max(0, data.ordersCompleted);
    if (typeof data.streak === 'number') state.streak = Math.max(0, data.streak);
    if (Array.isArray(data.ownedSkins)) {
      state.ownedSkins = Array.from(new Set(['iron', ...data.ownedSkins.filter((s) => CAULDRON_SKINS.some((x) => x.id === s))]));
    }
    if (typeof data.activeSkin === 'string' && state.ownedSkins.includes(data.activeSkin)) {
      state.activeSkin = data.activeSkin;
    }
    if (Array.isArray(data.ownedThemes)) {
      state.ownedThemes = Array.from(new Set(['tower', ...data.ownedThemes.filter((x) => LAB_THEMES.some((y) => y.id === x))]));
    }
    if (typeof data.activeTheme === 'string' && state.ownedThemes.includes(data.activeTheme)) {
      state.activeTheme = data.activeTheme;
    }
    if (typeof data.compassOwned === 'boolean') state.compassOwned = data.compassOwned;
    if (typeof data.compassEnabled === 'boolean') state.compassEnabled = data.compassEnabled;
    if (Array.isArray(data.claimedMilestones)) {
      state.claimedMilestones = data.claimedMilestones.filter((n) => typeof n === 'number');
    }
    if (data.upgrades && typeof data.upgrades === 'object') {
      for (const cfg of UPGRADE_CONFIG) {
        const val = Number(data.upgrades[cfg.id]) || 0;
        state.upgrades[cfg.id] = Math.max(0, Math.min(cfg.maxLevel, Math.floor(val)));
      }
    }
    if (typeof data.savedAt === 'number') state.savedAt = data.savedAt;
  }

  function loadLocalSave() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) applyLoadedData(JSON.parse(raw));
    } catch (_) {}
  }

  function saveProgress() {
    const payload = serializeState();
    state.savedAt = payload.savedAt;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}

    if (yplayer) {
      if (cloudSaveTimer) clearTimeout(cloudSaveTimer);
      cloudSaveTimer = setTimeout(() => {
        yplayer.setData(payload, true).catch(() => {});
      }, 1500);
    }
  }

  function flushCloudSave() {
    if (!yplayer) return;
    if (cloudSaveTimer) {
      clearTimeout(cloudSaveTimer);
      cloudSaveTimer = null;
    }
    yplayer.setData(serializeState(), true).catch(() => {});
  }

  function applyThemeAndSkin() {
    document.body.setAttribute('data-theme', state.activeTheme);
    if (stage) {
      stage.setTheme(state.activeTheme);
      stage.setSkin(state.activeSkin);
    }
  }

  /* =========================================================
   * 7. YANDEX SDK PAUSE / GAMEPLAY / ADS
   * ========================================================= */
  function isEffectivelyPaused() {
    return pausedBySdk || pausedByAd || pausedByVisibility || pausedByBlur;
  }

  function syncGameplayState() {
    const paused = isEffectivelyPaused();
    if (stage) stage.setPaused(paused);
    if (paused) {
      sound.setMuted(true);
    } else {
      sound.setMuted(state.muted);
    }
    const shouldPlay = !paused && !openModalId;
    if (shouldPlay && !gameplayActive) {
      gameplayActive = true;
      try { ysdk?.features?.GameplayAPI?.start(); } catch (_) {}
    } else if (!shouldPlay && gameplayActive) {
      gameplayActive = false;
      try { ysdk?.features?.GameplayAPI?.stop(); } catch (_) {}
    }
  }

  function maybeShowInterstitial() {
    const now = Date.now();
    if (!ysdk?.adv?.showFullscreenAdv) return;
    if (now - lastInterstitialTs < INTERSTITIAL_COOLDOWN_MS) return;
    lastInterstitialTs = now;
    try {
      ysdk.adv.showFullscreenAdv({
        callbacks: {
          onOpen: () => {
            pausedByAd = true;
            syncGameplayState();
          },
          onClose: () => {
            pausedByAd = false;
            syncGameplayState();
          },
          onError: () => {
            pausedByAd = false;
            syncGameplayState();
          }
        }
      });
    } catch (_) {
      pausedByAd = false;
      syncGameplayState();
    }
  }

  function requestRewardedCoins() {
    if (!ysdk?.adv?.showRewardedVideo) {
      showToast('fail', null, t().adUnavailable, '', '');
      return;
    }
    let rewarded = false;
    try {
      ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => {
            pausedByAd = true;
            syncGameplayState();
          },
          onRewarded: () => {
            rewarded = true;
          },
          onClose: () => {
            pausedByAd = false;
            syncGameplayState();
            if (rewarded) {
              grantCoins(AD_REWARD_COINS);
              sound.playUpgrade();
              showToast('new', null, t().adRewardTitle, t().goldGain(AD_REWARD_COINS), '🪙');
              saveProgress();
              renderHeader();
              if (openModalId === 'modal-shop') renderShop();
            }
          },
          onError: () => {
            pausedByAd = false;
            syncGameplayState();
            showToast('fail', null, t().adUnavailable, '', '');
          }
        }
      });
    } catch (_) {
      pausedByAd = false;
      syncGameplayState();
      showToast('fail', null, t().adUnavailable, '', '');
    }
  }

  /* =========================================================
   * 8. ECONOMY, HINTS, COMPASS & ORDERS (STRICT ANTI-DUPE)
   * ========================================================= */
  function grantCoins(amount) {
    if (amount <= 0) return;
    state.gold += amount;
    dom.goldPill.classList.add('bump');
    setTimeout(() => dom.goldPill.classList.remove('bump'), 200);
  }

  function computeDiscoveryReward(el) {
    const tierBase = [12, 12, 18, 24, 32, 40][el.tier] || 15;
    const memeBonus = el.cat === 'meme' ? 15 : 0;
    const mult = 1 + (state.upgrades.discovery || 0) * 0.2;
    return Math.round((tierBase + memeBonus) * mult);
  }

  function computeOrderReward(order) {
    if (!order) return 30;
    const streakBonus = 1 + Math.min(state.streak, 5) * 0.1;
    const mult = 1 + (state.upgrades.orders || 0) * 0.25;
    return Math.round(order.baseReward * mult * streakBonus);
  }

  function computeMilestoneReward(milestoneCount) {
    const base = milestoneCount >= 100 ? 120 : milestoneCount >= 50 ? 80 : 50;
    const mult = 1 + (state.upgrades.milestone || 0) * 0.3;
    return Math.round(base * mult);
  }

  function getUpgradeCost(cfg) {
    const lvl = state.upgrades[cfg.id] || 0;
    return Math.round(cfg.baseCost * Math.pow(cfg.mult, lvl));
  }

  function findHintPair(preferMeme = false) {
    const disc = new Set(state.discovered);
    const memeCandidates = [];
    const anyCandidates = [];

    for (const [a, b, res] of RAW_RECIPES) {
      if (!disc.has(res) && disc.has(a) && disc.has(b)) {
        const el = ELEMENT_MAP.get(res);
        if (el && el.cat === 'meme') memeCandidates.push({ a, b, result: res, isMeme: true });
        anyCandidates.push({ a, b, result: res, isMeme: el?.cat === 'meme' });
      }
    }

    if (preferMeme && memeCandidates.length > 0) {
      return { pair: memeCandidates[Math.floor(Math.random() * memeCandidates.length)], memeMatched: true };
    }
    if (anyCandidates.length > 0) {
      return { pair: anyCandidates[Math.floor(Math.random() * anyCandidates.length)], memeMatched: false };
    }
    return { pair: null, memeMatched: false };
  }

  function buyHint(preferMeme = false) {
    const cost = preferMeme ? HINT_MEME_COST : HINT_SPARK_COST;
    if (state.gold < cost) {
      sound.playFizzle();
      showToast('fail', null, t().notEnoughGold, t().notEnoughGoldSub, '🪙');
      return false;
    }
    const { pair, memeMatched } = findHintPair(preferMeme);
    if (!pair) {
      showToast('new', null, t().allDiscovered, '', '🏆');
      return false;
    }
    state.gold -= cost;
    state.activeHint = pair;
    sound.playUpgrade();
    renderHintBanner(preferMeme && memeMatched);
    renderHeader();
    renderPalette();
    saveProgress();
    if (preferMeme && !memeMatched) {
      showToast('known', null, t().noMemeReady, '', '💡');
    }
    if (openModalId === 'modal-shop') closeModal('modal-shop');
    return true;
  }

  function getElementsWithUndiscoveredRecipes() {
    const disc = new Set(state.discovered);
    const hasNew = new Set();
    for (const [a, b, res] of RAW_RECIPES) {
      if (!disc.has(res) && disc.has(a) && disc.has(b)) {
        hasNew.add(a);
        hasNew.add(b);
      }
    }
    return hasNew;
  }

  function generateOrder() {
    const disc = new Set(state.discovered);
    const oneStepAway = [];
    for (const [a, b, res] of RAW_RECIPES) {
      if (!disc.has(res) && disc.has(a) && disc.has(b)) {
        oneStepAway.push(res);
      }
    }
    const craftableDiscovered = state.discovered.filter((id) => RECIPES_BY_RESULT.has(id));

    let pool = [];
    if (oneStepAway.length > 0 && (craftableDiscovered.length < 4 || Math.random() < 0.72)) {
      pool = oneStepAway;
    } else if (craftableDiscovered.length > 0) {
      pool = craftableDiscovered;
    } else {
      pool = ['steam', 'lava', 'mud', 'rain'];
    }

    const prevId = state.currentOrder?.elementId;
    const filtered = pool.length > 1 ? pool.filter((id) => id !== prevId) : pool;
    const chosenId = filtered[Math.floor(Math.random() * filtered.length)];
    const el = ELEMENT_MAP.get(chosenId);
    const tier = el ? el.tier : 1;
    const baseReward = 25 + tier * 12 + (el?.cat === 'meme' ? 15 : 0);
    const customerIndex = Math.floor(Math.random() * 6);

    state.currentOrder = {
      elementId: chosenId,
      baseReward,
      customerIndex
    };
    renderOrder();
  }

  /* =========================================================
   * 9. BREWING LOGIC (ZERO COINS ON DUPLICATES!)
   * ========================================================= */
  function addElementToSlot(elementId) {
    if (state.brewing) return;
    if (!ELEMENT_MAP.has(elementId)) return;

    if (!state.slots[0]) {
      state.slots[0] = elementId;
      sound.playSelect();
      updateCauldronColorFromSlots();
      renderSlots();
      return;
    }
    if (!state.slots[1]) {
      state.slots[1] = elementId;
      sound.playSelect();
      updateCauldronColorFromSlots();
      renderSlots();
      performBrew();
    }
  }

  function updateCauldronColorFromSlots() {
    if (!stage) return;
    const el2 = state.slots[1] ? ELEMENT_MAP.get(state.slots[1]) : null;
    const el1 = state.slots[0] ? ELEMENT_MAP.get(state.slots[0]) : null;
    const chosen = el2 || el1;
    stage.setLiquidColor(chosen ? (CAT_COLORS[chosen.cat] || '#34d399') : '#34d399');
  }

  function clearSlots(playAudio = true) {
    if (state.brewing) return;
    if (state.slots[0] || state.slots[1]) {
      state.slots = [null, null];
      if (playAudio) sound.playClear();
      updateCauldronColorFromSlots();
      renderSlots();
    }
  }

  function performBrew() {
    const [a, b] = state.slots;
    if (!a || !b) return;
    state.brewing = true;
    sound.playBrewStart();

    const elA = ELEMENT_MAP.get(a);
    const elB = ELEMENT_MAP.get(b);
    const resultId = RECIPE_MAP.get(pairKey(a, b)) || null;
    const resEl = resultId ? ELEMENT_MAP.get(resultId) : null;

    if (stage) {
      stage.triggerThrow(elA?.emoji || '✨', elB?.emoji || '✨', resEl ? CAT_COLORS[resEl.cat] : '#94a3b8');
    }

    setTimeout(() => {
      state.brewing = false;
      state.slots = [null, null];
      renderSlots();

      if (!resultId || !resEl) {
        sound.playFizzle();
        if (stage) stage.triggerFizzle();
        showToast('fail', null, t().badgeFail, t().failSub, '💨');
        updateCauldronColorFromSlots();
        return;
      }

      const isNew = !state.discovered.includes(resultId);
      const isMeme = resEl.cat === 'meme';
      let earnedGold = 0;
      let milestoneHit = 0;

      if (isNew) {
        state.discovered.push(resultId);
        earnedGold = computeDiscoveryReward(resEl);
        grantCoins(earnedGold);

        if (isMeme) {
          sound.playMemeDiscovery();
        } else {
          sound.playDiscovery();
        }

        if (stage) {
          stage.setLiquidColor(CAT_COLORS[resEl.cat] || '#ffd166');
          stage.triggerDiscovery(CAT_COLORS[resEl.cat], isMeme);
        }

        if (state.activeHint && state.activeHint.result === resultId) {
          state.activeHint = null;
          renderHintBanner();
        }

        // Check 25-element milestones (one-time)
        const discLen = state.discovered.length;
        if (discLen >= 25 && discLen % 25 === 0 && !state.claimedMilestones.includes(discLen)) {
          state.claimedMilestones.push(discLen);
          const mGold = computeMilestoneReward(discLen);
          grantCoins(mGold);
          earnedGold += mGold;
          milestoneHit = discLen;
        }
      } else {
        // STRICT ANTI-DUPE: 0 coins for already discovered element!
        earnedGold = 0;
        sound.playKnown();
        if (stage) {
          stage.setLiquidColor(CAT_COLORS[resEl.cat] || '#5ef2d6');
          stage.triggerKnown(CAT_COLORS[resEl.cat]);
        }
      }

      // Check customer order fulfillment (generates a new order immediately -> cannot be submitted twice)
      let orderCompletedNow = false;
      if (state.currentOrder && state.currentOrder.elementId === resultId) {
        orderCompletedNow = true;
        const orderGold = computeOrderReward(state.currentOrder);
        grantCoins(orderGold);
        earnedGold += orderGold;
        state.ordersCompleted += 1;
        state.streak += 1;
        sound.playOrderComplete();
        dom.orderCard.classList.add('order-complete');
        setTimeout(() => dom.orderCard.classList.remove('order-complete'), 650);
        generateOrder();
      }

      // Build toast feedback
      let kind = 'known';
      let badge = t().badgeKnown;
      let sub = t().knownSub;

      if (milestoneHit) {
        kind = 'new';
        badge = t().badgeMilestone(milestoneHit);
        sub = t().goldGain(earnedGold);
      } else if (orderCompletedNow) {
        kind = isMeme ? 'meme' : 'new';
        badge = t().badgeOrder;
        sub = t().goldGain(earnedGold);
      } else if (isNew) {
        kind = isMeme ? 'meme' : 'new';
        badge = isMeme ? t().badgeMeme : t().badgeNew;
        sub = t().goldGain(earnedGold);
      }

      showToast(kind, resEl, badge, elemName(resultId), sub);

      saveProgress();
      renderHeader();
      renderPalette(isNew ? resultId : null);

      // Interstitial only on logical pause
      const hitOrderPause = orderCompletedNow && state.ordersCompleted % 4 === 0;
      if (milestoneHit || hitOrderPause) {
        setTimeout(() => {
          if (!openModalId && !isEffectivelyPaused()) {
            maybeShowInterstitial();
          }
        }, 750);
      }
    }, 320);
  }

  function showToast(kind, elObj, badge, title, sub) {
    dom.stageToast.classList.remove('hidden', 'toast-known', 'toast-fail', 'toast-meme');
    if (kind === 'known') dom.stageToast.classList.add('toast-known');
    if (kind === 'fail') dom.stageToast.classList.add('toast-fail');
    if (kind === 'meme') dom.stageToast.classList.add('toast-meme');

    dom.stageToastIcon.textContent = elObj ? elObj.emoji : (sub && sub.length <= 2 ? sub : '✨');
    dom.stageToastBadge.textContent = badge;
    dom.stageToastTitle.textContent = title;
    dom.stageToastSub.textContent = (elObj || (sub && sub.length > 2)) ? sub : '';

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.stageToast.classList.add('hidden');
    }, 2600);
  }

  /* =========================================================
   * 10. UI RENDERING
   * ========================================================= */
  function applyLocalization() {
    const dict = t();
    document.documentElement.lang = state.lang;
    document.title = dict.title;
    dom.gameTitle.textContent = dict.title;
    dom.paletteSearch.placeholder = dict.searchPlaceholder;
    dom.shopSubtitle.textContent = dict.shopSubtitle;

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (typeof dict[key] === 'string') {
        node.textContent = dict[key];
      }
    });

    renderOrder();
    renderSlots();
    renderPalette();
    renderHintBanner();
    if (openModalId === 'modal-almanac') renderAlmanac();
    if (openModalId === 'modal-shop') renderShop();
  }

  function renderHeader() {
    const count = state.discovered.length;
    const total = ELEMENTS.length;
    const memeCount = state.discovered.reduce((acc, id) => acc + (ELEMENT_MAP.get(id)?.cat === 'meme' ? 1 : 0), 0);

    dom.progressText.textContent = `${count} / ${total}`;
    dom.progressBarFill.style.width = `${Math.max(2, Math.round((count / total) * 100))}%`;
    dom.memeCountText.textContent = String(memeCount);
    dom.goldValue.textContent = String(state.gold);
    dom.shopGoldValue.textContent = String(state.gold);

    const canAffordAnything =
      state.gold >= HINT_SPARK_COST ||
      (!state.compassOwned && state.gold >= COMPASS_COST) ||
      CAULDRON_SKINS.some((s) => !state.ownedSkins.includes(s.id) && state.gold >= s.cost) ||
      LAB_THEMES.some((th) => !state.ownedThemes.includes(th.id) && state.gold >= th.cost) ||
      UPGRADE_CONFIG.some((cfg) => (state.upgrades[cfg.id] || 0) < cfg.maxLevel && state.gold >= getUpgradeCost(cfg));

    dom.shopDot.classList.toggle('hidden', !canAffordAnything);
    dom.soundIconOn.classList.toggle('hidden', state.muted);
    dom.soundIconOff.classList.toggle('hidden', !state.muted);

    dom.btnCompassToggle.classList.toggle('hidden', !state.compassOwned);
    dom.btnCompassToggle.classList.toggle('active', state.compassOwned && state.compassEnabled);
  }

  function renderOrder() {
    if (!state.currentOrder) return;
    const { elementId, customerIndex } = state.currentOrder;
    const dict = t();
    const cust = dict.customers[customerIndex % dict.customers.length];
    const el = ELEMENT_MAP.get(elementId);

    dom.customerAvatar.textContent = cust.emoji;
    dom.orderCustomerName.textContent = cust.name;
    dom.orderTargetIcon.textContent = el ? el.emoji : '✨';
    dom.orderTargetName.textContent = elemName(elementId);
    dom.orderRewardValue.textContent = `+${computeOrderReward(state.currentOrder)}`;

    if (state.streak >= 2) {
      dom.orderStreak.textContent = `x${state.streak}`;
      dom.orderStreak.classList.remove('hidden');
    } else {
      dom.orderStreak.classList.add('hidden');
    }
  }

  function renderHintBanner(isMeme = false) {
    if (!state.activeHint) {
      dom.hintBanner.classList.add('hidden');
      return;
    }
    const { a, b } = state.activeHint;
    dom.hintBannerText.textContent = isMeme
      ? t().memeHintText(elemName(a), elemName(b))
      : t().hintText(elemName(a), elemName(b));
    dom.hintBanner.classList.remove('hidden');
  }

  function renderSlots() {
    [dom.slot0, dom.slot1].forEach((slotEl, idx) => {
      const id = state.slots[idx];
      const el = id ? ELEMENT_MAP.get(id) : null;
      if (!el) {
        slotEl.classList.remove('filled');
        slotEl.innerHTML = '<span class="slot-placeholder">+</span>';
      } else {
        slotEl.classList.add('filled');
        slotEl.innerHTML = `<span class="slot-emoji">${el.emoji}</span><span class="slot-name">${elemName(id)}</span>`;
      }
    });
  }

  function renderPalette(newlyAddedId = null) {
    const cat = state.activeCategory;
    const q = state.searchQuery.trim().toLowerCase();
    const hintA = state.activeHint?.a;
    const hintB = state.activeHint?.b;
    const compassSet = (state.compassOwned && state.compassEnabled) ? getElementsWithUndiscoveredRecipes() : null;

    const list = state.discovered
      .map((id) => ELEMENT_MAP.get(id))
      .filter((el) => {
        if (!el) return false;
        if (cat !== 'all' && el.cat !== cat) return false;
        if (q) {
          return el.ru.toLowerCase().includes(q) || el.en.toLowerCase().includes(q);
        }
        return true;
      });

    const frag = document.createDocumentFragment();
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-palette-msg';
      empty.textContent = t().emptyPalette;
      frag.appendChild(empty);
    } else {
      for (const el of list) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `elem-card cat-${el.cat}`;
        card.dataset.id = el.id;
        if (el.id === hintA || el.id === hintB) card.classList.add('hint-highlight');
        if (el.id === newlyAddedId) card.classList.add('newly-discovered');

        const compassHtml = compassSet && compassSet.has(el.id) ? '<span class="compass-badge" aria-hidden="true"></span>' : '';
        card.innerHTML = `${compassHtml}<span class="elem-emoji">${el.emoji}</span><span class="elem-name">${elemName(el.id)}</span>`;
        frag.appendChild(card);
      }
    }

    dom.elementsGrid.innerHTML = '';
    dom.elementsGrid.appendChild(frag);
  }

  function renderAlmanac() {
    const dict = t();
    const disc = new Set(state.discovered);
    dom.almanacSubtitle.textContent = dict.discoveredCount(state.discovered.length, ELEMENTS.length);

    const frag = document.createDocumentFragment();
    let shown = 0;
    for (const el of ELEMENTS) {
      const isUnlocked = disc.has(el.id);
      if (state.almanacFilter === 'discovered' && !isUnlocked) continue;
      if (state.almanacFilter === 'locked' && isUnlocked) continue;
      if (state.almanacFilter === 'meme' && el.cat !== 'meme') continue;

      const row = document.createElement('div');
      row.className = `almanac-item${isUnlocked ? '' : ' locked'}`;

      let recipeText = dict.unknownRecipe;
      if (isUnlocked) {
        const recs = RECIPES_BY_RESULT.get(el.id);
        if (!recs || recs.length === 0) {
          recipeText = dict.baseRecipe;
        } else {
          const [ra, rb] = recs[0];
          recipeText = `${elemName(ra)} + ${elemName(rb)}`;
        }
      }

      row.innerHTML = `
        <div class="almanac-item-icon">${isUnlocked ? el.emoji : '❓'}</div>
        <div class="almanac-item-info">
          <div class="almanac-item-name">${isUnlocked ? elemName(el.id) : dict.unknownName}</div>
          <div class="almanac-item-recipe">${recipeText}</div>
        </div>
      `;
      frag.appendChild(row);
      shown++;
      if (shown >= 350 && state.almanacFilter === 'all') break;
    }

    dom.almanacList.innerHTML = '';
    dom.almanacList.appendChild(frag);
  }

  function renderShop() {
    const dict = t();
    dom.shopGoldValue.textContent = String(state.gold);
    dom.shopBody.innerHTML = '';

    if (state.shopTab === 'hints') {
      const list = document.createElement('div');
      list.className = 'shop-list';

      // 1. Spark Hint
      list.innerHTML += `
        <div class="shop-row">
          <div class="shop-row-meta">
            <div class="shop-row-icon">✨</div>
            <div class="shop-row-copy">
              <div class="shop-row-title">${dict.sparkHintName}</div>
              <div class="shop-row-desc">${dict.sparkHintDesc}</div>
            </div>
          </div>
          <button class="buy-btn" type="button" data-shop-action="hint-spark" ${state.gold >= HINT_SPARK_COST ? '' : 'disabled'}>
            ${dict.buy(HINT_SPARK_COST)}
          </button>
        </div>
      `;

      // 2. Meme Hint
      list.innerHTML += `
        <div class="shop-row">
          <div class="shop-row-meta">
            <div class="shop-row-icon">😂</div>
            <div class="shop-row-copy">
              <div class="shop-row-title">${dict.memeHintName}</div>
              <div class="shop-row-desc">${dict.memeHintDesc}</div>
            </div>
          </div>
          <button class="buy-btn" type="button" data-shop-action="hint-meme" ${state.gold >= HINT_MEME_COST ? '' : 'disabled'}>
            ${dict.buy(HINT_MEME_COST)}
          </button>
        </div>
      `;

      // 3. Discovery Compass
      const compassBtn = state.compassOwned
        ? `<button class="buy-btn ${state.compassEnabled ? 'btn-equipped' : 'btn-equip'}" type="button" data-shop-action="toggle-compass">
            ${state.compassEnabled ? dict.toggleOn : dict.toggleOff}
          </button>`
        : `<button class="buy-btn" type="button" data-shop-action="buy-compass" ${state.gold >= COMPASS_COST ? '' : 'disabled'}>
            ${dict.buy(COMPASS_COST)}
          </button>`;

      list.innerHTML += `
        <div class="shop-row">
          <div class="shop-row-meta">
            <div class="shop-row-icon">🧭</div>
            <div class="shop-row-copy">
              <div class="shop-row-title">${dict.compassName}</div>
              <div class="shop-row-desc">${dict.compassDesc}</div>
            </div>
          </div>
          ${compassBtn}
        </div>
      `;

      dom.shopBody.appendChild(list);
      return;
    }

    if (state.shopTab === 'style') {
      const h1 = document.createElement('div');
      h1.className = 'shop-section-title';
      h1.textContent = dict.secSkins;
      dom.shopBody.appendChild(h1);

      const skinGrid = document.createElement('div');
      skinGrid.className = 'shop-grid';
      for (const sk of CAULDRON_SKINS) {
        const owned = state.ownedSkins.includes(sk.id);
        const equipped = state.activeSkin === sk.id;
        const card = document.createElement('div');
        card.className = `style-card${equipped ? ' equipped' : ''}`;
        const btn = equipped
          ? `<button class="buy-btn btn-equipped" type="button" disabled>${dict.equipped}</button>`
          : owned
            ? `<button class="buy-btn btn-equip" type="button" data-shop-action="equip-skin" data-item-id="${sk.id}">${dict.equip}</button>`
            : `<button class="buy-btn" type="button" data-shop-action="buy-skin" data-item-id="${sk.id}" ${state.gold >= sk.cost ? '' : 'disabled'}>${dict.buy(sk.cost)}</button>`;
        card.innerHTML = `
          <div class="style-preview">
            <div class="style-swatch" style="background:${sk.swatch}">${sk.icon}</div>
            <div>
              <div class="style-name">${state.lang === 'en' ? sk.en : sk.ru}</div>
              <div class="style-sub">${state.lang === 'en' ? sk.enSub : sk.ruSub}</div>
            </div>
          </div>
          ${btn}
        `;
        skinGrid.appendChild(card);
      }
      dom.shopBody.appendChild(skinGrid);

      const h2 = document.createElement('div');
      h2.className = 'shop-section-title';
      h2.textContent = dict.secThemes;
      dom.shopBody.appendChild(h2);

      const themeGrid = document.createElement('div');
      themeGrid.className = 'shop-grid';
      for (const th of LAB_THEMES) {
        const owned = state.ownedThemes.includes(th.id);
        const equipped = state.activeTheme === th.id;
        const card = document.createElement('div');
        card.className = `style-card${equipped ? ' equipped' : ''}`;
        const btn = equipped
          ? `<button class="buy-btn btn-equipped" type="button" disabled>${dict.equipped}</button>`
          : owned
            ? `<button class="buy-btn btn-equip" type="button" data-shop-action="equip-theme" data-item-id="${th.id}">${dict.equip}</button>`
            : `<button class="buy-btn" type="button" data-shop-action="buy-theme" data-item-id="${th.id}" ${state.gold >= th.cost ? '' : 'disabled'}>${dict.buy(th.cost)}</button>`;
        card.innerHTML = `
          <div class="style-preview">
            <div class="style-swatch" style="background:${th.swatch}">${th.icon}</div>
            <div>
              <div class="style-name">${state.lang === 'en' ? th.en : th.ru}</div>
              <div class="style-sub">${state.lang === 'en' ? th.enSub : th.ruSub}</div>
            </div>
          </div>
          ${btn}
        `;
        themeGrid.appendChild(card);
      }
      dom.shopBody.appendChild(themeGrid);
      return;
    }

    // Upgrades tab
    const list = document.createElement('div');
    list.className = 'shop-list';
    for (const cfg of UPGRADE_CONFIG) {
      const lvl = state.upgrades[cfg.id] || 0;
      const isMax = lvl >= cfg.maxLevel;
      const cost = getUpgradeCost(cfg);
      const copy = dict.upgradesList[cfg.id];
      list.innerHTML += `
        <div class="shop-row">
          <div class="shop-row-meta">
            <div class="shop-row-icon">${cfg.icon}</div>
            <div class="shop-row-copy">
              <div class="shop-row-title">
                <span>${copy.name}</span>
                <span class="shop-lvl-badge">${dict.lvl(lvl)} / ${cfg.maxLevel}</span>
              </div>
              <div class="shop-row-desc">${copy.desc(lvl + (isMax ? 0 : 1))}</div>
            </div>
          </div>
          <button class="buy-btn" type="button" data-shop-action="buy-upgrade" data-item-id="${cfg.id}" ${(!isMax && state.gold >= cost) ? '' : 'disabled'}>
            ${isMax ? dict.maxLevel : dict.buy(cost)}
          </button>
        </div>
      `;
    }
    dom.shopBody.appendChild(list);
  }

  /* =========================================================
   * 11. MODALS, DRAG-AND-DROP & EVENTS
   * ========================================================= */
  function openModal(id) {
    openModalId = id;
    if (id === 'modal-almanac') renderAlmanac();
    if (id === 'modal-shop') renderShop();
    document.getElementById(id).classList.remove('hidden');
    syncGameplayState();
  }

  function closeModal(id) {
    const targetId = id || openModalId;
    if (!targetId) return;
    document.getElementById(targetId).classList.add('hidden');
    if (openModalId === targetId) openModalId = null;
    syncGameplayState();
  }

  const drag = { active: false, dragging: false, id: null, pointerId: null, startX: 0, startY: 0, suppressNextClick: false };

  function setupPointerInteractions() {
    dom.elementsGrid.addEventListener('pointerdown', (e) => {
      const card = e.target.closest('.elem-card');
      if (!card || state.brewing) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      drag.active = true;
      drag.dragging = false;
      drag.id = card.dataset.id;
      drag.pointerId = e.pointerId;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!drag.active || e.pointerId !== drag.pointerId) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.dragging && Math.hypot(dx, dy) > 14) {
        if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.35) {
          drag.active = false;
          return;
        }
        drag.dragging = true;
        drag.suppressNextClick = true;
        const el = ELEMENT_MAP.get(drag.id);
        dom.dragGhost.innerHTML = `<span class="ghost-emoji">${el ? el.emoji : '✨'}</span><span>${elemName(drag.id)}</span>`;
        dom.dragGhost.classList.remove('hidden');
      }
      if (drag.dragging) {
        dom.dragGhost.style.left = `${e.clientX}px`;
        dom.dragGhost.style.top = `${e.clientY}px`;
        const rect = dom.cauldronDropzone.getBoundingClientRect();
        const over = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
        dom.cauldronDropzone.classList.toggle('drop-hover', over);
      }
    }, { passive: true });

    const finishDrag = (e) => {
      if (!drag.active || e.pointerId !== drag.pointerId) return;
      if (drag.dragging) {
        const rect = dom.cauldronDropzone.getBoundingClientRect();
        const dropped = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
        dom.dragGhost.classList.add('hidden');
        dom.cauldronDropzone.classList.remove('drop-hover');
        if (dropped && drag.id) addElementToSlot(drag.id);
        setTimeout(() => { drag.suppressNextClick = false; }, 40);
      }
      drag.active = false;
      drag.dragging = false;
      drag.id = null;
      drag.pointerId = null;
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    dom.elementsGrid.addEventListener('click', (e) => {
      if (drag.suppressNextClick) return;
      const card = e.target.closest('.elem-card');
      if (!card) return;
      addElementToSlot(card.dataset.id);
    });
  }

  function bindUiEvents() {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('dragstart', (e) => e.preventDefault());

    [dom.slot0, dom.slot1].forEach((slotEl, idx) => {
      slotEl.addEventListener('click', () => {
        if (state.brewing || !state.slots[idx]) return;
        state.slots[idx] = null;
        if (idx === 0 && state.slots[1]) {
          state.slots[0] = state.slots[1];
          state.slots[1] = null;
        }
        sound.playClear();
        updateCauldronColorFromSlots();
        renderSlots();
      });
    });

    dom.btnClear.addEventListener('click', () => clearSlots(true));
    dom.btnQuickHint.addEventListener('click', () => buyHint(false));
    dom.btnAdCoins.addEventListener('click', () => requestRewardedCoins());

    dom.btnSkipOrder.addEventListener('click', () => {
      state.streak = 0;
      sound.playClear();
      generateOrder();
      saveProgress();
    });

    dom.btnCloseHint.addEventListener('click', () => {
      state.activeHint = null;
      renderHintBanner();
      renderPalette();
    });

    dom.btnAlmanac.addEventListener('click', () => {
      sound.playSelect();
      openModal('modal-almanac');
    });

    dom.btnShop.addEventListener('click', () => {
      sound.playSelect();
      openModal('modal-shop');
    });

    dom.btnSound.addEventListener('click', () => {
      state.muted = !state.muted;
      sound.setMuted(state.muted);
      renderHeader();
      saveProgress();
      if (!state.muted) sound.playSelect();
    });

    dom.paletteSearch.addEventListener('input', () => {
      state.searchQuery = dom.paletteSearch.value;
      dom.btnClearSearch.classList.toggle('hidden', !state.searchQuery);
      renderPalette();
    });

    dom.btnClearSearch.addEventListener('click', () => {
      state.searchQuery = '';
      dom.paletteSearch.value = '';
      dom.btnClearSearch.classList.add('hidden');
      renderPalette();
    });

    dom.btnCompassToggle.addEventListener('click', () => {
      if (!state.compassOwned) return;
      state.compassEnabled = !state.compassEnabled;
      sound.playSelect();
      renderHeader();
      renderPalette();
      saveProgress();
    });

    dom.paletteFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      dom.paletteFilters.querySelectorAll('.filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderPalette();
    });

    dom.almanacTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.modal-tab');
      if (!btn) return;
      state.almanacFilter = btn.dataset.filter;
      dom.almanacTabs.querySelectorAll('.modal-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderAlmanac();
    });

    dom.shopTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.modal-tab');
      if (!btn) return;
      state.shopTab = btn.dataset.tab;
      dom.shopTabs.querySelectorAll('.modal-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderShop();
    });

    dom.shopBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-shop-action]');
      if (!btn || btn.disabled) return;
      const action = btn.dataset.shopAction;
      const itemId = btn.dataset.itemId;

      if (action === 'hint-spark') {
        buyHint(false);
        return;
      }
      if (action === 'hint-meme') {
        buyHint(true);
        return;
      }
      if (action === 'buy-compass') {
        if (state.compassOwned || state.gold < COMPASS_COST) return;
        state.gold -= COMPASS_COST;
        state.compassOwned = true;
        state.compassEnabled = true;
        sound.playUpgrade();
        saveProgress();
        renderHeader();
        renderPalette();
        renderShop();
        return;
      }
      if (action === 'toggle-compass') {
        state.compassEnabled = !state.compassEnabled;
        sound.playSelect();
        saveProgress();
        renderHeader();
        renderPalette();
        renderShop();
        return;
      }
      if (action === 'buy-skin') {
        const sk = CAULDRON_SKINS.find((s) => s.id === itemId);
        if (!sk || state.ownedSkins.includes(sk.id) || state.gold < sk.cost) return;
        state.gold -= sk.cost;
        state.ownedSkins.push(sk.id);
        state.activeSkin = sk.id;
        applyThemeAndSkin();
        sound.playUpgrade();
        saveProgress();
        renderHeader();
        renderShop();
        return;
      }
      if (action === 'equip-skin') {
        if (!state.ownedSkins.includes(itemId)) return;
        state.activeSkin = itemId;
        applyThemeAndSkin();
        sound.playSelect();
        saveProgress();
        renderShop();
        return;
      }
      if (action === 'buy-theme') {
        const th = LAB_THEMES.find((x) => x.id === itemId);
        if (!th || state.ownedThemes.includes(th.id) || state.gold < th.cost) return;
        state.gold -= th.cost;
        state.ownedThemes.push(th.id);
        state.activeTheme = th.id;
        applyThemeAndSkin();
        sound.playUpgrade();
        saveProgress();
        renderHeader();
        renderShop();
        return;
      }
      if (action === 'equip-theme') {
        if (!state.ownedThemes.includes(itemId)) return;
        state.activeTheme = itemId;
        applyThemeAndSkin();
        sound.playSelect();
        saveProgress();
        renderShop();
        return;
      }
      if (action === 'buy-upgrade') {
        const cfg = UPGRADE_CONFIG.find((c) => c.id === itemId);
        if (!cfg) return;
        const lvl = state.upgrades[cfg.id] || 0;
        if (lvl >= cfg.maxLevel) return;
        const cost = getUpgradeCost(cfg);
        if (state.gold < cost) return;
        state.gold -= cost;
        state.upgrades[cfg.id] = lvl + 1;
        sound.playUpgrade();
        saveProgress();
        renderHeader();
        renderOrder();
        renderShop();
      }
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    [dom.modalAlmanac, dom.modalShop].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && openModalId) closeModal(openModalId);
    });

    window.addEventListener('resize', () => {
      if (stage) stage.resize();
    });

    document.addEventListener('visibilitychange', () => {
      pausedByVisibility = document.hidden;
      if (document.hidden) flushCloudSave();
      syncGameplayState();
    });

    window.addEventListener('blur', () => {
      pausedByBlur = true;
      flushCloudSave();
      syncGameplayState();
    });

    window.addEventListener('focus', () => {
      pausedByBlur = false;
      syncGameplayState();
    });

    setupPointerInteractions();
  }

  /* =========================================================
   * 12. BOOTSTRAP & YANDEX SDK V2
   * ========================================================= */
  async function initYandexSdk() {
    if (typeof window.YaGames === 'undefined' || !window.YaGames.init) return;
    try {
      ysdk = await window.YaGames.init();
      const sdkLang = ysdk?.environment?.i18n?.lang;
      state.lang = detectLanguage(sdkLang);
      applyLocalization();

      if (typeof ysdk.on === 'function') {
        ysdk.on('game_api_pause', () => {
          pausedBySdk = true;
          syncGameplayState();
        });
        ysdk.on('game_api_resume', () => {
          pausedBySdk = false;
          syncGameplayState();
        });
      }

      try {
        yplayer = await ysdk.getPlayer({ scopes: false });
        const cloudData = await yplayer.getData();
        if (cloudData && typeof cloudData === 'object') {
          const cloudCount = Array.isArray(cloudData.discovered) ? cloudData.discovered.length : 0;
          const localCount = state.discovered.length;
          if (cloudCount > localCount || (cloudCount === localCount && (cloudData.savedAt || 0) > state.savedAt)) {
            applyLoadedData(cloudData);
            try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState())); } catch (_) {}
            applyThemeAndSkin();
            renderHeader();
            renderOrder();
            renderPalette();
          }
        }
      } catch (_) {
        yplayer = null;
      }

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

  async function boot() {
    loadLocalSave();
    state.lang = detectLanguage(null);

    stage = new CauldronStage(dom.cauldronCanvas);
    applyThemeAndSkin();
    bindUiEvents();

    generateOrder();
    applyLocalization();
    renderHeader();

    await initYandexSdk();

    try {
      ysdk?.features?.LoadingAPI?.ready();
    } catch (_) {}

    stage.resize();
    syncGameplayState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
