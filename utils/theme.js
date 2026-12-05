// 主题解析与原生导航/tabBar 跟随。页面根节点统一使用 theme-{{theme}}。
const { THEMES, THEME_ORDER } = require('./constants');

function systemTheme() {
  try {
    const info = wx.getAppBaseInfo ? wx.getAppBaseInfo() : wx.getSystemInfoSync();
    return info && info.theme === 'dark' ? 'dark' : 'light';
  } catch (err) {
    return 'light';
  }
}

function resolveTheme(theme) {
  const key = THEMES[theme] ? theme : 'system';
  if (key === 'system') return systemTheme() === 'dark' ? 'dark' : 'default';
  return key;
}

function themeOptions(selected) {
  return THEME_ORDER.map(key => ({
    key: key,
    name: THEMES[key].name,
    preview: THEMES[key].preview,
    selected: key === selected
  }));
}

function applyChrome(themeKey) {
  const t = THEMES[themeKey] || THEMES.default;
  try {
    wx.setNavigationBarColor({
      frontColor: t.navFront,
      backgroundColor: t.navBg,
      animation: { duration: 0 }
    });
  } catch (err) {}
  try {
    wx.setTabBarStyle({
      color: t.tabColor,
      selectedColor: t.tabSelected,
      backgroundColor: t.tabBg,
      borderStyle: 'white'
    });
  } catch (err) {}
}

function applyToPage(page, storedTheme) {
  const resolved = resolveTheme(storedTheme);
  page.setData({ theme: resolved, themeKey: storedTheme || 'system' });
  applyChrome(resolved);
  return resolved;
}

module.exports = {
  systemTheme,
  resolveTheme,
  themeOptions,
  applyChrome,
  applyToPage
};