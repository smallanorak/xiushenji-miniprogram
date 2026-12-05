const store = require('../../utils/store');
const core = require('../../utils/core');
const theme = require('../../utils/theme');
const { RESOURCE_META, RESOURCE_KEYS, CATEGORIES } = require('../../utils/constants');

Page({
  data: {
    theme: 'default',
    themeKey: 'system',
    tabs: RESOURCE_KEYS.map(key => ({ key: key, name: RESOURCE_META[key].name })),
    currentTab: 'money',
    currentMeta: RESOURCE_META.money,
    recordType: 'expense',
    categories: CATEGORIES.money.expense,
    selectedName: '',
    amount: '',
    date: '',
    time: '',
    location: ''
  },

  onLoad(options) {
    this.recordId = Number(options && options.id);
    this.applyTheme();
    this.loadRecord();
  },

  onShow() {
    this.applyTheme();
  },

  applyTheme() {
    theme.applyToPage(this, store.loadTheme());
  },

  loadRecord() {
    const record = store.loadRecords().filter(r => r.id === this.recordId)[0];
    if (!record) {
      wx.showToast({ title: '记录不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 600);
      return;
    }
    this.original = record;
    this.setData({
      currentTab: record.resourceType,
      currentMeta: RESOURCE_META[record.resourceType],
      recordType: record.type,
      categories: CATEGORIES[record.resourceType][record.type],
      selectedName: record.category,
      amount: core.formatQty(record.amount),
      date: core.dateKeyOf(record.time),
      time: core.formatTimeLabel(record.time),
      location: record.location || ''
    });
  },

  onResource(e) {
    const key = e.currentTarget.dataset.key;
    if (!RESOURCE_META[key] || key === this.data.currentTab) return;
    this.setData({
      currentTab: key,
      currentMeta: RESOURCE_META[key],
      categories: CATEGORIES[key][this.data.recordType],
      selectedName: ''
    });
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

  onSave() {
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
    const meta = RESOURCE_META[this.data.currentTab];
    const records = store.loadRecords();
    const index = records.map(r => r.id).indexOf(this.recordId);
    if (index === -1) {
      wx.showToast({ title: '记录不存在', icon: 'none' });
      return;
    }
    records[index] = Object.assign({}, records[index], {
      resourceType: this.data.currentTab,
      type: this.data.recordType,
      category: category.name,
      icon: category.icon,
      color: category.color,
      amount: amount,
      unit: meta.unit,
      location: String(this.data.location || '').trim().slice(0, 30),
      time: core.combineDateTime(this.data.date, this.data.time)
    });
    if (!store.saveRecords(records)) {
      wx.showToast({ title: '保存失败', icon: 'none' });
      return;
    }

    const progress = store.loadProgress();
    const base = core.buildAchievements(records, progress);
    const result = core.detectAchievements(base, records);
    if (result.gainedPoints > 0) {
      store.saveProgress({
        unlockedIds: Array.from(new Set(progress.unlockedIds.concat(result.unlocked.map(item => item.ach.id)))),
        totalPoints: progress.totalPoints + result.gainedPoints
      });
    }

    wx.showToast({ title: '已保存', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 500);
  },

  onDelete() {
    wx.showModal({
      title: '删除记录',
      content: '删除后成就积分不回退，但进度会重新计算。',
      confirmText: '删除',
      confirmColor: '#B0524A',
      success: res => {
        if (!res.confirm) return;
        const records = store.loadRecords().filter(r => r.id !== this.recordId);
        if (!store.saveRecords(records)) {
          wx.showToast({ title: '删除失败', icon: 'none' });
          return;
        }
        wx.showToast({ title: '已删除', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 500);
      }
    });
  }
});