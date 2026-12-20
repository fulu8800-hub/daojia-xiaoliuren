const x = require('../../utils/xiaoliuren.js');
const themeUtil = require('../../utils/theme.js');

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function fmtDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function fmtTime(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
// 主题：'light'=阳/白天太阳，'dark'=阴/夜晚月亮；选择持久化，首次按时间

// 五行色：夜间高亮版 / 白天深色版（弹窗恒为深底，恒用夜间版，见 utils COLORS）
const COLOR_NIGHT = { '大安': '#4BE3B0', '留连': '#FFC978', '速喜': '#FF6E63', '赤口': '#E8EDF2', '小吉': '#66CCFF', '空亡': '#C9B089', '留/空': '#FFC978', '乾卦': '#F8F1D8' };
const COLOR_DAY = { '大安': '#178a52', '留连': '#8b5a2b', '速喜': '#d93a2b', '赤口': '#5B6B82', '小吉': '#1A1A1A', '空亡': '#8b5a2b', '留/空': '#8b5a2b', '乾卦': '#9a7420' };
// 五行代表色（日/夜两套）：金=土黄/银白，土=棕色/亮棕金，夜间全部提亮保证深底清晰
const WX_DAY = { '木': '#178a52', '火': '#d93a2b', '土': '#8B5A2B', '金': '#C9A227', '水': '#1A1A1A' };
const WX_NIGHT = { '木': '#3ECF8E', '火': '#FF7A66', '土': '#E0A458', '金': '#E8EDF2', '水': '#66CCFF' };
const GUA_WX = { '乾': '金', '兑': '金', '离': '火', '震': '木', '巽': '木', '坎': '水', '艮': '土', '坤': '土' };
function wxColorOf(wx, theme) { return (theme === 'light' ? WX_DAY : WX_NIGHT)[wx] || ''; }
function guaColorOf(gua, theme) { return wxColorOf(GUA_WX[gua], theme); }

// 子午流注：时辰 -> 脏腑经络；地支方位五行
const ZANGFU = { '子': '胆', '丑': '肝', '寅': '肺', '卯': '大肠', '辰': '胃', '巳': '脾', '午': '心', '未': '小肠', '申': '膀胱', '酉': '肾', '戌': '心包', '亥': '三焦' };
const DIZHI_DIR = { '子': '北方坎水·玄武', '丑': '东北艮土', '寅': '东方震木·青龙', '卯': '东方震木·青龙', '辰': '东南巽木', '巳': '南方离火·朱雀', '午': '南方离火·朱雀', '未': '西南坤土', '申': '西方兑金·白虎', '酉': '西方兑金·白虎', '戌': '西北乾金', '亥': '北方坎水·玄武' };
const SHICHEN_INFO = { '子': ['23-1点', '夜半安眠'], '丑': ['1-3点', '深夜静养'], '寅': ['3-5点', '黎明将至'], '卯': ['5-7点', '日出东方'], '辰': ['7-9点', '晨光初盛'], '巳': ['9-11点', '日照渐强'], '午': ['11-13点', '日中阳盛'], '未': ['13-15点', '午后渐收'], '申': ['15-17点', '日影西斜'], '酉': ['17-19点', '日落西山'], '戌': ['19-21点', '暮色四合'], '亥': ['21-23点', '入夜归藏'] };
const ZANGFU_YI = { '胆': '宜安眠静养', '肝': '宜深睡养血', '肺': '宜清气呼吸', '大肠': '宜晨起排便', '胃': '宜进食消化', '脾': '宜运化吸收', '心': '宜小憩养神', '小肠': '宜吸收营养', '膀胱': '宜多饮排浊', '肾': '宜藏精休养', '心包': '宜放松心情', '三焦': '宜放松静养' };
const DIZHI_SHORT = { '子': '北方水', '丑': '东北土', '寅': '东方木', '卯': '东方木', '辰': '东南土', '巳': '南方火', '午': '南方火', '未': '西南土', '申': '西方金', '酉': '西方金', '戌': '西北土', '亥': '北方水' };
const QIJI = { '木': '木旺宜舒展', '火': '火旺宜静心', '土': '土旺宜安稳', '金': '金旺宜收敛', '水': '水旺宜静藏' };
const ZANGFU_WX = { '胆': 'mu', '肝': 'mu', '肺': 'jin', '大肠': 'jin', '胃': 'tu', '脾': 'tu', '心': 'huo', '小肠': 'huo', '膀胱': 'shui', '肾': 'shui', '心包': 'huo', '三焦': 'huo' };

Page({
  data: {
    matter: '',
    school: 'daojia',
    type: 'time',
    dateStr: '',
    timeStr: '',
    lunarText: '',
    ganzhiText: '',
    num1: 3, num2: 6, num3: 9,
    numIdx: [198 + 2, 198 + 5, 198 + 8],
    numOptions: Array.from({ length: 99 * 5 }, (_, i) => (i % 99) + 1),
    timeIdx: [0, 0, 0, 0, 0],
    yearOptions: Array.from({ length: 51 }, (_, i) => 2000 + i),
    monthOptions: Array.from({ length: 12 * 5 }, (_, i) => String((i % 12) + 1).padStart(2, '0')),
    dayOptions: Array.from({ length: 31 * 5 }, (_, i) => String((i % 31) + 1).padStart(2, '0')),
    hourOptions: Array.from({ length: 24 * 5 }, (_, i) => String(i % 24).padStart(2, '0')),
    minuteOptions: Array.from({ length: 60 * 5 }, (_, i) => String(i % 60).padStart(2, '0')),
    result: null,
    tool: '',
    selected: 2,
    bafangH: 320,
    theme: 'dark',
    nowFlash: false,
    shichenName: '',
    tianMain: '', tianSub: '', diMain: '', diSub: '', renMain: '', renSub: '',
    summaryText: '',
    sancaiLine: ''
  },

  onLoad() {
    this.setData({ theme: themeUtil.getTheme() });
    themeUtil.applyTabBar(this.data.theme);
    this.setNow();
  },
  onReady() { this.initStar(); },
  onShow() {
    if (this.getTabBar) { const tb = this.getTabBar(); if (tb) tb.setData({ selected: 0, theme: themeUtil.getTheme() }); }
    this.startStar();
    const t = themeUtil.getTheme();
    if (t !== this.data.theme) { this.setData({ theme: t }); this.applyThemeToResult(); }
    // 只在为空时补当前时间，不覆盖用户手选的时间
    if (!this.data.dateStr || !this.data.timeStr) this.setNow();
    else this.refreshLunar();
  },
  onHide() { this.stopStar(); },
  onUnload() { this.stopStar(); },

  // ===== 日期时间 =====
  setNow() {
    const now = new Date();
    this.setData(
      { dateStr: fmtDate(now), timeStr: fmtTime(now),
        timeIdx: [now.getFullYear() - 2000, 24 + now.getMonth(), 62 + now.getDate() - 1, 48 + now.getHours(), 120 + now.getMinutes()] },
      () => { this.refreshLunar(); }
    );
  },
  onTimeWheel(e) {
    const idx = e.detail.value;
    const y = 2000 + idx[0], mo = (idx[1] % 12) + 1;
    const maxDay = new Date(y, mo, 0).getDate();
    const d = Math.min((idx[2] % 31) + 1, maxDay);
    const hh = idx[3] % 24, mm = idx[4] % 60;
    const pad = n => String(n).padStart(2, '0');
    const recenter = (v, n) => (v < n || v >= n * 4) ? n * 2 + (v % n) : v;
    this.setData({
      timeIdx: [idx[0], recenter(idx[1], 12), recenter(62 + d - 1, 31), recenter(idx[3], 24), recenter(idx[4], 60)],
      dateStr: y + '-' + pad(mo) + '-' + pad(d),
      timeStr: pad(hh) + ':' + pad(mm)
    }, () => this.refreshLunar());
  },
  onNowTap() {
    this.setNow();
    this.setData({ nowFlash: true });
    setTimeout(() => this.setData({ nowFlash: false }), 700);
    wx.showToast({ title: '已填入当前时间', icon: 'none' });
    if (this.data.result && this.data.type === 'time') {
      setTimeout(() => this.doDivine(false), 60);
    }
  },
  onDateChange(e) {
    this.setData({ dateStr: e.detail.value }, () => { this.refreshLunar(); });
  },
  onTimeChange(e) {
    this.setData({ timeStr: e.detail.value }, () => { this.refreshLunar(); });
  },

  currentDate() {
    const ds = this.data.dateStr || '';
    const ts = this.data.timeStr || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ds) || !/^\d{2}:\d{2}$/.test(ts)) return new Date();
    const p = ds.split('-').map(Number);
    const q = ts.split(':').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2], q[0], q[1], 0);
    return isNaN(d.getTime()) ? new Date() : d;
  },

  refreshLunar() {
    const date = this.currentDate();
    const lunar = x.solarToLunar(date);
    const sc = x.shichenIndex(date.getHours());
    const dayGan = x.ganzhiDay(date);
    this.setData({
      lunarText: '农历' + (lunar.isLeap ? '闰' : '') + x.LUNAR_MONTH_NAMES[lunar.month - 1]
        + x.LUNAR_DAY_NAMES[lunar.day - 1] + ' · ' + x.SHICHEN[sc - 1] + '时',
      shichenName: x.SHICHEN[sc - 1],
      tianMain: x.SHICHEN[sc - 1] + '时',
      tianSub: SHICHEN_INFO[x.SHICHEN[sc - 1]][1] + ' ' + SHICHEN_INFO[x.SHICHEN[sc - 1]][0],
      diMain: DIZHI_DIR[x.SHICHEN[sc - 1]].split('·')[0].slice(0, 2),
      diSub: DIZHI_DIR[x.SHICHEN[sc - 1]].slice(2),
      renMain: ZANGFU[x.SHICHEN[sc - 1]] + '经当令',
      renSub: ZANGFU_YI[ZANGFU[x.SHICHEN[sc - 1]]],
      summaryText: '天时' + x.SHICHEN[sc - 1] + '时 → 地属' + DIZHI_SHORT[x.SHICHEN[sc - 1]] + ' → 应人体' + ZANGFU[x.SHICHEN[sc - 1]] + '经',
      sancaiLine: '天：北斗指' + x.SHICHEN[sc - 1] + '时 · 地：' + DIZHI_DIR[x.SHICHEN[sc - 1]].replace('·', '') + ' · 人：' + ZANGFU[x.SHICHEN[sc - 1]] + '经当令 · 气机：' + QIJI[DIZHI_SHORT[x.SHICHEN[sc - 1]].slice(-1)],
      ganzhiText: x.ganzhiYear(lunar.year) + '年 ' + x.ganzhiMonth(lunar.year, lunar.month) + '月 '
        + dayGan + '日 ' + x.ganzhiHour(dayGan[0], sc) + '时'
    });
  },

  // ===== 顶部星盘 =====
  // ===== 北斗七星 + 二十八宿动态星仪 =====
  initStar() {
    const q = wx.createSelectorQuery();
    q.select('#starCanvas').fields({ node: true, size: true }).exec(res => {
      if (!res[0] || !res[0].node) return;
      this._starCanvas = res[0].node;
      this._starW = res[0].width; this._starH = res[0].height;
      this._starDpr = (wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2;
      this.drawStar();
      this.startStar();
    });
  },
  startStar() {
    if (this._starCanvas && !this._starTimer) {
      this._starTimer = setInterval(() => this.drawStar(), 250);
    }
  },
  stopStar() {
    if (this._starTimer) { clearInterval(this._starTimer); this._starTimer = null; }
  },
  drawStar() {
    if (!this._starCanvas) return;
    const canvas = this._starCanvas, ctx = canvas.getContext('2d');
    const W = this._starW, H = this._starH, dpr = this._starDpr;
    if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const light = this.data.theme === 'light';
    const gold = light ? '#8A631C' : '#E6C77A';
    const ink = light ? '#2B241B' : '#F2E8D5';
    const sub = light ? '#6A5A45' : '#B8C6D8';
    const accent = light ? '#B45309' : '#F0A832';
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 4;
    const t = Date.now();
    // 盘底
    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    if (light) { bg.addColorStop(0, '#FBF3DE'); bg.addColorStop(0.75, '#F3E7CB'); bg.addColorStop(1, '#EAD9B4'); }
    else { bg.addColorStop(0, '#1B2A42'); bg.addColorStop(0.75, '#131F30'); bg.addColorStop(1, '#0C1524'); }
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.4; ctx.stroke();
    const ring = (r, w, color) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); };
    const pol = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // 当前时间（所选时间优先，指针平滑）
    const _now = new Date();
    const hourF = (this.data.timeIdx[3] % 24) + (this.data.timeIdx[4] % 60) / 60; // 高亮随所选时间
    const scIdx = Math.floor(((Math.floor(hourF) + 1) % 24) / 2); // 0子
    // 最外环：二十四节气（慢转）
    const JIEQI = ['立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至','小寒','大寒'];
    const starts = [[2,4],[2,19],[3,6],[3,21],[4,5],[4,20],[5,6],[5,21],[6,6],[6,21],[7,7],[7,23],[8,8],[8,23],[9,8],[9,23],[10,8],[10,24],[11,8],[11,22],[12,7],[12,22],[1,6],[1,20]];
    const dp = [_now.getFullYear(), _now.getMonth() + 1, _now.getDate()];
    // 当前节气：按月日先后找最后一个已到的节气（小寒/大寒在年初，不能按立春起的顺序直接比）
    let curJq = 21; // 1月6日前仍是上年冬至
    if (dp.length === 3) {
      const v = dp[1] * 100 + dp[2];
      starts.map(([m, d], i) => [m * 100 + d, i]).sort((a, b) => a[0] - b[0])
        .forEach(([sv, i]) => { if (v >= sv) curJq = i; });
    }
    const rot = 0; // 节气静态
    JIEQI.forEach((name, i) => {
      const a = -Math.PI / 2 + rot + i * Math.PI / 12;
      const [x0, y0] = pol(R * 0.945, a);
      ctx.save(); ctx.translate(x0, y0);
      if (i === curJq) { ctx.fillStyle = accent; ctx.font = 'bold ' + Math.max(10, R * 0.062) + 'px sans-serif'; }
      else {  ctx.fillStyle = ink; ctx.font = 'bold ' + Math.max(11, R * 0.066) + 'px sans-serif'; }
      ctx.fillText(name, 0, 0); ctx.restore();
    });
    ring(R * 0.875, 0.8, light ? 'rgba(138,99,28,.5)' : 'rgba(230,199,122,.45)');
    // 24 小时数字刻度
    for (let h = 0; h < 24; h++) {
      const a = -Math.PI / 2 + h * Math.PI / 12;
      const [x0, y0] = pol(R * 0.815, a);
      ctx.fillStyle = h === Math.floor(hourF) ? accent : ink;
      ctx.font = 'bold ' + Math.max(10, R * 0.058) + 'px sans-serif';
      ctx.fillText(String(h === 0 ? 24 : h), x0, y0);
    }
    // 脏腑大字环 + 养生提示（子胆丑肝寅肺卯大肠辰胃巳脾午心未小肠申膀胱酉肾戌心包亥三焦）
    const ZANG = ['胆','肝','肺','大肠','胃','脾','心','小肠','膀胱','肾','心包','三焦'];
    const TIPS = ['应入睡','忌熬夜','需熟睡','宜饮水','宜早餐','忌冰寒','宜午睡','宜运动','宜饮水','宜健身','宜晚餐','宜泡脚'];
    const ZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
    const ACT = ['细胞重生','细胞重生','细胞重生','排毒时间','消化时间','吸收时间','养心时间','强化血管','大量喝水','补充阳气','血液循环','细胞重生'];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6;
      const cur = i === scIdx;
      if (cur) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.815, a - Math.PI / 12, a + Math.PI / 12);
        ctx.arc(cx, cy, R * 0.40, a + Math.PI / 12, a - Math.PI / 12, true);
        ctx.closePath();
        ctx.fillStyle = light ? 'rgba(240,200,110,.55)' : 'rgba(240,168,50,.38)';
        ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
      }
      const [zx, zy] = pol(R * 0.72, a);
      const ZANG_WX = light
        ? ['#2E9E6B','#2E9E6B','#C9A227','#C9A227','#8B5A2B','#8B5A2B','#D93A2B','#D93A2B','#1A1A1A','#1A1A1A','#D93A2B','#D93A2B']
        : ['#3ECF8E','#3ECF8E','#E3B56E','#E3B56E','#E0A458','#E0A458','#FF7A66','#FF7A66','#66CCFF','#66CCFF','#FF7A66','#FF7A66'];
      ctx.fillStyle = ZANG_WX[i];
      
      ctx.font = 'bold ' + Math.max(12, R * (ZANG[i].length > 1 ? 0.082 : 0.105)) + 'px sans-serif';
      ctx.fillText(ZANG[i], zx, zy);
      
    }
    ring(R * 0.645, 0.8, light ? 'rgba(138,99,28,.5)' : 'rgba(230,199,122,.45)');
    // 十二时辰数字环（金带 1-12）
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.645, 0, Math.PI * 2);
    ctx.arc(cx, cy, R * 0.545, 0, Math.PI * 2, true);
    ctx.fillStyle = light ? 'rgba(176,116,32,.75)' : 'rgba(201,151,63,.70)';
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6;
      const [x0, y0] = pol(R * 0.595, a);
      ctx.fillStyle = i === scIdx ? (light ? '#7A3E00' : '#FFE9B0') : ink;
      ctx.font = 'bold ' + Math.max(11, R * 0.075) + 'px sans-serif';
      ctx.fillText(ZHI[i], x0, y0);
    }
    // 地支 + 时段动作小字环
    const GUA8 = ['离','坤','兑','乾','坎','艮','震','巽'];
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4;
      const [x0, y0] = pol(R * 0.50, a);
      ctx.fillStyle = guaColorOf(GUA8[i], light ? 'light' : 'dark');
      ctx.font = 'bold ' + Math.max(11, R * 0.07) + 'px sans-serif';
      ctx.fillText(GUA8[i], x0, y0);
    }
    ring(R * 0.405, 0.8, light ? 'rgba(138,99,28,.5)' : 'rgba(230,199,122,.45)');
    // 八卦爻画环（后天八卦：南离西南坤西兑西北乾北坎东北艮东震东南巽）
    const GUA_YAO = [[1,0,1],[0,0,0],[1,1,0],[1,1,1],[0,1,0],[0,0,1],[1,0,0],[0,1,1]]; // 自南顺时针 下中上
    const guaNames = ['离','坤','兑','乾','坎','艮','震','巽'];
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4; // 后天八卦南上北下东左西右：离上坎下震左兑右
      const [gx, gy] = pol(R * 0.335, a);
      ctx.save(); ctx.translate(gx, gy);
      ctx.fillStyle = light ? '#B03A2E' : '#FF7A66';
      GUA_YAO[i].forEach((yang, k) => {
        const yy = (1 - k) * R * 0.045;
        if (yang) ctx.fillRect(-R * 0.055, yy - R * 0.013, R * 0.11, R * 0.026);
        else { ctx.fillRect(-R * 0.055, yy - R * 0.013, R * 0.045, R * 0.026); ctx.fillRect(R * 0.01, yy - R * 0.013, R * 0.045, R * 0.026); }
      });
      ctx.restore();
    }
    // 中心太极阴阳鱼（缓转）
    const tr = R * 0.235, trot = (t / 90000) * Math.PI * 2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(trot);
    ctx.beginPath(); ctx.arc(0, 0, tr, Math.PI / 2, Math.PI * 1.5); ctx.arc(0, -tr / 2, tr / 2, Math.PI * 1.5, Math.PI / 2); ctx.arc(0, tr / 2, tr / 2, Math.PI * 1.5, Math.PI / 2, true); ctx.closePath();
    ctx.fillStyle = light ? '#2B241B' : '#0A1220'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, tr, Math.PI * 1.5, Math.PI / 2); ctx.arc(0, tr / 2, tr / 2, Math.PI / 2, Math.PI * 1.5); ctx.arc(0, -tr / 2, tr / 2, Math.PI / 2, Math.PI * 1.5, true); ctx.closePath();
    ctx.fillStyle = light ? '#FFFDF6' : '#F2E8D5'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -tr / 2, tr * 0.16, 0, Math.PI * 2); ctx.fillStyle = light ? '#FFFDF6' : '#F2E8D5'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, tr / 2, tr * 0.16, 0, Math.PI * 2); ctx.fillStyle = light ? '#2B241B' : '#0A1220'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, tr, 0, Math.PI * 2); ctx.strokeStyle = gold; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
    // 无指针：当前时辰扇区高亮（见上方扇区）
  },
  onMatterInput(e) { this.setData({ matter: e.detail.value }); },
  onSchoolTap(e) { this.setData({ school: e.currentTarget.dataset.v }); },
  onTypeTap(e) { this.setData({ type: e.currentTarget.dataset.v }); },
  onNumWheel(e) {
    const idx = e.detail.value;
    const vals = idx.map((i) => (i % 99) + 1);
    // 接近边缘时无感回中，实现 99->1 循环
    const recentered = idx.map((i, k) => (i < 99 || i >= 99 * 4) ? 198 + vals[k] - 1 : i);
    this.setData({ numIdx: recentered, num1: vals[0], num2: vals[1], num3: vals[2] });
  },
  onRandomNum() {
    const vals = [0, 1, 2].map(() => Math.floor(Math.random() * 99) + 1);
    this.setData({ numIdx: vals.map((v) => 198 + v - 1), num1: vals[0], num2: vals[1], num3: vals[2] });
  },

  onThemeTap(e) {
    const mode = e.currentTarget.dataset.mode;
    if (!mode || mode === this.data.theme) return;
    themeUtil.setTheme(mode);
    themeUtil.applyTabBar(mode);
    if (this.getTabBar) { const tb = this.getTabBar(); if (tb) tb.setData({ theme: mode }); }
    this.setData({ theme: mode }, () => {
      this.applyThemeToResult();
    this.drawStar();
        if (this.data.tool === 'bafang') this.drawBafang();
    });
    wx.showToast({ title: mode === 'light' ? '阳 · 白天太阳主题' : '阴 · 夜晚月亮主题', icon: 'none' });
  },
  colorMap() { return this.data.theme === 'light' ? COLOR_DAY : COLOR_NIGHT; },
  remapCells(rows) {
    const map = this.colorMap();
    const wxColor = { '木': map['大安'], '火': map['速喜'], '土': map['留连'], '金': map['赤口'], '水': map['小吉'] };
    return (rows || []).map((r) => ({
      name: r.name, guaWx: r.guaWx, guaSymbol: ({ '乾':'☰','兑':'☱','离':'☲','震':'☳','巽':'☴','坎':'☵','艮':'☶','坤':'☷' })[(r.name.split('·')[1] || '').replace('卦','')] || '', titleColor: wxColor[r.guaWx] || '',
      cells: r.cells.map((c) => ({ name: c.name, color: map[c.name] || c.color }))
    }));
  },
  applyThemeToResult() {
    const r = this.data.result;
    if (!r) return;
    const map = this.colorMap();
    const recolor = (p) => Object.assign({}, p, { color: map[p.name] || p.color });
    this.setData({
      'result.tian': recolor(r.tian), 'result.di': recolor(r.di), 'result.ren': recolor(r.ren),
      'result.detailPalace': recolor(r.detailPalace),
      'result.taiji': this.remapCells(r.taiji),
      'result.juxiang': this.remapCells(r.juxiang),
      'result.baguaJuxiang': r.baguaJuxiang ? Object.assign({}, r.baguaJuxiang, { color: guaColorOf(r.baguaJuxiang.gua || (r.baguaJuxiang.name || '').replace('卦', ''), this.data.theme) }) : r.baguaJuxiang
    });
  },
  themed(p) {
    const map = this.data.theme === 'light' ? COLOR_DAY : COLOR_NIGHT;
    return Object.assign({}, p, { color: map[p.name] || p.color, corner: Object.assign({}, x.PALACE_CORNERS[p.name], { g1: x.PALACE_CORNERS[p.name].ganzhi.split('/')[0], g2: x.PALACE_CORNERS[p.name].ganzhi.split('/')[1] }) });
  },

  onDivine() { this.doDivine(true); },
  doDivine(scroll) {
    const date = this.currentDate();
    const lunar = x.solarToLunar(date);
    const sc = x.shichenIndex(date.getHours());
    let nums;
    if (this.data.type === 'number') {
      nums = [Number(this.data.num1), Number(this.data.num2), Number(this.data.num3)];
      if (nums.some((n) => !n || n < 0)) {
        wx.showToast({ title: '请报三个数', icon: 'none' });
        return;
      }
    } else {
      nums = [lunar.month, lunar.day, sc];
    }
    const r = x.divine(nums[0], nums[1], nums[2]);
    const dayGan = x.ganzhiDay(date);
    this.setData({
      selected: 2,
      result: {
        matter: this.data.matter,
        school: this.data.school,
        type: this.data.type,
        nums,
        tian: this.themed(r.tian), di: this.themed(r.di), ren: this.themed(r.ren),
        lunarText: this.data.lunarText,
        shichenName: x.SHICHEN[sc - 1],
      tianMain: x.SHICHEN[sc - 1] + '时',
      tianSub: SHICHEN_INFO[x.SHICHEN[sc - 1]][1] + ' ' + SHICHEN_INFO[x.SHICHEN[sc - 1]][0],
      diMain: DIZHI_DIR[x.SHICHEN[sc - 1]].split('·')[0].slice(0, 2),
      diSub: DIZHI_DIR[x.SHICHEN[sc - 1]].slice(2),
      renMain: ZANGFU[x.SHICHEN[sc - 1]] + '经当令',
      renSub: ZANGFU_YI[ZANGFU[x.SHICHEN[sc - 1]]],
      summaryText: '天时' + x.SHICHEN[sc - 1] + '时 → 地属' + DIZHI_SHORT[x.SHICHEN[sc - 1]] + ' → 应人体' + ZANGFU[x.SHICHEN[sc - 1]] + '经',
      sancaiLine: '天：北斗指' + x.SHICHEN[sc - 1] + '时 · 地：' + DIZHI_DIR[x.SHICHEN[sc - 1]].replace('·', '') + ' · 人：' + ZANGFU[x.SHICHEN[sc - 1]] + '经当令 · 气机：' + QIJI[DIZHI_SHORT[x.SHICHEN[sc - 1]].slice(-1)],
      ganzhiText: x.ganzhiYear(lunar.year) + ' ' + x.ganzhiMonth(lunar.year, lunar.month) + ' ' + dayGan + ' ' + x.ganzhiHour(dayGan[0], sc),
        relations: x.relations(r.tian, r.di, r.ren, x.SHICHEN[sc - 1]),
        taiji: this.remapCells(x.zhuanTaiji(r.tian, r.di, r.ren)),
        juxiang: this.remapCells(x.sanGongJuXiang(r.tian, r.di, r.ren)),
        baguaJuxiang: (() => { const yao = [r.ren, r.di, r.tian].map((p) => p.jixiong.includes('吉') ? 1 : 0);
          const G = { '111':'乾','110':'兑','101':'离','100':'震','011':'巽','010':'坎','001':'艮','000':'坤' };
          const S = { '乾':'☰','兑':'☱','离':'☲','震':'☳','巽':'☴','坎':'☵','艮':'☶','坤':'☷' };
          const g = G[yao.join('')]; return { symbol: S[g], gua: g, name: g + '卦', color: guaColorOf(g, this.data.theme), yao: '人' + (yao[0]?'阳':'阴') + ' · 地' + (yao[1]?'阳':'阴') + ' · 天' + (yao[2]?'阳':'阴') }; })(),
        bafang: x.baFang(r.tian, r.ren, x.SHICHEN[sc - 1]),
        detail: x.PALACE_DETAIL[r.ren.name],
        detailName: r.ren.name, detailPalace: this.themed(r.ren),
        time: this.data.dateStr + ' ' + this.data.timeStr
      }
    });
    if (scroll) {
      wx.vibrateShort({ type: 'light' });
      setTimeout(() => wx.pageScrollTo({ selector: '.result', duration: 400 }), 80);
    }
  },

  onPalaceTap(e) {
    const palaces = [this.data.result.tian, this.data.result.di, this.data.result.ren];
    const p = palaces[e.currentTarget.dataset.i];
    this.setData({
      selected: Number(e.currentTarget.dataset.i),
      'result.detail': x.PALACE_DETAIL[p.name],
      'result.detailName': p.name,
      'result.detailPalace': p
    });
  },

  onToolTap(e) {
    const v = e.currentTarget.dataset.v;
    if (v === 'bafang') {
      const w = wx.getWindowInfo().windowWidth;
      this.setData({ tool: v, bafangH: Math.floor(w * 0.99) }, () => {
        setTimeout(() => this.drawBafang(), 30);
      });
    } else {
      this.setData({ tool: v });
    }
  },

  drawBafang() {
    const query = wx.createSelectorQuery();
    query.select('#bafangCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getWindowInfo().pixelRatio || 2;
      const S = res[0].width;
      canvas.width = S * dpr; canvas.height = S * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const light = this.data.theme === 'light';
      const th = light ? 'light' : 'dark';
      const line = light ? 'rgba(154,116,32,.6)' : 'rgba(214,180,106,.55)';
      const bgOuter = light ? '#fdf3d8' : '#1e314c';
      const bgInner = light ? '#fffaf0' : '#101d30';
      const palaceColors = this.colorMap();
      const tian = this.data.result.bafang.tianRing;
      const ren = this.data.result.bafang.renRing;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      const DIRS = ['南','西南','西','西北','北','东北','东','东南'];
      const N = 8;
      const cx = S / 2, cy = S / 2;
      const R = S / 2 - 6;
      const tianOuter = R * 0.80, tianInner = R * 0.52;
      const renOuter = R * 0.50, renInner = R * 0.24;
      const pol = (r, i) => {
        const a = -Math.PI / 2 + i * Math.PI * 2 / N;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      };
      const ring = (r, w, c) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };

      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2);
      ctx.fillStyle = bgOuter; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, tianOuter, 0, Math.PI*2); ctx.arc(cx, cy, tianInner, 0, Math.PI*2, true);
      ctx.fillStyle = light ? '#f6e7c3' : '#16283f'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, renOuter, 0, Math.PI*2); ctx.arc(cx, cy, renInner, 0, Math.PI*2, true);
      ctx.fillStyle = bgInner; ctx.fill();

      const drawSector = (item, i, rOut, rIn, pf, gf) => {
        const [tx, ty] = pol((rOut + rIn) / 2, i);
        ctx.fillStyle = palaceColors[item.palace] || (light ? '#3a2f1a' : '#f2e8d5');
        ctx.font = 'bold ' + pf + 'px sans-serif';
        ctx.fillText(item.palace, tx, ty - pf * 0.55);
        ctx.fillStyle = guaColorOf(item.gua, th);
        ctx.font = 'bold ' + gf + 'px sans-serif';
        ctx.fillText(item.gua, tx, ty + gf * 0.70);
        const a = -Math.PI / 2 + i * Math.PI * 2 / N - Math.PI / N;
        ctx.beginPath();
        ctx.moveTo(cx + rIn * Math.cos(a), cy + rIn * Math.sin(a));
        ctx.lineTo(cx + rOut * Math.cos(a), cy + rOut * Math.sin(a));
        ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.stroke();
      };
      tian.forEach((item, i) => drawSector(item, i, tianOuter, tianInner, 21, 17));
      ren.forEach((item, i) => drawSector(item, i, renOuter, renInner, 15, 13));
      ring(tianOuter, 1.5, line); ring(tianInner, 1.5, line);
      ring(renOuter, 1.5, line); ring(renInner, 1.5, line);

      ctx.beginPath(); ctx.arc(cx, cy, renInner - 2, 0, Math.PI*2);
      ctx.fillStyle = bgInner; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = palaceColors['空亡']; ctx.font = 'bold 18px sans-serif';
      ctx.fillText('空亡', cx, cy - 12);
      ctx.fillStyle = wxColorOf('土', th); ctx.font = 'bold 14px sans-serif';
      ctx.fillText('戊己', cx, cy + 12);

      // 外圈标注：八方向在整数格，干支在半格错开；同半径 R*0.90 落在圆盘外沿空白带，互不重叠不裁切
      const dirWx = {'南':'火','西南':'土','西':'金','西北':'金','北':'水','东北':'土','东':'木','东南':'木'};
      DIRS.forEach((d, i) => {
        const a = -Math.PI / 2 + i * Math.PI * 2 / N;
        ctx.fillStyle = wxColorOf(dirWx[d], th);
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(d, cx + R * 0.90 * Math.cos(a), cy + R * 0.90 * Math.sin(a));
      });
      // 干支标注放半格（0.5/1.5/...），与八方向角度错开22.5度
      const edge = [
        ['巳午未', 0.5, '火'], ['丙丁', 1.5, '火'], ['申酉戌', 2.5, '金'], ['庚辛', 3.5, '金'],
        ['亥子丑', 4.5, '水'], ['壬癸', 5.5, '水'], ['寅卯辰', 6.5, '木'], ['甲乙', 7.5, '木']
      ];
      edge.forEach(([t, k, wx]) => {
        const a = -Math.PI / 2 + k * Math.PI * 2 / N;
        ctx.fillStyle = wxColorOf(wx, th);
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(t, cx + R * 0.90 * Math.cos(a), cy + R * 0.90 * Math.sin(a));
      });
    });
  },
  onToolClose() { this.setData({ tool: '' }); },
  noop() {},

  onSave() {
    const records = wx.getStorageSync('records') || [];
    records.unshift(this.data.result);
    wx.setStorageSync('records', records.slice(0, 200));
    wx.showToast({ title: '已存一条记录' });
  }
});
