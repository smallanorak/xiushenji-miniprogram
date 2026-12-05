const store = require('../../utils/store');
const core = require('../../utils/core');
const theme = require('../../utils/theme');

Page({
  data: {
    theme: 'default',
    themeKey: 'system',
    items: [],
    unlockedCount: 0,
    totalPoints: 0,
    level: 1,
    levelTitle: '修身初学',
    levelPct: 0
  },

  onLoad() {
    this.applyTheme();
    this.refresh();
  },

  onShow() {
    this.applyTheme();
    this.refresh();
  },

  applyTheme() {
    theme.applyToPage(this, store.loadTheme());
  },

  refresh() {
    const records = store.loadRecords();
    const progress = store.loadProgress();
    const items = core.buildAchievements(records, progress);
    this.setData({
      items: items,
      unlockedCount: items.filter(a => a.unlocked).length,
      totalPoints: progress.totalPoints,
      level: core.levelOf(progress.totalPoints),
      levelTitle: core.levelTitleOf(progress.totalPoints),
      levelPct: core.levelProgressOf(progress.totalPoints)
    });
  }
});