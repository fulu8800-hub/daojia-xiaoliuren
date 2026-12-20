// 道家小六壬排盘引擎（纯本地算法）
// 六宫顺序：大安→留连→速喜→赤口→小吉→空亡
const PALACES = [
  { name: '大安', color: '#4BE3B0', wuxing: '木', jixiong: '大吉', liushen: '青龙', fangwei: '东方', bagua: '震', season: '春', desc: '青龙木，东方震卦，春季。身未动，静而安泰，大吉但安逸少主动，如睡龙。数为一、四、五。' },
  { name: '留连', color: '#e3b56e', wuxing: '土', jixiong: '小凶', liushen: '腾蛇', fangwei: '四偏角', bagua: '巽坤乾艮', season: '四季', desc: '四方土，位在四偏角（巽坤乾艮），四季。缓慢停滞、拖延暗昧、纠缠暂留，是六神中唯一不完全确定之宫。数为二、七、八。' },
  { name: '速喜', color: '#FF6E63', wuxing: '火', jixiong: '中吉', liushen: '朱雀', fangwei: '南方', bagua: '离', season: '夏', desc: '朱雀火，南方离卦，夏季。迅速喜庆，火势迅猛但后劲不足，好事不长久，忌拖延。数为三、六、九。' },
  { name: '赤口', color: '#FFFFFF', wuxing: '金', jixiong: '中凶', liushen: '白虎', fangwei: '西方', bagua: '兑', season: '秋', desc: '白虎金，西方兑卦，秋季。惊恐凶险、口舌官非、伤灾破财，中凶而有事甚于大凶。数为四、一、二。' },
  { name: '小吉', color: '#66CCFF', wuxing: '水', jixiong: '小吉', liushen: '玄武', fangwei: '北方', bagua: '坎', season: '冬', desc: '玄武水，北方坎卦，冬季。溪流之水，往好发展但缓慢、成效不大，须加倍努力。数为五、三、八。' },
  { name: '空亡', color: '#c9b089', wuxing: '土', jixiong: '大凶', liushen: '勾陈', fangwei: '中央', bagua: '坤艮', season: '四季', desc: '勾陈土，中央中宫，不在四季。大凶，忧虑无结果、诸事不成，然外阳内阴，非全然大凶。数为六、五、十。' }
];

const SHICHEN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 三数起卦：天宫从大安起数 n1，地宫从天宫起数 n2，人宫从地宫起数 n3
function divine(n1, n2, n3) {
  const norm = (n) => (n === 0 ? 10 : Math.abs(Math.floor(n)));
  const tian = (norm(n1) - 1) % 6;
  const di = (tian + norm(n2) - 1) % 6;
  const ren = (di + norm(n3) - 1) % 6;
  return {
    tian: PALACES[tian],
    di: PALACES[di],
    ren: PALACES[ren],
    indexes: [tian, di, ren]
  };
}

function shichenIndex(hour) {
  // 子时 23-1，丑时 1-3，依此类推，返回 1-12
  return Math.floor(((hour + 1) % 24) / 2) + 1;
}

// 农历换算（1900-2100 标准农历信息表）
const LUNAR_INFO = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
  0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
  0x0d520
];

function leapMonth(year) {
  return LUNAR_INFO[year - 1900] & 0xf;
}
function leapDays(year) {
  if (!leapMonth(year)) return 0;
  return (LUNAR_INFO[year - 1900] & 0x10000) ? 30 : 29;
}
function monthDays(year, month) {
  return (LUNAR_INFO[year - 1900] & (0x10000 >> month)) ? 30 : 29;
}
function yearDays(year) {
  let sum = 348;
  for (let i = 0x8000; i > 0x8; i >>= 1) {
    sum += (LUNAR_INFO[year - 1900] & i) ? 1 : 0;
  }
  return sum + leapDays(year);
}

// 公历转农历，返回 {year, month, day, isLeap}
function solarToLunar(date) {
  let offset = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(1900, 0, 31)) / 86400000);
  let year = 1900;
  let days = 0;
  for (; year < 2101 && offset > 0; year++) {
    days = yearDays(year);
    offset -= days;
  }
  if (offset < 0) {
    offset += days;
    year--;
  }
  const leap = leapMonth(year);
  let isLeap = false;
  let month = 1;
  for (; month < 13 && offset > 0; month++) {
    if (leap > 0 && month === leap + 1 && !isLeap) {
      month--;
      isLeap = true;
      days = leapDays(year);
    } else {
      days = monthDays(year, month);
    }
    if (isLeap && month === leap + 1) isLeap = false;
    offset -= days;
  }
  if (offset === 0 && leap > 0 && month === leap + 1) {
    if (isLeap) isLeap = false;
    else {
      isLeap = true;
      month--;
    }
  }
  if (offset < 0) {
    offset += days;
    month--;
  }
  return { year, month, day: offset + 1, isLeap };
}

const LUNAR_MONTH_NAMES = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const LUNAR_DAY_NAMES = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
];

function ganzhiYear(year) {
  return GAN[(year - 4) % 10] + ZHI[(year - 4) % 12];
}
function ganzhiDay(date) {
  // 以 1900-01-31（甲辰日）为基准
  const offset = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(1900, 0, 31)) / 86400000);
  const idx = ((offset + 40) % 60 + 60) % 60;
  return GAN[idx % 10] + ZHI[idx % 12];
}

module.exports = {
  PALACES, SHICHEN, divine, shichenIndex, solarToLunar,
  LUNAR_MONTH_NAMES, LUNAR_DAY_NAMES, ganzhiYear, ganzhiDay
};

// ---- 邵一尘道家小六壬宫位详表 ----
const PALACE_DETAIL = {
  '大安': { dizhiFangwei: '寅、卯、辰', tianganFangwei: '甲、乙', tianganWuxing: '甲、乙', dizhiWuxing: '寅、卯', dizhiShunxu: '丑、寅', tianganShunxu: '癸、甲', shiErGong: '事业宫(外)，命宫(内)', liuDao: '人道，主宫天权，次宫天艺，位在修罗道', paiming: '1，7', weizhi: '1，6', tianqi: '阴天，或风和日丽', jibing: '肝胆，四肢，左腿' },
  '留连': { dizhiFangwei: '辰、戌、丑、未', tianganFangwei: '戊、己', tianganWuxing: '戊、己', dizhiWuxing: '辰、戌、丑、未', dizhiShunxu: '卯、辰', tianganShunxu: '丁、戊', shiErGong: '田宅宫(外)，奴仆宫(内)', liuDao: '修罗道，主宫天奸，次宫天福，位在佛道', paiming: '2，8', weizhi: '2，7', tianqi: '阴沉，多云', jibing: '脾胃，腹部，消化系统' },
  '速喜': { dizhiFangwei: '巳、午、未', tianganFangwei: '丙、丁', tianganWuxing: '丙、丁', dizhiWuxing: '巳、午', dizhiShunxu: '辰、巳', tianganShunxu: '乙、丙', shiErGong: '感情宫(外)，夫妻宫(内)', liuDao: '佛道，主宫天贵，次宫天破，位在畜生道', paiming: '3，9', weizhi: '4，9', tianqi: '晴天，炎热', jibing: '心脏，眼睛，血液，炎症' },
  '赤口': { dizhiFangwei: '申、酉、戌', tianganFangwei: '庚、辛', tianganWuxing: '庚、辛', dizhiWuxing: '申、酉', dizhiShunxu: '未、申', tianganShunxu: '己、庚', shiErGong: '疾厄宫(外)，兄弟宫(内)', liuDao: '畜生道，主宫天刃，次宫天寿，位在仙道', paiming: '4，10', weizhi: '5，10', tianqi: '大风，干燥', jibing: '肺，呼吸道，口腔，牙齿' },
  '小吉': { dizhiFangwei: '亥、子、丑', tianganFangwei: '壬、癸', tianganWuxing: '壬、癸', dizhiWuxing: '亥、子', dizhiShunxu: '戌、亥', tianganShunxu: '壬、甲', shiErGong: '驿马宫(外)，子女宫(内)', liuDao: '仙道，主宫天文，次宫天驿，位在鬼道', paiming: '5，11', weizhi: '3，8', tianqi: '可能有细雨', jibing: '肾脏，膀胱，性病，浮肿，寒邪，生殖系统' },
  '空亡': { dizhiFangwei: '辰、戌、丑、未', tianganFangwei: '戊、己', tianganWuxing: '戊、己', dizhiWuxing: '辰、戌、丑、未', dizhiShunxu: '戌、亥', tianganShunxu: '戊、己', shiErGong: '福德宫(外)，父母宫(内)', liuDao: '鬼道，主宫天厄，次宫天孤，位在人道', paiming: '6，12', weizhi: '5，10', tianqi: '雾霾，阴冷', jibing: '脾胃，虚弱，忧思' }
};

const WUXING_SHENG = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
const WUXING_KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
const PALACE_BY_WUXING = { '木': '大安', '火': '速喜', '金': '赤口', '水': '小吉', '土': '留/空' };

function palaceOfWuxing(wx) { return PALACE_BY_WUXING[wx]; }
function shengWo(wx) { return Object.keys(WUXING_SHENG).find((k) => WUXING_SHENG[k] === wx); }
function keWo(wx) { return Object.keys(WUXING_KE).find((k) => WUXING_KE[k] === wx); }

// 转换太极：以天/地/人三宫各为太极，看六亲落宫
function zhuanTaiji(tian, di, ren) {
  const rows = [
    { name: '父母', fn: (wx) => palaceOfWuxing(shengWo(wx)) },
    { name: '妻财', fn: (wx) => palaceOfWuxing(WUXING_KE[wx]) },
    { name: '官鬼', fn: (wx) => palaceOfWuxing(keWo(wx)) },
    { name: '兄弟', fn: (wx) => palaceOfWuxing(wx) === '留/空' && wx === '土' ? '留/空' : [tian, di, ren].find((p) => p.wuxing === wx).name },
    { name: '子孙', fn: (wx) => palaceOfWuxing(WUXING_SHENG[wx]) }
  ];
  const COLORS = { '大安': '#4BE3B0', '留连': '#E3B56E', '速喜': '#FF6E63', '赤口': '#FFFFFF', '小吉': '#66CCFF', '空亡': '#C9B089', '留/空': '#E3B56E', '乾卦': '#F8F1D8' };
  return rows.map((r) => ({ name: r.name, cells: [tian, di, ren].map((p) => { const n = r.fn(p.wuxing); return { name: n, color: COLORS[n] }; }) }));
}

// 三宫具象（语雀《三宫具象法》）：天盘[人,天,地] 地盘[天,地,人] 人盘[天,人,地]
// 吉宫阳爻、凶宫阴爻成卦；卦五行与被具象宫五行定六亲变换，同一变换作用于原三宫
const GUA_WUXING = { '乾': '金', '兑': '金', '离': '火', '震': '木', '巽': '木', '坎': '水', '艮': '土', '坤': '土' };
const YAO_GUA = { '111': '乾', '110': '兑', '101': '离', '100': '震', '011': '巽', '010': '坎', '001': '艮', '000': '坤' }; // 下中上
const YANG_PALACE = { '大安': 1, '速喜': 1, '小吉': 1, '留连': 0, '赤口': 0, '空亡': 0 };
function transformPalace(palace, kind) {
  const wx = palace.wuxing;
  const target = kind === '父母' ? shengWo(wx) : kind === '子孙' ? WUXING_SHENG[wx]
    : kind === '妻财' ? WUXING_KE[wx] : kind === '官鬼' ? keWo(wx) : wx;
  if (target === '土') return '留/空';
  return palaceOfWuxing(target);
}
function sanGongJuXiang(tian, di, ren) {
  const COLORS = { '大安': '#4BE3B0', '留连': '#E3B56E', '速喜': '#FF6E63', '赤口': '#FFFFFF', '小吉': '#66CCFF', '空亡': '#C9B089', '留/空': '#E3B56E' };
  const pans = [
    { name: '天', order: [ren, tian, di], target: tian },
    { name: '地', order: [tian, di, ren], target: di },
    { name: '人', order: [tian, ren, di], target: ren }
  ];
  return pans.map((pan) => {
    const yao = pan.order.slice().reverse().map((p) => YANG_PALACE[p.name]).join(''); // 下中上
    const gua = YAO_GUA[yao];
    const guaWx = GUA_WUXING[gua];
    const tw = pan.target.wuxing;
    const kind = guaWx === tw ? '兄弟' : WUXING_SHENG[guaWx] === tw ? '父母'
      : WUXING_SHENG[tw] === guaWx ? '子孙' : WUXING_KE[tw] === guaWx ? '妻财' : '官鬼';
    return {
      name: pan.name + '·' + gua + '卦', guaWx: GUA_WUXING[gua],
      cells: [tian, di, ren].map((p) => { const n = transformPalace(p, kind); return { name: n, color: COLORS[n] }; })
    };
  });
}

// 八卦八方（语雀《道家小六壬神通》风水篇规则）
// 固定底盘：南上北下东左西右，四正大安/速喜/赤口/小吉，四角四留连配巽坤乾艮，空亡居中
const BA_POS = ['南', '西南', '西', '西北', '北', '东北', '东', '东南']; // 自南顺时针
const BA_BASE = [
  { palace: '速喜', gua: '离' }, { palace: '留连', gua: '坤' },
  { palace: '赤口', gua: '兑' }, { palace: '留连', gua: '乾' },
  { palace: '小吉', gua: '坎' }, { palace: '留连', gua: '艮' },
  { palace: '大安', gua: '震' }, { palace: '留连', gua: '巽' }
];
const ZHI_POS = { '子': 4, '丑': 5, '寅': 6, '卯': 6, '辰': 7, '巳': 7, '午': 0, '未': 1, '申': 2, '酉': 2, '戌': 3, '亥': 4 };
function baRing(anchorPalace, shichenName) {
  const anchorIdx = BA_BASE.findIndex((b) => b.palace === anchorPalace);
  if (anchorIdx < 0) return BA_BASE.slice(); // 空亡居中，不转
  const shift = ZHI_POS[shichenName] - anchorIdx;
  return BA_POS.map((_, pos) => BA_BASE[((pos - shift) % 8 + 8) % 8]);
}
function baFang(tian, ren, shichenName) {
  return { tianRing: baRing(tian.name, shichenName), renRing: baRing(ren.name, shichenName), center: '空亡' };
}
const BA_FANG = BA_BASE;

// 三宫关系 + 体用（落宫为体，时辰为用）
const ZHI_WUXING = { '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火', '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水' };
function relation(a, b) {
  if (a === b) return '比';
  if (WUXING_SHENG[a] === b) return '生';
  if (WUXING_KE[a] === b) return '克';
  if (WUXING_SHENG[b] === a) return '被生';
  return '被克';
}
function relLabel(aName, aWx, bName, bWx) {
  if (aWx === bWx) return aName + bName + '比';
  if (WUXING_SHENG[aWx] === bWx) return aName + '生' + bName;
  if (WUXING_KE[aWx] === bWx) return aName + '克' + bName;
  if (WUXING_SHENG[bWx] === aWx) return bName + '生' + aName;
  return bName + '克' + aName;
}
function relations(tian, di, ren, shichenName) {
  const yong = ZHI_WUXING[shichenName];
  const r4 = relation(ren.wuxing, yong);
  return [
    relLabel('人', ren.wuxing, '天', tian.wuxing),
    relLabel('地', di.wuxing, '人', ren.wuxing),
    relLabel('天', tian.wuxing, '地', di.wuxing),
    r4 === '比' ? '体用比' : r4 === '生' ? '体生用' : r4 === '克' ? '体克用' : r4 === '被生' ? '用生体' : '用克体'
  ];
}

// 四柱干支
function ganzhiMonth(year, lunarMonth) {
  const ganIdx = ((year - 4) % 10 + 10) % 10;
  const startGan = [2, 4, 6, 8, 0][ganIdx % 5]; // 甲己丙作首
  return GAN[(startGan + lunarMonth - 1) % 10] + ZHI[(lunarMonth + 1) % 12];
}
function ganzhiHour(dayGan, shichenIdx) {
  const dayGanIdx = GAN.indexOf(dayGan);
  const startGan = [0, 2, 4, 6, 8][dayGanIdx % 5]; // 甲己甲作首
  return GAN[(startGan + shichenIdx - 1) % 10] + ZHI[shichenIdx - 1];
}

module.exports.PALACE_DETAIL = PALACE_DETAIL;
module.exports.zhuanTaiji = zhuanTaiji;
module.exports.sanGongJuXiang = sanGongJuXiang;
module.exports.BA_FANG = BA_FANG;
module.exports.baFang = baFang;
module.exports.relations = relations;
module.exports.ganzhiMonth = ganzhiMonth;
module.exports.ganzhiHour = ganzhiHour;
const PALACE_CORNERS = {
  '大安': { bagua: '震/巽', ganzhi: '甲丁/寅卯', shengxiao: '龙' },
  '留连': { bagua: '坤/艮', ganzhi: '丁己/辰巳', shengxiao: '蛇' },
  '速喜': { bagua: '离', ganzhi: '丙丁/巳午', shengxiao: '雀' },
  '赤口': { bagua: '乾/兑', ganzhi: '庚癸/申酉', shengxiao: '虎' },
  '小吉': { bagua: '坎', ganzhi: '壬癸/亥子', shengxiao: '武' },
  '空亡': { bagua: '坤/艮', ganzhi: '戊己/辰戌', shengxiao: '陈' }
};
module.exports.PALACE_CORNERS = PALACE_CORNERS;
