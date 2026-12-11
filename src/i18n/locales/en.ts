export default {
  // App title
  appTitle: 'EVADE',

  // Common
  common: {
    back: 'Back',
    play: 'Play',
    retry: 'Retry',
    menu: 'Menu',
    cancel: 'Cancel',
    clear: 'Clear',
  },

  // Main Menu
  mainMenu: {
    highScores: 'Scores',
    howToPlay: 'How to',
    settings: 'Settings',
    shop: 'Shop',
  },

  // Play Screen
  play: {
    touchToStart: 'TOUCH TO START',
    gameOver: 'GAME OVER',
  },

  // Continue Modal
  continue: {
    title: 'Continue?',
    watchAd: 'Watch Ad to Continue',
    decline: 'No Thanks',
  },

  // Settings Screen
  settings: {
    title: 'Settings',
    audio: 'Audio',
    backgroundMusic: 'Background Music',
    soundEffects: 'Sound Effects',
    vibration: 'Vibration',
    controls: 'Controls',
    handedness: 'Handedness',
    left: 'Left',
    right: 'Right',
    handednessHelp: "Enemies won't spawn where your palm blocks the screen",
    purchases: 'Purchases',
    removeAds: 'Remove Ads',
    adsRemoved: 'Ads Removed',
    restorePurchases: 'Restore Purchases',
    replayTutorial: 'Replay Tutorial',
    adPrivacy: 'Ad Privacy Choices',
    debug: 'Debug',
    version: 'EVADE v{{version}}',
    debugUnlockedTitle: 'Debug Mode Unlocked',
    debugUnlockedMessage: 'The Debug menu is now available in Settings.',
    resetAll: 'Reset All',
    resetConfirmTitle: 'Reset All Data',
    resetConfirmMessage:
      'This will reset all settings, high scores, cosmetics, and diamonds to their default values. Purchases will not be affected. This cannot be undone.',
  },

  // High Scores Screen
  highScores: {
    title: 'High Scores',
    clearAllScores: 'Clear All Scores',
    clearConfirmTitle: 'Clear All Scores',
    clearConfirmMessage: 'Are you sure you want to delete all high scores? This cannot be undone.',
    noScoresYet: 'No scores yet!',
    playToSetScore: 'Play a game to set your first high score.',
    rank: '#',
    score: 'Score',
    date: 'Date',
  },

  // Instructions Screen
  instructions: {
    title: 'HOW TO PLAY',
    goal: 'GOAL',
    goalText: 'Survive as long as possible by evading enemies.',
    controlsTitle: 'CONTROLS',
    controlsText:
      'Touch and drag to move your player (green dot). Keep your finger on the screen - lifting it ends the game!',
    enemies: 'ENEMIES',
    shapeShowsSpeed: 'Shape shows speed:',
    slow: 'Slow',
    medium: 'Medium',
    fast: 'Fast',
    colorShowsLifetime: 'Colors warm as shapes age. Dodge until they leave the screen:',
    new: 'New',
    half: 'Older',
    fading: 'Oldest',
    boosters: 'BOOSTERS',
    boostersText: 'Green octagons appear periodically. Collect them for power-ups:',
    bonusPoints: '+10 bonus points',
    shield: 'Shield - survive one hit',
    multiplier: '3x points for 5 seconds',
    debuffs: 'DEBUFFS',
    debuffsText: 'Red octagons appear after 30 seconds. Avoid them or suffer penalties:',
    enlarge: 'Enlarge - bigger hitbox for 3 seconds',
    tips: 'TIPS',
    tip1: 'Stay near the center for more escape routes',
    tip2: 'Yellow enemies are about to disappear',
    tip3: 'Prioritize shield boosters when surrounded',
    tip4: 'Faster enemies give more points',
    startPlaying: 'START PLAYING',
    gotIt: 'GOT IT',
  },

  // Shop Screen
  shop: {
    title: 'Shop',
    equipped: 'Equipped',
    owned: 'Owned',
    free: 'Free',
    buy: 'Buy',
    insufficientShards: 'Not Enough Diamonds',
    needMoreShards: 'You need {{amount}} more diamonds.',
    confirmPurchase: 'Confirm Purchase',
    purchaseMessage: 'Buy {{name}} for {{price}} diamonds?',
    earnShards: 'Earn Diamonds',
    watchAd: 'Watch Ad (+10 💎)',
    adsRemaining: '{{count}} ads remaining today',
    noAdsLeft: 'Come back tomorrow for more!',
    buyShards: 'Buy Diamonds',
    adFailed: 'Ad not available. Please try again later.',
  },

  // Intro Tutorial Screen
  tutorial: {
    skip: 'Skip',
    next: 'Next',
    done: 'Start',
    stepCounter: '{{current}} / {{total}}',
    steps: {
      moveTitle: 'HOLD & DRAG',
      moveBody:
        'Touch and drag anywhere to move. Keep your finger on the screen — lifting it ends the run.',
      dodgeTitle: 'DODGE THE SHAPES',
      dodgeBody:
        'Shapes fly in and leave off the screen edges. Circle is slow, diamond is medium, triangle is fast.',
      itemsTitle: 'BOOSTERS VS DEBUFFS',
      itemsBody:
        'Collect green boosters for bonus points, shields, and 3x score. Avoid red debuffs — they enlarge you.',
      collectLabel: 'COLLECT',
      avoidLabel: 'AVOID',
      diamondsTitle: 'EARN DIAMONDS 💎',
      diamondsBody:
        'Earn diamonds 💎 on every run and spend them in the Shop on colors, shapes, trails, and themes.',
    },
  },

  // Debug Screen
  debug: {
    title: 'Debug',
    flagsSection: 'Feature Flags',
    actionsSection: 'Actions',
    analyticsSection: 'Analytics Log',
    resetFlags: 'Reset Flags',
    resetTutorial: 'Reset Tutorial',
    resetTutorialDone: 'Tutorial reset. It will show on next launch.',
    addDiamonds: '+1000 Diamonds 💎',
    addDiamondsDone: 'Added 1000 diamonds 💎. Balance: {{balance}}',
    refresh: 'Refresh',
    noEvents: 'No analytics events recorded yet.',
    analyticsUnavailable: 'Analytics debug log is not available in this build.',
    decrease: 'Decrease {{label}}',
    increase: 'Increase {{label}}',
    flags: {
      debugMode: 'Debug Mode',
      godMode: 'God Mode',
      showHitboxes: 'Show Hitboxes',
      analyticsConsole: 'Analytics Console',
      adsEnabled: 'Ads Enabled',
      enemySpeedMultiplier: 'Enemy Speed',
      startAtSeconds: 'Start At (sec)',
    },
  },
};
