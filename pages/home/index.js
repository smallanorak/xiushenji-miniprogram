const store = require('../../utils/store');
const core = require('../../utils/core');
const fortuneCore = require('../../utils/fortune');
const theme = require('../../utils/theme');
const { RESOURCE_META, CATEGORIES } = require('../../utils/constants');

const WEEK_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

Page({
  data: {
    theme: 'default',
    themeKey: 'system',
    todayLabel: '',
    level: 1,
    levelTitle: '修身初学',
    levelPct: 0,
    totalPoints: 0,
    summary: [],
    fortune: null,
    currentTab: 'money',
    currentMeta: RESOURCE_META.money,
    recordType: 'expense',
    categories: CATEGORIES.money.expense,
    selectedName: '',
    amount: '',
    date: '',
    time: '',
    location: '',
    budgets: [],
    recent: []
  },

  onLoad() {
    const now = new Date();
    this.setData({
      date: core.todayKey(now),
      time: core.nowTime(now)
    });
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
    const tab = RESOURCE_META[this.data.currentTab] ? this.data.currentTab : 'money';
    const type = this.data.recordType === 'income' ? 'income' : 'expense';
    const now = new Date();
    const summary = core.buildSummary(records);
    const builtBudgets = core.buildBudgets(records, store.loadBudgets(), now);
    const budgets = builtBudgets
      .filter(b => b.enabled)
      .map(b => Object.assign({}, b, {
        pctWidth: Math.min(100, Math.max(0, b.pct)),
        usedText: core.formatQty(b.used),
        limitText: core.formatQty(b.limit),
        remainText: b.remain >= 0
          ? '剩余 ' + core.formatQty(b.remain) + ' ' + b.unit
          : '超出 ' + core.formatQty(-b.remain) + ' ' + b.unit
      }));
    const fortune = fortuneCore.buildDailyFortune({
      date: now,
      records,
      budgets: builtBudgets,
      owner: 'guest',
      resourceMeta: RESOURCE_META
    });
    const recent = core.sortRecords(records)
      .filter(r => r.resourceType === tab)
      .slice(0, 5)
      .map(r => Object.assign({}, r, {
        timeLabel: core.formatDateLabel(r.time, now) + ' ' + core.formatTimeLabel(r.time),
        amountText: core.formatAmount(r.amount, r.resourceType)
      }));

    this.setData({
      todayLabel: (now.getMonth() + 1) + '月' + now.getDate() + '日 ' + WEEK_LABELS[now.getDay()],
      level: core.levelOf(progress.totalPoints),
      levelTitle: core.levelTitleOf(progress.totalPoints),
      levelPct: core.levelProgressOf(progress.totalPoints),
      totalPoints: progress.totalPoints,
      summary: summary,
      fortune: fortune,
      currentTab: tab,
      currentMeta: RESOURCE_META[tab],
      categories: CATEGORIES[tab][type],
      budgets: budgets,
      recent: recent
    });
  },

  onSelectResource(e) {
    const key = e.currentTarget.dataset.key;
    if (!RESOURCE_META[key] || key === this.data.currentTab) return;
    this.setData({
      currentTab: key,
      currentMeta: RESOURCE_META[key],
      categories: CATEGORIES[key][this.data.recordType],
      selectedName: ''
    }, () => this.refresh());
  },

  onType(e) {
    const type = e.currentTarget.dataset.type === 'income' ? 'income' : 'expense';
    if (type === this.data.recordType) return;
    this.setData({
      recordType: type,
      categories: CATEGORIES[this.data.currentTab][type],
      selectedName: ''
    });
  },

  onCategory(e) {
    this.setData({ selectedName: e.currentTarget.dataset.name });
  },

  onAmount(e) {
    this.setData({ amount: e.detail.value });
  },

  onDate(e) {
    this.setData({ date: e.detail.value });
  },

  onTime(e) {
    this.setData({ time: e.detail.value });
  },

  onLocation(e) {
    this.setData({ location: e.detail.value });
  },

  onSubmit() {
    const meta = RESOURCE_META[this.data.currentTab];
    const category = this.data.categories.filter(c => c.name === this.data.selectedName)[0];
    if (!category) {
      wx.showToast({ title: '先选一个分类', icon: 'none' });
      return;
    }
    const amount = core.parseAmount(this.data.amount);
    if (!amount) {
      wx.showToast({ title: '数量需大于 0', icon: 'none' });
      return;
    }
    const records = store.loadRecords();
    const record = {
      id: store.nextId(records),
      resourceType: this.data.currentTab,
      type: this.data.recordType === 'income' ? 'income' : 'expense',
      category: category.name,
      icon: category.icon,
      color: category.color,
      amount: amount,
      unit: meta.unit,
      location: String(this.data.location || '').trim().slice(0, 30),
      time: core.combineDateTime(this.data.date, this.data.time)
    };
    records.push(record);
    const saved = store.saveRecords(records);
    if (!saved) {
      wx.showToast({ title: '保存失败，请重试', icon: 'none' });
      return;
    }

    const progress = store.loadProgress();
    const base = core.buildAchievements(records, progress);
    const result = core.detectAchievements(base, records);
    let unlockedNames = [];
    if (result.gainedPoints > 0) {
      unlockedNames = result.unlocked.map(item => item.ach.name);
      const unlockedIds = progress.unlockedIds.concat(result.unlocked.map(item => item.ach.id));
      store.saveProgress({
        unlockedIds: Array.from(new Set(unlockedIds)),
        totalPoints: progress.totalPoints + result.gainedPoints
      });
    }

    const now = new Date();
    this.setData({
      amount: '',
      location: '',
      selectedName: '',
      date: core.todayKey(now),
      time: core.nowTime(now)
    }, () => this.refresh());

    if (unlockedNames.length) {
      wx.showToast({ title: '解锁：' + unlockedNames.join('、'), icon: 'none' });
    } else {
      wx.showToast({ title: '已记下', icon: 'success' });
    }
  },

  onRecordTap() {
    wx.switchTab({ url: '/pages/ledger/index' });
  },

  goLedger() {
    wx.switchTab({ url: '/pages/ledger/index' });
  },

  goProfile() {
    wx.switchTab({ url: '/pages/profile/index' });
  },

  goBazi() {
    wx.navigateTo({ url: '/pages/bazi/index' });
  },

  onShareAppMessage() {
    return {
      title: '修身记 · 四资源统一账本',
      path: '/pages/home/index'
    };
  }
});