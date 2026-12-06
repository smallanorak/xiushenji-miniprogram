const store = require('../../utils/store');
const core = require('../../utils/core');
const theme = require('../../utils/theme');
const { RESOURCE_META, THEMES } = require('../../utils/constants');

function budgetOptionsFromStore() {
  return store.loadBudgets().map(b => {
    const meta = RESOURCE_META[b.resourceType];
    return {
      resourceType: b.resourceType,
      name: meta.name,
      icon: meta.icon,
      color: meta.color,
      unit: meta.unit,
      enabled: b.enabled,
      limitText: String(b.limit),
      period: b.period,
      periodIndex: b.period === 'week' ? 0 : 1,
      periodLabel: b.period === 'week' ? '每周' : '每月'
    };
  });
}

Page({
  data: {
    theme: 'default',
    themeKey: 'system',
    themeName: '跟随系统',
    themeOptions: [],
    showThemeSheet: false,
    showBudgetSheet: false,
    budgetOptions: [],
    periodOptions: ['每周', '每月'],
    totalRecords: 0,
    continuous: 0,
    unlockedCount: 0,
    level: 1,
    levelTitle: '修身初学',
    baziSummary: '四柱 · 五行 · 日主参考'
  },

  onLoad() {
    this.applyTheme();
    this.refresh();
  },

  onShow() {
    this.applyTheme();
    this.refresh();
  },

  onPullDownRefresh() {
    this.refresh();
    wx.stopPullDownRefresh();
  },

  applyTheme() {
    const key = store.loadTheme();
    const resolved = theme.resolveTheme(key);
    theme.applyToPage(this, key);
    const baseName = THEMES[key] ? THEMES[key].name : '跟随系统';
    this.setData({
      themeKey: key,
      themeName: key === 'system' ? '跟随系统 · ' + THEMES[resolved].name : baseName,
      themeOptions: theme.themeOptions(key)
    });
  },

  refresh() {
    const records = store.loadRecords();
    const progress = store.loadProgress();
    const achievements = core.buildAchievements(records, progress);
    const baziProfile = store.loadBaziProfile();
    this.setData({
      totalRecords: records.length,
      continuous: core.getContinuousDays(records, new Date()),
      unlockedCount: achievements.filter(a => a.unlocked).length,
      level: core.levelOf(progress.totalPoints),
      levelTitle: core.levelTitleOf(progress.totalPoints),
      budgetOptions: budgetOptionsFromStore(),
      baziSummary: baziProfile ? `${baziProfile.cityName || '出生地'} · 已录入` : '四柱 · 五行 · 日主参考'
    });
  },

  openThemeSheet() {
    this.setData({
      showThemeSheet: true,
      themeOptions: theme.themeOptions(this.data.themeKey)
    });
  },

  closeThemeSheet() {
    this.setData({ showThemeSheet: false });
  },

  onSelectTheme(e) {
    const key = e.currentTarget.dataset.key;
    if (!THEMES[key]) return;
    if (!store.saveTheme(key)) {
      wx.showToast({ title: '主题保存失败', icon: 'none' });
      return;
    }
    this.setData({ showThemeSheet: false });
    const app = getApp();
    if (app && app.setAppTheme) app.setAppTheme(key);
    this.applyTheme();
    this.refresh();
    wx.showToast({ title: '已切换主题', icon: 'none' });
  },

  openBudgetSheet() {
    this.setData({
      showBudgetSheet: true,
      budgetOptions: budgetOptionsFromStore()
    });
  },

  closeBudgetSheet() {
    this.setData({ showBudgetSheet: false });
  },

  onBudgetToggle(e) {
    this.updateBudget(e.currentTarget.dataset.key, { enabled: !!e.detail.value });
  },

  onBudgetLimit(e) {
    this.updateBudget(e.currentTarget.dataset.key, { limitText: e.detail.value });
  },

  onBudgetPeriod(e) {
    const index = Number(e.detail.value) === 0 ? 0 : 1;
    this.updateBudget(e.currentTarget.dataset.key, {
      periodIndex: index,
      period: index === 0 ? 'week' : 'month',
      periodLabel: index === 0 ? '每周' : '每月'
    });
  },

  updateBudget(resourceType, patch) {
    const list = this.data.budgetOptions.map(item => {
      if (item.resourceType !== resourceType) return item;
      return Object.assign({}, item, patch);
    });
    this.setData({ budgetOptions: list });
  },

  saveBudgets() {
    const list = [];
    for (let i = 0; i < this.data.budgetOptions.length; i++) {
      const item = this.data.budgetOptions[i];
      const limit = Number(item.limitText);
      if (item.enabled && (!isFinite(limit) || limit <= 0)) {
        wx.showToast({ title: '上限需大于 0', icon: 'none' });
        return;
      }
      list.push({
        resourceType: item.resourceType,
        limit: isFinite(limit) && limit > 0 ? Math.round(limit * 100) / 100 : 0,
        unit: item.unit,
        enabled: item.enabled,
        period: item.period
      });
    }
    if (!store.saveBudgets(list)) {
      wx.showToast({ title: '保存失败', icon: 'none' });
      return;
    }
    this.setData({ showBudgetSheet: false });
    this.refresh();
    wx.showToast({ title: '额度已保存', icon: 'success' });
  },

  exportData() {
    const payload = store.exportPayload(this.data.themeKey);
    wx.setClipboardData({
      data: payload,
      success: () => wx.showToast({ title: '备份已复制', icon: 'none' }),
      fail: () => wx.showToast({ title: '复制失败', icon: 'none' })
    });
  },

  goAchievements() {
    wx.navigateTo({ url: '/pages/achievements/index' });
  },

  goBazi() {
    wx.navigateTo({ url: '/pages/bazi/index' });
  }
});