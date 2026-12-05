// 修身记小程序端常量。所有资源、分类、成就、主题只在这里改一处。
// 与 H5 的 constants-resources.js / constants-achievements.js 保持同一业务口径。

const RESOURCE_META = {
  money: { key: 'money', name: '金钱', icon: '💰', unit: '元', symbol: '￥', color: '#B45F4D', soft: 'rgba(180, 95, 77, 0.10)' },
  time: { key: 'time', name: '时间', icon: '⏰', unit: '小时', symbol: '⏱', color: '#4B6F8F', soft: 'rgba(75, 111, 143, 0.10)' },
  emotion: { key: 'emotion', name: '情感', icon: '💜', unit: '次', symbol: '♥', color: '#7B6884', soft: 'rgba(123, 104, 132, 0.10)' },
  energy: { key: 'energy', name: '精力', icon: '⚡', unit: '点', symbol: '⚡', color: '#5C7A5B', soft: 'rgba(92, 122, 91, 0.10)' }
};

const RESOURCE_KEYS = ['money', 'time', 'emotion', 'energy'];

const CATEGORIES = {
  money: {
    expense: [
      { name: '餐饮', icon: '餐', color: '#E74C3C' },
      { name: '交通', icon: '行', color: '#3498DB' },
      { name: '购物', icon: '购', color: '#9B59B6' },
      { name: '娱乐', icon: '娱', color: '#E67E22' },
      { name: '医疗', icon: '医', color: '#1ABC9C' },
      { name: '教育', icon: '教', color: '#34495E' },
      { name: '居住', icon: '住', color: '#F39C12' },
      { name: '其他', icon: '其', color: '#95A5A6' }
    ],
    income: [
      { name: '工资', icon: '薪', color: '#27AE60' },
      { name: '奖金', icon: '奖', color: '#16A085' },
      { name: '投资', icon: '投', color: '#2980B9' },
      { name: '其他', icon: '收', color: '#7F8C8D' }
    ]
  },
  time: {
    expense: [
      { name: '工作', icon: '工', color: '#3498DB' },
      { name: '学习', icon: '学', color: '#9B59B6' },
      { name: '运动', icon: '动', color: '#27AE60' },
      { name: '休息', icon: '休', color: '#E67E22' }
    ],
    income: [
      { name: '高效', icon: '效', color: '#27AE60' },
      { name: '专注', icon: '专', color: '#2980B9' }
    ]
  },
  emotion: {
    expense: [
      { name: '焦虑', icon: '焦', color: '#E67E22' },
      { name: '疲惫', icon: '累', color: '#95A5A6' },
      { name: '难过', icon: '悲', color: '#34495E' },
      { name: '愤怒', icon: '怒', color: '#E74C3C' }
    ],
    income: [
      { name: '开心', icon: '喜', color: '#F1C40F' },
      { name: '平静', icon: '静', color: '#3498DB' },
      { name: '感恩', icon: '恩', color: '#27AE60' },
      { name: '满足', icon: '满', color: '#2ECC71' }
    ]
  },
  energy: {
    expense: [
      { name: '疲劳', icon: '疲', color: '#E74C3C' },
      { name: '透支', icon: '透', color: '#C0392B' }
    ],
    income: [
      { name: '充沛', icon: '满', color: '#27AE60' },
      { name: '良好', icon: '好', color: '#2ECC71' },
      { name: '一般', icon: '平', color: '#F1C40F' }
    ]
  }
};

const ACHIEVEMENTS = [
  { id: 1, name: '初出茅庐', icon: '初', color: '#5B8C85', desc: '完成第一次记账', target: 1, type: 'records', points: 50 },
  { id: 2, name: '精打细算', icon: '精', color: '#3498DB', desc: '累计记账 20 笔', target: 20, type: 'records', points: 100 },
  { id: 3, name: '理财达人', icon: '达', color: '#9B59B6', desc: '累计记账 50 笔', target: 50, type: 'records', points: 200 },
  { id: 4, name: '持之以恒', icon: '恒', color: '#4A7C59', desc: '连续 3 天记账', target: 3, type: 'continuous', points: 100 },
  { id: 5, name: '坚持不懈', icon: '坚', color: '#27AE60', desc: '连续 7 天记账', target: 7, type: 'continuous', points: 300 },
  { id: 6, name: '面面俱到', icon: '面', color: '#00BCD4', desc: '记录过四种资源', target: 4, type: 'allTypes', points: 200 },
  { id: 7, name: '小有积蓄', icon: '蓄', color: '#E74C3C', desc: '累计收入 1000 元', target: 1000, type: 'moneyTotal', points: 150 },
  { id: 8, name: '时间管理', icon: '时', color: '#3498DB', desc: '累计记录 50 小时', target: 50, type: 'timeTotal', points: 100 }
];

const DEFAULT_BUDGETS = [
  { resourceType: 'money', limit: 5000, unit: '元', enabled: true, period: 'month' },
  { resourceType: 'time', limit: 40, unit: '小时', enabled: true, period: 'week' },
  { resourceType: 'emotion', limit: 30, unit: '次', enabled: true, period: 'month' },
  { resourceType: 'energy', limit: 100, unit: '点', enabled: true, period: 'week' }
];

const LEVEL_TITLES = ['', '修身初学', '修身入门', '修身进阶', '修身有成', '修身达人', '修身大师', '修身宗师', '修身圣人'];

const QUOTES = [
  { text: '吾日三省吾身：为人谋而不忠乎？与朋友交而不信乎？传不习乎？', source: '《论语·学而》', author: '曾子' },
  { text: '知止而后有定，定而后能静，静而后能安，安而后能虑，虑而后能得。', source: '《大学》', author: '' },
  { text: '合抱之木，生于毫末；九层之台，起于累土；千里之行，始于足下。', source: '《道德经》', author: '老子' },
  { text: '不积跬步，无以至千里；不积小流，无以成江海。', source: '《荀子·劝学》', author: '荀子' },
  { text: '君子慎独。', source: '《中庸》', author: '' },
  { text: '天行健，君子以自强不息。', source: '《周易》', author: '' },
  { text: '博学之，审问之，慎思之，明辨之，笃行之。', source: '《中庸》', author: '' },
  { text: '知者不惑，仁者不忧，勇者不惧。', source: '《论语·子罕》', author: '孔子' },
  { text: '勿以善小而不为，勿以恶小而为之。', source: '《三国志》', author: '刘备' },
  { text: '静以修身，俭以养德。', source: '《诫子书》', author: '诸葛亮' }
];

const ENCOURAGEMENTS = [
  '每一次记录，都是对自我的一次觉察。',
  '数字背后，是你对生活的认真态度。',
  '修身之路，不在远方，就在每日的坚持之中。',
  '你记录的不仅是数字，更是成长的足迹。',
  '量入为出，知止有度，此乃修身之本。'
];

// 九套主题。preview 供主题弹层画渐变，tab 字段供原生 tabBar 跟随主题。
const THEMES = {
  system: {
    name: '跟随系统', system: true, preview: 'linear-gradient(135deg, #F5F0EB 0%, #4F7B75 100%)',
    primary: '#4F7B75', primaryDeep: '#446B66', primaryLight: '#8DB5B0', onPrimary: '#FFFFFF',
    bg: '#F5F0EB', card: '#FFFFFF', text: '#2C3E2D', textLight: '#5F7160', textSecondary: '#5D6D5E',
    divider: '#E8E3DD', danger: '#B0524A', success: '#4E7A5C', warning: '#A97836', warningText: '#8A5D24', info: '#496D8C',
    headerStart: '#446B66', headerEnd: '#4F7B75', headerCard: 'rgba(14, 34, 30, 0.24)', headerRing: 'rgba(255, 255, 255, 0.82)',
    navBg: '#446B66', navFront: '#ffffff', tabColor: '#8A8A8A', tabSelected: '#446B66', tabBg: '#FFFFFF'
  },
  default: {
    name: '青灰', preview: 'linear-gradient(135deg, #446B66 0%, #8DB5B0 100%)',
    primary: '#4F7B75', primaryDeep: '#446B66', primaryLight: '#8DB5B0', onPrimary: '#FFFFFF',
    bg: '#F5F0EB', card: '#FFFFFF', text: '#2C3E2D', textLight: '#5F7160', textSecondary: '#5D6D5E',
    divider: '#E8E3DD', danger: '#B0524A', success: '#4E7A5C', warning: '#A97836', warningText: '#8A5D24', info: '#496D8C',
    headerStart: '#446B66', headerEnd: '#4F7B75', headerCard: 'rgba(14, 34, 30, 0.24)', headerRing: 'rgba(255, 255, 255, 0.82)',
    navBg: '#446B66', navFront: '#ffffff', tabColor: '#8A8A8A', tabSelected: '#446B66', tabBg: '#FFFFFF'
  },
  warm: {
    name: '暖秋', preview: 'linear-gradient(135deg, #6B4A2C 0%, #D4A574 100%)',
    primary: '#D4A574', primaryDeep: '#B98A5C', primaryLight: '#E8C9A0', onPrimary: '#2E2113',
    bg: '#FAF3E8', card: '#FFFDF8', text: '#4A3728', textLight: '#74593F', textSecondary: '#6B5340',
    divider: '#E8D5C0', danger: '#A34A3F', success: '#4E7A5C', warning: '#A97836', warningText: '#7A4E1C', info: '#496D8C',
    headerStart: '#6B4A2C', headerEnd: '#966A40', headerCard: 'rgba(30, 18, 10, 0.28)', headerRing: 'rgba(255, 255, 255, 0.82)',
    navBg: '#6B4A2C', navFront: '#ffffff', tabColor: '#8A7A68', tabSelected: '#7A4E1C', tabBg: '#FFFDF8'
  },
  bamboo: {
    name: '翠竹', preview: 'linear-gradient(135deg, #3E6A4B 0%, #7CB08A 100%)',
    primary: '#4A7C59', primaryDeep: '#3E6A4B', primaryLight: '#7CB08A', onPrimary: '#FFFFFF',
    bg: '#F0F5F0', card: '#F8FBF8', text: '#2C3E2D', textLight: '#4F6B4F', textSecondary: '#527052',
    divider: '#D8E8D8', danger: '#B0524A', success: '#4E7A5C', warning: '#A97836', warningText: '#7A4E1C', info: '#496D8C',
    headerStart: '#3E6A4B', headerEnd: '#4A7C59', headerCard: 'rgba(10, 32, 18, 0.24)', headerRing: 'rgba(255, 255, 255, 0.82)',
    navBg: '#3E6A4B', navFront: '#ffffff', tabColor: '#7E8B7E', tabSelected: '#3E6A4B', tabBg: '#F8FBF8'
  },
  ocean: {
    name: '水蓝', preview: 'linear-gradient(135deg, #326785 0%, #7BB5D8 100%)',
    primary: '#3C7A9E', primaryDeep: '#326785', primaryLight: '#7BB5D8', onPrimary: '#FFFFFF',
    bg: '#F0F5FA', card: '#F8FBFD', text: '#2C3E50', textLight: '#46687C', textSecondary: '#527084',
    divider: '#D8E4ED', danger: '#B0524A', success: '#4E7A5C', warning: '#A97836', warningText: '#7A4E1C', info: '#496D8C',
    headerStart: '#326785', headerEnd: '#3C7A9E', headerCard: 'rgba(10, 28, 42, 0.24)', headerRing: 'rgba(255, 255, 255, 0.82)',
    navBg: '#326785', navFront: '#ffffff', tabColor: '#7E8B96', tabSelected: '#326785', tabBg: '#F8FBFD'
  },
  sakura: {
    name: '樱花粉', preview: 'linear-gradient(135deg, #7E3049 0%, #E8A7B9 100%)',
    primary: '#B4536F', primaryDeep: '#9E3F5B', primaryLight: '#E8A7B9', onPrimary: '#FFFFFF',
    bg: '#FFF5F7', card: '#FFFFFF', text: '#4A2B35', textLight: '#7A4A58', textSecondary: '#6E4350',
    divider: '#F0D8DF', danger: '#A84357', success: '#3F7355', warning: '#A97836', warningText: '#8A3F52', info: '#4C6285',
    headerStart: '#7E3049', headerEnd: '#B4536F', headerCard: 'rgba(60, 15, 30, 0.24)', headerRing: 'rgba(255, 255, 255, 0.82)',
    navBg: '#7E3049', navFront: '#ffffff', tabColor: '#9A7A84', tabSelected: '#9E3F5B', tabBg: '#FFFFFF'
  },
  cream: {
    name: '奶油黄', preview: 'linear-gradient(135deg, #6E4E18 0%, #E8C98A 100%)',
    primary: '#D9B25C', primaryDeep: '#B58A34', primaryLight: '#E8C98A', onPrimary: '#2E2113',
    bg: '#FFFBF0', card: '#FFFEF8', text: '#4A3A1E', textLight: '#7A6234', textSecondary: '#6B5528',
    divider: '#F0E2C4', danger: '#A34A3F', success: '#4E7A5C', warning: '#A97836', warningText: '#7A4E1C', info: '#496D8C',
    headerStart: '#6E4E18', headerEnd: '#8E6724', headerCard: 'rgba(50, 35, 10, 0.28)', headerRing: 'rgba(255, 255, 255, 0.82)',
    navBg: '#6E4E18', navFront: '#ffffff', tabColor: '#8A7A5A', tabSelected: '#8A5F1E', tabBg: '#FFFEF8'
  },
  lilac: {
    name: '藕荷紫', preview: 'linear-gradient(135deg, #5E426E 0%, #C3A9D4 100%)',
    primary: '#8A6A9E', primaryDeep: '#745687', primaryLight: '#C3A9D4', onPrimary: '#FFFFFF',
    bg: '#FBF6FC', card: '#FFFCFF', text: '#3F2C48', textLight: '#6E5478', textSecondary: '#624A6C',
    divider: '#EADCF0', danger: '#A34560', success: '#4E7A5C', warning: '#A97836', warningText: '#6E3F7A', info: '#496D8C',
    headerStart: '#5E426E', headerEnd: '#8A6A9E', headerCard: 'rgba(35, 15, 45, 0.26)', headerRing: 'rgba(255, 255, 255, 0.82)',
    navBg: '#5E426E', navFront: '#ffffff', tabColor: '#8A7A92', tabSelected: '#745687', tabBg: '#FFFCFF'
  },
  dark: {
    name: '暗夜', preview: 'linear-gradient(135deg, #1E2B28 0%, #8DB5B0 100%)',
    primary: '#8DB5B0', primaryDeep: '#6E9A95', primaryLight: '#5B8C85', onPrimary: '#16211B',
    bg: '#1A1D1A', card: '#252825', text: '#E0E8E0', textLight: '#9AAA9A', textSecondary: '#A8B6A8',
    divider: '#333833', danger: '#E08A7E', success: '#8CC39B', warning: '#D9B06E', warningText: '#E3BC7A', info: '#8FB4D6',
    headerStart: '#1E2B28', headerEnd: '#263A35', headerCard: 'rgba(0, 0, 0, 0.32)', headerRing: 'rgba(255, 255, 255, 0.72)',
    navBg: '#1E2B28', navFront: '#ffffff', tabColor: '#9AAA9A', tabSelected: '#8DB5B0', tabBg: '#252825'
  }
};

const THEME_ORDER = ['system', 'default', 'warm', 'bamboo', 'ocean', 'sakura', 'cream', 'lilac', 'dark'];

module.exports = {
  RESOURCE_META,
  RESOURCE_KEYS,
  CATEGORIES,
  ACHIEVEMENTS,
  DEFAULT_BUDGETS,
  LEVEL_TITLES,
  QUOTES,
  ENCOURAGEMENTS,
  THEMES,
  THEME_ORDER
};