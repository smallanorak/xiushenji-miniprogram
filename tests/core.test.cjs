const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../utils/core');

function at(year, month, day, hour = 12, minute = 0) {
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

test('parseAmount 严格解析正数并拒绝负数', () => {
  assert.equal(core.parseAmount('12.345'), 12.35);
  assert.equal(core.parseAmount(' 3.2 元 '), 3.2);
  assert.equal(core.parseAmount('1,000.5'), 1000.5);
  assert.equal(core.parseAmount('0'), null);
  assert.equal(core.parseAmount('-5'), null);
  assert.equal(core.parseAmount('负 5'), null);
  assert.equal(core.parseAmount('abc'), null);
});

test('净额按资源过滤，支出为负、收入为正', () => {
  const records = [
    { resourceType: 'money', type: 'expense', amount: 10.1 },
    { resourceType: 'money', type: 'income', amount: 3.2 },
    { resourceType: 'time', type: 'expense', amount: 2 }
  ];
  const money = core.netOf(records, 'money');
  assert.equal(money.net, -6.9);
  assert.equal(money.abs, 6.9);
  assert.equal(money.sign, '−');
  assert.equal(core.netOf(records, 'time').net, -2);
});

test('连续天数以今天为起点，今天无记录则为 0', () => {
  const now = at(2026, 12, 6);
  const records = [
    { time: at(2026, 12, 6).getTime() },
    { time: at(2026, 12, 5).getTime() },
    { time: at(2026, 12, 4).getTime() }
  ];
  assert.equal(core.getContinuousDays(records, now), 3);
  assert.equal(core.getContinuousDays(records.slice(1), now), 0);
});

test('额度只统计 expense，并按周一/月初起算', () => {
  const now = at(2026, 12, 15);
  const budget = { resourceType: 'money', period: 'week', limit: 100 };
  const records = [
    { resourceType: 'money', type: 'expense', amount: 10, time: at(2026, 12, 15).getTime() },
    { resourceType: 'money', type: 'income', amount: 99, time: at(2026, 12, 15).getTime() },
    { resourceType: 'money', type: 'expense', amount: 5, time: at(2026, 12, 1).getTime() },
    { resourceType: 'money', type: 'expense', amount: 7, time: at(2026, 11, 29).getTime() }
  ];
  assert.equal(core.budgetUsed(records, budget, now), 10);
  assert.equal(core.budgetUsed(records, { resourceType: 'money', period: 'month' }, now), 15);
});

test('等级封顶 Lv8，进度满级固定 100', () => {
  assert.equal(core.levelOf(0), 1);
  assert.equal(core.levelOf(99), 1);
  assert.equal(core.levelOf(100), 2);
  assert.equal(core.levelOf(800), 8);
  assert.equal(core.levelOf(1200), 8);
  assert.equal(core.levelProgressOf(1200), 100);
});

test('成就只解锁一次，不重复加分', () => {
  const records = [{
    id: 1, resourceType: 'money', type: 'expense', amount: 10,
    category: '餐饮', time: at(2026, 12, 6).getTime()
  }];
  const base = core.buildAchievements(records, { unlockedIds: [], totalPoints: 0 }, at(2026, 12, 6));
  const first = core.detectAchievements(base, records, at(2026, 12, 6));
  assert.equal(first.gainedPoints, 50);
  assert.equal(first.unlocked[0].ach.name, '初出茅庐');

  const after = {
    unlockedIds: first.nextAchievements.filter(a => a.unlocked).map(a => a.id),
    totalPoints: 50
  };
  const secondBase = core.buildAchievements(records, after, at(2026, 12, 6));
  const second = core.detectAchievements(secondBase, records, at(2026, 12, 6));
  assert.equal(second.gainedPoints, 0);
});

test('小有积蓄只统计收入，不把支出算进去', () => {
  const records = [
    { resourceType: 'money', type: 'expense', amount: 900, time: at(2026, 12, 6).getTime() },
    { resourceType: 'money', type: 'income', amount: 100, time: at(2026, 12, 6).getTime() }
  ];
  const item = core.buildAchievements(records, { unlockedIds: [], totalPoints: 0 }, at(2026, 12, 6))
    .filter(a => a.id === 7)[0];
  assert.equal(item.current, 100);
  assert.equal(item.unlocked, false);
});

test('智能分析只比较同一资源的金钱收支', () => {
  const records = [
    { resourceType: 'money', type: 'expense', amount: 100, category: '餐饮', time: at(2026, 12, 6).getTime() },
    { resourceType: 'money', type: 'income', amount: 10, category: '工资', time: at(2026, 12, 6).getTime() }
  ];
  const analysis = core.buildAnalysis(records, [], at(2026, 12, 6));
  assert.ok(analysis.some(item => item.text.indexOf('可以适当收一收') !== -1));
});

test('本周柱状返回七天，从周一到周日，今天有标记', () => {
  const days = core.weekDays([], at(2026, 12, 6));
  assert.equal(days.length, 7);
  assert.equal(days.filter(item => item.isToday).length, 1);
  assert.equal(days[0].key, '2026-11-30');
  assert.equal(days[6].key, '2026-12-06');
  assert.equal(days[0].label, '一');
  assert.equal(days[6].label, '日');
});

test('金额展示：金钱两位小数，其他资源去掉多余零', () => {
  assert.equal(core.formatAmount(10, 'money'), '10.00');
  assert.equal(core.formatAmount(10.5, 'time'), '10.5');
  assert.equal(core.formatAmount(2.0, 'emotion'), '2');
});