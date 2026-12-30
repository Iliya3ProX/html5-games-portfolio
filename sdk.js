/* Demo SDK stub for publisher review (RU/EN via ?lang=en) */
window.YaGames = {
  init: async () => {
    const qLang = new URLSearchParams(location.search).get('lang');
    const lang = qLang || (navigator.language || 'ru').slice(0, 2);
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
      getPlayer: async () => ({ getData: async () => ({}), setData: async () => {} })
    };
  }
};
