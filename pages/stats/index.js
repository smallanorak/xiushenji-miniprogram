const store = require('../../utils/store');
const core = require('../../utils/core');
const theme = require('../../utils/theme');
const { RESOURCE_META, RESOURCE_KEYS, ACHIEVEMENTS } = require('../../utils/constants');

function shortDate(key) {
  const parts = String(key || '').split('-');
  if (parts.length < 3) return key;
  return Number(parts[1]) + '.' + Number(parts[2]);
}

Page({
  data: {
    theme: 'default',
    themeKey: 'system',
    metrics: [],
    weekly: [],
    weekRange: '',
    monthly: [],
    monthLabel: '',
    analysis: []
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
    theme.applyToPage(this, store.loadTheme());
  },

  refresh() {
    const records = store.loadRecords();
    const progress = store.loadProgress();
    const now = new Date();
    const continuous = core.getContinuousDays(records, now);
    const totalDays = new Set(records.map(r => core.dateKeyOf(r.time))).size;
    const achievements = core.buildAchievements(records, progress, now);
    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const weekly = core.weekDays(records, now);
    const month = core.monthKeyOf(now);
    const summary = core.monthlySummary(records, month);
    const budgets = core.buildBudgets(records, store.loadBudgets(), now);

    const monthly = RESOURCE_KEYS.map(key => {
      const meta = RESOURCE_META[key];
      const row = summary[key] || { expense: 0, income: 0, net: 0 };
      const net = Number(row.net) || 0;
      return {
        key: key,
        name: meta.name,
        icon: meta.icon,
        color: meta.color,
        unit: meta.unit,
        expenseText: core.formatQty(row.expense),
        incomeText: core.formatQty(row.income),
        netText: core.formatQty(Math.abs(net)),
        sign: net > 0 ? '+' : net < 0 ? '−' : '',
        cls: net > 0 ? 'income' : net < 0 ? 'expense' : ''
      };
    });

    this.setData({
      metrics: [
        { value: String(records.length), label: '累计笔数' },
        { value: String(continuous), label: '连续天数' },
        { value: String(totalDays), label: '记录天数' },
        { value: String(unlockedCount) + '/' + ACHIEVEMENTS.length, label: '已解锁成就' }
      ],
      weekly: weekly,
      weekRange: shortDate(weekly[0].key) + ' — ' + shortDate(weekly[6].key),
      monthly: monthly,
      monthLabel: core.monthLabel(month),
      analysis: core.buildAnalysis(records, budgets, now)
    });
  },

  goHome() {
    wx.switchTab({ url: '/pages/home/index' });
  },

  goAchievements() {
    wx.navigateTo({ url: '/pages/achievements/index' });
  }
});