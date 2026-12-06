// 今日修身签小程序端：与 H5 核心同口径，且不依赖随机数。
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const mini = require('../utils/fortune');

const day = new Date(2026, 11, 6, 9, 0, 0);
const records = [
  { resourceType: 'money', type: 'expense', amount: 35, time: new Date(2026, 11, 4, 12, 0, 0) },
  { resourceType: 'money', type: 'expense', amount: 20, time: new Date(2026, 11, 3, 12, 0, 0) },
  { resourceType: 'time', type: 'expense', amount: 2, time: new Date(2026, 11, 4, 12, 0, 0) },
  { resourceType: 'energy', type: 'expense', amount: 10, time: new Date(2026, 11, 4, 12, 0, 0) },
  { resourceType: 'energy', type: 'income', amount: 20, time: new Date(2026, 11, 3, 12, 0, 0) }
];
const budgets = [{ resourceType: 'money', limit: 5000, used: 1200, enabled: true }];

test('同一天同一账本稳定，且记录顺序不影响结果', () => {
  const first = mini.buildDailyFortune({ date: day, records, budgets, owner: 'u1' });
  const second = mini.buildDailyFortune({ date: day, records: records.slice().reverse(), budgets, owner: 'u1' });
  assert.deepEqual(first, second);
  assert.equal(first.resources.length, 4);
  assert.equal(first.disclaimer, '文化娱乐与自我提醒，不构成预测或决策建议。');
});

test('当天新增记录不立即换签', () => {
  const first = mini.buildDailyFortune({ date: day, records, budgets, owner: 'u1' });
  const withToday = records.concat([
    { resourceType: 'money', type: 'expense', amount: 99, time: new Date(2026, 11, 6, 8, 30, 0) }
  ]);
  const second = mini.buildDailyFortune({ date: day, records: withToday, budgets, owner: 'u1' });
  assert.equal(first.theme.id, second.theme.id);
});

test('小程序端与 H5 核心结果一致', async (t) => {
  const h5Path = path.resolve(__dirname, '../../core-fortune.js');
  if (!fs.existsSync(h5Path)) {
    t.skip('当前为独立小程序仓，未附带 H5 核心文件');
    return;
  }
  const h5 = await import(pathToFileURL(h5Path).href);
  const h5Result = h5.buildDailyFortune({ date: day, records, budgets, owner: 'u1' });
  const miniResult = mini.buildDailyFortune({ date: day, records, budgets, owner: 'u1' });
  assert.deepEqual(miniResult, h5Result);
});