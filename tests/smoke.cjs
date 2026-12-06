const assert = require('node:assert/strict');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const storage = {};
const app = {
  globalData: { theme: 'system', resolvedTheme: 'default' },
  setAppTheme(key) {
    storage.xiushenji_theme = key;
    this.globalData.theme = key;
  }
};

global.getApp = () => app;
global.getCurrentPages = () => [];
global.wx = {
  getStorageSync(key) { return storage[key] === undefined ? '' : storage[key]; },
  setStorageSync(key, value) { storage[key] = value; },
  getAppBaseInfo() { return { theme: 'light' }; },
  getSystemInfoSync() { return { theme: 'light' }; },
  setNavigationBarColor() {},
  setTabBarStyle() {},
  onThemeChange() {},
  showToast() {},
  showModal() {},
  showActionSheet() {},
  setClipboardData() {},
  stopPullDownRefresh() {},
  switchTab() {},
  navigateTo() {},
  navigateBack() {}
};

function loadPage(rel) {
  let captured = null;
  global.Page = config => { captured = config; };
  const file = path.join(root, rel);
  delete require.cache[require.resolve(file)];
  require(file);
  assert.ok(captured, rel + ' 未调用 Page()');
  return captured;
}

function instantiate(config) {
  const page = Object.assign({}, config);
  page.data = JSON.parse(JSON.stringify(config.data || {}));
  page.setData = (patch, cb) => {
    Object.assign(page.data, patch);
    if (cb) cb();
  };
  return page;
}

const home = instantiate(loadPage('pages/home/index.js'));
home.onLoad();
assert.equal(home.data.summary.length, 4);
assert.equal(home.data.currentTab, 'money');
assert.equal(home.data.fortune.resources.length, 4);
assert.ok(home.data.fortune.theme.quote);

home.setData({ selectedName: '餐饮', amount: '12.5' });
home.onSubmit();
const records = storage.xiushenji_records || [];
assert.equal(records.length, 1);
assert.equal(records[0].amount, 12.5);
assert.equal(records[0].resourceType, 'money');
assert.equal((storage.xiushenji_progress || {}).totalPoints, 50);

const ledger = instantiate(loadPage('pages/ledger/index.js'));
ledger.onLoad();
assert.equal(ledger.data.count, 1);
assert.equal(ledger.data.sections.length, 1);

const stats = instantiate(loadPage('pages/stats/index.js'));
stats.onLoad();
assert.equal(stats.data.metrics[0].value, '1');
assert.ok(stats.data.analysis.length > 0);

const achievements = instantiate(loadPage('pages/achievements/index.js'));
achievements.onLoad();
assert.equal(achievements.data.items.length, 8);
assert.equal(achievements.data.unlockedCount, 1);

const profile = instantiate(loadPage('pages/profile/index.js'));
profile.onLoad();
assert.equal(profile.data.totalRecords, 1);
assert.equal(profile.data.themeOptions.length, 9);
profile.onSelectTheme({ currentTarget: { dataset: { key: 'sakura' } } });
assert.equal(storage.xiushenji_theme, 'sakura');
assert.equal(profile.data.theme, 'sakura');

const edit = instantiate(loadPage('pages/record-edit/index.js'));
edit.onLoad({ id: '1' });
assert.equal(edit.data.selectedName, '餐饮');
assert.equal(edit.data.amount, '12.5');

const baziPage = instantiate(loadPage('pages/bazi/index.js'));
baziPage.onLoad();
assert.ok(baziPage.data.cityNames.length >= 30);
baziPage.setData({ dateText: '2024-02-10', timeText: '12:00', cityName: '北京', longitudeText: '116.4074' });
baziPage.save();
assert.equal(baziPage.data.result.title, '甲辰 · 丙寅 · 甲辰 · 庚午');
assert.ok(storage.xiushenji_bazi);
profile.refresh();
assert.equal(profile.data.baziSummary, '北京 · 已录入');

console.log('页面冒烟通过：首页记账与签文渲染、明细、统计、成就、我的主题切换、生辰排盘、编辑页加载');