// 生辰排盘小程序端：与 H5 核心同口径。
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const mini = require('../utils/bazi');

const knownInput = { year: 2024, month: 2, day: 10, hour: 12, minute: 0, longitude: 116.4074, cityName: '北京' };

test('已知日期四柱与真太阳时', () => {
  const result = mini.buildBazi(knownInput);
  assert.deepEqual(
    ['year', 'month', 'day', 'hour'].map(key => result.pillars[key].ganzhi),
    ['甲辰', '丙寅', '甲辰', '庚午']
  );
  assert.equal(result.solar.text, '2024-02-10 11:31');
  assert.equal(result.fiveElements.reduce((sum, item) => sum + item.count, 0), 8);
});

test('立春前后换年换月', () => {
  const before = mini.buildBazi({ year: 2024, month: 2, day: 4, hour: 16, minute: 0, longitude: 116.4074 });
  const after = mini.buildBazi({ year: 2024, month: 2, day: 4, hour: 17, minute: 0, longitude: 116.4074 });
  assert.equal(before.pillars.year.ganzhi, '癸卯');
  assert.equal(before.pillars.month.ganzhi, '乙丑');
  assert.equal(after.pillars.year.ganzhi, '甲辰');
  assert.equal(after.pillars.month.ganzhi, '丙寅');
});

test('23:30 子初换日', () => {
  const result = mini.buildBazi({ year: 2024, month: 2, day: 10, hour: 23, minute: 30, longitude: 116.4074 });
  assert.equal(result.pillars.day.ganzhi, '乙巳');
  assert.equal(result.pillars.hour.ganzhi, '丙子');
});

test('1986 夏令时自动折算', () => {
  const result = mini.buildBazi({ year: 1986, month: 7, day: 1, hour: 12, minute: 0, longitude: 116.4074 });
  assert.equal(result.solar.dstMinutes, 60);
});

test('小程序端与 H5 核心结果一致', async (t) => {
  const h5Path = path.resolve(__dirname, '../../core-bazi.js');
  if (!fs.existsSync(h5Path)) {
    t.skip('当前为独立小程序仓，未附带 H5 核心文件');
    return;
  }
  const h5 = await import(pathToFileURL(h5Path).href);
  assert.deepEqual(mini.buildBazi(knownInput), h5.buildBazi(knownInput));
});