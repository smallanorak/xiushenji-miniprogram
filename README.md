# 修身记 · 微信小程序端

> 公开仓：<https://github.com/smallanorak/xiushenji-miniprogram>

[![小程序测试](https://github.com/smallanorak/xiushenji-miniprogram/actions/workflows/test.yml/badge.svg)](https://github.com/smallanorak/xiushenji-miniprogram/actions/workflows/test.yml)

原生微信小程序 MVP，和 H5 端分开维护。不引入 Taro / uni-app，不依赖 npm 包，业务口径复用 H5 的四资源模型。

- H5 公开仓：<https://github.com/smallanorak/xiushenji-app>
- H5 在线 Demo：<http://www.nohub.site/xiushenji/>

## 现在能做什么

- **四资源统一记账**：金钱、时间、情感、精力共用一套流水与额度模型。
- **首页记账**：资源切换、支出/收入、分类、数量、日期、时间、地点。
- **今日修身签**：按日期与近 7 日四资源状态确定性生成，四资源各给一句「宜 / 忌」；只读账本，不参与额度、成就与等级计算。
- **生辰排盘**：录入出生年月日时与出生地，按节气、真太阳时排四柱，展示五行明字、藏干与日主强弱参考；只做传统历法展示，不输出吉凶、财运、健康、投资结论。
- **明细**：四资源 Tab、月份筛选、分类/地点搜索、按日期分组、编辑与删除。
- **统计**：累计笔数、连续天数、记录天数、成就数、本周柱状图、本月四资源净额、规则分析。
- **成长**：8 枚成就、等级、积分与解锁进度。
- **我的**：九套主题、四资源额度、数据备份、成就入口。
- **本地优先**：记录、额度、成就积分、主题全部保存在本机 `wx` 存储。

## 运行

1. 安装并打开微信开发者工具。
2. 选择「导入项目」，目录选本项目根目录（包含 `app.json` 的那一层）。
3. 当前 `project.config.json` 的 `appid` 是 `touristappid`，可直接以游客模式预览；真机预览或发布前换成真实小程序 AppID。
4. 编译后从「记账」页开始。

> 开发者工具只编译本项目；H5 端不在这个仓库。

## 目录

```text
.
├── app.js                 启动加载主题、系统主题监听
├── app.json               7 个页面、4 个原生 tab
├── app.wxss               9 套主题变量与全局组件样式
├── project.config.json    开发者工具配置（touristappid）
├── sitemap.json
├── utils/
│   ├── constants.js       四资源、分类、成就、额度、语录、九主题
│   ├── core.js            纯计算：定点金额、净额、连续天数、额度、等级、成就、统计
│   ├── fortune.js         今日修身签：确定性主题、四资源宜忌
│   ├── bazi.js            八字排盘：节气、真太阳时、四柱、五行与日主参考
│   ├── store.js           wx 本地存储与 JSON 备份
│   └── theme.js           主题解析、导航栏与 tabBar 跟随
├── pages/
│   ├── home/              记账
│   ├── ledger/            明细
│   ├── stats/             统计
│   ├── achievements/      成长
│   ├── profile/           我的、主题、额度、签到入口、备份
│   ├── bazi/              生辰排盘（非 tab 页）
│   └── record-edit/       编辑与删除
└── tests/
    ├── core.test.cjs      Node 单元测试
    ├── fortune.test.cjs   今日修身签稳定性与 H5 同口径测试
    ├── bazi.test.cjs      八字四柱、节气边界、子初换日与 H5 parity 测试
    ├── static-check.cjs   JSON / WXML / 主题 / 事件静态检查
    └── smoke.cjs          用 wx mock 跑页面加载与首页记账冒烟
```

## 业务口径

- 额度只统计 `expense`；周额度从本周一 00:00 起算，月额度从本月 1 日 00:00 起算。
- 连续天数必须从今天开始；今天没有记录就是 0。
- 成就只解锁一次，不重复加分；删除记录不回退已得积分，但进度会按剩余记录重新计算。
- 金额与数量统一保留两位小数；四资源不跨单位比较。
- 等级为 `min(8, floor(totalPoints / 100) + 1)`，满级后进度固定 100%。
- 默认额度：金钱 5000 元/月、时间 40 小时/周、情感 30 次/月、精力 100 点/周。

## 主题

九项：跟随系统、青灰、暖秋、翠竹、水蓝、樱花粉、奶油黄、藕荷紫、暗夜。

主题只改变 CSS 变量；切换时同步调用 `wx.setNavigationBarColor` 与 `wx.setTabBarStyle`。系统主题变化时，只有「跟随系统」会刷新当前页。

## 测试

需要 Node.js 18+；只用于本地测试，小程序运行本身零依赖。

在项目根目录执行：

```bash
npm test
```

也可以分开跑：

```bash
node --test tests/core.test.cjs
node --test tests/fortune.test.cjs
node --test tests/bazi.test.cjs
node tests/static-check.cjs
node tests/smoke.cjs
```

当前结果：核心测试 10 项、今日修身签测试 3 项、八字测试 5 项通过；静态检查覆盖 7 个页面、8 套显式主题；页面冒烟覆盖首页记账与签文渲染、生辰排盘（2024-02-10 12:00 北京 → 甲辰 丙寅 甲辰 庚午）、明细、统计、成就、我的主题切换、编辑页加载。

## 存储键

- `xiushenji_records`
- `xiushenji_budgets`
- `xiushenji_progress`
- `xiushenji_theme`
- `xiushenji_bazi`（生辰信息，按账号隔离，不进 JSON 备份）

「我的 → 数据备份」会把记录、额度、成就积分、主题复制为 JSON 到剪贴板；生辰信息不包含在内。

## 已知边界

- 还没有接后端云同步、微信登录、订阅消息；当前是纯本地 MVP。
- 原生 tabBar 只有文字，没有图标资源。
- 截至 2026-12-18，尚未在微信开发者工具和真机上逐项编译验证；页面与主题的可用性以实际导入后的运行结果为准。
- 还没有小程序分享海报、语音记账、报告长图。
- 生辰排盘只做四柱、五行与日主参考，不做吉凶、财运、健康、投资判断；节气为简化星历，误差数分钟，接近交界时以专业星历为准。
- `appid` 仍是游客模式，不能直接发布。

## 下一步

1. 用开发者工具编译，修一轮 WXML / WXSS 真机样式。
2. 补 tabBar 图标与首屏引导。
3. 决定是否接现有 Spring Boot 同步接口，以及微信登录方案。
4. 补真机矩阵：iOS、Android、320px 窄屏、暗色模式。
