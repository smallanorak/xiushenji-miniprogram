const store = require('../../utils/store');
const bazi = require('../../utils/bazi');
const theme = require('../../utils/theme');

function pad2(value) {
  return String(value).padStart(2, '0');
}

function todayText() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

function dateTextOf(profile) {
  if (!profile) return '';
  return `${profile.year}-${pad2(profile.month)}-${pad2(profile.day)}`;
}

function timeTextOf(profile) {
  if (!profile) return '12:00';
  return `${pad2(profile.hour)}:${pad2(profile.minute)}`;
}

function cityIndexOf(name) {
  const index = bazi.BAZI_CITIES.findIndex(city => city.name === name);
  return index >= 0 ? index : 0;
}

function buildViewModel(result, profile) {
  const order = ['year', 'month', 'day', 'hour'];
  const maxCount = Math.max.apply(null, [1].concat(result.fiveElements.map(item => item.count)));
  return {
    title: order.map(key => result.pillars[key].ganzhi).join(' · '),
    cityName: profile.cityName || '按经度',
    birthText: `${profile.year}-${pad2(profile.month)}-${pad2(profile.day)} ${pad2(profile.hour)}:${pad2(profile.minute)} 北京时间`,
    solarText: result.solar.text,
    dstText: result.solar.dstMinutes ? ' · 已扣除夏令时 1 小时' : '',
    pillars: order.map(key => {
      const pillar = result.pillars[key];
      const stemMeta = bazi.ELEMENT_META[pillar.stemElement];
      const branchMeta = bazi.ELEMENT_META[pillar.branchElement];
      return {
        key,
        label: pillar.label,
        stem: pillar.stem,
        branch: pillar.branch,
        stemColor: stemMeta.color,
        branchColor: branchMeta.color,
        elementText: `${stemMeta.name} · ${branchMeta.name}`,
        hiddenText: `藏 ${pillar.hidden.join('') || '—'}`
      };
    }),
    fiveElements: result.fiveElements.map(item => ({
      name: item.name,
      count: item.count,
      color: item.color,
      width: Math.round(item.count / maxCount * 100)
    })),
    missingText: result.missingElements.length
      ? `明字未见：${result.missingElements.join('、')}`
      : '五行明字齐全',
    dayMasterText: `日主：${result.dayMaster.stem}${result.dayMaster.elementName} · ${result.dayMaster.strength.label}`,
    monthMetaText: `月令 ${result.pillars.month.branch}月`,
    strengthNote: `${result.dayMaster.strength.note}；月令 ${result.monthJie} 后，${result.pillars.month.branch}月。强弱只看明字与月令权重，不等同于专业命理判断。`,
    todayText: `今日干支：${result.today.year}年 ${result.today.month}月 ${result.today.day}日（历法对照，不作吉凶判断）`,
    disclaimer: result.disclaimer
  };
}

Page({
  data: {
    theme: 'default',
    maxDate: '',
    editing: true,
    saved: false,
    dateText: '',
    timeText: '12:00',
    cityNames: bazi.BAZI_CITIES.map(city => city.name),
    cityIndex: 0,
    cityName: '北京',
    longitudeText: '116.4074',
    hintOpen: false,
    result: null
  },

  onLoad() {
    this.setData({ maxDate: todayText() });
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
    const profile = store.loadBaziProfile();
    if (!profile) {
      this.setData({ saved: false, editing: true, result: null });
      return;
    }
    const cityIndex = cityIndexOf(profile.cityName);
    this.setData({
      saved: true,
      editing: false,
      dateText: dateTextOf(profile),
      timeText: timeTextOf(profile),
      cityIndex,
      cityName: profile.cityName || bazi.BAZI_CITIES[cityIndex].name,
      longitudeText: String(profile.longitude),
      result: buildViewModel(bazi.buildBazi(profile), profile)
    });
  },

  onDateChange(e) {
    this.setData({ dateText: e.detail.value });
  },

  onTimeChange(e) {
    this.setData({ timeText: e.detail.value });
  },

  onCityChange(e) {
    const index = Number(e.detail.value) || 0;
    const city = bazi.BAZI_CITIES[index] || bazi.BAZI_CITIES[0];
    this.setData({
      cityIndex: index,
      cityName: city.name,
      longitudeText: String(city.longitude)
    });
  },

  onLongitudeInput(e) {
    this.setData({ longitudeText: e.detail.value });
  },

  save() {
    if (!this.data.dateText) {
      wx.showToast({ title: '请选择出生日期', icon: 'none' });
      return;
    }
    const dateParts = this.data.dateText.split('-').map(Number);
    const timeParts = this.data.timeText.split(':').map(Number);
    const longitude = Number(this.data.longitudeText);
    if (!dateParts.every(isFinite) || !timeParts.every(isFinite)) {
      wx.showToast({ title: '日期或时间格式不正确', icon: 'none' });
      return;
    }
    if (!(longitude >= 73 && longitude <= 135)) {
      wx.showToast({ title: '经度需在 73–135 之间', icon: 'none' });
      return;
    }
    const profile = {
      year: dateParts[0],
      month: dateParts[1],
      day: dateParts[2],
      hour: timeParts[0],
      minute: timeParts[1],
      longitude,
      cityName: this.data.cityName
    };
    let result;
    try {
      result = buildViewModel(bazi.buildBazi(profile), profile);
    } catch (err) {
      console.warn('八字排盘失败', err);
      wx.showToast({ title: '排盘失败，请检查输入', icon: 'none' });
      return;
    }
    if (!store.saveBaziProfile(profile)) {
      wx.showToast({ title: '生辰信息保存失败', icon: 'none' });
      return;
    }
    this.setData({ saved: true, editing: false, result });
    wx.showToast({ title: '生辰已保存在本机', icon: 'none' });
  },

  edit() {
    this.setData({ editing: true });
  },

  cancel() {
    this.setData({ editing: false });
  },

  toggleHint() {
    this.setData({ hintOpen: !this.data.hintOpen });
  },

  remove() {
    const self = this;
    wx.showModal({
      title: '删除生辰信息',
      content: '删除本机保存的出生日期、时间和出生地？',
      confirmColor: '#B0524A',
      success(res) {
        if (!res.confirm) return;
        store.clearBaziProfile();
        self.setData({
          saved: false,
          editing: true,
          dateText: '',
          timeText: '12:00',
          cityIndex: 0,
          cityName: '北京',
          longitudeText: '116.4074',
          result: null
        });
        wx.showToast({ title: '已删除生辰信息', icon: 'none' });
      }
    });
  }
});