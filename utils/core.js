// 修身记小程序端纯计算内核。零 wx API、零页面依赖，可在 Node 中直接测试。
const {
  RESOURCE_META, RESOURCE_KEYS, ACHIEVEMENTS, LEVEL_TITLES, DEFAULT_BUDGETS
} = require('./constants');

function toDate(value) {
  if (value instanceof Date) return value;
  if (typeof value === 'number') return new Date(value);
  return new Date(value);
}

function qAdd(sum, amount) {
  return Math.round((Number(sum) + Number(amount)) * 100) / 100;
}

function parseAmount(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).replace(/,/g, '').trim();
  if (!s) return null;
  const m = s.match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  const before = s.slice(0, m.index).replace(/\s/g, '');
  if (/[-−负亏]/.test(before)) return null;
  const n = Math.round(parseFloat(m[0]) * 100) / 100;
  if (!isFinite(n) || n <= 0) return null;
  return n;
}

function dateKeyOf(value) {
  const d = toDate(value);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function monthKeyOf(value) {
  const d = toDate(value);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

function todayKey(now) {
  return dateKeyOf(now || new Date());
}

function nowTime(now) {
  const d = now || new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function netOf(records, resourceType) {
  const total = (records || [])
    .filter(r => r.resourceType === resourceType)
    .reduce((sum, r) => (r.type === 'expense' ? qAdd(sum, -r.amount) : qAdd(sum, r.amount)), 0);
  const net = Math.round(total * 100) / 100;
  const sign = net > 0 ? '+' : net < 0 ? '−' : '';
  const cls = net > 0 ? 'income' : net < 0 ? 'expense' : '';
  return { net: net, abs: Math.abs(net), sign: sign, cls: cls };
}

function getContinuousDays(records, now) {
  const base = now || new Date();
  const dates = Array.from(new Set((records || []).map(r => dateKeyOf(r.time)))).sort().reverse();
  let continuous = 0;
  if (dates[0] === dateKeyOf(base)) {
    continuous = 1;
    for (let i = 1; i < dates.length; i++) {
      const expected = new Date(base.getTime() - 86400000 * i);
      if (dates[i] === dateKeyOf(expected)) continuous++;
      else break;
    }
  }
  return continuous;
}

function budgetStartOf(period, now) {
  const base = now || new Date();
  let start;
  if (period === 'week') {
    const day = base.getDay() || 7;
    start = new Date(base.getFullYear(), base.getMonth(), base.getDate() - day + 1);
  } else {
    start = new Date(base.getFullYear(), base.getMonth(), 1);
  }
  start.setHours(0, 0, 0, 0);
  return start;
}

function budgetUsed(records, budget, now) {
  const start = budgetStartOf(budget.period, now);
  return (records || [])
    .filter(r => r.resourceType === budget.resourceType && r.type === 'expense' && toDate(r.time) >= start)
    .reduce((sum, r) => qAdd(sum, r.amount), 0);
}

function levelOf(totalPoints) {
  return Math.min(8, Math.floor((totalPoints || 0) / 100) + 1);
}

function levelTitleOf(totalPoints) {
  return LEVEL_TITLES[levelOf(totalPoints)] || LEVEL_TITLES[1];
}

function levelProgressOf(totalPoints) {
  const level = levelOf(totalPoints);
  if (level >= 8) return 100;
  return Math.max(0, Math.min(100, (totalPoints || 0) % 100));
}

function achievementPct(current, target) {
  return target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
}

function monthlySummary(records, monthKey) {
  const out = {};
  (records || []).forEach(r => {
    if (monthKeyOf(r.time) !== monthKey) return;
    if (!out[r.resourceType]) out[r.resourceType] = { expense: 0, income: 0, net: 0 };
    if (r.type === 'expense') out[r.resourceType].expense = qAdd(out[r.resourceType].expense, r.amount);
    else out[r.resourceType].income = qAdd(out[r.resourceType].income, r.amount);
  });
  Object.keys(out).forEach(k => {
    out[k].net = qAdd(out[k].income, -out[k].expense);
  });
  return out;
}

function achievementCurrent(ach, records, continuous) {
  const list = records || [];
  let current = 0;
  switch (ach.type) {
    case 'records':
      current = list.length;
      break;
    case 'continuous':
      current = continuous || 0;
      break;
    case 'allTypes':
      current = new Set(list.map(r => r.resourceType)).size;
      break;
    case 'moneyTotal':
      current = Math.floor(list.filter(r => r.resourceType === 'money' && r.type === 'income').reduce((s, r) => qAdd(s, r.amount), 0));
      break;
    case 'timeTotal':
      current = Math.floor(list.filter(r => r.resourceType === 'time').reduce((s, r) => qAdd(s, r.amount), 0));
      break;
    default:
      current = 0;
  }
  return Math.min(current, ach.target);
}

function buildAchievements(records, progress, now) {
  const continuous = getContinuousDays(records, now);
  const unlockedIds = (progress && progress.unlockedIds) || [];
  return ACHIEVEMENTS.map(a => {
    const current = achievementCurrent(a, records, continuous);
    return Object.assign({}, a, {
      current: current,
      unlocked: unlockedIds.indexOf(a.id) !== -1,
      pct: achievementPct(current, a.target)
    });
  });
}

function detectAchievements(achievements, records, now) {
  const continuous = getContinuousDays(records, now);
  const unlocked = [];
  let gainedPoints = 0;
  const nextAchievements = (achievements || []).map(a => {
    const current = achievementCurrent(a, records, continuous);
    const already = !!a.unlocked;
    const willUnlock = !already && current >= a.target;
    if (willUnlock) {
      unlocked.push({ ach: a, points: a.points });
      gainedPoints += a.points;
    }
    return Object.assign({}, a, {
      current: current,
      unlocked: already || willUnlock,
      pct: achievementPct(current, a.target)
    });
  });
  return { unlocked: unlocked, nextAchievements: nextAchievements, gainedPoints: gainedPoints, continuous: continuous };
}

function buildSummary(records) {
  return RESOURCE_KEYS.map(key => {
    const meta = RESOURCE_META[key];
    const n = netOf(records, key);
    return Object.assign({}, meta, {
      net: n.net,
      abs: n.abs,
      sign: n.sign,
      cls: n.cls,
      display: formatQty(n.abs)
    });
  });
}

function buildBudgets(records, budgets, now) {
  const stored = budgets || [];
  return DEFAULT_BUDGETS.map(def => {
    const found = stored.filter(b => b.resourceType === def.resourceType)[0] || {};
    const budget = Object.assign({}, def, found);
    const used = budgetUsed(records, budget, now);
    const pct = budget.limit > 0 ? Math.round((used / budget.limit) * 100) : 0;
    const meta = RESOURCE_META[budget.resourceType];
    return Object.assign({}, budget, {
      name: meta.name,
      icon: meta.icon,
      color: meta.color,
      used: used,
      pct: pct,
      level: pct > 80 ? 'danger' : pct > 60 ? 'warning' : 'safe',
      remain: qAdd(budget.limit, -used),
      periodLabel: budget.period === 'week' ? '本周' : '本月'
    });
  });
}

function formatQty(value) {
  const n = Number(value);
  if (!isFinite(n)) return '0';
  return String(Math.round(n * 100) / 100);
}

function formatAmount(value, resourceType) {
  const n = Number(value) || 0;
  if (resourceType === 'money') return n.toFixed(2);
  return formatQty(n);
}

function formatDateLabel(value, now) {
  const key = dateKeyOf(value);
  const base = now || new Date();
  if (key === dateKeyOf(base)) return '今天';
  const yesterday = new Date(base.getTime() - 86400000);
  if (key === dateKeyOf(yesterday)) return '昨天';
  const d = toDate(value);
  return (d.getMonth() + 1) + '月' + d.getDate() + '日';
}

function formatTimeLabel(value) {
  const d = toDate(value);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function monthLabel(monthKey) {
  const parts = String(monthKey || '').split('-');
  if (parts.length < 2) return monthKey || '';
  return parts[0] + '年' + Number(parts[1]) + '月';
}

function weekDays(records, now) {
  const base = now || new Date();
  const day = base.getDay() || 7;
  const start = new Date(base.getFullYear(), base.getMonth(), base.getDate() - day + 1);
  const names = ['一', '二', '三', '四', '五', '六', '日'];
  const days = [];
  const counts = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const key = dateKeyOf(d);
    const count = (records || []).filter(r => dateKeyOf(r.time) === key).length;
    counts.push(count);
    days.push({ key: key, label: names[i], count: count, isToday: key === dateKeyOf(base) });
  }
  const max = Math.max.apply(null, counts.concat([1]));
  days.forEach(item => {
    item.height = item.count === 0 ? 6 : Math.max(12, Math.round((item.count / max) * 100));
  });
  return days;
}

function buildAnalysis(records, budgets, now) {
  const list = records || [];
  if (!list.length) return [];
  const analysis = [];
  const expenseByType = {};
  list.filter(r => r.type === 'expense').forEach(r => {
    if (!expenseByType[r.resourceType]) expenseByType[r.resourceType] = { count: 0, categories: {} };
    expenseByType[r.resourceType].count += 1;
    expenseByType[r.resourceType].categories[r.category] = qAdd(expenseByType[r.resourceType].categories[r.category] || 0, r.amount);
  });
  const types = Object.keys(expenseByType);
  if (types.length) {
    const maxType = types.reduce((a, b) => expenseByType[a].count >= expenseByType[b].count ? a : b);
    const maxCat = Object.keys(expenseByType[maxType].categories).sort((a, b) => expenseByType[maxType].categories[b] - expenseByType[maxType].categories[a])[0];
    const meta = RESOURCE_META[maxType];
    analysis.push({
      icon: '💡', tone: 'tip',
      text: meta.name + '消耗记录最多，共 ' + expenseByType[maxType].count + ' 笔；其中「' + maxCat + '」累计 ' + formatQty(expenseByType[maxType].categories[maxCat]) + ' ' + meta.unit + '。'
    });
  }

  const moneyRecords = list.filter(r => r.resourceType === 'money');
  const incomeTotal = moneyRecords.filter(r => r.type === 'income').reduce((s, r) => qAdd(s, r.amount), 0);
  const expenseTotal = moneyRecords.filter(r => r.type === 'expense').reduce((s, r) => qAdd(s, r.amount), 0);
  if (moneyRecords.length && (incomeTotal > 0 || expenseTotal > 0)) {
    if (expenseTotal > incomeTotal * 1.5) {
      analysis.push({ icon: '⚠️', tone: 'warn', text: '金钱支出 ' + formatQty(expenseTotal) + ' 元，收入 ' + formatQty(incomeTotal) + ' 元，可以适当收一收。' });
    } else if (incomeTotal > expenseTotal * 1.5) {
      analysis.push({ icon: '✓', tone: 'good', text: '金钱收入 ' + formatQty(incomeTotal) + ' 元，支出 ' + formatQty(expenseTotal) + ' 元，节奏不错。' });
    }
  }

  const continuous = getContinuousDays(list, now);
  if (continuous >= 7) {
    analysis.push({ icon: '🔥', tone: 'good', text: '已连续记账 ' + continuous + ' 天，自律习惯正在养成，坚持就是胜利。' });
  } else if (continuous >= 3) {
    analysis.push({ icon: '✦', tone: 'tip', text: '已连续记账 ' + continuous + ' 天，再接再厉，争取突破 7 天。' });
  }

  (budgets || []).filter(b => b.enabled).forEach(b => {
    const ratio = b.limit > 0 ? b.used / b.limit : 0;
    if (ratio >= 0.8) {
      const remain = b.limit - b.used;
      const remainText = remain >= 0 ? '剩余 ' + formatQty(remain) + ' ' + b.unit : '已超出 ' + formatQty(-remain) + ' ' + b.unit;
      analysis.push({ icon: '📊', tone: 'warn', text: b.name + '上限已用 ' + Math.round(ratio * 100) + '%，' + remainText + '，请合理规划。' });
    }
  });

  const totalDays = new Set(list.map(r => dateKeyOf(r.time))).size;
  if (totalDays >= 30) {
    analysis.push({ icon: '🏅', tone: 'info', text: '已累计 ' + totalDays + ' 天有记账记录，坚持这么久非常了不起。' });
  }

  if (!analysis.length) {
    analysis.push({ icon: '📄', tone: 'info', text: '继续记录更多数据，这里会逐步为你回顾支出分布与坚持情况。' });
  }
  return analysis;
}

function combineDateTime(dateStr, timeStr) {
  const d = String(dateStr || '').split('-').map(Number);
  const t = String(timeStr || '').split(':').map(Number);
  if (d.length < 3) return new Date().getTime();
  return new Date(d[0], d[1] - 1, d[2], t[0] || 0, t[1] || 0, 0, 0).getTime();
}

function sortRecords(records) {
  return (records || []).slice().sort((a, b) => toDate(b.time).getTime() - toDate(a.time).getTime());
}

function filterByMonth(records, monthKey) {
  return (records || []).filter(r => monthKeyOf(r.time) === monthKey);
}

module.exports = {
  qAdd,
  parseAmount,
  dateKeyOf,
  monthKeyOf,
  todayKey,
  nowTime,
  netOf,
  getContinuousDays,
  budgetStartOf,
  budgetUsed,
  levelOf,
  levelTitleOf,
  levelProgressOf,
  achievementPct,
  monthlySummary,
  achievementCurrent,
  buildAchievements,
  detectAchievements,
  buildSummary,
  buildBudgets,
  formatQty,
  formatAmount,
  formatDateLabel,
  formatTimeLabel,
  monthLabel,
  weekDays,
  buildAnalysis,
  combineDateTime,
  sortRecords,
  filterByMonth
};