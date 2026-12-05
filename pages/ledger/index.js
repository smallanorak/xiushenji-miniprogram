const store = require('../../utils/store');
const core = require('../../utils/core');
const theme = require('../../utils/theme');
const { RESOURCE_META, RESOURCE_KEYS } = require('../../utils/constants');

Page({
  data: {
    theme: 'default',
    themeKey: 'system',
    tabs: RESOURCE_KEYS.map(key => ({ key: key, name: RESOURCE_META[key].name })),
    currentTab: 'money',
    month: '',
    monthLabel: '',
    search: '',
    sections: [],
    count: 0
  },

  onLoad() {
    const now = new Date();
    this.setData({
      month: core.monthKeyOf(now),
      monthLabel: core.monthLabel(core.monthKeyOf(now))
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
    const tab = RESOURCE_META[this.data.currentTab] ? this.data.currentTab : 'money';
    const meta = RESOURCE_META[tab];
    const month = this.data.month || core.monthKeyOf(new Date());
    const keyword = String(this.data.search || '').trim();
    const now = new Date();
    const list = core.sortRecords(records.filter(r => {
      if (r.resourceType !== tab) return false;
      if (core.monthKeyOf(r.time) !== month) return false;
      if (!keyword) return true;
      return String(r.category || '').indexOf(keyword) !== -1 || String(r.location || '').indexOf(keyword) !== -1;
    }));

    const groups = [];
    const index = {};
    list.forEach(r => {
      const key = core.dateKeyOf(r.time);
      if (!index[key]) {
        index[key] = { key: key, label: core.formatDateLabel(r.time, now), records: [] };
        groups.push(index[key]);
      }
      index[key].records.push(r);
    });

    const sections = groups.map(group => {
      const net = core.netOf(group.records, tab);
      return {
        key: group.key,
        label: group.label,
        totalText: group.records.length + ' 笔 · ' + net.sign + core.formatQty(net.abs) + ' ' + meta.unit,
        items: group.records.map(r => Object.assign({}, r, {
          timeLabel: core.formatTimeLabel(r.time),
          amountText: core.formatAmount(r.amount, r.resourceType)
        }))
      };
    });

    this.setData({
      currentTab: tab,
      month: month,
      monthLabel: core.monthLabel(month),
      sections: sections,
      count: list.length
    });
  },

  onTab(e) {
    const key = e.currentTarget.dataset.key;
    if (!RESOURCE_META[key] || key === this.data.currentTab) return;
    this.setData({ currentTab: key }, () => this.refresh());
  },

  onMonth(e) {
    const month = e.detail.value;
    this.setData({ month: month, monthLabel: core.monthLabel(month) }, () => this.refresh());
  },

  onSearch(e) {
    this.setData({ search: e.detail.value }, () => this.refresh());
  },

  onRecordTap(e) {
    const id = Number(e.currentTarget.dataset.id);
    if (!id) return;
    wx.showActionSheet({
      itemList: ['编辑这条记录', '删除这条记录'],
      success: res => {
        if (res.tapIndex === 0) {
          wx.navigateTo({ url: '/pages/record-edit/index?id=' + id });
        } else if (res.tapIndex === 1) {
          this.confirmDelete(id);
        }
      }
    });
  },

  confirmDelete(id) {
    wx.showModal({
      title: '删除记录',
      content: '删除后成就积分不回退，但进度会重新计算。',
      confirmText: '删除',
      confirmColor: '#B0524A',
      success: res => {
        if (!res.confirm) return;
        const records = store.loadRecords().filter(r => r.id !== id);
        if (!store.saveRecords(records)) {
          wx.showToast({ title: '删除失败', icon: 'none' });
          return;
        }
        wx.showToast({ title: '已删除', icon: 'success' });
        this.refresh();
      }
    });
  },

  goHome() {
    wx.switchTab({ url: '/pages/home/index' });
  }
});