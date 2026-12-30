/* Central ad unit configuration for multi-platform builds */
window.PORTFOLIO_ADS_CONFIG = {
  telegram: {
    // Вставьте сюда Block ID из кабинета https://partner.adsgram.ai после регистрации бота
    rewardedBlockId: '',
    interstitialBlockId: '',
    // debug: true включает тестовые баннеры Adsgram (только при заполненном blockId)
    debug: false
  },
  vk: {
    enableInterstitial: true,
    enableRewarded: true,
    enableBanner: true,
    bannerLocation: 'bottom'
  }
};
