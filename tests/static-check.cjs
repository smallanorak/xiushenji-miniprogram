const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const errors = [];

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

function checkJson(file) {
  try {
    return JSON.parse(read(file));
  } catch (err) {
    errors.push(file + ' JSON 解析失败: ' + err.message);
    return null;
  }
}

const app = checkJson('app.json');
if (app) {
  if (!Array.isArray(app.pages) || app.pages.length === 0) {
    errors.push('app.json pages 为空');
  }
  const pages = app.pages || [];
  pages.forEach(page => {
    ['js', 'json', 'wxml'].forEach(ext => {
      const file = page + '.' + ext;
      if (!fs.existsSync(path.join(root, file))) errors.push('缺少页面文件: ' + file);
    });
  });
  (app.tabBar && app.tabBar.list ? app.tabBar.list : []).forEach(item => {
    if (pages.indexOf(item.pagePath) === -1) {
      errors.push('tabBar 页面未注册: ' + item.pagePath);
    }
  });
}

const project = checkJson('project.config.json');
if (project && project.miniprogramRoot !== './') {
  errors.push('project.config.json miniprogramRoot 应为 ./');
}

const themeFile = read('utils/constants.js');
const themeKeys = [];
const themeBlock = themeFile.match(/const THEMES = \{([\s\S]*?)\n\};/);
if (!themeBlock) {
  errors.push('constants.js 未找到 THEMES');
} else {
  const re = /(\w+):\s*\{/g;
  let m;
  while ((m = re.exec(themeBlock[1]))) themeKeys.push(m[1]);
}
const wxss = read('app.wxss');
themeKeys.filter(key => key !== 'system').forEach(key => {
  if (wxss.indexOf('.theme-' + key) === -1) errors.push('app.wxss 缺少主题: ' + key);
});

const voidTags = new Set(['input', 'image', 'icon', 'switch', 'slider', 'progress', 'checkbox', 'radio', 'textarea']);
const pageFiles = app ? app.pages : [];
pageFiles.forEach(page => {
  const wxml = read(page + '.wxml');
  const js = read(page + '.js');
  const clean = wxml.replace(/<!--[\s\S]*?-->/g, '');
  const stack = [];
  const tagRe = /<\/?([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g;
  let match;
  while ((match = tagRe.exec(clean))) {
    const full = match[0];
    const name = match[1];
    const selfClose = match[3] === '/';
    if (full.indexOf('</') === 0) {
      const last = stack.pop();
      if (last !== name) {
        errors.push(page + '.wxml 标签不匹配: </' + name + '>，期望 </' + last + '>');
        break;
      }
    } else if (!selfClose && !voidTags.has(name)) {
      stack.push(name);
    }
  }
  if (stack.length) errors.push(page + '.wxml 未闭合标签: ' + stack.join(', '));

  const handlerRe = /\b(?:bind|catch)(?:tap|change|input|confirm|blur|focus|submit|longpress|touchstart|touchend)="([A-Za-z_$][\w$]*)"/g;
  let handler;
  while ((handler = handlerRe.exec(wxml))) {
    const name = handler[1];
    const exists = new RegExp('(^|\\n)\\s*' + name + '\\s*\\(').test(js);
    if (!exists) errors.push(page + '.wxml 事件处理器缺失: ' + name);
  }
});

if (errors.length) {
  console.error('静态检查失败：');
  errors.forEach(item => console.error('- ' + item));
  process.exit(1);
}
console.log('静态检查通过：' + pageFiles.length + ' 个页面，' + (themeKeys.length - 1) + ' 套主题');