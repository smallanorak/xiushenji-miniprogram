// 小程序本地存储层。记录、额度、成就积分、主题全部留在本机。
const { DEFAULT_BUDGETS, RESOURCE_META, THEME_ORDER } = require('./constants');

const KEYS = {
  records: 'xiushenji_records',
  budgets: 'xiushenji_budgets',
  progress: 'xiushenji_progress',
  theme: 'xiushenji_theme',
  bazi: 'xiushenji_bazi'
};

function read(key, fallback) {
  try {
    const value = wx.getStorageSync(key);
    return value === '' || value === undefined || value === null ? fallback : value;
  } catch (err) {
    console.warn('读取本地存储失败', key, err);
    return fallback;
  }
}

function write(key, value) {
  try {
    wx.setStorageSync(key, value);
    return true;
  } catch (err) {
    console.warn('写入本地存储失败', key, err);
    return false;
  }
}

function normalizeRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const meta = RESOURCE_META[raw.resourceType];
  if (!meta) return null;
  const type = raw.type === 'income' ? 'income' : 'expense';
  const amount = Number(raw.amount);
  if (!isFinite(amount) || amount <= 0) return null;
  const time = raw.time instanceof Date ? raw.time.getTime() : Number(raw.time);
  if (!isFinite(time) || time <= 0) return null;
  return {
    id: Number(raw.id) || 0,
    resourceType: raw.resourceType,
    type: type,
    category: String(raw.category || ''),
    icon: String(raw.icon || ''),
    color: String(raw.color || meta.color),
    amount: Math.round(amount * 100) / 100,
    unit: String(raw.unit || meta.unit),
    location: String(raw.location || '').slice(0, 30),
    time: time
  };
}

function loadRecords() {
  const rows = read(KEYS.records, []);
  if (!Array.isArray(rows)) return [];
  return rows.map(normalizeRecord).filter(Boolean).sort((a, b) => b.time - a.time);
}

function saveRecords(records) {
  return write(KEYS.records, records || []);
}

function loadBudgets() {
  const rows = read(KEYS.budgets, []);
  const stored = Array.isArray(rows) ? rows : [];
  return DEFAULT_BUDGETS.map(def => {
    const found = stored.filter(item => item && item.resourceType === def.resourceType)[0] || {};
    const limit = Number(found.limit);
    return {
      resourceType: def.resourceType,
      limit: isFinite(limit) && limit >= 0 ? Math.round(limit * 100) / 100 : def.limit,
      unit: def.unit,
      enabled: found.enabled === undefined ? def.enabled : !!found.enabled,
      period: found.period === 'week' || found.period === 'month' ? found.period : def.period
    };
  });
}

function saveBudgets(budgets) {
  return write(KEYS.budgets, budgets || []);
}

function loadProgress() {
  const raw = read(KEYS.progress, {});
  const unlockedIds = raw && Array.isArray(raw.unlockedIds) ? raw.unlockedIds.map(Number).filter(Boolean) : [];
  const totalPoints = raw && isFinite(Number(raw.totalPoints)) ? Number(raw.totalPoints) : 0;
  return { unlockedIds: unlockedIds, totalPoints: totalPoints };
}

function saveProgress(progress) {
  return write(KEYS.progress, {
    unlockedIds: (progress && progress.unlockedIds) || [],
    totalPoints: (progress && progress.totalPoints) || 0
  });
}

function loadTheme() {
  const raw = read(KEYS.theme, 'system');
  return THEME_ORDER.indexOf(raw) >= 0 ? raw : 'system';
}

function saveTheme(theme) {
  return write(KEYS.theme, theme);
}

function loadBaziProfile() {
  const raw = read(KEYS.bazi, null);
  if (!raw || typeof raw !== 'object') return null;
  const year = Number(raw.year);
  const month = Number(raw.month);
  const day = Number(raw.day);
  const hour = Number(raw.hour);
  const minute = Number(raw.minute);
  const longitude = Number(raw.longitude);
  if (![year, month, day, hour, minute, longitude].every(isFinite)) return null;
  return { year, month, day, hour, minute, longitude, cityName: String(raw.cityName || '') };
}

function saveBaziProfile(profile) {
  return write(KEYS.bazi, profile || null);
}

function clearBaziProfile() {
  try {
    wx.removeStorageSync(KEYS.bazi);
    return true;
  } catch (err) {
    console.warn('删除生辰信息失败', err);
    return false;
  }
}

function nextId(records) {
  const ids = (records || []).map(r => Number(r.id) || 0);
  return Math.max.apply(null, ids.concat([0])) + 1;
}

function exportPayload(theme) {
  return JSON.stringify({
    app: 'xiushenji-miniprogram',
    version: 1,
    exportedAt: new Date().toISOString(),
    theme: theme || loadTheme(),
    records: loadRecords(),
    budgets: loadBudgets(),
    progress: loadProgress()
  }, null, 2);
}

module.exports = {
  KEYS,
  normalizeRecord,
  loadRecords,
  saveRecords,
  loadBudgets,
  saveBudgets,
  loadProgress,
  saveProgress,
  loadTheme,
  saveTheme,
  loadBaziProfile,
  saveBaziProfile,
  clearBaziProfile,
  nextId,
  exportPayload
};