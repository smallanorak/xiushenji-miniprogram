const store = require('./utils/store');
const theme = require('./utils/theme');

App({
  globalData: {
    theme: 'system',
    resolvedTheme: 'default'
  },

  onLaunch() {
    const saved = store.loadTheme();
    this.globalData.theme = saved;
    this.globalData.resolvedTheme = theme.resolveTheme(saved);
    theme.applyChrome(this.globalData.resolvedTheme);

    if (wx.onThemeChange) {
      wx.onThemeChange(() => {
        if (this.globalData.theme !== 'system') return;
        this.globalData.resolvedTheme = theme.resolveTheme('system');
        theme.applyChrome(this.globalData.resolvedTheme);
        this.refreshCurrentPage();
      });
    }
  },

  onShow() {
    if (this.globalData.theme === 'system') {
      this.globalData.resolvedTheme = theme.resolveTheme('system');
      theme.applyChrome(this.globalData.resolvedTheme);
    }
  },

  setAppTheme(nextTheme) {
    this.globalData.theme = nextTheme;
    this.globalData.resolvedTheme = theme.resolveTheme(nextTheme);
    theme.applyChrome(this.globalData.resolvedTheme);
    this.refreshCurrentPage();
  },

  refreshCurrentPage() {
    const pages = getCurrentPages();
    const current = pages[pages.length - 1];
    if (current && typeof current.applyTheme === 'function') current.applyTheme();
    if (current && typeof current.refresh === 'function') current.refresh();
  }
});