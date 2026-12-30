/* Multi-platform SDK adapter (VK Bridge / Telegram Mini Apps + Adsgram / Web Demo) */
(function () {
  const params = new URLSearchParams(location.search);
  const hash = location.hash || '';
  const explicitPlatform = (params.get('platform') || '').toLowerCase();

  function detectPlatform() {
    if (explicitPlatform === 'vk' || params.has('vk_app_id') || params.has('vk_user_id')) return 'vk';
    if (
      explicitPlatform === 'tg' ||
      explicitPlatform === 'telegram' ||
      hash.includes('tgWebAppData') ||
      params.has('tgWebAppStartParam') ||
      (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData)
    ) {
      return 'tg';
    }
    return 'demo';
  }

  function loadScript(src, timeoutMs = 4500) {
    return new Promise((resolve) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        resolve(ok);
      };
      const timer = setTimeout(() => finish(false), timeoutMs);
      s.onload = () => { clearTimeout(timer); finish(true); };
      s.onerror = () => { clearTimeout(timer); finish(false); };
      document.head.appendChild(s);
    });
  }

  function getLang(platform) {
    const q = (params.get('lang') || params.get('vk_language') || '').toLowerCase();
    if (q) return q.slice(0, 2);
    if (platform === 'tg') {
      const tgLang = window.Telegram?.WebApp?.initDataUnsafe?.user?.language_code;
      if (tgLang) return tgLang.slice(0, 2).toLowerCase();
    }
    return (navigator.language || 'ru').slice(0, 2).toLowerCase();
  }

  const STORAGE_KEY = 'mp_save_' + (location.pathname.replace(/[^a-z0-9]/gi, '_') || 'root');

  function readLocalSave() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; }
    catch { return {}; }
  }
  function writeLocalSave(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data || {})); }
    catch {}
  }

  async function initVK(lang, cfg) {
    await loadScript('https://unpkg.com/@vkontakte/vk-bridge/dist/browser.min.js');
    const bridge = window.vkBridge;
    const listeners = { game_api_pause: new Set(), game_api_resume: new Set() };

    if (bridge) {
      try { await bridge.send('VKWebAppInit'); } catch {}
      bridge.subscribe((e) => {
        const t = e?.detail?.type;
        if (t === 'VKWebAppViewHide') listeners.game_api_pause.forEach((fn) => fn());
        if (t === 'VKWebAppViewRestore') listeners.game_api_resume.forEach((fn) => fn());
      });
    }

    const vkCfg = cfg.vk || { enableInterstitial: true, enableRewarded: true, enableBanner: true, bannerLocation: 'bottom' };

    return {
      environment: { i18n: { lang } },
      features: {
        LoadingAPI: { ready: () => {} },
        GameplayAPI: { start: () => {}, stop: () => {} }
      },
      adv: {
        getBannerAdvStatus: async () => ({ stickyAdvIsShowing: false, reason: 'OK' }),
        showBannerAdv: () => {
          if (!bridge || !vkCfg.enableBanner) return;
          bridge.send('VKWebAppShowBannerAd', { banner_location: vkCfg.bannerLocation || 'bottom' }).catch(() => {});
        },
        hideBannerAdv: () => {
          if (!bridge) return;
          bridge.send('VKWebAppHideBannerAd').catch(() => {});
        },
        showFullscreenAdv: ({ callbacks } = {}) => {
          if (!bridge || !vkCfg.enableInterstitial) {
            callbacks?.onClose?.(false);
            return;
          }
          callbacks?.onOpen?.();
          bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
            .then((res) => callbacks?.onClose?.(Boolean(res && res.result)))
            .catch((err) => { callbacks?.onError?.(err); callbacks?.onClose?.(false); });
        },
        showRewardedVideo: ({ callbacks } = {}) => {
          if (!bridge || !vkCfg.enableRewarded) {
            callbacks?.onRewarded?.();
            callbacks?.onClose?.();
            return;
          }
          callbacks?.onOpen?.();
          bridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' })
            .then((res) => {
              if (res && res.result) callbacks?.onRewarded?.();
              callbacks?.onClose?.();
            })
            .catch((err) => {
              callbacks?.onError?.(err);
              callbacks?.onClose?.();
            });
        }
      },
      on: (ev, fn) => { if (listeners[ev]) listeners[ev].add(fn); },
      off: (ev, fn) => { if (listeners[ev]) listeners[ev].delete(fn); },
      getPlayer: async () => ({
        getData: async () => {
          if (bridge) {
            try {
              const r = await bridge.send('VKWebAppStorageGet', { keys: [STORAGE_KEY] });
              const raw = r?.keys?.[0]?.value;
              if (raw) return JSON.parse(raw);
            } catch {}
          }
          return readLocalSave();
        },
        setData: async (data) => {
          writeLocalSave(data);
          if (bridge) {
            try {
              await bridge.send('VKWebAppStorageSet', { key: STORAGE_KEY, value: JSON.stringify(data || {}) });
            } catch {}
          }
        }
      })
    };
  }

  async function initTelegram(lang, cfg) {
    await Promise.all([
      loadScript('https://telegram.org/js/telegram-web-app.js'),
      loadScript('https://sad.adsgram.ai/js/sad.min.js')
    ]);

    const tg = window.Telegram && window.Telegram.WebApp;
    const listeners = { game_api_pause: new Set(), game_api_resume: new Set() };

    if (tg) {
      try {
        tg.ready();
        tg.expand();
        tg.setHeaderColor?.('#0f1115');
        tg.setBackgroundColor?.('#0f1115');
        if (tg.BackButton) {
          tg.BackButton.show();
          tg.BackButton.onClick(() => {
            location.href = `../?platform=tg&lang=${lang}`;
          });
        }
      } catch {}
    }

    document.addEventListener('visibilitychange', () => {
      const set = document.hidden ? listeners.game_api_pause : listeners.game_api_resume;
      set.forEach((fn) => fn());
    });

    const tgCfg = cfg.telegram || {};
    const getAdController = (blockId) => {
      if (!blockId || !window.Adsgram || typeof window.Adsgram.init !== 'function') return null;
      try { return window.Adsgram.init({ blockId: String(blockId), debug: Boolean(tgCfg.debug) }); }
      catch { return null; }
    };

    const rewardedCtrl = getAdController(tgCfg.rewardedBlockId);
    const interstitialCtrl = getAdController(tgCfg.interstitialBlockId);

    return {
      environment: { i18n: { lang } },
      features: {
        LoadingAPI: { ready: () => {} },
        GameplayAPI: { start: () => {}, stop: () => {} }
      },
      adv: {
        getBannerAdvStatus: async () => ({ stickyAdvIsShowing: false, reason: 'ADV_IS_NOT_CONNECTED' }),
        showBannerAdv: () => {},
        hideBannerAdv: () => {},
        showFullscreenAdv: ({ callbacks } = {}) => {
          if (!interstitialCtrl) {
            callbacks?.onClose?.(false);
            return;
          }
          callbacks?.onOpen?.();
          interstitialCtrl.show()
            .then(() => callbacks?.onClose?.(true))
            .catch((err) => { callbacks?.onError?.(err); callbacks?.onClose?.(false); });
        },
        showRewardedVideo: ({ callbacks } = {}) => {
          if (!rewardedCtrl) {
            callbacks?.onRewarded?.();
            callbacks?.onClose?.();
            return;
          }
          callbacks?.onOpen?.();
          rewardedCtrl.show()
            .then(() => { callbacks?.onRewarded?.(); callbacks?.onClose?.(); })
            .catch((err) => { callbacks?.onError?.(err); callbacks?.onClose?.(); });
        }
      },
      on: (ev, fn) => { if (listeners[ev]) listeners[ev].add(fn); },
      off: (ev, fn) => { if (listeners[ev]) listeners[ev].delete(fn); },
      getPlayer: async () => ({
        getData: async () => readLocalSave(),
        setData: async (data) => { writeLocalSave(data); }
      })
    };
  }

  function initDemo(lang) {
    return {
      environment: { i18n: { lang } },
      features: { LoadingAPI: { ready: () => {} }, GameplayAPI: { start: () => {}, stop: () => {} } },
      adv: {
        getBannerAdvStatus: async () => ({ stickyAdvIsShowing: false, reason: 'ADV_IS_NOT_CONNECTED' }),
        showBannerAdv: () => {},
        hideBannerAdv: () => {},
        showFullscreenAdv: ({ callbacks } = {}) => { callbacks?.onClose?.(true); },
        showRewardedVideo: ({ callbacks } = {}) => { callbacks?.onRewarded?.(); callbacks?.onClose?.(); }
      },
      on: () => {},
      off: () => {},
      getPlayer: async () => ({
        getData: async () => readLocalSave(),
        setData: async (data) => { writeLocalSave(data); }
      })
    };
  }

  window.YaGames = {
    init: async () => {
      const platform = detectPlatform();
      // Load optional central config from parent/current dir
      const cfgPath = location.pathname.endsWith('/index.html') || /\/(neon_survivors|neon_merge|parcel_inspector|pocket_alchemy|circuit_pulse|neon_clicker)\//.test(location.pathname)
        ? '../ads_config.js'
        : './ads_config.js';
      if (!window.PORTFOLIO_ADS_CONFIG) {
        await loadScript(cfgPath, 2000);
      }
      const cfg = window.PORTFOLIO_ADS_CONFIG || {};
      const lang = getLang(platform);
      window.__PORTFOLIO_PLATFORM__ = platform;

      if (platform === 'vk') return initVK(lang, cfg);
      if (platform === 'tg') return initTelegram(lang, cfg);
      return initDemo(lang);
    }
  };
})();
