(() => {
  'use strict';

  /* =========================================================
   * 1. LOCALIZATION & CONSTANTS
   * ========================================================= */
  const CIS_LANGS = new Set(['ru', 'be', 'kk', 'uk', 'uz']);
  const STORAGE_KEY = 'pocket_alchemy_save_v1';
  const INTERSTITIAL_COOLDOWN_MS = 75000;

  const I18N = {
    ru: {
      title: 'Карманная алхимия',
      almanac: 'Альманах',
      upgrades: 'Лавка',
      almanacTitle: 'Альманах алхимика',
      upgradesTitle: 'Лавка улучшений',
      upgradesSubtitle: 'Усильте котёл и доход от зелий',
      orderPrompt: 'Нужно:',
      newOrder: 'Сменить',
      clear: 'Очистить',
      adBadge: 'Реклама',
      hintBtn: 'Подсказка',
      catAll: 'Все',
      catBase: 'Стихии',
      catNature: 'Природа',
      catCraft: 'Ремесло',
      catPotion: 'Зелья',
      catLegend: 'Легенды',
      tabAll: 'Все',
      tabDiscovered: 'Открытые',
      tabLocked: 'Неоткрытые',
      discoveredCount: (n, total) => `Открыто ${n} из ${total}`,
      badgeNew: 'НОВОЕ ОТКРЫТИЕ!',
      badgeOrder: 'ЗАКАЗ ВЫПОЛНЕН!',
      badgeKnown: 'СВАРЕНО',
      badgeCrit: 'КРИТ x2!',
      badgeFail: 'НЕ СМЕШАЛОСЬ',
      failSub: 'Попробуйте другое сочетание',
      goldGain: (n) => `+${n} золота`,
      baseRecipe: 'Базовая стихия',
      unknownName: '???',
      unknownRecipe: 'Неизвестный рецепт',
      hintText: (a, b) => `Подсказка: соедините «${a}» + «${b}»`,
      allDiscovered: 'Вы открыли все элементы! Вы — великий алхимик!',
      adUnavailable: 'Реклама сейчас недоступна, попробуйте позже',
      maxLevel: 'МАКС.',
      lvl: (n) => `Ур. ${n}`,
      customers: ['Чародей', 'Рыцарь', 'Травница', 'Купец', 'Алхимик', 'Следопыт'],
      upgradesList: {
        ladle: {
          name: 'Золотой половник',
          desc: (lvl) => `+${lvl * 25}% золота за заказы и варку`
        },
        luck: {
          name: 'Искра удачи',
          desc: (lvl) => `${lvl * 10}% шанс удвоить золото при варке`
        },
        insight: {
          name: 'Озарение мастера',
          desc: (lvl) => `+${lvl * 30}% бонусного золота за новые открытия`
        }
      }
    },
    en: {
      title: 'Pocket Alchemy',
      almanac: 'Almanac',
      upgrades: 'Shop',
      almanacTitle: 'Alchemist Almanac',
      upgradesTitle: 'Cauldron Upgrades',
      upgradesSubtitle: 'Boost your cauldron luck and gold income',
      orderPrompt: 'Order:',
      newOrder: 'Skip',
      clear: 'Clear',
      adBadge: 'Ad',
      hintBtn: 'Hint',
      catAll: 'All',
      catBase: 'Base',
      catNature: 'Nature',
      catCraft: 'Craft',
      catPotion: 'Potions',
      catLegend: 'Legends',
      tabAll: 'All',
      tabDiscovered: 'Discovered',
      tabLocked: 'Undiscovered',
      discoveredCount: (n, total) => `Discovered ${n} of ${total}`,
      badgeNew: 'NEW DISCOVERY!',
      badgeOrder: 'ORDER COMPLETE!',
      badgeKnown: 'BREWED',
      badgeCrit: 'CRIT x2!',
      badgeFail: 'FIZZLED',
      failSub: 'Try another combination',
      goldGain: (n) => `+${n} gold`,
      baseRecipe: 'Base element',
      unknownName: '???',
      unknownRecipe: 'Undiscovered recipe',
      hintText: (a, b) => `Hint: combine "${a}" + "${b}"`,
      allDiscovered: 'All elements discovered! You are a Grand Alchemist!',
      adUnavailable: 'Ad is currently unavailable, try again shortly',
      maxLevel: 'MAX',
      lvl: (n) => `Lv. ${n}`,
      customers: ['Wizard', 'Knight', 'Herbalist', 'Merchant', 'Royal Mage', 'Explorer'],
      upgradesList: {
        ladle: {
          name: 'Golden Ladle',
          desc: (lvl) => `+${lvl * 25}% gold from orders and brewing`
        },
        luck: {
          name: 'Lucky Spark',
          desc: (lvl) => `${lvl * 10}% chance for 2x critical gold`
        },
        insight: {
          name: "Master's Insight",
          desc: (lvl) => `+${lvl * 30}% bonus gold on new discoveries`
        }
      }
    }
  };

  /* =========================================================
   * 2. ELEMENTS CATALOG (68 ELEMENTS, 100% RU + EN)
   * ========================================================= */
  const ELEMENTS = [
    // Base (4)
    { id: 'fire', ru: 'Огонь', en: 'Fire', cat: 'base', color: '#ff6b35', tier: 0 },
    { id: 'water', ru: 'Вода', en: 'Water', cat: 'base', color: '#38bdf8', tier: 0 },
    { id: 'earth', ru: 'Земля', en: 'Earth', cat: 'base', color: '#a16207', tier: 0 },
    { id: 'air', ru: 'Воздух', en: 'Air', cat: 'base', color: '#cbd5e1', tier: 0 },

    // Tier 1 (10)
    { id: 'steam', ru: 'Пар', en: 'Steam', cat: 'nature', color: '#e2e8f0', tier: 1 },
    { id: 'lava', ru: 'Лава', en: 'Lava', cat: 'nature', color: '#ef4444', tier: 1 },
    { id: 'energy', ru: 'Энергия', en: 'Energy', cat: 'nature', color: '#facc15', tier: 1 },
    { id: 'plasma', ru: 'Плазма', en: 'Plasma', cat: 'nature', color: '#e879f9', tier: 1 },
    { id: 'mud', ru: 'Грязь', en: 'Mud', cat: 'nature', color: '#78350f', tier: 1 },
    { id: 'rain', ru: 'Дождь', en: 'Rain', cat: 'nature', color: '#60a5fa', tier: 1 },
    { id: 'sea', ru: 'Море', en: 'Sea', cat: 'nature', color: '#0284c7', tier: 1 },
    { id: 'dust', ru: 'Пыль', en: 'Dust', cat: 'nature', color: '#d6c3a5', tier: 1 },
    { id: 'mountain', ru: 'Гора', en: 'Mountain', cat: 'nature', color: '#64748b', tier: 1 },
    { id: 'wind', ru: 'Ветер', en: 'Wind', cat: 'nature', color: '#99f6e4', tier: 1 },

    // Tier 2 (16)
    { id: 'stone', ru: 'Камень', en: 'Stone', cat: 'nature', color: '#94a3b8', tier: 2 },
    { id: 'obsidian', ru: 'Обсидиан', en: 'Obsidian', cat: 'craft', color: '#6d28d9', tier: 2 },
    { id: 'cloud', ru: 'Облако', en: 'Cloud', cat: 'nature', color: '#f1f5f9', tier: 2 },
    { id: 'storm', ru: 'Гроза', en: 'Storm', cat: 'nature', color: '#818cf8', tier: 2 },
    { id: 'lightning', ru: 'Молния', en: 'Lightning', cat: 'nature', color: '#fde047', tier: 2 },
    { id: 'sand', ru: 'Песок', en: 'Sand', cat: 'nature', color: '#fcd34d', tier: 2 },
    { id: 'glass', ru: 'Стекло', en: 'Glass', cat: 'craft', color: '#67e8f9', tier: 2 },
    { id: 'clay', ru: 'Глина', en: 'Clay', cat: 'craft', color: '#c26d4a', tier: 2 },
    { id: 'brick', ru: 'Кирпич', en: 'Brick', cat: 'craft', color: '#b91c1c', tier: 2 },
    { id: 'metal', ru: 'Металл', en: 'Metal', cat: 'craft', color: '#cbd5e1', tier: 2 },
    { id: 'plant', ru: 'Растение', en: 'Plant', cat: 'nature', color: '#4ade80', tier: 2 },
    { id: 'swamp', ru: 'Болото', en: 'Swamp', cat: 'nature', color: '#4d7c0f', tier: 2 },
    { id: 'ice', ru: 'Лёд', en: 'Ice', cat: 'nature', color: '#7dd3fc', tier: 2 },
    { id: 'snow', ru: 'Снег', en: 'Snow', cat: 'nature', color: '#e0f2fe', tier: 2 },
    { id: 'ash', ru: 'Пепел', en: 'Ash', cat: 'nature', color: '#9ca3af', tier: 2 },
    { id: 'salt', ru: 'Соль', en: 'Salt', cat: 'craft', color: '#f8fafc', tier: 2 },

    // Tier 3 (18)
    { id: 'tree', ru: 'Дерево', en: 'Tree', cat: 'nature', color: '#22c55e', tier: 3 },
    { id: 'forest', ru: 'Лес', en: 'Forest', cat: 'nature', color: '#15803d', tier: 3 },
    { id: 'flower', ru: 'Цветок', en: 'Flower', cat: 'nature', color: '#f472b6', tier: 3 },
    { id: 'herb', ru: 'Трава', en: 'Herb', cat: 'nature', color: '#34d399', tier: 3 },
    { id: 'coal', ru: 'Уголь', en: 'Coal', cat: 'craft', color: '#475569', tier: 3 },
    { id: 'diamond', ru: 'Алмаз', en: 'Diamond', cat: 'craft', color: '#38bdf8', tier: 3 },
    { id: 'crystal', ru: 'Кристалл', en: 'Crystal', cat: 'craft', color: '#c084fc', tier: 3 },
    { id: 'flask', ru: 'Колба', en: 'Flask', cat: 'craft', color: '#a5f3fc', tier: 3 },
    { id: 'gold', ru: 'Золото', en: 'Gold', cat: 'craft', color: '#fbbf24', tier: 3 },
    { id: 'silver', ru: 'Серебро', en: 'Silver', cat: 'craft', color: '#e2e8f0', tier: 3 },
    { id: 'blade', ru: 'Клинок', en: 'Blade', cat: 'craft', color: '#93c5fd', tier: 3 },
    { id: 'ember', ru: 'Уголёк', en: 'Ember', cat: 'nature', color: '#fb923c', tier: 3 },
    { id: 'oil', ru: 'Масло', en: 'Oil', cat: 'craft', color: '#d97706', tier: 3 },
    { id: 'honey', ru: 'Мёд', en: 'Honey', cat: 'nature', color: '#f59e0b', tier: 3 },
    { id: 'dew', ru: 'Роса', en: 'Dew', cat: 'nature', color: '#5eead4', tier: 3 },
    { id: 'mist', ru: 'Туман', en: 'Mist', cat: 'nature', color: '#a5b4fc', tier: 3 },
    { id: 'sun', ru: 'Солнце', en: 'Sun', cat: 'nature', color: '#fde047', tier: 3 },
    { id: 'moon', ru: 'Луна', en: 'Moon', cat: 'nature', color: '#e2e8f0', tier: 3 },

    // Tier 4 — Potions & Magic (12)
    { id: 'mana', ru: 'Мана', en: 'Mana', cat: 'potion', color: '#60a5fa', tier: 4 },
    { id: 'health_potion', ru: 'Зелье здоровья', en: 'Health Potion', cat: 'potion', color: '#f43f5e', tier: 4 },
    { id: 'mana_potion', ru: 'Зелье маны', en: 'Mana Potion', cat: 'potion', color: '#3b82f6', tier: 4 },
    { id: 'fire_potion', ru: 'Зелье огня', en: 'Fire Potion', cat: 'potion', color: '#f97316', tier: 4 },
    { id: 'frost_potion', ru: 'Зелье мороза', en: 'Frost Potion', cat: 'potion', color: '#22d3ee', tier: 4 },
    { id: 'luck_potion', ru: 'Зелье удачи', en: 'Luck Potion', cat: 'potion', color: '#4ade80', tier: 4 },
    { id: 'shadow_potion', ru: 'Зелье тени', en: 'Shadow Potion', cat: 'potion', color: '#a855f7', tier: 4 },
    { id: 'sun_essence', ru: 'Эссенция солнца', en: 'Sun Essence', cat: 'potion', color: '#facc15', tier: 4 },
    { id: 'moon_essence', ru: 'Эссенция луны', en: 'Moon Essence', cat: 'potion', color: '#c4b5fd', tier: 4 },
    { id: 'rune', ru: 'Руна', en: 'Rune', cat: 'craft', color: '#2dd4bf', tier: 4 },
    { id: 'amulet', ru: 'Амулет', en: 'Amulet', cat: 'craft', color: '#fbbf24', tier: 4 },
    { id: 'golem', ru: 'Голем', en: 'Golem', cat: 'craft', color: '#a8a29e', tier: 4 },

    // Tier 5 — Legendary (8)
    { id: 'phoenix', ru: 'Феникс', en: 'Phoenix', cat: 'legend', color: '#ff5722', tier: 5 },
    { id: 'dragon', ru: 'Дракон', en: 'Dragon', cat: 'legend', color: '#ef4444', tier: 5 },
    { id: 'unicorn', ru: 'Единорог', en: 'Unicorn', cat: 'legend', color: '#f9a8d4', tier: 5 },
    { id: 'star', ru: 'Звезда', en: 'Star', cat: 'legend', color: '#fef08a', tier: 5 },
    { id: 'elixir', ru: 'Эликсир', en: 'Elixir', cat: 'potion', color: '#e879f9', tier: 5 },
    { id: 'philosopher_stone', ru: 'Философский камень', en: "Philosopher's Stone", cat: 'legend', color: '#f43f5e', tier: 5 },
    { id: 'chronos', ru: 'Песок времени', en: 'Sands of Time', cat: 'legend', color: '#fcd34d', tier: 5 },
    { id: 'aether', ru: 'Эфир', en: 'Aether', cat: 'legend', color: '#5ef2d6', tier: 5 }
  ];

  const ELEMENT_MAP = new Map(ELEMENTS.map((e) => [e.id, e]));

  /* =========================================================
   * 3. RECIPES (64 DISCOVERABLE + INTUITIVE ALTERNATES)
   * ========================================================= */
  const RAW_RECIPES = [
    // Tier 1
    ['fire', 'water', 'steam'],
    ['fire', 'earth', 'lava'],
    ['fire', 'air', 'energy'],
    ['fire', 'fire', 'plasma'],
    ['water', 'earth', 'mud'],
    ['water', 'air', 'rain'],
    ['water', 'water', 'sea'],
    ['earth', 'air', 'dust'],
    ['earth', 'earth', 'mountain'],
    ['air', 'air', 'wind'],

    // Tier 2
    ['lava', 'water', 'stone'],
    ['lava', 'air', 'stone'],
    ['lava', 'sea', 'obsidian'],
    ['steam', 'air', 'cloud'],
    ['cloud', 'energy', 'storm'],
    ['rain', 'wind', 'storm'],
    ['storm', 'energy', 'lightning'],
    ['cloud', 'fire', 'lightning'],
    ['stone', 'wind', 'sand'],
    ['stone', 'water', 'sand'],
    ['sand', 'fire', 'glass'],
    ['mud', 'dust', 'clay'],
    ['mud', 'sand', 'clay'],
    ['clay', 'fire', 'brick'],
    ['stone', 'fire', 'metal'],
    ['earth', 'rain', 'plant'],
    ['mud', 'plant', 'swamp'],
    ['water', 'wind', 'ice'],
    ['rain', 'mountain', 'ice'],
    ['rain', 'ice', 'snow'],
    ['cloud', 'ice', 'snow'],
    ['fire', 'dust', 'ash'],
    ['fire', 'plant', 'ash'],
    ['sea', 'fire', 'salt'],

    // Tier 3
    ['plant', 'earth', 'tree'],
    ['tree', 'tree', 'forest'],
    ['plant', 'rain', 'flower'],
    ['plant', 'energy', 'flower'],
    ['plant', 'swamp', 'herb'],
    ['flower', 'earth', 'herb'],
    ['tree', 'fire', 'coal'],
    ['coal', 'mountain', 'diamond'],
    ['glass', 'ice', 'crystal'],
    ['stone', 'energy', 'crystal'],
    ['glass', 'glass', 'flask'],
    ['glass', 'clay', 'flask'],
    ['metal', 'energy', 'gold'],
    ['metal', 'lightning', 'gold'],
    ['metal', 'ice', 'silver'],
    ['metal', 'cloud', 'silver'],
    ['metal', 'stone', 'blade'],
    ['fire', 'coal', 'ember'],
    ['plant', 'stone', 'oil'],
    ['swamp', 'coal', 'oil'],
    ['flower', 'flower', 'honey'],
    ['flower', 'water', 'dew'],
    ['water', 'cloud', 'mist'],
    ['steam', 'ice', 'mist'],
    ['plasma', 'air', 'sun'],
    ['plasma', 'fire', 'sun'],
    ['stone', 'silver', 'moon'],
    ['ice', 'crystal', 'moon'],

    // Tier 4
    ['crystal', 'water', 'mana'],
    ['energy', 'dew', 'mana'],
    ['flask', 'herb', 'health_potion'],
    ['flask', 'mana', 'mana_potion'],
    ['flask', 'lava', 'fire_potion'],
    ['flask', 'ember', 'fire_potion'],
    ['flask', 'ice', 'frost_potion'],
    ['flask', 'snow', 'frost_potion'],
    ['flask', 'gold', 'luck_potion'],
    ['flask', 'honey', 'luck_potion'],
    ['flask', 'mist', 'shadow_potion'],
    ['flask', 'obsidian', 'shadow_potion'],
    ['sun', 'flask', 'sun_essence'],
    ['sun', 'dew', 'sun_essence'],
    ['moon', 'flask', 'moon_essence'],
    ['moon', 'dew', 'moon_essence'],
    ['stone', 'mana', 'rune'],
    ['gold', 'crystal', 'amulet'],
    ['silver', 'rune', 'amulet'],
    ['clay', 'mana', 'golem'],
    ['stone', 'rune', 'golem'],

    // Tier 5
    ['fire', 'ash', 'phoenix'],
    ['sun', 'ash', 'phoenix'],
    ['lava', 'lightning', 'dragon'],
    ['fire', 'golem', 'dragon'],
    ['flower', 'moon', 'unicorn'],
    ['silver', 'forest', 'unicorn'],
    ['sun', 'moon', 'star'],
    ['plasma', 'crystal', 'star'],
    ['health_potion', 'mana_potion', 'elixir'],
    ['gold', 'elixir', 'philosopher_stone'],
    ['diamond', 'mana', 'philosopher_stone'],
    ['sand', 'star', 'chronos'],
    ['glass', 'star', 'chronos'],
    ['philosopher_stone', 'star', 'aether'],
    ['sun_essence', 'moon_essence', 'aether']
  ];

  function pairKey(a, b) {
    return a < b ? `${a}|${b}` : `${b}|${a}`;
  }

  const RECIPE_MAP = new Map();
  const RECIPES_BY_RESULT = new Map();
  for (const [a, b, res] of RAW_RECIPES) {
    const k = pairKey(a, b);
    if (!RECIPE_MAP.has(k)) {
      RECIPE_MAP.set(k, res);
    }
    if (!RECIPES_BY_RESULT.has(res)) {
      RECIPES_BY_RESULT.set(res, []);
    }
    RECIPES_BY_RESULT.get(res).push([a, b]);
  }

  /* =========================================================
   * 4. CUSTOM CRISP INLINE SVG ICON GENERATOR (68 UNIQUE ICONS)
   * ========================================================= */
  const ICON_CACHE = new Map();

  function getElementSvg(id) {
    if (ICON_CACHE.has(id)) return ICON_CACHE.get(id);
    const svg = buildElementSvg(id);
    ICON_CACHE.set(id, svg);
    return svg;
  }

  function potionSvg(liquid, highlight, glow, accent) {
    return `<svg viewBox="0 0 48 48">
      <rect x="19" y="5" width="10" height="5" rx="2" fill="#d97706"/>
      <rect x="17" y="9" width="14" height="4" rx="2" fill="#cbd5e1"/>
      <path d="M19 13h10v6l9 13a8 8 0 0 1-6.6 12.5H16.6A8 8 0 0 1 10 32l9-13v-6Z" fill="rgba(226,232,240,0.22)" stroke="#e2e8f0" stroke-width="2.2"/>
      <path d="M13 31l5-7h12l5 7a6 6 0 0 1-5 9.4H18A6 6 0 0 1 13 31Z" fill="${liquid}"/>
      <ellipse cx="24" cy="25" rx="7.5" ry="2.2" fill="${highlight}"/>
      <circle cx="20" cy="33" r="2.2" fill="${glow}"/>
      <circle cx="28" cy="36" r="1.6" fill="${accent}"/>
      <path d="M16 30l3-5" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }

  function buildElementSvg(id) {
    switch (id) {
      case 'fire':
        return `<svg viewBox="0 0 48 48">
          <path d="M24 5c4 8 13 13 13 24a13 13 0 1 1-26 0c0-6 4-11 7-15 0 4 2 6 4 6 0-6 2-11 2-15Z" fill="#ff5722"/>
          <path d="M24 16c3 5 8 8 8 15a8 8 0 1 1-16 0c0-4 2-7 4-9 0 3 2 4 3 4 0-4 1-7 1-10Z" fill="#ffb703"/>
          <circle cx="24" cy="33" r="4" fill="#fff3b0"/>
        </svg>`;
      case 'water':
        return `<svg viewBox="0 0 48 48">
          <path d="M24 6C17 17 11 23 11 31a13 13 0 0 0 26 0c0-8-6-14-13-25Z" fill="#0ea5e9"/>
          <path d="M24 12c-5 8-9 13-9 19a9 9 0 0 0 18 0c0-6-4-11-9-19Z" fill="#38bdf8"/>
          <path d="M18 28c0 4 2.5 6.5 6 7" fill="none" stroke="#e0f2fe" stroke-width="2.6" stroke-linecap="round"/>
        </svg>`;
      case 'earth':
        return `<svg viewBox="0 0 48 48">
          <path d="M6 34L17 14l9 12 6-8 10 16H6Z" fill="#92400e"/>
          <path d="M10 34l7-14 7 10 6-7 8 11H10Z" fill="#b45309"/>
          <rect x="6" y="33" width="36" height="7" rx="3.5" fill="#65a30d"/>
          <circle cx="18" cy="36" r="1.6" fill="#bef264"/>
          <circle cx="31" cy="36" r="1.6" fill="#bef264"/>
        </svg>`;
      case 'air':
        return `<svg viewBox="0 0 48 48">
          <path d="M7 20h23a5 5 0 1 0-5-5" fill="none" stroke="#e2e8f0" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M10 28h27a5 5 0 1 1-5 5" fill="none" stroke="#99f6e4" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M14 13h8" fill="none" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
        </svg>`;
      case 'steam':
        return `<svg viewBox="0 0 48 48">
          <path d="M15 38c-3-4 3-7 0-12s4-8 2-12" fill="none" stroke="#cbd5e1" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M24 40c-3-5 3-8 0-14s4-9 2-14" fill="none" stroke="#f1f5f9" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M33 38c-3-4 3-7 0-12s4-8 2-12" fill="none" stroke="#94a3b8" stroke-width="3.2" stroke-linecap="round"/>
        </svg>`;
      case 'lava':
        return `<svg viewBox="0 0 48 48">
          <path d="M7 36l9-22h16l9 22H7Z" fill="#7f1d1d"/>
          <path d="M16 14h16l3 7c-4 1-5 5-8 3s-4 6-7 4-4-5-7-4l3-10Z" fill="#ff5722"/>
          <ellipse cx="24" cy="14" rx="8" ry="3" fill="#fde047"/>
          <circle cx="24" cy="27" r="2.6" fill="#fb923c"/>
        </svg>`;
      case 'energy':
        return `<svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="16" fill="rgba(250,204,21,0.22)" stroke="#facc15" stroke-width="2"/>
          <path d="M27 8L14 26h9l-2 14 13-18h-9l2-14Z" fill="#fde047" stroke="#f59e0b" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>`;
      case 'plasma':
        return `<svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="15" fill="#a21caf" stroke="#f0abfc" stroke-width="2.2"/>
          <circle cx="24" cy="24" r="9" fill="#e879f9"/>
          <circle cx="24" cy="24" r="4" fill="#fff"/>
          <path d="M12 16l6 4M36 16l-6 4M12 32l6-4M36 32l-6-4" stroke="#fdf4ff" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
      case 'mud':
        return `<svg viewBox="0 0 48 48">
          <ellipse cx="24" cy="31" rx="17" ry="9" fill="#78350f"/>
          <ellipse cx="22" cy="28" rx="12" ry="6" fill="#92400e"/>
          <circle cx="17" cy="25" r="3" fill="#b45309"/>
          <circle cx="30" cy="28" r="2.2" fill="#d97706"/>
        </svg>`;
      case 'rain':
        return `<svg viewBox="0 0 48 48">
          <path d="M13 24h22a7 7 0 0 0 1-13.9A9 9 0 0 0 18.5 9a7.5 7.5 0 0 0-5.5 15Z" fill="#94a3b8"/>
          <path d="M16 30l-2 8M24 30l-2 8M32 30l-2 8" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
        </svg>`;
      case 'sea':
        return `<svg viewBox="0 0 48 48">
          <path d="M6 27c4-5 8-5 12 0s8 5 12 0 8-5 12 0v12H6V27Z" fill="#0369a1"/>
          <path d="M6 21c4-5 8-5 12 0s8 5 12 0 8-5 12 0" fill="none" stroke="#38bdf8" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M10 33c4-3 8-3 12 0s8 3 12 0" fill="none" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round"/>
        </svg>`;
      case 'dust':
        return `<svg viewBox="0 0 48 48">
          <circle cx="16" cy="28" r="5" fill="#d6c3a5"/>
          <circle cx="26" cy="24" r="6.5" fill="#e7d7be"/>
          <circle cx="34" cy="30" r="4.5" fill="#c4ae8c"/>
          <circle cx="20" cy="16" r="2.4" fill="#f5ebdc"/>
          <circle cx="32" cy="17" r="2" fill="#d6c3a5"/>
        </svg>`;
      case 'mountain':
        return `<svg viewBox="0 0 48 48">
          <path d="M5 39L21 11l16 28H5Z" fill="#64748b"/>
          <path d="M19 39l11-20 13 20H19Z" fill="#475569"/>
          <path d="M21 11l5 9-3 2-2-2-3 2-2-2 5-9Z" fill="#f8fafc"/>
        </svg>`;
      case 'wind':
        return `<svg viewBox="0 0 48 48">
          <path d="M6 18h25a5.5 5.5 0 1 0-5.5-5.5" fill="none" stroke="#5eead4" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M8 26h30a5 5 0 1 1-5 5" fill="none" stroke="#99f6e4" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M12 34h14" fill="none" stroke="#ccfbf1" stroke-width="2.6" stroke-linecap="round"/>
        </svg>`;
      case 'stone':
        return `<svg viewBox="0 0 48 48">
          <polygon points="10,33 14,16 28,12 39,21 36,36 16,38" fill="#64748b"/>
          <polygon points="14,16 28,12 32,24 18,26" fill="#94a3b8"/>
          <polygon points="18,26 32,24 36,36 16,38" fill="#475569"/>
        </svg>`;
      case 'obsidian':
        return `<svg viewBox="0 0 48 48">
          <polygon points="24,6 38,19 33,40 15,40 10,19" fill="#3b0764" stroke="#a855f7" stroke-width="2"/>
          <polygon points="24,6 32,20 24,36 16,20" fill="#6d28d9"/>
          <path d="M24 10l5 10-5 12" fill="none" stroke="#e9d5ff" stroke-width="1.8"/>
        </svg>`;
      case 'cloud':
        return `<svg viewBox="0 0 48 48">
          <path d="M13 34h23a8 8 0 0 0 1-15.9A10 10 0 0 0 18 15a8.5 8.5 0 0 0-5 19Z" fill="#e2e8f0"/>
          <path d="M16 32h18a5.5 5.5 0 0 0 .5-11A7 7 0 0 0 21 19a6 6 0 0 0-5 13Z" fill="#ffffff"/>
        </svg>`;
      case 'storm':
        return `<svg viewBox="0 0 48 48">
          <path d="M12 24h24a7 7 0 0 0 1-13.9A9 9 0 0 0 18 9a7.5 7.5 0 0 0-6 15Z" fill="#475569"/>
          <path d="M26 23l-7 10h6l-3 9 10-12h-6l3-7Z" fill="#fde047"/>
        </svg>`;
      case 'lightning':
        return `<svg viewBox="0 0 48 48">
          <path d="M28 5L11 26h11l-4 17 19-22H26l2-16Z" fill="#fde047" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>
        </svg>`;
      case 'sand':
        return `<svg viewBox="0 0 48 48">
          <path d="M6 36c6-12 14-18 18-18s12 6 18 18H6Z" fill="#f59e0b"/>
          <path d="M10 36c5-9 11-13 14-13s9 4 14 13H10Z" fill="#fcd34d"/>
          <circle cx="19" cy="30" r="1.4" fill="#92400e"/>
          <circle cx="28" cy="32" r="1.4" fill="#92400e"/>
          <circle cx="24" cy="26" r="1.2" fill="#92400e"/>
        </svg>`;
      case 'glass':
        return `<svg viewBox="0 0 48 48">
          <rect x="10" y="9" width="28" height="30" rx="5" fill="rgba(103,232,249,0.28)" stroke="#67e8f9" stroke-width="2.5"/>
          <path d="M15 24l10-10M19 32l14-14" stroke="#ecfeff" stroke-width="2.6" stroke-linecap="round"/>
        </svg>`;
      case 'clay':
        return `<svg viewBox="0 0 48 48">
          <ellipse cx="24" cy="30" rx="16" ry="10" fill="#b45309"/>
          <ellipse cx="24" cy="25" rx="13" ry="8" fill="#d97757"/>
          <path d="M15 24c4-3 14-3 18 0" fill="none" stroke="#fed7aa" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
      case 'brick':
        return `<svg viewBox="0 0 48 48">
          <polygon points="8,24 24,14 40,22 24,32" fill="#ef4444"/>
          <polygon points="8,24 24,32 24,40 8,32" fill="#b91c1c"/>
          <polygon points="24,32 40,22 40,30 24,40" fill="#991b1b"/>
          <ellipse cx="19" cy="23" rx="3" ry="1.5" fill="#991b1b"/>
          <ellipse cx="29" cy="23" rx="3" ry="1.5" fill="#991b1b"/>
        </svg>`;
      case 'metal':
        return `<svg viewBox="0 0 48 48">
          <polygon points="8,31 15,17 33,17 40,31" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/>
          <polygon points="15,17 33,17 30,24 18,24" fill="#f1f5f9"/>
          <polygon points="8,31 18,24 30,24 40,31" fill="#64748b"/>
        </svg>`;
      case 'plant':
        return `<svg viewBox="0 0 48 48">
          <path d="M24 40V20" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M24 26c-9-1-14-7-14-14 8 0 14 5 14 14Z" fill="#4ade80"/>
          <path d="M24 22c9-1 14-7 14-14-8 0-14 5-14 14Z" fill="#22c55e"/>
        </svg>`;
      case 'swamp':
        return `<svg viewBox="0 0 48 48">
          <ellipse cx="24" cy="34" rx="18" ry="7" fill="#3f6212"/>
          <ellipse cx="24" cy="33" rx="13" ry="4.5" fill="#65a30d"/>
          <path d="M14 32V15M19 32V19M34 32V16" stroke="#84cc16" stroke-width="2.4" stroke-linecap="round"/>
          <rect x="12.5" y="13" width="3" height="7" rx="1.5" fill="#78350f"/>
          <circle cx="26" cy="32" r="2.2" fill="#bef264"/>
        </svg>`;
      case 'ice':
        return `<svg viewBox="0 0 48 48">
          <polygon points="24,6 39,15 39,33 24,42 9,33 9,15" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/>
          <polygon points="24,6 39,15 24,24 9,15" fill="#bae6fd"/>
          <polygon points="24,24 39,15 39,33 24,42" fill="#0284c7"/>
        </svg>`;
      case 'snow':
        return `<svg viewBox="0 0 48 48">
          <path d="M24 8v32M10 16l28 16M38 16L10 32" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>
          <circle cx="24" cy="24" r="5" fill="#7dd3fc"/>
        </svg>`;
      case 'ash':
        return `<svg viewBox="0 0 48 48">
          <path d="M8 36c5-10 11-15 16-15s11 5 16 15H8Z" fill="#6b7280"/>
          <path d="M13 36c4-7 8-10 11-10s7 3 11 10H13Z" fill="#9ca3af"/>
          <circle cx="21" cy="29" r="1.5" fill="#f97316"/>
          <circle cx="28" cy="32" r="1.4" fill="#fb923c"/>
        </svg>`;
      case 'salt':
        return `<svg viewBox="0 0 48 48">
          <rect x="13" y="18" width="14" height="14" rx="2" transform="rotate(-12 20 25)" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8"/>
          <rect x="23" y="21" width="13" height="13" rx="2" transform="rotate(14 29 27)" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.8"/>
          <circle cx="24" cy="13" r="2.2" fill="#ffffff"/>
        </svg>`;
      case 'tree':
        return `<svg viewBox="0 0 48 48">
          <rect x="21" y="28" width="6" height="13" rx="2" fill="#92400e"/>
          <circle cx="24" cy="19" r="11" fill="#16a34a"/>
          <circle cx="17" cy="23" r="7" fill="#22c55e"/>
          <circle cx="31" cy="23" r="7" fill="#15803d"/>
        </svg>`;
      case 'forest':
        return `<svg viewBox="0 0 48 48">
          <rect x="12" y="31" width="4" height="9" fill="#78350f"/>
          <polygon points="14,14 6,32 22,32" fill="#15803d"/>
          <rect x="32" y="31" width="4" height="9" fill="#78350f"/>
          <polygon points="34,14 26,32 42,32" fill="#166534"/>
          <rect x="22" y="29" width="4" height="11" fill="#92400e"/>
          <polygon points="24,9 14,31 34,31" fill="#22c55e"/>
        </svg>`;
      case 'flower':
        return `<svg viewBox="0 0 48 48">
          <path d="M24 41V25" stroke="#22c55e" stroke-width="3" stroke-linecap="round"/>
          <circle cx="24" cy="13" r="6" fill="#f472b6"/>
          <circle cx="32" cy="19" r="6" fill="#ec4899"/>
          <circle cx="29" cy="27" r="6" fill="#f472b6"/>
          <circle cx="19" cy="27" r="6" fill="#ec4899"/>
          <circle cx="16" cy="19" r="6" fill="#f472b6"/>
          <circle cx="24" cy="20" r="5" fill="#fde047"/>
        </svg>`;
      case 'herb':
        return `<svg viewBox="0 0 48 48">
          <path d="M24 40C24 28 24 18 24 10" stroke="#10b981" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M24 32c-8-2-12-7-12-13 6 1 11 5 12 13Z" fill="#34d399"/>
          <path d="M24 27c8-2 12-7 12-13-6 1-11 5-12 13Z" fill="#10b981"/>
          <path d="M24 19c-6-2-9-6-9-10 5 1 8 4 9 10Z" fill="#6ee7b7"/>
        </svg>`;
      case 'coal':
        return `<svg viewBox="0 0 48 48">
          <polygon points="10,31 15,15 29,12 39,22 35,36 16,38" fill="#1e293b" stroke="#475569" stroke-width="2"/>
          <polygon points="15,15 29,12 31,24 17,25" fill="#334155"/>
        </svg>`;
      case 'diamond':
        return `<svg viewBox="0 0 48 48">
          <polygon points="14,12 34,12 42,22 24,41 6,22" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/>
          <polygon points="14,12 34,12 24,22" fill="#bae6fd"/>
          <polygon points="6,22 24,22 24,41" fill="#0284c7"/>
          <polygon points="24,22 42,22 24,41" fill="#0ea5e9"/>
        </svg>`;
      case 'crystal':
        return `<svg viewBox="0 0 48 48">
          <polygon points="24,6 34,17 30,40 18,40 14,17" fill="#a855f7" stroke="#f3e8ff" stroke-width="2"/>
          <polygon points="24,6 34,17 24,40" fill="#c084fc"/>
          <polygon points="10,24 15,20 17,38 11,38" fill="#7e22ce"/>
          <polygon points="38,24 33,20 31,38 37,38" fill="#9333ea"/>
        </svg>`;
      case 'flask':
        return `<svg viewBox="0 0 48 48">
          <rect x="19" y="7" width="10" height="4" rx="2" fill="#94a3b8"/>
          <path d="M20 11h8v7l10 14a7 7 0 0 1-5.8 11H15.8A7 7 0 0 1 10 32l10-14v-7Z" fill="rgba(165,243,252,0.22)" stroke="#a5f3fc" stroke-width="2.4"/>
          <path d="M16 30l4-6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
      case 'gold':
        return `<svg viewBox="0 0 48 48">
          <polygon points="7,33 14,17 34,17 41,33" fill="#f59e0b" stroke="#fef3c7" stroke-width="2"/>
          <polygon points="14,17 34,17 31,24 17,24" fill="#fde047"/>
          <path d="M36 10l1.5 3.5L41 15l-3.5 1.5L36 20l-1.5-3.5L31 15l3.5-1.5L36 10Z" fill="#fffbeb"/>
        </svg>`;
      case 'silver':
        return `<svg viewBox="0 0 48 48">
          <polygon points="7,33 14,17 34,17 41,33" fill="#cbd5e1" stroke="#ffffff" stroke-width="2"/>
          <polygon points="14,17 34,17 31,24 17,24" fill="#f8fafc"/>
          <polygon points="7,33 17,24 31,24 41,33" fill="#94a3b8"/>
        </svg>`;
      case 'blade':
        return `<svg viewBox="0 0 48 48">
          <path d="M38 8L20 26l4 4L40 12l-2-4Z" fill="#e2e8f0" stroke="#93c5fd" stroke-width="1.6"/>
          <path d="M15 24l9 9" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
          <path d="M18 30l-7 7" stroke="#92400e" stroke-width="4.5" stroke-linecap="round"/>
        </svg>`;
      case 'ember':
        return `<svg viewBox="0 0 48 48">
          <polygon points="12,32 16,17 30,15 38,25 33,37 17,38" fill="#431407" stroke="#fb923c" stroke-width="2"/>
          <path d="M18 26l6-6 6 5-5 8-7-7Z" fill="#f97316"/>
          <circle cx="24" cy="25" r="3" fill="#fde047"/>
        </svg>`;
      case 'oil':
        return `<svg viewBox="0 0 48 48">
          <path d="M24 7C17 18 11 24 11 31a13 13 0 0 0 26 0c0-7-6-13-13-24Z" fill="#b45309"/>
          <path d="M24 13c-5 8-9 12-9 18a9 9 0 0 0 18 0c0-6-4-10-9-18Z" fill="#f59e0b"/>
          <circle cx="20" cy="30" r="2.5" fill="#fef3c7"/>
        </svg>`;
      case 'honey':
        return `<svg viewBox="0 0 48 48">
          <polygon points="24,8 34,14 34,26 24,32 14,26 14,14" fill="#fbbf24" stroke="#fef3c7" stroke-width="2"/>
          <polygon points="16,24 24,29 24,39 16,43 8,39 8,29" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.6"/>
          <polygon points="32,24 40,29 40,39 32,43 24,39 24,29" fill="#d97706" stroke="#fef3c7" stroke-width="1.6"/>
        </svg>`;
      case 'dew':
        return `<svg viewBox="0 0 48 48">
          <path d="M10 34c4-14 16-22 28-22-2 14-12 24-28 22Z" fill="#22c55e"/>
          <path d="M29 14c-3 5-5 8-5 11a5 5 0 0 0 10 0c0-3-2-6-5-11Z" fill="#5eead4" stroke="#ecfeff" stroke-width="1.5"/>
        </svg>`;
      case 'mist':
        return `<svg viewBox="0 0 48 48">
          <rect x="8" y="14" width="26" height="5" rx="2.5" fill="#c7d2fe" opacity="0.85"/>
          <rect x="14" y="22" width="26" height="5" rx="2.5" fill="#a5b4fc" opacity="0.9"/>
          <rect x="10" y="30" width="24" height="5" rx="2.5" fill="#e0e7ff" opacity="0.75"/>
        </svg>`;
      case 'sun':
        return `<svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="10" fill="#fde047" stroke="#f59e0b" stroke-width="2"/>
          <path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.5 10.5l3.5 3.5M34 34l3.5 3.5M37.5 10.5L34 14M14 34l-3.5 3.5" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
        </svg>`;
      case 'moon':
        return `<svg viewBox="0 0 48 48">
          <path d="M31 10a15 15 0 1 0 7 25A13 13 0 0 1 31 10Z" fill="#e2e8f0" stroke="#fef08a" stroke-width="1.8"/>
          <circle cx="34" cy="16" r="2" fill="#fef08a"/>
        </svg>`;
      case 'mana':
        return `<svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="14" fill="#2563eb" stroke="#93c5fd" stroke-width="2.2"/>
          <path d="M24 12l4 9 9 3-9 3-4 9-4-9-9-3 9-3 4-9Z" fill="#e0f2fe"/>
        </svg>`;
      case 'health_potion':
        return potionSvg('#ef4444', '#fca5a5', '#fecdd3', '#ffffff');
      case 'mana_potion':
        return potionSvg('#2563eb', '#93c5fd', '#bfdbfe', '#ffffff');
      case 'fire_potion':
        return potionSvg('#f97316', '#fde047', '#fed7aa', '#fffbeb');
      case 'frost_potion':
        return potionSvg('#06b6d4', '#a5f3fc', '#cffafe', '#ffffff');
      case 'luck_potion':
        return potionSvg('#22c55e', '#bef264', '#dcfce7', '#fde047');
      case 'shadow_potion':
        return potionSvg('#7e22ce', '#d8b4fe', '#f3e8ff', '#5ef2d6');
      case 'sun_essence':
        return `<svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="15" fill="rgba(250,204,21,0.22)" stroke="#fde047" stroke-width="2.2"/>
          <circle cx="24" cy="24" r="8" fill="#f59e0b"/>
          <circle cx="24" cy="24" r="4" fill="#fffbeb"/>
          <path d="M24 6v6M24 36v6M6 24h6M36 24h6" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round"/>
        </svg>`;
      case 'moon_essence':
        return `<svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="15" fill="rgba(167,139,250,0.22)" stroke="#c4b5fd" stroke-width="2.2"/>
          <path d="M28 14a10 10 0 1 0 4 17 8.5 8.5 0 0 1-4-17Z" fill="#e9d5ff"/>
          <circle cx="31" cy="18" r="2" fill="#5ef2d6"/>
        </svg>`;
      case 'rune':
        return `<svg viewBox="0 0 48 48">
          <rect x="11" y="7" width="26" height="34" rx="7" fill="#334155" stroke="#5eead4" stroke-width="2.2"/>
          <path d="M24 13v22M24 16l7 6-7 5M24 22l-6 5" fill="none" stroke="#5ef2d6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
      case 'amulet':
        return `<svg viewBox="0 0 48 48">
          <path d="M14 8c0 8 4 12 10 12s10-4 10-12" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
          <circle cx="24" cy="29" r="11" fill="#d97706" stroke="#fef08a" stroke-width="2.2"/>
          <polygon points="24,21 30,29 24,37 18,29" fill="#5ef2d6"/>
        </svg>`;
      case 'golem':
        return `<svg viewBox="0 0 48 48">
          <rect x="12" y="10" width="24" height="28" rx="6" fill="#78716c" stroke="#d6d3d1" stroke-width="2"/>
          <circle cx="19" cy="20" r="2.8" fill="#5ef2d6"/>
          <circle cx="29" cy="20" r="2.8" fill="#5ef2d6"/>
          <path d="M18 30h12" stroke="#44403c" stroke-width="3" stroke-linecap="round"/>
        </svg>`;
      case 'phoenix':
        return `<svg viewBox="0 0 48 48">
          <path d="M24 9c5 4 14 4 17 11-5 2-9 5-11 9 4 1 6 4 6 8-6-1-9-4-12-7-3 3-6 6-12 7 0-4 2-7 6-8-2-4-6-7-11-9 3-7 12-7 17-11Z" fill="#ff5722"/>
          <path d="M24 14c3 3 7 4 9 8-4 1-6 4-9 8-3-4-5-7-9-8 2-4 6-5 9-8Z" fill="#fde047"/>
        </svg>`;
      case 'dragon':
        return `<svg viewBox="0 0 48 48">
          <path d="M8 30c3-11 10-17 19-18l7-5-1 8c4 2 7 6 7 11-5-2-9-1-12 2 2 4 1 8-2 11-4-4-7-5-11-4-4 1-6 0-7-5Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1.5"/>
          <circle cx="29" cy="21" r="2.3" fill="#fde047"/>
          <path d="M36 24l6 2-5 3" fill="#f97316"/>
        </svg>`;
      case 'unicorn':
        return `<svg viewBox="0 0 48 48">
          <path d="M12 37c1-11 7-18 16-20l8 5-4 8-5 1-3 6H12Z" fill="#f8fafc" stroke="#f9a8d4" stroke-width="1.8"/>
          <path d="M29 17l11-10-6 12" fill="#fde047"/>
          <path d="M14 25c2-6 7-10 13-11" fill="none" stroke="#ec4899" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="28" cy="22" r="1.8" fill="#1e293b"/>
        </svg>`;
      case 'star':
        return `<svg viewBox="0 0 48 48">
          <polygon points="24,5 29.5,17.5 43,19 33,28 35.5,41.5 24,35 12.5,41.5 15,28 5,19 18.5,17.5" fill="#fde047" stroke="#fffbeb" stroke-width="2" stroke-linejoin="round"/>
        </svg>`;
      case 'elixir':
        return potionSvg('#d946ef', '#f5d0fe', '#fde047', '#5ef2d6');
      case 'philosopher_stone':
        return `<svg viewBox="0 0 48 48">
          <polygon points="24,5 40,16 35,38 13,38 8,16" fill="#e11d48" stroke="#fde047" stroke-width="2.4"/>
          <polygon points="24,11 33,19 29,33 19,33 15,19" fill="#fb7185"/>
          <circle cx="24" cy="23" r="4" fill="#fff1f2"/>
        </svg>`;
      case 'chronos':
        return `<svg viewBox="0 0 48 48">
          <rect x="13" y="7" width="22" height="4" rx="2" fill="#fbbf24"/>
          <rect x="13" y="37" width="22" height="4" rx="2" fill="#fbbf24"/>
          <path d="M16 11h16l-8 13 8 13H16l8-13-8-13Z" fill="rgba(165,243,252,0.22)" stroke="#e2e8f0" stroke-width="2"/>
          <polygon points="19,14 29,14 24,21" fill="#fcd34d"/>
          <polygon points="24,29 30,36 18,36" fill="#f59e0b"/>
        </svg>`;
      case 'aether':
        return `<svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="16" fill="rgba(94,242,214,0.2)" stroke="#5ef2d6" stroke-width="2.2"/>
          <ellipse cx="24" cy="24" rx="16" ry="6.5" transform="rotate(35 24 24)" fill="none" stroke="#c084fc" stroke-width="2.2"/>
          <ellipse cx="24" cy="24" rx="16" ry="6.5" transform="rotate(-35 24 24)" fill="none" stroke="#fde047" stroke-width="2.2"/>
          <circle cx="24" cy="24" r="5" fill="#ffffff"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="14" fill="#a78bfa"/></svg>`;
    }
  }

  function getCustomerAvatarSvg(index) {
    const palettes = [
      { hat: '#6d28d9', trim: '#fde047', face: '#fed7aa', beard: '#e2e8f0' },
      { hat: '#64748b', trim: '#ef4444', face: '#fde68a', beard: '#94a3b8' },
      { hat: '#15803d', trim: '#86efac', face: '#fed7aa', beard: '#713f12' },
      { hat: '#b45309', trim: '#fde047', face: '#ffedd5', beard: '#78350f' },
      { hat: '#be185d', trim: '#f9a8d4', face: '#fed7aa', beard: '#fbcfe8' },
      { hat: '#0f766e', trim: '#5eead4', face: '#fde68a', beard: '#134e4a' }
    ];
    const p = palettes[index % palettes.length];
    return `<svg viewBox="0 0 40 40" width="34" height="34">
      <circle cx="20" cy="24" r="10" fill="${p.face}"/>
      <path d="M8 18L20 5l12 13H8Z" fill="${p.hat}"/>
      <rect x="7" y="17" width="26" height="3.5" rx="1.7" fill="${p.trim}"/>
      <circle cx="16.5" cy="24" r="1.6" fill="#1e1b4b"/>
      <circle cx="23.5" cy="24" r="1.6" fill="#1e1b4b"/>
      <path d="M16 29c2.5 2 5.5 2 8 0" fill="none" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }

  /* =========================================================
   * 5. WEB AUDIO PROCEDURAL SOUND ENGINE
   * ========================================================= */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.suspendedByLifecycle = false;
    }

    ensure() {
      if (this.muted || this.suspendedByLifecycle) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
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

    setMuted(flag) {
      this.muted = Boolean(flag);
      if (this.muted && this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      } else if (!this.muted && !this.suspendedByLifecycle && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    tone(freq, dur, type = 'sine', gainVal = 0.12, delay = 0, slideTo = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playSelect() {
      this.tone(420, 0.09, 'triangle', 0.1, 0, 560);
    }

    playClear() {
      this.tone(310, 0.08, 'sine', 0.08, 0, 210);
    }

    playBrewStart() {
      this.tone(240, 0.16, 'sine', 0.09, 0, 390);
      this.tone(320, 0.14, 'triangle', 0.07, 0.09, 480);
    }

    playDiscovery() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        this.tone(n, 0.34, 'triangle', 0.11, i * 0.065);
        this.tone(n * 2, 0.24, 'sine', 0.04, i * 0.065 + 0.02);
      });
    }

    playKnown() {
      this.tone(587.33, 0.18, 'triangle', 0.1, 0);
      this.tone(880, 0.22, 'sine', 0.09, 0.07);
    }

    playOrderComplete() {
      const notes = [659.25, 880, 1174.66, 1567.98];
      notes.forEach((n, i) => {
        this.tone(n, 0.24, 'sine', 0.1, i * 0.055);
      });
    }

    playFizzle() {
      this.tone(230, 0.18, 'sawtooth', 0.055, 0, 110);
      this.tone(170, 0.16, 'triangle', 0.06, 0.06, 95);
    }

    playUpgrade() {
      this.tone(440, 0.14, 'triangle', 0.1, 0);
      this.tone(659.25, 0.16, 'triangle', 0.1, 0.06);
      this.tone(880, 0.24, 'sine', 0.11, 0.12);
    }
  }

  /* =========================================================
   * 6. CAULDRON CANVAS & PARTICLE ENGINE
   * ========================================================= */
  class CauldronStage {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 300;
      this.height = 240;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.time = 0;
      this.lastTs = 0;
      this.running = false;
      this.rafId = 0;
      this.particles = [];
      this.rings = [];
      this.liquidColor = '#34d399';
      this.targetColor = '#34d399';
      this.wobble = 0;
      this.brewPulse = 0;
      this.resize();
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.width = Math.max(160, Math.floor(rect.width));
      this.height = Math.max(120, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    setLiquidColor(hex) {
      this.targetColor = hex || '#34d399';
    }

    triggerBrew(color) {
      this.brewPulse = 1;
      this.setLiquidColor(color);
      const cx = this.width * 0.5;
      const cy = this.height * 0.44;
      for (let i = 0; i < 18; i++) {
        const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.3;
        const dist = 36 + Math.random() * 34;
        this.particles.push({
          x: cx + Math.cos(ang) * dist,
          y: cy + Math.sin(ang) * dist * 0.65,
          vx: -Math.cos(ang) * (1.2 + Math.random() * 1.4),
          vy: -Math.sin(ang) * (1.2 + Math.random() * 1.4),
          r: 2.5 + Math.random() * 3,
          life: 1,
          decay: 0.032,
          color: i % 2 === 0 ? color : '#ffd166',
          kind: 'spark'
        });
      }
    }

    triggerDiscovery(color) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.43;
      this.rings.push({ x: cx, y: cy, r: 16, maxR: Math.min(this.width, this.height) * 0.48, life: 1, color: '#ffd166' });
      this.rings.push({ x: cx, y: cy, r: 10, maxR: Math.min(this.width, this.height) * 0.36, life: 1, color: color || '#5ef2d6' });
      for (let i = 0; i < 42; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 4.4;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.8,
          r: 2.2 + Math.random() * 4.2,
          life: 1,
          decay: 0.016 + Math.random() * 0.014,
          color: i % 3 === 0 ? '#ffd166' : i % 3 === 1 ? (color || '#5ef2d6') : '#ffffff',
          kind: 'star'
        });
      }
    }

    triggerKnown(color) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.44;
      this.rings.push({ x: cx, y: cy, r: 14, maxR: Math.min(this.width, this.height) * 0.3, life: 0.9, color: color || '#5ef2d6' });
      for (let i = 0; i < 20; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.1 + Math.random() * 2.8;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.6,
          r: 2 + Math.random() * 3,
          life: 1,
          decay: 0.022 + Math.random() * 0.014,
          color: color || '#5ef2d6',
          kind: 'spark'
        });
      }
    }

    triggerFizzle() {
      this.wobble = 1;
      const cx = this.width * 0.5;
      const cy = this.height * 0.43;
      for (let i = 0; i < 16; i++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 44,
          y: cy + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 1.1,
          vy: -0.7 - Math.random() * 1.4,
          r: 5 + Math.random() * 7,
          life: 1,
          decay: 0.022,
          color: '#94a3b8',
          kind: 'smoke'
        });
      }
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTs = performance.now();
      const tick = (ts) => {
        if (!this.running) return;
        const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
        this.lastTs = ts;
        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    }

    update(dt) {
      this.time += dt;
      this.wobble = Math.max(0, this.wobble - dt * 3.2);
      this.brewPulse = Math.max(0, this.brewPulse - dt * 2.4);
      this.liquidColor = this.targetColor;

      // Ambient bubbles rising from cauldron
      if (Math.random() < 0.24) {
        const scale = Math.min(this.width, this.height) / 260;
        const cx = this.width * 0.5 + (Math.random() - 0.5) * 64 * scale;
        const cy = this.height * 0.42;
        this.particles.push({
          x: cx,
          y: cy,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -(0.45 + Math.random() * 0.9),
          r: (2 + Math.random() * 3.2) * Math.max(0.75, scale),
          life: 1,
          decay: 0.011 + Math.random() * 0.01,
          color: Math.random() < 0.7 ? this.liquidColor : '#e0f2fe',
          kind: 'bubble'
        });
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * (dt * 60);
        p.y += p.vy * (dt * 60);
        if (p.kind === 'star') p.vy += 0.04 * (dt * 60);
        p.life -= p.decay * (dt * 60);
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i];
        ring.r += (ring.maxR - ring.r) * 0.14 * (dt * 60);
        ring.life -= 0.028 * (dt * 60);
        if (ring.life <= 0) this.rings.splice(i, 1);
      }
    }

    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      const scale = Math.max(0.55, Math.min(1.18, Math.min(w / 320, h / 235)));
      const cx = w * 0.5 + (this.wobble > 0 ? Math.sin(this.time * 55) * 6 * this.wobble : 0);
      const cy = h * 0.44;

      // Rotating arcane rune ring behind cauldron
      ctx.save();
      ctx.translate(cx, cy + 4 * scale);
      ctx.rotate(this.time * 0.22);
      const runeR = 76 * scale;
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, runeR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(94, 242, 214, 0.14)';
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, runeR * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 209, 102, 0.35)' : 'rgba(94, 242, 214, 0.32)';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * runeR, Math.sin(a) * runeR, 2.4 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Ambient liquid glow halo
      const glow = ctx.createRadialGradient(cx, cy - 6 * scale, 8 * scale, cx, cy, 88 * scale);
      glow.addColorStop(0, this.hexToRgba(this.liquidColor, 0.36 + this.brewPulse * 0.24));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 88 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Cauldron shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 52 * scale, 52 * scale, 11 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cauldron legs
      ctx.fillStyle = '#1e1633';
      ctx.beginPath();
      ctx.roundRect(cx - 36 * scale, cy + 36 * scale, 10 * scale, 15 * scale, 4 * scale);
      ctx.roundRect(cx + 26 * scale, cy + 36 * scale, 10 * scale, 15 * scale, 4 * scale);
      ctx.fill();

      // Cauldron body
      const bodyGrad = ctx.createLinearGradient(cx - 50 * scale, cy - 10 * scale, cx + 50 * scale, cy + 44 * scale);
      bodyGrad.addColorStop(0, '#3b2e5a');
      bodyGrad.addColorStop(0.5, '#221838');
      bodyGrad.addColorStop(1, '#120c20');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#d99b26';
      ctx.lineWidth = 2.2 * scale;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12 * scale, 50 * scale, 39 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cauldron side handles
      ctx.strokeStyle = '#c9891e';
      ctx.lineWidth = 3.2 * scale;
      ctx.beginPath();
      ctx.arc(cx - 50 * scale, cy + 6 * scale, 9 * scale, Math.PI * 0.55, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 50 * scale, cy + 6 * scale, 9 * scale, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();

      // Specular belly highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 4 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 8 * scale, cy + 14 * scale, 32 * scale, Math.PI * 0.72, Math.PI * 1.05);
      ctx.stroke();

      // Cauldron rim
      const rimGrad = ctx.createLinearGradient(cx - 46 * scale, cy - 20 * scale, cx + 46 * scale, cy - 12 * scale);
      rimGrad.addColorStop(0, '#ffd166');
      rimGrad.addColorStop(0.5, '#f59e0b');
      rimGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 16 * scale, 45 * scale, 13 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing potion surface inside rim
      const liqGrad = ctx.createRadialGradient(cx, cy - 16 * scale, 4 * scale, cx, cy - 16 * scale, 38 * scale);
      liqGrad.addColorStop(0, '#ffffff');
      liqGrad.addColorStop(0.28, this.liquidColor);
      liqGrad.addColorStop(1, this.hexToRgba(this.liquidColor, 0.72));
      ctx.fillStyle = liqGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 16 * scale, 38 * scale, 9.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated surface ripples
      const wave = Math.sin(this.time * 4) * 3 * scale;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.ellipse(cx + wave * 0.5, cy - 16 * scale, (18 + Math.sin(this.time * 3) * 4) * scale, 3.8 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Shockwave rings
      for (const ring of this.rings) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.life);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 3 * ring.life;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.kind === 'bubble') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.25, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'smoke') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (1.4 - p.life * 0.4), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    hexToRgba(hex, alpha) {
      const clean = (hex || '#34d399').replace('#', '');
      const full = clean.length === 3
        ? clean.split('').map((c) => c + c).join('')
        : clean.padEnd(6, '0');
      const r = parseInt(full.slice(0, 2), 16) || 52;
      const g = parseInt(full.slice(2, 4), 16) || 211;
      const b = parseInt(full.slice(4, 6), 16) || 153;
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }

  /* =========================================================
   * 7. APPLICATION STATE & YANDEX SDK v2 INTEGRATION
   * ========================================================= */
  const state = {
    lang: 'ru',
    discovered: ['fire', 'water', 'earth', 'air'],
    gold: 0,
    upgrades: { ladle: 0, luck: 0, insight: 0 },
    ordersCompleted: 0,
    streak: 0,
    currentOrder: null,
    slots: [null, null],
    brewing: false,
    activeCategory: 'all',
    almanacFilter: 'all',
    activeHint: null, // { a, b, result }
    muted: false,
    savedAt: 0,
    dirty: false
  };

  const UPGRADE_CONFIG = [
    { id: 'ladle', maxLevel: 8, baseCost: 60, mult: 1.75 },
    { id: 'luck', maxLevel: 5, baseCost: 85, mult: 1.9 },
    { id: 'insight', maxLevel: 6, baseCost: 70, mult: 1.8 }
  ];

  // Yandex SDK & lifecycle flags
  let ysdk = null;
  let yplayer = null;
  let gameplayActive = false;
  let pausedBySdk = false;
  let pausedByVisibility = false;
  let pausedByBlur = false;
  let pausedByAd = false;
  let openModalId = null;
  let lastInterstitialAt = 0;
  let cloudFlushTimer = null;
  let toastTimer = null;

  const sound = new SoundEngine();
  let stage = null;

  // DOM References
  const dom = {
    gameTitle: document.getElementById('game-title'),
    progressBarFill: document.getElementById('progress-bar-fill'),
    progressText: document.getElementById('progress-text'),
    goldValue: document.getElementById('gold-value'),
    btnAlmanac: document.getElementById('btn-almanac'),
    btnUpgrades: document.getElementById('btn-upgrades'),
    upgradeDot: document.getElementById('upgrade-dot'),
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
    btnHintAd: document.getElementById('btn-hint-ad'),
    paletteFilters: document.getElementById('palette-filters'),
    elementsGrid: document.getElementById('elements-grid'),
    dragGhost: document.getElementById('drag-ghost'),
    modalAlmanac: document.getElementById('modal-almanac'),
    almanacSubtitle: document.getElementById('almanac-subtitle'),
    almanacTabs: document.getElementById('almanac-tabs'),
    almanacList: document.getElementById('almanac-list'),
    modalUpgrades: document.getElementById('modal-upgrades'),
    upgradesSubtitle: document.getElementById('upgrades-subtitle'),
    upgradesList: document.getElementById('upgrades-list')
  };

  function t() {
    return I18N[state.lang] || I18N.en;
  }

  function elemName(id) {
    const el = ELEMENT_MAP.get(id);
    if (!el) return id;
    return state.lang === 'ru' ? el.ru : el.en;
  }

  function detectLanguage(sdkLang) {
    try {
      const params = new URLSearchParams(window.location.search);
      const override = params.get('lang');
      if (override === 'ru' || override === 'en') return override;
    } catch (_) {}
    const raw = (sdkLang || navigator.language || 'ru').toLowerCase().slice(0, 2);
    return CIS_LANGS.has(raw) ? 'ru' : 'en';
  }

  function applyLocalization() {
    const dict = t();
    document.documentElement.lang = state.lang;
    document.title = dict.title;
    dom.gameTitle.textContent = dict.title;
    dom.upgradesSubtitle.textContent = dict.upgradesSubtitle;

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
    if (openModalId === 'modal-upgrades') renderUpgrades();
  }

  /* =========================================================
   * 8. SAFE STORAGE + CLOUD SAVES (DIRTY FLAG)
   * ========================================================= */
  function serializeState() {
    return {
      discovered: state.discovered,
      gold: state.gold,
      upgrades: state.upgrades,
      ordersCompleted: state.ordersCompleted,
      streak: state.streak,
      muted: state.muted,
      savedAt: state.savedAt
    };
  }

  function applyLoadedData(data) {
    if (!data || typeof data !== 'object') return;
    if (Array.isArray(data.discovered) && data.discovered.length >= 4) {
      const valid = data.discovered.filter((id) => ELEMENT_MAP.has(id));
      for (const base of ['fire', 'water', 'earth', 'air']) {
        if (!valid.includes(base)) valid.unshift(base);
      }
      state.discovered = Array.from(new Set(valid));
    }
    if (typeof data.gold === 'number' && Number.isFinite(data.gold) && data.gold >= 0) {
      state.gold = Math.floor(data.gold);
    }
    if (data.upgrades && typeof data.upgrades === 'object') {
      for (const cfg of UPGRADE_CONFIG) {
        const v = Number(data.upgrades[cfg.id]);
        if (Number.isFinite(v) && v >= 0) {
          state.upgrades[cfg.id] = Math.min(cfg.maxLevel, Math.floor(v));
        }
      }
    }
    if (typeof data.ordersCompleted === 'number' && data.ordersCompleted >= 0) {
      state.ordersCompleted = Math.floor(data.ordersCompleted);
    }
    if (typeof data.streak === 'number' && data.streak >= 0) {
      state.streak = Math.floor(data.streak);
    }
    if (typeof data.muted === 'boolean') {
      state.muted = data.muted;
      sound.setMuted(state.muted);
    }
    if (typeof data.savedAt === 'number') {
      state.savedAt = data.savedAt;
    }
  }

  function loadLocalSave() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        applyLoadedData(JSON.parse(raw));
      }
    } catch (_) {}
  }

  function saveProgress() {
    state.savedAt = Date.now();
    state.dirty = true;
    const payload = serializeState();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
    scheduleCloudFlush();
  }

  function scheduleCloudFlush() {
    if (!yplayer || !state.dirty) return;
    if (cloudFlushTimer) clearTimeout(cloudFlushTimer);
    cloudFlushTimer = setTimeout(() => {
      flushCloudSave();
    }, 1800);
  }

  function flushCloudSave() {
    if (!yplayer || !state.dirty) return;
    state.dirty = false;
    try {
      yplayer.setData(serializeState(), true).catch(() => {
        state.dirty = true;
      });
    } catch (_) {
      state.dirty = true;
    }
  }

  /* =========================================================
   * 9. GAMEPLAY LIFECYCLE & ADS
   * ========================================================= */
  function isEffectivelyPaused() {
    return pausedBySdk || pausedByVisibility || pausedByBlur || pausedByAd;
  }

  function syncGameplayState() {
    const paused = isEffectivelyPaused();
    const shouldRunGameplay = !paused && !openModalId;

    if (paused) {
      sound.suspend();
      if (stage) stage.stop();
    } else {
      sound.resume();
      if (stage) stage.start();
    }

    if (ysdk) {
      if (shouldRunGameplay && !gameplayActive) {
        gameplayActive = true;
        try {
          ysdk?.features?.GameplayAPI?.start();
        } catch (_) {}
      } else if (!shouldRunGameplay && gameplayActive) {
        gameplayActive = false;
        try {
          ysdk?.features?.GameplayAPI?.stop();
        } catch (_) {}
      }
    }
  }

  function maybeShowInterstitial() {
    if (!ysdk?.adv?.showFullscreenAdv) return;
    const now = Date.now();
    if (now - lastInterstitialAt < INTERSTITIAL_COOLDOWN_MS) return;
    lastInterstitialAt = now;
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

  function requestRewardedHint() {
    const candidate = findUndiscoveredHint();
    if (!candidate) {
      showToast('known', null, t().badgeKnown, t().allDiscovered, '');
      return;
    }

    if (ysdk?.adv?.showRewardedVideo) {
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
                applyHint(candidate);
              }
            },
            onError: () => {
              pausedByAd = false;
              syncGameplayState();
              showToast('fail', null, t().badgeFail, t().adUnavailable, '');
            }
          }
        });
      } catch (_) {
        pausedByAd = false;
        syncGameplayState();
      }
    } else {
      // Local standalone fallback when YaGames SDK is not injected
      applyHint(candidate);
    }
  }

  /* =========================================================
   * 10. CORE GAMEPLAY: BREWING, HINTS, ORDERS, UPGRADES
   * ========================================================= */
  function findUndiscoveredHint() {
    const discoveredSet = new Set(state.discovered);
    const available = [];
    for (const [a, b, res] of RAW_RECIPES) {
      if (!discoveredSet.has(res) && discoveredSet.has(a) && discoveredSet.has(b)) {
        available.push({ a, b, result: res });
      }
    }
    if (available.length === 0) return null;
    // Prefer hint matching current customer order if applicable
    if (state.currentOrder) {
      const matchOrder = available.find((item) => item.result === state.currentOrder.elementId);
      if (matchOrder) return matchOrder;
    }
    return available[Math.floor(Math.random() * available.length)];
  }

  function applyHint(hint) {
    state.activeHint = hint;
    sound.playUpgrade();
    renderHintBanner();
    renderPalette();
  }

  function renderHintBanner() {
    if (!state.activeHint) {
      dom.hintBanner.classList.add('hidden');
      return;
    }
    const { a, b } = state.activeHint;
    dom.hintBannerText.textContent = t().hintText(elemName(a), elemName(b));
    dom.hintBanner.classList.remove('hidden');
  }

  function generateOrder() {
    const discoveredSet = new Set(state.discovered);
    const craftableDiscovered = state.discovered.filter((id) => RECIPES_BY_RESULT.has(id));
    const oneStepAway = [];
    for (const [a, b, res] of RAW_RECIPES) {
      if (!discoveredSet.has(res) && discoveredSet.has(a) && discoveredSet.has(b)) {
        oneStepAway.push(res);
      }
    }

    let pool = [];
    if (oneStepAway.length > 0 && (craftableDiscovered.length < 3 || Math.random() < 0.65)) {
      pool = oneStepAway;
    } else if (craftableDiscovered.length > 0) {
      pool = craftableDiscovered;
    } else {
      pool = ['steam', 'lava', 'mud', 'rain'];
    }

    // Avoid repeating same target back-to-back
    const prevId = state.currentOrder?.elementId;
    const filtered = pool.length > 1 ? pool.filter((id) => id !== prevId) : pool;
    const chosenId = filtered[Math.floor(Math.random() * filtered.length)];
    const el = ELEMENT_MAP.get(chosenId);
    const tier = el ? el.tier : 1;
    const baseReward = 25 + tier * 20;
    const customerIndex = Math.floor(Math.random() * 6);

    state.currentOrder = {
      elementId: chosenId,
      baseReward,
      customerIndex
    };
    renderOrder();
  }

  function computeGoldMultiplier() {
    return 1 + state.upgrades.ladle * 0.25;
  }

  function computeOrderReward(order) {
    if (!order) return 25;
    const streakBonus = 1 + Math.min(state.streak, 5) * 0.1;
    return Math.round(order.baseReward * computeGoldMultiplier() * streakBonus);
  }

  function rollCrit() {
    const chance = state.upgrades.luck * 0.1;
    return chance > 0 && Math.random() < chance;
  }

  function getUpgradeCost(cfg) {
    const lvl = state.upgrades[cfg.id] || 0;
    return Math.round(cfg.baseCost * Math.pow(cfg.mult, lvl));
  }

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
    const el1 = state.slots[0] ? ELEMENT_MAP.get(state.slots[0]) : null;
    const el2 = state.slots[1] ? ELEMENT_MAP.get(state.slots[1]) : null;
    if (el2) {
      stage.setLiquidColor(el2.color);
    } else if (el1) {
      stage.setLiquidColor(el1.color);
    } else {
      stage.setLiquidColor('#34d399');
    }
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

    const resultId = RECIPE_MAP.get(pairKey(a, b)) || null;
    const resEl = resultId ? ELEMENT_MAP.get(resultId) : null;
    if (stage) {
      stage.triggerBrew(resEl ? resEl.color : '#94a3b8');
    }

    setTimeout(() => {
      state.brewing = false;
      state.slots = [null, null];
      renderSlots();

      if (!resultId || !resEl) {
        sound.playFizzle();
        if (stage) stage.triggerFizzle();
        showToast('fail', null, t().badgeFail, t().failSub, '');
        updateCauldronColorFromSlots();
        return;
      }

      const isNew = !state.discovered.includes(resultId);
      const isCrit = rollCrit();
      const critMult = isCrit ? 2 : 1;
      const goldMult = computeGoldMultiplier();
      let earnedGold = 0;

      if (isNew) {
        state.discovered.push(resultId);
        const insightMult = 1 + state.upgrades.insight * 0.3;
        earnedGold = Math.round((20 + resEl.tier * 12) * goldMult * insightMult * critMult);
        state.gold += earnedGold;
        sound.playDiscovery();
        if (stage) {
          stage.setLiquidColor(resEl.color);
          stage.triggerDiscovery(resEl.color);
        }
        if (state.activeHint && state.activeHint.result === resultId) {
          state.activeHint = null;
          renderHintBanner();
        }
      } else {
        earnedGold = Math.round((6 + resEl.tier * 3) * goldMult * critMult);
        state.gold += earnedGold;
        sound.playKnown();
        if (stage) {
          stage.setLiquidColor(resEl.color);
          stage.triggerKnown(resEl.color);
        }
      }

      // Check customer order fulfillment
      let orderCompletedNow = false;
      if (state.currentOrder && state.currentOrder.elementId === resultId) {
        orderCompletedNow = true;
        const orderGold = computeOrderReward(state.currentOrder);
        state.gold += orderGold;
        earnedGold += orderGold;
        state.ordersCompleted += 1;
        state.streak += 1;
        sound.playOrderComplete();
        dom.orderCard.classList.add('order-complete');
        setTimeout(() => dom.orderCard.classList.remove('order-complete'), 650);
        generateOrder();
      }

      const badge = orderCompletedNow
        ? t().badgeOrder
        : isNew
          ? t().badgeNew
          : isCrit
            ? t().badgeCrit
            : t().badgeKnown;

      const sub = isCrit
        ? `${t().badgeCrit} ${t().goldGain(earnedGold)}`
        : t().goldGain(earnedGold);

      showToast(isNew || orderCompletedNow ? 'new' : 'known', resultId, badge, elemName(resultId), sub);

      saveProgress();
      renderHeader();
      renderPalette(isNew ? resultId : null);

      // Interstitial ONLY on logical pause (milestone / every 3rd order)
      const hitDiscoveryMilestone = isNew && state.discovered.length % 12 === 0;
      const hitOrderMilestone = orderCompletedNow && state.ordersCompleted % 3 === 0;
      if (hitDiscoveryMilestone || hitOrderMilestone) {
        setTimeout(() => {
          if (!openModalId && !isEffectivelyPaused()) {
            maybeShowInterstitial();
          }
        }, 700);
      }
    }, 340);
  }

  function showToast(kind, elementId, badge, title, sub) {
    dom.stageToast.classList.remove('hidden', 'toast-known', 'toast-fail');
    if (kind === 'known') dom.stageToast.classList.add('toast-known');
    if (kind === 'fail') dom.stageToast.classList.add('toast-fail');

    dom.stageToastIcon.innerHTML = elementId
      ? getElementSvg(elementId)
      : `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="rgba(251,113,133,0.22)" stroke="#fb7185" stroke-width="2.2"/><path d="M15 15l10 10M25 15L15 25" stroke="#fb7185" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    dom.stageToastBadge.textContent = badge;
    dom.stageToastTitle.textContent = title;
    dom.stageToastSub.textContent = sub;

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.stageToast.classList.add('hidden');
    }, 2400);
  }

  /* =========================================================
   * 11. UI RENDERERS
   * ========================================================= */
  function renderHeader() {
    const count = state.discovered.length;
    const total = ELEMENTS.length;
    dom.progressText.textContent = `${count} / ${total}`;
    dom.progressBarFill.style.width = `${Math.round((count / total) * 100)}%`;
    dom.goldValue.textContent = String(state.gold);

    const canAffordAny = UPGRADE_CONFIG.some((cfg) => {
      const lvl = state.upgrades[cfg.id] || 0;
      return lvl < cfg.maxLevel && state.gold >= getUpgradeCost(cfg);
    });
    dom.upgradeDot.classList.toggle('hidden', !canAffordAny);

    dom.soundIconOn.classList.toggle('hidden', state.muted);
    dom.soundIconOff.classList.toggle('hidden', !state.muted);
  }

  function renderOrder() {
    if (!state.currentOrder) return;
    const { elementId, customerIndex } = state.currentOrder;
    const dict = t();
    dom.customerAvatar.innerHTML = getCustomerAvatarSvg(customerIndex);
    dom.orderCustomerName.textContent = dict.customers[customerIndex % dict.customers.length];
    dom.orderTargetIcon.innerHTML = getElementSvg(elementId);
    dom.orderTargetName.textContent = elemName(elementId);
    dom.orderRewardValue.textContent = `+${computeOrderReward(state.currentOrder)}`;

    if (state.streak >= 2) {
      dom.orderStreak.textContent = `x${state.streak}`;
      dom.orderStreak.classList.remove('hidden');
    } else {
      dom.orderStreak.classList.add('hidden');
    }
  }

  function renderSlots() {
    [dom.slot0, dom.slot1].forEach((slotEl, idx) => {
      const id = state.slots[idx];
      if (!id) {
        slotEl.classList.remove('filled');
        slotEl.innerHTML = '<span class="slot-placeholder">+</span>';
      } else {
        slotEl.classList.add('filled');
        slotEl.innerHTML = `${getElementSvg(id)}<span class="slot-name">${elemName(id)}</span>`;
      }
    });
  }

  function renderPalette(newlyAddedId = null) {
    const cat = state.activeCategory;
    const hintA = state.activeHint?.a;
    const hintB = state.activeHint?.b;
    const list = state.discovered
      .map((id) => ELEMENT_MAP.get(id))
      .filter((el) => el && (cat === 'all' || el.cat === cat));

    const frag = document.createDocumentFragment();
    for (const el of list) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `elem-card cat-${el.cat}`;
      card.dataset.id = el.id;
      if (el.id === hintA || el.id === hintB) {
        card.classList.add('hint-highlight');
      }
      if (el.id === newlyAddedId) {
        card.classList.add('newly-discovered');
      }
      card.innerHTML = `<span class="elem-icon">${getElementSvg(el.id)}</span><span class="elem-name">${elemName(el.id)}</span>`;
      frag.appendChild(card);
    }

    dom.elementsGrid.innerHTML = '';
    dom.elementsGrid.appendChild(frag);
  }

  function renderAlmanac() {
    const dict = t();
    const discoveredSet = new Set(state.discovered);
    dom.almanacSubtitle.textContent = dict.discoveredCount(state.discovered.length, ELEMENTS.length);

    const frag = document.createDocumentFragment();
    for (const el of ELEMENTS) {
      const isUnlocked = discoveredSet.has(el.id);
      if (state.almanacFilter === 'discovered' && !isUnlocked) continue;
      if (state.almanacFilter === 'locked' && isUnlocked) continue;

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

      const iconMarkup = isUnlocked
        ? getElementSvg(el.id)
        : `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="rgba(148,163,184,0.16)" stroke="#64748b" stroke-width="2"/><text x="24" y="30" text-anchor="middle" fill="#94a3b8" font-size="18" font-weight="800">?</text></svg>`;

      row.innerHTML = `
        <div class="almanac-item-icon">${iconMarkup}</div>
        <div class="almanac-item-info">
          <div class="almanac-item-name">${isUnlocked ? elemName(el.id) : dict.unknownName}</div>
          <div class="almanac-item-recipe">${recipeText}</div>
        </div>
      `;
      frag.appendChild(row);
    }

    dom.almanacList.innerHTML = '';
    dom.almanacList.appendChild(frag);
  }

  function renderUpgrades() {
    const dict = t();
    const frag = document.createDocumentFragment();

    for (const cfg of UPGRADE_CONFIG) {
      const lvl = state.upgrades[cfg.id] || 0;
      const isMax = lvl >= cfg.maxLevel;
      const cost = getUpgradeCost(cfg);
      const canBuy = !isMax && state.gold >= cost;
      const copy = dict.upgradesList[cfg.id];

      const row = document.createElement('div');
      row.className = 'upgrade-row';
      row.innerHTML = `
        <div class="upgrade-meta">
          <div class="upgrade-title-row">
            <span class="upgrade-name">${copy.name}</span>
            <span class="upgrade-lvl">${dict.lvl(lvl)} / ${cfg.maxLevel}</span>
          </div>
          <div class="upgrade-desc">${copy.desc(lvl + (isMax ? 0 : 1))}</div>
        </div>
        <button class="buy-btn" type="button" data-upgrade="${cfg.id}" ${canBuy ? '' : 'disabled'}>
          ${isMax ? dict.maxLevel : `${cost}`}
        </button>
      `;
      frag.appendChild(row);
    }

    dom.upgradesList.innerHTML = '';
    dom.upgradesList.appendChild(frag);
  }

  /* =========================================================
   * 12. MODALS & POINTER DRAG-AND-DROP
   * ========================================================= */
  function openModal(id) {
    openModalId = id;
    if (id === 'modal-almanac') renderAlmanac();
    if (id === 'modal-upgrades') renderUpgrades();
    document.getElementById(id).classList.remove('hidden');
    syncGameplayState();
  }

  function closeModal(id) {
    const targetId = id || openModalId;
    if (!targetId) return;
    document.getElementById(targetId).classList.add('hidden');
    if (openModalId === targetId) {
      openModalId = null;
    }
    syncGameplayState();
  }

  // Unified pointer drag (supports mouse & touch while preserving palette vertical scroll)
  const drag = {
    active: false,
    dragging: false,
    id: null,
    pointerId: null,
    startX: 0,
    startY: 0,
    suppressNextClick: false
  };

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
      const dist = Math.hypot(dx, dy);

      if (!drag.dragging && dist > 14) {
        // For touch inside scrollable grid, let vertical scroll win unless user drags clearly toward cauldron
        if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.35) {
          drag.active = false;
          return;
        }
        drag.dragging = true;
        drag.suppressNextClick = true;
        dom.dragGhost.innerHTML = `${getElementSvg(drag.id)}<span>${elemName(drag.id)}</span>`;
        dom.dragGhost.classList.remove('hidden');
      }

      if (drag.dragging) {
        dom.dragGhost.style.left = `${e.clientX}px`;
        dom.dragGhost.style.top = `${e.clientY}px`;
        const rect = dom.cauldronDropzone.getBoundingClientRect();
        const over =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        dom.cauldronDropzone.classList.toggle('drop-hover', over);
      }
    }, { passive: true });

    const finishDrag = (e) => {
      if (!drag.active || e.pointerId !== drag.pointerId) return;
      if (drag.dragging) {
        const rect = dom.cauldronDropzone.getBoundingClientRect();
        const dropped =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        dom.dragGhost.classList.add('hidden');
        dom.cauldronDropzone.classList.remove('drop-hover');
        if (dropped && drag.id) {
          addElementToSlot(drag.id);
        }
        setTimeout(() => {
          drag.suppressNextClick = false;
        }, 40);
      }
      drag.active = false;
      drag.dragging = false;
      drag.id = null;
      drag.pointerId = null;
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    // Primary click / tap to add element to slot
    dom.elementsGrid.addEventListener('click', (e) => {
      if (drag.suppressNextClick) return;
      const card = e.target.closest('.elem-card');
      if (!card) return;
      addElementToSlot(card.dataset.id);
    });
  }

  function bindUiEvents() {
    // Prevent unwanted browser context menu & native dragstart
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('dragstart', (e) => e.preventDefault());

    // Slots click to remove
    [dom.slot0, dom.slot1].forEach((slotEl, idx) => {
      slotEl.addEventListener('click', () => {
        if (state.brewing || !state.slots[idx]) return;
        state.slots[idx] = null;
        // Shift slot 1 to slot 0 if slot 0 removed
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
    dom.btnHintAd.addEventListener('click', () => requestRewardedHint());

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

    dom.btnUpgrades.addEventListener('click', () => {
      sound.playSelect();
      openModal('modal-upgrades');
    });

    dom.btnSound.addEventListener('click', () => {
      sound.setMuted(!state.muted);
      state.muted = sound.muted;
      renderHeader();
      saveProgress();
      if (!state.muted) sound.playSelect();
    });

    // Category filter tabs
    dom.paletteFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      dom.paletteFilters.querySelectorAll('.filter-tab').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderPalette();
    });

    // Almanac filter tabs
    dom.almanacTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.modal-tab');
      if (!btn) return;
      state.almanacFilter = btn.dataset.filter;
      dom.almanacTabs.querySelectorAll('.modal-tab').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderAlmanac();
    });

    // Buy upgrades
    dom.upgradesList.addEventListener('click', (e) => {
      const btn = e.target.closest('.buy-btn');
      if (!btn || btn.disabled) return;
      const id = btn.dataset.upgrade;
      const cfg = UPGRADE_CONFIG.find((c) => c.id === id);
      if (!cfg) return;
      const lvl = state.upgrades[id] || 0;
      if (lvl >= cfg.maxLevel) return;
      const cost = getUpgradeCost(cfg);
      if (state.gold < cost) return;

      state.gold -= cost;
      state.upgrades[id] = lvl + 1;
      sound.playUpgrade();
      saveProgress();
      renderHeader();
      renderOrder();
      renderUpgrades();
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    [dom.modalAlmanac, dom.modalUpgrades].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && openModalId) {
        closeModal(openModalId);
      }
    });

    // Window resize -> update canvas
    window.addEventListener('resize', () => {
      if (stage) stage.resize();
    });

    // Browser visibility & focus/blur pause compliance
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
   * 13. BOOTSTRAP & YANDEX SDK INITIALIZATION
   * ========================================================= */
  async function initYandexSdk() {
    if (typeof window.YaGames === 'undefined' || !window.YaGames.init) {
      return;
    }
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
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState()));
            } catch (_) {}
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
