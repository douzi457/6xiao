/**
 * 数学应用题 · 在线练习
 * 模式：读题 → 填空作答 → 立即判分 → 显示算式讲解 → 交卷看错题回顾
 * 题目由模板 + 随机数组合生成，不照抄教材原文；答案均为数值（含小数用一位/两位小数）。
 * 自包含：不依赖 js/common.js（笔画页同款做法），便于 build 内联与单文件测试。
 */

const WP_TOOL_FIELDS = ['grade', 'count', 'timeLimit'];
const WP_GRADE_NAMES = ['一', '二', '三', '四', '五', '六'];
let wpProblems = [];
let wpStartTime = 0;
let wpTimer = null;
let wpSubmitted = false;
let wpCombo = 0;
let wpMaxCombo = 0;
let wpAnswered = 0;

// ============================================================
//  小工具
// ============================================================
function wpRi(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function wpPick(arr) { return arr[wpRi(0, arr.length - 1)]; }
function wpShuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function wpRound(v, dec) {
  const f = Math.pow(10, dec);
  return Math.round(v * f) / f;
}
// 格式化答案：整数不带小数点，小数按 dec 位显示
function wpFmtAns(ans, dec) {
  return dec > 0 ? Number(ans).toFixed(dec) : String(ans);
}
// 数值判分：整数要求精确相等；小数允许 0.01 以内的舍入误差
function wpCheckNumeric(userStr, ans, tol) {
  const v = parseFloat(String(userStr).trim());
  if (isNaN(v)) return { ok: false, nan: true };
  return { ok: Math.abs(v - ans) <= tol, nan: false };
}

function toggleSidebar() {
  const sb = document.querySelector('.sidebar');
  const ov = document.querySelector('.sidebar-overlay');
  if (!sb) return;
  sb.classList.toggle('open');
  if (ov) ov.classList.toggle('show');
}

function showToast(msg, duration) {
  duration = duration || 2000;
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1f2329;color:#fff;padding:12px 24px;border-radius:8px;font-size:14px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.15);';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.3s'; setTimeout(() => el.remove(), 300); }, duration);
}

function wpLoadSettings() {
  try {
    const s = localStorage.getItem('wordProblemTool');
    return s ? JSON.parse(s) : {};
  } catch (e) { return {}; }
}
function wpSaveSettings() {
  try {
    const data = {};
    WP_TOOL_FIELDS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      data[id] = el.type === 'checkbox' ? el.checked : el.value;
    });
    localStorage.setItem('wordProblemTool', JSON.stringify(data));
  } catch (e) {}
}

// ============================================================
//  题目模板：每模板返回 {tpl, nums, text, question, ans, unit, dec, tol, idea, equation}
//  nums 供测试脚本独立重算答案；equation 必须含最终得数。
//  年级递进：1-2 年级加减 / 表内乘除；3 年级乘除；4-6 年级多步 / 小数 / 分数 / 百分数 / 圆
// ============================================================
function wpMk(tpl, nums, text, question, ans, unit, dec, idea, equation) {
  return {
    tpl, nums, text, question, ans, unit, dec: dec || 0,
    tol: dec > 0 ? 0.011 : 0, idea, equation,
    key: text + '|' + question,
    answered: false, userAns: '', isCorrect: false,
  };
}

const WP_TEMPLATES = {
  // ---- 一年级：加减应用题（100以内）----
  1: [
    function () {
      const a = wpRi(2, 9), b = wpRi(2, 9);
      return wpMk('g1-buy-add', { a, b },
        `小明买铅笔花了 ${a} 元，买橡皮花了 ${b} 元，`, '一共花了多少元？',
        a + b, '元', 0,
        '求“一共”，用加法：把两部分合起来。',
        `${a} + ${b} = ${a + b}（元）`);
    },
    function () {
      const a = wpRi(10, 20), b = wpRi(2, a - 1);
      return wpMk('g1-pick-sub', { a, b },
        `树上原来有 ${a} 个苹果，摘下了 ${b} 个，`, '还剩多少个苹果？',
        a - b, '个', 0,
        '摘下就是减少，用减法：原来的减去摘下的。',
        `${a} - ${b} = ${a - b}（个）`);
    },
    function () {
      const a = wpRi(10, 20), b = wpRi(2, a - 1);
      return wpMk('g1-give-sub', { a, b },
        `小红有 ${a} 颗糖，送给弟弟 ${b} 颗，`, '还剩多少颗糖？',
        a - b, '颗', 0,
        '送出去就是减少，用减法。',
        `${a} - ${b} = ${a - b}（颗）`);
    },
    function () {
      const a = wpRi(3, 15), b = wpRi(3, 15);
      return wpMk('g1-flowers-add', { a, b },
        `红花有 ${a} 朵，黄花有 ${b} 朵，`, '两种花一共有多少朵？',
        a + b, '朵', 0,
        '求“一共”，用加法。',
        `${a} + ${b} = ${a + b}（朵）`);
    },
    function () {
      const a = wpRi(11, 20), b = wpRi(2, a - 1);
      return wpMk('g1-more-sub', { a, b },
        `小刚有 ${a} 支铅笔，小丽有 ${b} 支铅笔，`, '小刚比小丽多多少支铅笔？',
        a - b, '支', 0,
        '求“多多少”，用减法：多的减去少的。',
        `${a} - ${b} = ${a - b}（支）`);
    },
    function () {
      const a = wpRi(2, 9), b = wpRi(2, 9);
      return wpMk('g1-line-add', { a, b },
        `小朋友们排队，小明前面有 ${a} 人，后面有 ${b} 人，`, '这一队一共有多少人？',
        a + b + 1, '人', 0,
        '前面的人 + 后面的人，别忘了再加上小明自己。',
        `${a} + ${b} + 1 = ${a + b + 1}（人）`);
    },
    function () {
      const a = wpRi(12, 20), b = wpRi(2, a - 1);
      return wpMk('g1-eat-sub', { a, b },
        `妈妈买了 ${a} 个橘子，吃了 ${b} 个，`, '还剩多少个橘子？',
        a - b, '个', 0,
        '吃掉就是减少，用减法。',
        `${a} - ${b} = ${a - b}（个）`);
    },
    function () {
      const a = wpRi(10, 30), b = wpRi(5, 20);
      return wpMk('g1-books-add', { a, b },
        `书架上原来有 ${a} 本书，妈妈又放上 ${b} 本，`, '现在一共有多少本书？',
        a + b, '本', 0,
        '原来有的加上又放上的，就是现在的。',
        `${a} + ${b} = ${a + b}（本）`);
    },
  ],

  // ---- 二年级：加减 + 表内乘除 ----
  2: [
    function () {
      const a = wpRi(2, 9), b = wpRi(2, 9);
      return wpMk('g2-groups-mul', { a, b },
        `做操时每组站 ${a} 人，有 ${b} 组，`, '一共有多少人？',
        a * b, '人', 0,
        '每组人数 × 组数 = 总人数。',
        `${a} × ${b} = ${a * b}（人）`);
    },
    function () {
      const b = wpRi(2, 9), q = wpRi(2, 9), a = b * q;
      return wpMk('g2-share-div', { a, b, q },
        `${a} 个苹果平均分给 ${b} 个小朋友，`, '每个小朋友分到几个苹果？',
        q, '个', 0,
        '平均分用除法：总数 ÷ 人数 = 每人分到的个数。',
        `${a} ÷ ${b} = ${q}（个）`);
    },
    function () {
      const a = wpRi(2, 9), b = wpRi(2, 9);
      return wpMk('g2-row-mul', { a, b },
        `花坛里每排种 ${a} 棵花，种了 ${b} 排，`, '一共种了多少棵花？',
        a * b, '棵', 0,
        '每排棵数 × 排数 = 总棵数。',
        `${a} × ${b} = ${a * b}（棵）`);
    },
    function () {
      const a = wpRi(2, 9), b = wpRi(2, 9);
      return wpMk('g2-pen-mul', { a, b },
        `一支钢笔 ${a} 元，买 ${b} 支，`, '一共要付多少元？',
        a * b, '元', 0,
        '单价 × 数量 = 总价。',
        `${a} × ${b} = ${a * b}（元）`);
    },
    function () {
      const b = wpRi(10, 30), c = wpRi(5, 20), a = b + c + wpRi(5, 40);
      return wpMk('g2-money-2step', { a, b, c },
        `小明带了 ${a} 元，买书花了 ${b} 元，又买本子花了 ${c} 元，`, '还剩多少元？',
        a - b - c, '元', 0,
        '带的钱连续减去两次花的钱，就是剩下的。',
        `${a} - ${b} - ${c} = ${a - b - c}（元）`);
    },
    function () {
      const a = wpRi(20, 50), b = wpRi(5, a - 5), c = wpRi(5, 20);
      return wpMk('g2-eggs-2step', { a, b, c },
        `篮子里有 ${a} 个鸡蛋，吃了 ${b} 个，妈妈又买来 ${c} 个，`, '现在一共有多少个鸡蛋？',
        a - b + c, '个', 0,
        '先减去吃掉的，再加上新买的。',
        `${a} - ${b} + ${c} = ${a - b + c}（个）`);
    },
    function () {
      const a = wpRi(2, 9), b = wpRi(2, 9);
      return wpMk('g2-bus-mul', { a, b },
        `每辆车可以坐 ${a} 人，${b} 辆车`, '一共可以坐多少人？',
        a * b, '人', 0,
        '每辆车的人数 × 辆数 = 总人数。',
        `${a} × ${b} = ${a * b}（人）`);
    },
    function () {
      const b = wpRi(2, 9), q = wpRi(2, 9), a = b * q;
      return wpMk('g2-candy-div', { a, b, q },
        `${a} 块糖平均分给 ${b} 个小朋友，`, '每人分到几块糖？',
        q, '块', 0,
        '平均分用除法。',
        `${a} ÷ ${b} = ${q}（块）`);
    },
  ],

  // ---- 三年级：乘除应用题 ----
  3: [
    function () {
      const a = wpRi(11, 99), b = wpRi(2, 9);
      return wpMk('g3-box-mul', { a, b },
        `每箱装 ${a} 个苹果，${b} 箱`, '一共装了多少个苹果？',
        a * b, '个', 0,
        '每箱个数 × 箱数 = 总个数。',
        `${a} × ${b} = ${a * b}（个）`);
    },
    function () {
      const b = wpRi(2, 9), q = wpRi(10, 60), a = b * q;
      return wpMk('g3-buy-div', { a, b, q },
        `小红有 ${a} 元，每本笔记本 ${b} 元，`, '她可以买几本笔记本？',
        q, '本', 0,
        '求一个数里有几个另一个数，用除法。',
        `${a} ÷ ${b} = ${q}（本）`);
    },
    function () {
      const a = wpRi(10, 24), b = wpRi(2, 9), c = wpRi(2, 9);
      return wpMk('g3-pens-2step', { a, b, c },
        `每盒有 ${a} 支彩笔，买了 ${b} 盒，又买了 ${c} 支散装的，`, '一共有多少支彩笔？',
        a * b + c, '支', 0,
        '先算整盒的一共有多少支，再加上散装的。',
        `${a} × ${b} + ${c} = ${a * b + c}（支）`);
    },
    function () {
      const b = wpRi(2, 9), q = wpRi(4, 12), a = b * q;
      return wpMk('g3-class-div', { a, b, q },
        `${a} 名同学平均分成 ${b} 组，`, '每组有多少名同学？',
        q, '名', 0,
        '平均分用除法：总人数 ÷ 组数 = 每组人数。',
        `${a} ÷ ${b} = ${q}（名）`);
    },
    function () {
      const b = wpRi(2, 9), c = wpRi(2, 9);
      const spent = b * c;
      const a = Math.ceil(spent / 10) * 10 + wpRi(10, 50);
      return wpMk('g3-change-2step', { a, b, c },
        `小明带了 ${a} 元，买了 ${b} 个单价 ${c} 元的面包，`, '应找回多少元？',
        a - spent, '元', 0,
        '先算一共花了多少钱，再用带的钱减去花的钱。',
        `${b} × ${c} = ${spent}（元），${a} - ${spent} = ${a - spent}（元）`);
    },
    function () {
      const a = wpRi(11, 99), b = wpRi(2, 9);
      return wpMk('g3-read-mul', { a, b },
        `小华每天读 ${a} 页书，${b} 天`, '一共读了多少页？',
        a * b, '页', 0,
        '每天读的页数 × 天数 = 一共读的页数。',
        `${a} × ${b} = ${a * b}（页）`);
    },
    function () {
      const a = wpRi(11, 60), b = wpRi(2, 6);
      return wpMk('g3-walk-mul', { a, b },
        `一个人每小时走 ${a} 千米，${b} 小时`, '一共走了多少千米？',
        a * b, '千米', 0,
        '每小时走的路程 × 时间 = 总路程。',
        `${a} × ${b} = ${a * b}（千米）`);
    },
    function () {
      const a = wpRi(5, 20), b = wpRi(2, 9), c = wpRi(2, 15);
      return wpMk('g3-plant-2step', { a, b, c },
        `花坛里每行种 ${a} 棵花，种了 ${b} 行，还差 ${c} 棵没有种，`, '一共要种多少棵花？',
        a * b + c, '棵', 0,
        '先算已经种了多少棵，再加上还没种的。',
        `${a} × ${b} + ${c} = ${a * b + c}（棵）`);
    },
  ],

  // ---- 四年级：混合运算 / 多步应用题 ----
  4: [
    function () {
      const a = wpRi(5, 28), b = wpRi(2, 9);
      const spent = a * b;
      let c = Math.ceil(spent / 50) * 50;
      if (c === spent) c += 50;
      return wpMk('g4-change-2step', { a, b, c },
        `苹果每千克 ${a} 元，买 ${b} 千克，付了 ${c} 元，`, '应找回多少元？',
        c - spent, '元', 0,
        '先算苹果一共多少钱，再用付的钱减去总价。',
        `${a} × ${b} = ${spent}（元），${c} - ${spent} = ${c - spent}（元）`);
    },
    function () {
      const a = wpRi(10, 60), b = wpRi(10, 60), c = wpRi(2, 9);
      return wpMk('g4-work-2step', { a, b, c },
        `甲工人每天做 ${a} 个零件，乙工人每天做 ${b} 个零件，两个人 ${c} 天`, '一共做多少个零件？',
        (a + b) * c, '个', 0,
        '先算两人一天一共做多少个，再乘天数。',
        `（${a} + ${b}）× ${c} = ${(a + b) * c}（个）`);
    },
    function () {
      const a = wpRi(40, 90), b = wpRi(2, 5), c = wpRi(10, 90);
      return wpMk('g4-trip-2step', { a, b, c },
        `一辆汽车每小时行 ${a} 千米，行了 ${b} 小时后，离目的地还有 ${c} 千米，`, '全程一共有多少千米？',
        a * b + c, '千米', 0,
        '已经行的路程加上剩下的路程，就是全程。',
        `${a} × ${b} + ${c} = ${a * b + c}（千米）`);
    },
    function () {
      const a = wpRi(100, 300), b = wpRi(20, 45);
      const q = Math.floor(a / b), r = a % b;
      const ans = r === 0 ? q : q + 1;
      const eq = r === 0
        ? `${a} ÷ ${b} = ${q}，正好坐满，需要 ${q} 辆车`
        : `${a} ÷ ${b} = ${q}……${r}，余下的 ${r} 人还需要 1 辆车，一共需要 ${q} + 1 = ${ans} 辆车`;
      return wpMk('g4-bus-ceil', { a, b, q, r },
        `${a} 名同学去春游，每辆车可以坐 ${b} 人，`, '至少需要几辆车？',
        ans, '辆', 0,
        '余下的人不能落下，也要再派一辆车（进一法）。',
        eq);
    },
    function () {
      const a = wpRi(2, 9), b = wpRi(3, 15), c = wpRi(2, 9), d = wpRi(2, 12);
      return wpMk('g4-total-2step', { a, b, c, d },
        `买 ${a} 支单价 ${b} 元的钢笔和 ${c} 本单价 ${d} 元的笔记本，`, '一共要付多少元？',
        a * b + c * d, '元', 0,
        '钢笔的钱和笔记本的钱分别算出来，再加起来。',
        `${a} × ${b} + ${c} × ${d} = ${a * b + c * d}（元）`);
    },
    function () {
      const a = wpRi(100, 300), b = wpRi(2, 9);
      return wpMk('g4-ride-mul', { a, b },
        `小明骑自行车每分钟行 ${a} 米，${b} 分钟`, '一共行了多少米？',
        a * b, '米', 0,
        '每分钟行的米数 × 分钟数 = 总路程。',
        `${a} × ${b} = ${a * b}（米）`);
    },
    function () {
      const a = wpRi(120, 450), b = wpRi(2, 9);
      return wpMk('g4-road-mul', { a, b },
        `修路队每天修 ${a} 米，${b} 天`, '一共修了多少米？',
        a * b, '米', 0,
        '每天修的米数 × 天数 = 一共修的米数。',
        `${a} × ${b} = ${a * b}（米）`);
    },
    function () {
      const a = wpRi(10, 60), b = wpRi(2, 5);
      return wpMk('g4-trees-mul-add', { a, b },
        `果园里有 ${a} 棵苹果树，梨树的棵数是苹果树的 ${b} 倍，`, '两种果树一共有多少棵？',
        a * (b + 1), '棵', 0,
        '梨树有苹果树的 b 倍，两种树一共是苹果树的（b+1）倍。',
        `${a} × ${b} = ${a * b}（棵），${a * b} + ${a} = ${a * (b + 1)}（棵）`);
    },
  ],

  // ---- 五年级：小数 / 分数初步 / 多步 ----
  5: [
    function () {
      const a = wpRi(25, 195) / 10, b = wpRi(25, 195) / 10;
      const ans = wpRound(a + b, 1);
      return wpMk('g5-dec-add', { a, b },
        `买一支钢笔花了 ${a} 元，买一本书花了 ${b} 元，`, '一共花了多少元？',
        ans, '元', 1,
        '小数加法：小数点对齐再相加。',
        `${a} + ${b} = ${wpFmtAns(ans, 1)}（元）`);
    },
    function () {
      const a = wpRi(25, 95) / 10, b = wpRi(2, 9);
      const ans = wpRound(a * b, 1);
      return wpMk('g5-dec-mul', { a, b },
        `苹果每千克 ${a} 元，买 ${b} 千克，`, '一共要付多少元？',
        ans, '元', 1,
        '单价 × 数量 = 总价，小数乘整数先按整数乘，再点小数点。',
        `${a} × ${b} = ${wpFmtAns(ans, 1)}（元）`);
    },
    function () {
      const a = wpRi(60, 120);
      let b = wpRi(60, 120);
      if ((a + b) % 2 !== 0) b += 1; // 保证平均数是整数
      return wpMk('g5-avg', { a, b },
        `小明两次跳绳分别跳了 ${a} 下和 ${b} 下，`, '平均每次跳多少下？',
        (a + b) / 2, '下', 0,
        '平均数 = 总数 ÷ 次数。',
        `（${a} + ${b}）÷ 2 = ${(a + b) / 2}（下）`);
    },
    function () {
      const a = wpRi(5, 30), b = wpRi(3, 20);
      return wpMk('g5-area', { a, b },
        `一块长方形菜地长 ${a} 米，宽 ${b} 米，`, '它的面积是多少平方米？',
        a * b, '平方米', 0,
        '长方形面积 = 长 × 宽。',
        `${a} × ${b} = ${a * b}（平方米）`);
    },
    function () {
      const b = wpRi(2, 9), q = wpRi(2, 20), a = b * q;
      return wpMk('g5-frac-left', { a, b, q },
        `一条绳子长 ${a} 米，用去了它的 ${1}/${b}，`, '还剩多少米？',
        a - q, '米', 0,
        `先算用去了多少米：${a} ÷ ${b} = ${q}（米），再用全长减去用去的。`,
        `${a} ÷ ${b} = ${q}（米），${a} - ${q} = ${a - q}（米）`);
    },
    function () {
      const a = wpRi(10, 60), b = wpRi(2, 5);
      return wpMk('g5-stamps-mul-sub', { a, b },
        `小红有 ${a} 张邮票，小明的邮票是小红的 ${b} 倍，`, '小明比小红多多少张邮票？',
        a * (b - 1), '张', 0,
        '先算小明有多少张，再减去小红的。',
        `${a} × ${b} = ${a * b}（张），${a * b} - ${a} = ${a * (b - 1)}（张）`);
    },
    function () {
      const b = wpRi(10, 30), c = wpRi(2, 9);
      const a = b * c + wpRi(10, 80);
      return wpMk('g5-book-2step', { a, b, c },
        `一本书一共有 ${a} 页，小明每天看 ${b} 页，看了 ${c} 天，`, '还剩多少页没有看？',
        a - b * c, '页', 0,
        '先算已经看了多少页，再用总页数减去看过的。',
        `${b} × ${c} = ${b * c}（页），${a} - ${b * c} = ${a - b * c}（页）`);
    },
    function () {
      const a = wpRi(55, 175) / 10, b = wpRi(2, 5);
      const spent = wpRound(a * b, 1);
      const ans = wpRound(100 - spent, 1);
      return wpMk('g5-change-dec', { a, b },
        `小红付了 100 元，买了 ${b} 件单价 ${a} 元的文具，`, '应找回多少元？',
        ans, '元', 1,
        '先算一共花了多少钱，再用 100 元减去。',
        `${a} × ${b} = ${wpFmtAns(spent, 1)}（元），100 - ${wpFmtAns(spent, 1)} = ${wpFmtAns(ans, 1)}（元）`);
    },
  ],

  // ---- 六年级：分数 / 百分数 / 圆 / 多步综合 ----
  6: [
    function () {
      const b = wpRi(2, 6), q = wpRi(5, 15), a = b * q;
      return wpMk('g6-frac-girls', { a, b, q },
        `全班一共有 ${a} 人，女生占全班人数的 1/${b}，`, '女生有多少人？',
        q, '人', 0,
        '求一个数的几分之几，用乘法：总数 × 1/b。',
        `${a} ÷ ${b} = ${q}（人）`);
    },
    function () {
      const a = wpRi(10, 90) * 10, b = wpRi(5, 9);
      return wpMk('g6-discount', { a, b },
        `一件商品原价 ${a} 元，现在打 ${b} 折出售，`, '现价是多少元？',
        a * b / 10, '元', 0,
        '打 b 折就是按原价的 b/10 出售。',
        `${a} × ${b} ÷ 10 = ${a * b / 10}（元）`);
    },
    function () {
      const a = wpRi(2, 9) * 100, b = wpPick([10, 15, 20, 25, 30, 40]);
      return wpMk('g6-sale-off', { a, b },
        `一件衣服原价 ${a} 元，现在降价 ${b}%，`, '现价是多少元？',
        a * (100 - b) / 100, '元', 0,
        '降价 b%，现价就是原价的（100-b）%。',
        `${a} ×（100 - ${b}）% = ${a * (100 - b) / 100}（元）`);
    },
    function () {
      const b = wpRi(2, 9), v = wpRi(30, 90), a = b * v;
      return wpMk('g6-speed', { a, b, v },
        `一辆汽车 ${b} 小时行驶了 ${a} 千米，`, '平均每小时行驶多少千米？',
        v, '千米', 0,
        '速度 = 路程 ÷ 时间。',
        `${a} ÷ ${b} = ${v}（千米）`);
    },
    function () {
      const a = wpRi(4, 20);
      const ans = wpRound(3.14 * a, 2);
      return wpMk('g6-circle-c', { a },
        `一个圆形花坛的直径是 ${a} 米，`, '它的周长是多少米？（π取3.14）',
        ans, '米', 2,
        '圆的周长 = π × 直径。',
        `3.14 × ${a} = ${wpFmtAns(ans, 2)}（米）`);
    },
    function () {
      const a = wpRi(2, 10);
      const ans = wpRound(3.14 * a * a, 2);
      return wpMk('g6-circle-a', { a },
        `一个圆形花坛的半径是 ${a} 米，`, '它的面积是多少平方米？（π取3.14）',
        ans, '平方米', 2,
        '圆的面积 = π × 半径 × 半径。',
        `3.14 × ${a} × ${a} = ${wpFmtAns(ans, 2)}（平方米）`);
    },
    function () {
      const a = wpRi(20, 80), b = a + wpRi(10, 60), c = wpRi(5, 30);
      return wpMk('g6-profit', { a, b, c },
        `商店以每件 ${a} 元的价格进货，以每件 ${b} 元的价格卖出，卖出 ${c} 件，`, '一共赚了多少元？',
        (b - a) * c, '元', 0,
        '先算每件赚多少钱，再乘卖出的件数。',
        `（${b} - ${a}）× ${c} = ${(b - a) * c}（元）`);
    },
    function () {
      const b = wpRi(2, 9), q = wpRi(2, 20), a = b * q;
      return wpMk('g6-salt-frac', { a, b, q },
        `一杯盐水重 ${a} 克，其中盐占盐水的 1/${b}，`, '盐有多少克？',
        q, '克', 0,
        '求一个数的几分之几，用乘法。',
        `${a} ÷ ${b} = ${q}（克）`);
    },
  ],
};

// ============================================================
//  生成题目（去重：同一轮内题干不重复；抽满为止，防 10 题出不满）
// ============================================================
function generateWordProblem(grade) {
  const fns = WP_TEMPLATES[grade] || WP_TEMPLATES[2];
  return wpPick(fns)();
}

function generateWordProblems(grade, count) {
  const problems = [];
  const used = new Set();
  let guard = 0;
  while (problems.length < count && guard++ < count * 20) {
    const p = generateWordProblem(grade);
    if (used.has(p.key)) continue;
    used.add(p.key);
    problems.push(p);
  }
  return problems;
}

// ============================================================
//  开始练习
// ============================================================
function startQuiz() {
  const grade = parseInt(document.getElementById('grade').value);
  const count = parseInt(document.getElementById('count').value);
  const timeLimit = parseInt(document.getElementById('timeLimit').value);

  wpProblems = generateWordProblems(grade, count);
  if (wpProblems.length === 0) {
    showToast('题目生成失败，请重试');
    return;
  }

  wpSubmitted = false;
  wpStartTime = Date.now();
  wpCombo = 0;
  wpMaxCombo = 0;
  wpAnswered = 0;

  renderQuiz();

  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();

  if (wpTimer) { clearInterval(wpTimer); wpTimer = null; }
  if (timeLimit > 0) {
    updateTimer(timeLimit);
    wpTimer = setInterval(() => updateTimer(timeLimit), 1000);
  } else {
    document.getElementById('timerFill').style.width = '100%';
    document.getElementById('timerText').textContent = '不限时';
  }
  wpSaveSettings();
}

// ============================================================
//  渲染答题区
// ============================================================
function renderQuiz() {
  let html = '<div class="wp-quiz-list">';
  wpProblems.forEach((p, i) => {
    html += `
      <div class="wp-q-card" id="wp-card-${i}">
        <div class="wp-q-num">${i + 1}</div>
        <div class="wp-q-text">${p.text}<span class="wp-q-ask">${p.question}</span></div>
        <div class="wp-q-answer">
          <span class="wp-q-eq">答：</span>
          <input type="text" inputmode="decimal" class="wp-q-input" id="wp-in-${i}"
                 placeholder="填得数" autocomplete="off"
                 onkeydown="if(event.key==='Enter'){checkAnswer(${i});}">
          <span class="wp-q-unit">${p.unit}</span>
          <button class="wp-q-check" id="wp-btn-${i}" onclick="checkAnswer(${i})">确定</button>
        </div>
        <div class="wp-q-result" id="wp-result-${i}"></div>
        <div class="wp-q-solution" id="wp-sol-${i}">
          <div class="wp-sol-line"><span class="wp-sol-tag">💡 思路</span>${p.idea}</div>
          <div class="wp-sol-line"><span class="wp-sol-tag">📝 算式</span>${p.equation}</div>
        </div>
      </div>`;
  });
  html += '</div>';
  document.getElementById('quizArea').innerHTML = html;
}

// ============================================================
//  判分（逐题立即判分）
// ============================================================
function checkAnswer(probIdx) {
  if (wpSubmitted || wpProblems[probIdx].answered) return;
  const input = document.getElementById(`wp-in-${probIdx}`);
  const raw = input.value;
  const prob = wpProblems[probIdx];
  const res = wpCheckNumeric(raw, prob.ans, prob.tol);
  if (res.nan) {
    showToast('请先填一个数字');
    input.focus();
    return;
  }

  prob.answered = true;
  prob.userAns = raw.trim();
  prob.isCorrect = res.ok;
  wpAnswered++;

  const card = document.getElementById(`wp-card-${probIdx}`);
  const btn = document.getElementById(`wp-btn-${probIdx}`);
  input.disabled = true;
  btn.disabled = true;
  btn.classList.add('disabled');
  input.classList.add(res.ok ? 'correct' : 'wrong');

  if (res.ok) {
    card.classList.add('correct');
    wpCombo++;
    if (wpCombo > wpMaxCombo) wpMaxCombo = wpCombo;
    showComboToast(wpCombo);
  } else {
    card.classList.add('wrong');
    wpCombo = 0;
  }

  const resultEl = document.getElementById(`wp-result-${probIdx}`);
  resultEl.innerHTML = res.ok
    ? '<span class="wp-result-correct">✓ 答对了！</span>'
    : `<span class="wp-result-wrong">✗ 答错了，正确答案：${wpFmtAns(prob.ans, prob.dec)} ${prob.unit}</span>`;
  document.getElementById(`wp-sol-${probIdx}`).classList.add('show');

  updateProgress();
  if (wpAnswered >= wpProblems.length) {
    setTimeout(() => submitQuiz(), 800);
  }
}

// ============================================================
//  提交试卷
// ============================================================
function submitQuiz() {
  if (wpSubmitted) return;
  wpSubmitted = true;
  if (wpTimer) { clearInterval(wpTimer); wpTimer = null; }

  const correctCount = wpProblems.filter(p => p.isCorrect).length;
  const total = wpProblems.length;
  const score = Math.round((correctCount / total) * 100);
  renderResult(correctCount, total, score);
}

// ============================================================
//  渲染结果页
// ============================================================
function renderResult(correctCount, total, score) {
  const stars = score >= 90 ? '★★★' : score >= 70 ? '★★☆' : score >= 50 ? '★☆☆' : '☆☆☆';
  const encouragements = [
    { min: 90, text: '太棒了！你是应用题小达人！' },
    { min: 70, text: '不错哦！继续加油！' },
    { min: 50, text: '还需要多练习，相信自己！' },
    { min: 0, text: '别灰心，再来一次吧！' },
  ];
  const encouragement = encouragements.find(e => score >= e.min) || encouragements[3];

  const wrongItems = wpProblems
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => !p.isCorrect)
    .map(({ p, i }) => `
      <div class="wp-wrong-item">
        <div class="wp-wrong-head"><span class="wp-wrong-idx">第 ${i + 1} 题</span><span class="wp-wrong-text">${p.text}${p.question}</span></div>
        <div class="wp-wrong-detail">你的答案：<span class="wp-wrong-your">${p.answered ? p.userAns + ' ' + p.unit : '未作答'}</span>
          <span class="wp-wrong-arrow">→</span>
          正确答案：<span class="wp-wrong-right">${wpFmtAns(p.ans, p.dec)} ${p.unit}</span></div>
        <div class="wp-wrong-solution">📝 ${p.equation}</div>
      </div>
    `).join('');

  const html = `
    <div class="result-container-v3">
      <div class="result-header-v3">
        <div class="result-score-v3">${score}<span class="score-unit">分</span></div>
        <div class="result-stars">${stars}</div>
        <div class="result-encouragement">${encouragement.text}</div>
        ${wpMaxCombo >= 3 ? `<div class="combo-result">🔥 最高连对 ${wpMaxCombo} 题</div>` : ''}
      </div>
      <div class="result-stats-v3">
        <div class="stat-item-v3"><div class="stat-num-v3 green">${correctCount}</div><div class="stat-label-v3">正确</div></div>
        <div class="stat-item-v3"><div class="stat-num-v3 red">${total - correctCount}</div><div class="stat-label-v3">错误</div></div>
        <div class="stat-item-v3"><div class="stat-num-v3 blue">${total}</div><div class="stat-label-v3">总题数</div></div>
      </div>
      <div class="result-actions-v3">
        <button class="btn-primary-v3" onclick="startQuiz()">🔄 再来一轮</button>
        <button class="btn-secondary-v3" onclick="goHome()">🏠 返回首页</button>
      </div>
      ${wrongItems ? `
        <div class="wp-wrong-list">
          <h3>📋 错题回顾</h3>
          ${wrongItems}
        </div>
      ` : ''}
    </div>
  `;

  document.getElementById('quizArea').innerHTML = html;
  document.getElementById('quizToolbar').style.display = 'none';
}

// ============================================================
//  连击提示
// ============================================================
function showComboToast(combo) {
  if (combo < 3) return;
  const toast = document.createElement('div');
  toast.className = 'combo-toast';
  toast.textContent = `🔥 ${combo}连击！`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 1200);
}

// ============================================================
//  进度 / 计时
// ============================================================
function updateProgress() {
  document.getElementById('quizProgress').textContent = `${wpAnswered} / ${wpProblems.length}`;
  const pct = wpProblems.length > 0 ? (wpAnswered / wpProblems.length) * 100 : 0;
  document.getElementById('progressFill').style.width = pct + '%';
}

function updateTimer(limit) {
  const elapsed = Math.floor((Date.now() - wpStartTime) / 1000);
  const remaining = Math.max(0, limit - elapsed);
  const min = Math.floor(remaining / 60);
  const sec = remaining % 60;
  document.getElementById('timerText').textContent = `${min}:${sec.toString().padStart(2, '0')}`;
  const pct = (remaining / limit) * 100;
  const fill = document.getElementById('timerFill');
  fill.style.width = pct + '%';
  fill.className = 'quiz-timer-fill' + (pct < 20 ? ' danger' : pct < 50 ? ' warn' : '');

  if (remaining <= 0) {
    clearInterval(wpTimer);
    wpTimer = null;
    showToast('时间到！');
    submitQuiz();
  }
}

function goHome() {
  window.location.href = 'index.html';
}

// ============================================================
//  年级切换提示
// ============================================================
function onGradeChange() {
  const grade = document.getElementById('grade').value;
  const hints = {
    '1': '加减应用题：买东西、数一数、比一比',
    '2': '加减 + 表内乘除应用题：分组、平均分',
    '3': '乘除应用题：每份数 × 份数、平均分、找零',
    '4': '多步应用题：先乘除后加减、找零、进一法',
    '5': '小数、分数应用题 + 多步综合',
    '6': '分数、百分数、圆的应用题 + 多步综合',
  };
  document.getElementById('gradeHint').textContent = hints[grade] || '';
  wpSaveSettings();
}

// ============================================================
//  初始化（仅浏览器环境；Node 测试时 document 不存在则跳过）
// ============================================================
if (typeof document !== 'undefined' && document.getElementById) {
  (function () {
    const saved = wpLoadSettings();
    if (saved.grade) document.getElementById('grade').value = saved.grade;
    if (saved.count) document.getElementById('count').value = saved.count;
    if (saved.timeLimit) document.getElementById('timeLimit').value = saved.timeLimit;
    onGradeChange();
  })();
}
