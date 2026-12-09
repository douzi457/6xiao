
// ============================================================
//  GRADE PRESETS — 基于义务教育数学课程标准(2022版) + 人教/北师大教材
// ============================================================
const PRESETS = {
  '1上': {
    label: '一年级 · 上学期', desc: '10以内加减法、20以内进位加法',
    ops: { add:true, sub:false, mul:false, div:false, mix:false },
    addMax: 20, subMax: 0,
    mulA: [0,0], mulB: [0,0], divD: [0,0], divQ: [0,0],
    features: { carry:true, borrow:false, remainder:false, decimal:false, fraction:false, mixSteps:0 }
  },
  '1下': {
    label: '一年级 · 下学期', desc: '20以内退位减法、100以内加减法',
    ops: { add:true, sub:true, mul:false, div:false, mix:false },
    addMax: 100, subMax: 100,
    mulA: [0,0], mulB: [0,0], divD: [0,0], divQ: [0,0],
    features: { carry:true, borrow:true, remainder:false, decimal:false, fraction:false, mixSteps:0 }
  },
  '2上': {
    label: '二年级 · 上学期', desc: '100以内加减混合、表内乘除法',
    ops: { add:true, sub:true, mul:true, div:true, mix:false },
    addMax: 100, subMax: 100,
    mulA: [1,9], mulB: [1,9], divD: [2,9], divQ: [1,9],
    features: { carry:true, borrow:true, remainder:false, decimal:false, fraction:false, mixSteps:0 }
  },
  '2下': {
    label: '二年级 · 下学期', desc: '有余数除法、万以内加减法、两位数乘一位数',
    ops: { add:true, sub:true, mul:true, div:true, mix:false },
    addMax: 10000, subMax: 10000,
    mulA: [10,99], mulB: [2,9], divD: [2,9], divQ: [2,9],
    features: { carry:false, borrow:false, remainder:true, decimal:false, fraction:false, mixSteps:0 }
  },
  '3上': {
    label: '三年级 · 上学期', desc: '两三位数乘除一位数、两步混合运算',
    ops: { add:true, sub:true, mul:true, div:true, mix:true },
    addMax: 10000, subMax: 10000,
    mulA: [100,999], mulB: [2,9], divD: [2,9], divQ: [50,999],
    features: { carry:false, borrow:false, remainder:true, decimal:false, fraction:false, mixSteps:2 }
  },
  '3下': {
    label: '三年级 · 下学期', desc: '两位数乘两位数、除数一位数除法',
    ops: { add:true, sub:true, mul:true, div:true, mix:true },
    addMax: 10000, subMax: 10000,
    mulA: [10,99], mulB: [10,99], divD: [2,9], divQ: [10,99],
    features: { carry:false, borrow:false, remainder:true, decimal:false, fraction:false, mixSteps:2 }
  },
  '4上': {
    label: '四年级 · 上学期', desc: '三位数乘两位数、除数两位数除法',
    ops: { add:true, sub:true, mul:true, div:true, mix:true },
    addMax: 100000, subMax: 100000,
    mulA: [100,999], mulB: [10,99], divD: [10,99], divQ: [10,99],
    features: { carry:false, borrow:false, remainder:true, decimal:false, fraction:false, mixSteps:3 }
  },
  '4下': {
    label: '四年级 · 下学期', desc: '四则运算（含中括号）、小数加减法',
    ops: { add:true, sub:true, mul:true, div:true, mix:true },
    addMax: 100000, subMax: 100000,
    mulA: [100,999], mulB: [10,99], divD: [10,99], divQ: [10,99],
    features: { carry:false, borrow:false, remainder:true, decimal:true, fraction:false, mixSteps:3 }
  },
  '5上': {
    label: '五年级 · 上学期', desc: '小数乘除法',
    ops: { add:true, sub:true, mul:true, div:true, mix:true },
    addMax: 100, subMax: 100,
    mulA: [2,9], mulB: [2,9], divD: [2,9], divQ: [2,9],
    features: { carry:false, borrow:false, remainder:false, decimal:true, fraction:false, mixSteps:3 }
  },
  '5下': {
    label: '五年级 · 下学期', desc: '分数加减法、异分母通分',
    ops: { add:true, sub:true, mul:false, div:false, mix:true },
    addMax: 100, subMax: 100,
    mulA: [0,0], mulB: [0,0], divD: [0,0], divQ: [0,0],
    features: { carry:false, borrow:false, remainder:false, decimal:false, fraction:true, mixSteps:2 }
  },
  '6上': {
    label: '六年级 · 上学期', desc: '分数乘除法、分数小数混合',
    ops: { add:true, sub:true, mul:true, div:true, mix:true },
    addMax: 100, subMax: 100,
    mulA: [2,9], mulB: [2,9], divD: [2,9], divQ: [2,9],
    features: { carry:false, borrow:false, remainder:false, decimal:true, fraction:true, mixSteps:3 }
  },
  '6下': {
    label: '六年级 · 下学期', desc: '百分数运算、比例计算',
    ops: { add:true, sub:true, mul:true, div:true, mix:true },
    addMax: 100, subMax: 100,
    mulA: [2,9], mulB: [2,9], divD: [2,9], divQ: [2,9],
    features: { carry:false, borrow:false, remainder:false, decimal:true, fraction:true, mixSteps:3 }
  },
};

// 附加年级编号（用于新题型按年级匹配）
Object.keys(PRESETS).forEach(k => { PRESETS[k].gradeNum = parseInt(k); });

// ============================================================
//  UTILITIES
// ============================================================
function ri(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function shuffle(a) { for (let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]];} return a; }
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;}
function hasCarry(a,b){return (a%10)+(b%10)>=10;}
function hasBorrow(a,b){return (a%10)<(b%10);}
function pick(arr){return arr[ri(0,arr.length-1)];}

// ============================================================
//  PROBLEM GENERATORS — each returns {expr, answer, answerStr}
// ============================================================
function genAdd(cfg, fmt) {
  let max = cfg.addMax, min = cfg.rangeMin || 0;
  for (let t=0;t<300;t++){
    let a = ri(min, Math.min(max, max));
    let b = ri(min, max);
    if (a+b>max) { if(a>b){[a,b]=[b,a];} if(a+b>max) continue; }
    if (cfg.features.carry && cfg.carryMode!=='any' && a>=10 && b>=10) {
      let c = hasCarry(a,b);
      if (cfg.carryMode==='must' && !c) continue;
      if (cfg.carryMode==='none' && c) continue;
    }
    if (fmt==='miss') {
      if (Math.random()<0.5) return {expr:`${a} + ___ = ${a+b}`, ans:b};
      return {expr:`___ + ${b} = ${a+b}`, ans:a};
    }
    return {expr:`${a} + ${b} = ___`, ans:a+b};
  }
  let a=ri(min,max), b=ri(min,Math.max(1,max-a)); return {expr:`${a} + ${b} = ___`, ans:a+b};
}

function genSub(cfg, fmt) {
  let max = cfg.subMax, min = cfg.rangeMin || 0;
  for (let t=0;t<300;t++){
    let a = ri(min, max), b = ri(min, a);
    if (cfg.features.borrow && cfg.carryMode!=='any' && a>=10 && b>=10) {
      let br = hasBorrow(a,b);
      if (cfg.carryMode==='must' && !br) continue;
      if (cfg.carryMode==='none' && br) continue;
    }
    if (fmt==='miss') {
      let r = Math.random();
      if (r<0.33) return {expr:`${a} - ___ = ${a-b}`, ans:b};
      if (r<0.66) return {expr:`___ - ${b} = ${a-b}`, ans:a};
      return {expr:`${a} - ${b} = ___`, ans:a-b};
    }
    return {expr:`${a} - ${b} = ___`, ans:a-b};
  }
  let a=ri(min,max), b=ri(0,a); return {expr:`${a} - ${b} = ___`, ans:a-b};
}

function genMul(cfg, fmt) {
  let [aMin,aMax]=cfg.mulA,[bMin,bMax]=cfg.mulB;
  let a=ri(aMin,aMax), b=ri(bMin,bMax);
  if (fmt==='miss') {
    let r=Math.random();
    if(r<0.5) return {expr:`${a} × ___ = ${a*b}`, ans:b};
    return {expr:`___ × ${b} = ${a*b}`, ans:a};
  }
  return {expr:`${a} × ${b} = ___`, ans:a*b};
}

function genDiv(cfg, fmt) {
  let [dMin,dMax]=cfg.divD,[qMin,qMax]=cfg.divQ;
  let wantRemainder = cfg.divMode==='remainder' || (cfg.divMode==='mixed' && Math.random()<0.4);
  let d=ri(dMin,dMax), q=ri(qMin,qMax);
  let a=d*q;
  if (cfg.features.remainder && wantRemainder) {
    let r=ri(1,d-1); a=d*q+r;
    if (fmt==='miss') return {expr:`${a} ÷ ___ = ${q} ⋯ ${r}`, ans:d};
    return {expr:`${a} ÷ ${d} = ___ ⋯ ___`, ans:`${q} ⋯ ${r}`};
  }
  if (fmt==='miss') {
    let r=Math.random();
    if(r<0.5) return {expr:`${a} ÷ ___ = ${q}`, ans:d};
    return {expr:`___ ÷ ${d} = ${q}`, ans:a};
  }
  return {expr:`${a} ÷ ${d} = ___`, ans:q};
}

function genDecimal(cfg, op, fmt) {
  let max = Math.min(cfg.addMax, 100);
  let aInt=ri(0,max), aDec=ri(0,9);
  let bInt=ri(0,max), bDec=ri(0,9);
  let a=(aInt*10+aDec)/10, b=(bInt*10+bDec)/10;
  let result, expr;
  if (op==='add') { result=(a+b).toFixed(1); expr=`${a.toFixed(1)} + ${b.toFixed(1)} = ___`; }
  else if (op==='sub') { if(a<b){[a,b]=[b,a];} result=(a-b).toFixed(1); expr=`${a.toFixed(1)} - ${b.toFixed(1)} = ___`; }
  else if (op==='mul') { let c=ri(2,9); result=(a*c).toFixed(1); expr=`${a.toFixed(1)} × ${c} = ___`; }
  else if (op==='div') { let c=ri(2,9); let dividend=(c*ri(1,max)*10).toFixed(0)/10; result=(dividend/c).toFixed(1); expr=`${dividend.toFixed(1)} ÷ ${c} = ___`; }
  return {expr, ans:result};
}

function fracHTML(n,d){return `<span class="frac"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;}
function simplifyFrac(n,d){let g=gcd(n,d);return [n/g,d/g];}
function fracToStr(n,d){let[sr,sd]=simplifyFrac(n,d);if(sd===1)return `${sr}`;if(sr>=sd){let w=Math.floor(sr/sd),r=sr%sd;return r===0?`${w}`:`${w}又${r}/${sd}`;}return `${sr}/${sd}`;}

function genFraction(cfg, op, fmt) {
  let denom=ri(2,9), a=ri(1,denom-1), b=ri(1,denom-1);
  let expr, ans;
  if (op==='add') {
    let [sn,sd]=simplifyFrac(a+b,denom);
    ans = sd===1?`${sn}`:(sn>=sd?fracToStr(a+b,denom):`${sn}/${sd}`);
    expr = `${fracHTML(a,denom)} + ${fracHTML(b,denom)} = ___`;
  } else if (op==='sub') {
    if (a<=b) b=ri(1,a-1)||1; if(b>=a)b=a-1;
    if(b<1){b=1;a=2;denom=3;}
    let [sn,sd]=simplifyFrac(a-b,denom);
    ans = sd===1?`${sn}`:`${sn}/${sd}`;
    expr = `${fracHTML(a,denom)} - ${fracHTML(b,denom)} = ___`;
  } else if (op==='mul') {
    let c=ri(2,9);
    let [sn,sd]=simplifyFrac(a*c,denom);
    ans = sd===1?`${sn}`:`${sn}/${sd}`;
    expr = `${fracHTML(a,denom)} × ${c} = ___`;
  } else if (op==='div') {
    let c=ri(2,9);
    let [sn,sd]=simplifyFrac(a,c);
    ans = sd===1?`${sn}`:`${sn}/${sd}`;
    expr = `${fracHTML(a,denom)} ÷ ${c} = ___`;
  }
  return {expr, ans};
}

function genMixed(cfg, fmt) {
  let max = Math.min(cfg.addMax, 1000);
  let steps = cfg.features.mixSteps || 2;
  let patterns = [
    () => { let a=ri(1,max),b=ri(1,max),c=ri(1,max); return {e:`${a} + ${b} + ${c}`, a:a+b+c}; },
    () => { let a=ri(1,max),b=ri(1,max); let s=a+b,c=ri(1,Math.min(s-1,max)); return {e:`${a} + ${b} - ${c}`, a:s-c}; },
    () => { let a=ri(1,max),b=ri(1,Math.min(a,max)); let d=a-b,c=ri(1,max); return {e:`${a} - ${b} + ${c}`, a:d+c}; },
    () => { let a=ri(1,max),b=ri(1,Math.min(a-1,max)); let d=a-b,c=ri(1,Math.min(d-1,max)||1); return {e:`${a} - ${b} - ${c}`, a:d-c}; },
    () => { let a=ri(2,9),b=ri(2,9),p=a*b,c=ri(1,max); return {e:`${a} × ${b} + ${c}`, a:p+c}; },
    () => { let a=ri(2,9),b=ri(2,9),p=a*b,c=ri(1,Math.min(p-1,max)); return {e:`${a} × ${b} - ${c}`, a:p-c}; },
    () => { let d=ri(2,9),q=ri(2,9),a=d*q,c=ri(1,max); return {e:`${a} ÷ ${d} + ${c}`, a:q+c}; },
    () => { let d=ri(2,9),q=ri(2,9),a=d*q,c=ri(1,q-1); return {e:`${a} ÷ ${d} - ${c}`, a:q-c}; },
  ];
  let p = pick(patterns)();
  return {expr: p.e + ' = ___', ans: p.a};
}

// ============================================================
//  NEW-TYPE GENERATORS — 思维理解类题型（算理/竖式/应用）
//  返回 {type, ...} 结构，渲染时按 type 分支处理
// ============================================================
// 算理理解题：凑十法 / 拆数 / 乘法分配律的填空式说理
function genReasoning(preset) {
  const g = preset.gradeNum;
  const mk = (expr, ans, hint) => ({ type:'reasoning', expr, ans, hint });
  if (g <= 1) {
    // 凑十法：9 + 5 = 10 + ___
    const a = ri(2,9), b = ri(2,9);
    const need = 10 - a;            // 拆 b 补 a 成 10
    if (b <= need) return mk(`${a} + ${b} = ___`, a+b, '想：先拆数凑十');
    const rest = b - need;
    return mk(`${a} + ${b} = 10 + ___`, rest, '想：把' + b + '拆成' + need + '和' + rest);
  }
  if (g === 2) {
    // 拆数加法：46 + 25 = 46 + 20 + ___
    const tens = ri(1,9), ones = ri(1,9);
    const a = ri(1,9)*10 + ri(0,9), b = tens*10 + ones;
    if (ones === 0) return mk(`${a} + ${b} = ${a} + ___`, tens*10, '想：25 = 20 + 5');
    return mk(`${a} + ${b} = ${a} + ${tens*10} + ___`, ones, '想：先加整十，再加个位');
  }
  if (g === 3) {
    // 乘法分配律：25 × 4 = 20 × 4 + ___ × 4
    const a = ri(2,9)*10 + ri(1,9), m = ri(2,9);
    const base = Math.floor(a/10)*10, rest = a - base;
    if (rest === 0) return mk(`${a} × ${m} = ___`, a*m, '想：' + a + '×' + m);
    return mk(`${a} × ${m} = ${base} × ${m} + ___ × ${m}`, rest, '想：' + a + ' = ' + base + ' + ' + rest);
  }
  // 4年级+：乘法分配律（两位数拆成整十+个位）
  const a = ri(2,9), b = ri(1,9)*10 + ri(1,9);
  const base = Math.floor(b/10)*10, rest = b - base;
  if (rest === 0) return mk(`${a} × ${b} = ___`, a*b, '想：' + a + '×' + b);
  return mk(`${a} × ${b} = ${a} × ${base} + ${a} × ___`, rest, '想：' + b + ' = ' + base + ' + ' + rest);
}

// 竖式计算：返回 {type:'vertical', a, b, op, ans, expr}
function genVertical(preset) {
  const g = preset.gradeNum;
  if (g <= 1) {
    // 两位数 ± 一位数 / 整十数
    const r = Math.random();
    if (r < 0.5) {
      const a = ri(11,99), b = ri(2,9);
      return { type:'vertical', a, b, op:'+', ans:a+b, expr:`${a} + ${b} = ___` };
    }
    const a = ri(11,99), b = ri(2,9);
    return { type:'vertical', a, b, op:'-', ans:a-b, expr:`${a} - ${b} = ___` };
  }
  if (g === 2) {
    const r = Math.random();
    if (r < 0.5) {
      const a = ri(11,99), b = ri(11,99);
      if (a+b > 200) b = ri(11, Math.max(11, 200-a));
      return { type:'vertical', a, b, op:'+', ans:a+b, expr:`${a} + ${b} = ___` };
    }
    const a = ri(11,99), b = ri(11,a);
    return { type:'vertical', a, b, op:'-', ans:a-b, expr:`${a} - ${b} = ___` };
  }
  if (g === 3) {
    const r = Math.random();
    if (r < 0.5) {
      const a = ri(11,99), b = ri(2,9);
      return { type:'vertical', a, b, op:'×', ans:a*b, expr:`${a} × ${b} = ___` };
    }
    const d = ri(2,9), q = ri(11,99), a = d*q;
    return { type:'vertical', a, b:d, op:'÷', ans:q, expr:`${a} ÷ ${d} = ___` };
  }
  // 4年级
  const r = Math.random();
  if (r < 0.5) {
    const a = ri(101,999), b = ri(2,9);
    return { type:'vertical', a, b, op:'×', ans:a*b, expr:`${a} × ${b} = ___` };
  }
  const a = ri(11,99), b = ri(11,99), s = a*b;
  return { type:'vertical', a:s, b, op:'÷', ans:a, expr:`${s} ÷ ${b} = ___` };
}

// 生活应用题：真实情境，按年级选模板。expr 为完整题干（用于去重/在线答题）
function genWordProblem(preset) {
  const g = preset.gradeNum;
  const mk = (text, question, ans) => ({ type:'word', text, question, ans, expr:text + question });
  if (g <= 1) {
    const a = ri(2,9), b = ri(2,9);
    return mk(`小明有 ${a} 个苹果，妈妈又买了 ${b} 个，`, `现在一共有多少个苹果？`, a+b);
  }
  if (g === 2) {
    const r = Math.random();
    if (r < 0.5) {
      const a = ri(20,99), b = ri(1,Math.min(19,a-1));
      return mk(`图书角有 ${a} 本书，借走了 ${b} 本，`, `还剩多少本？`, a-b);
    }
    const a = ri(2,9), b = ri(2,9);
    return mk(`每排坐 ${a} 人，有 ${b} 排，`, `一共可以坐多少人？`, a*b);
  }
  if (g === 3) {
    const r = Math.random();
    if (r < 0.5) {
      const d = ri(2,9), q = ri(11,99), a = d*q;
      return mk(`学校买来 ${a} 本练习本，平均分给 ${d} 个班，`, `每班分到多少本？`, q);
    }
    const a = ri(2,9), b = ri(11,99);
    return mk(`一盒彩笔 ${a} 元，买 ${b} 盒，`, `一共要付多少元？`, a*b);
  }
  if (g === 4) {
    const a = ri(11,99), b = ri(2,9), c = ri(10,100);
    return mk(`每本笔记本 ${a} 元，买 ${b} 本，付了 ${c} 元，`, `应找回多少元？`, Math.max(0, c - a*b));
  }
  if (g === 5) {
    const a = ri(2,9), b = ri(2,9), c = ri(2,9);
    return mk(`修一条长 ${a*b} 米的路，每天修 ${b} 米，`, `修了 ${c} 天后还剩多少米？`, Math.max(0, a*b - b*c));
  }
  // 6年级
  const a = ri(11,99), b = ri(2,9);
  return mk(`一箱苹果重 ${a} 千克，卖出其中的 ${1}/${b}，`, `卖出多少千克？`, Math.round(a/b*10)/10);
}

// ============================================================
//  DISTRIBUTION & DAY GENERATION (supports multi-preset review mode)
// ============================================================
function generateDay(cfg, count, dayIdx) {
  const presets = cfg.activePresets;
  const formats = [];
  if (cfg.fmtStd) formats.push('std');
  if (cfg.fmtMiss) formats.push('miss');
  if (formats.length === 0) formats.push('std');

  const problems = [];
  const seen = new Set();
  let fallbackIdx = 0;
  const FALLBACKS = [
    { expr: '3 + 5 = ___', ans: 8 },
    { expr: '9 - 4 = ___', ans: 5 },
    { expr: '2 × 3 = ___', ans: 6 },
    { expr: '8 ÷ 2 = ___', ans: 4 },
  ];

  for (let i = 0; i < count; i++) {
    // 尝试所有 preset，直到找到可用且不重复的题目
    let p = null;
    let attempts = 0;
    const maxAttempts = Math.max(presets.length * 6, 12); // 放宽尝试次数
    
    while (attempts < maxAttempts && !p) {
      const preset = pick(presets);
      attempts++;
      
      // Determine available ops: user-checked ∩ preset-supported
      const availOps = [];
      if (cfg.ops.add && preset.ops.add) availOps.push('add');
      if (cfg.ops.sub && preset.ops.sub) availOps.push('sub');
      if (cfg.ops.mul && preset.ops.mul) availOps.push('mul');
      if (cfg.ops.div && preset.ops.div) availOps.push('div');
      if (cfg.ops.mix && preset.ops.mix) availOps.push('mix');
      // 思维理解类题型（算理/竖式/应用）
      if (cfg.ops.reasoning && preset.gradeNum <= 6) availOps.push('reasoning');
      if (cfg.ops.vertical && preset.gradeNum <= 4) availOps.push('vertical');
      if (cfg.ops.word && preset.gradeNum >= 1) availOps.push('word');
      
      if (availOps.length === 0) continue;

      const op = pick(availOps);
      const fmt = formats.length > 1 ? pick(formats) : formats[0];

      // Build per-problem config: preset's natural ranges, capped by user rangeMax
      const effMax = cfg.rangeMax || preset.addMax;
      const addMax = Math.min(preset.addMax, effMax);
      const subMax = Math.min(preset.subMax || preset.addMax, effMax);
      const pcfg = {
        ops: cfg.ops,
        addMax, subMax,
        rangeMin: cfg.rangeMin,
        mulA: preset.mulA, mulB: preset.mulB,
        divD: preset.divD, divQ: preset.divQ,
        divMode: cfg.divMode,
        carryMode: cfg.carryMode,
        features: preset.features,
      };

      // 生成题目
      if (op==='reasoning') {
        p = genReasoning(preset);
      } else if (op==='vertical') {
        p = genVertical(preset);
      } else if (op==='word') {
        p = genWordProblem(preset);
      } else if (preset.features.decimal && (op==='add'||op==='sub'||op==='mul'||op==='div')) {
        p = genDecimal(pcfg, op, fmt==='miss'?'std':fmt);
      } else if (preset.features.fraction && (op==='add'||op==='sub'||op==='mul'||op==='div')) {
        p = genFraction(pcfg, op, fmt==='miss'?'std':fmt);
      } else if (op==='add') {
        p = genAdd(pcfg, fmt);
      } else if (op==='sub') {
        p = genSub(pcfg, fmt);
      } else if (op==='mul') {
        p = genMul(pcfg, fmt);
      } else if (op==='div') {
        p = genDiv(pcfg, fmt);
      } else if (op==='mix') {
        p = genMixed(pcfg, fmt);
      }
      
      // 去重检查：重复则继续重试
      if (p && seen.has(p.expr)) { p = null; }
    }
    
    // 确保题目不重复
    if (p) {
      seen.add(p.expr);
      problems.push(p);
    } else {
      // 兜底：用备选题（循环使用，避免完全一样）
      const fb = FALLBACKS[fallbackIdx % FALLBACKS.length];
      fallbackIdx++;
      if (seen.has(fb.expr)) {
        // 备选题也重复时，尝试换一个
        let alt = null;
        for (const f of FALLBACKS) {
          if (!seen.has(f.expr)) { alt = f; break; }
        }
        problems.push(alt || fb);
        if (alt) seen.add(alt.expr);
      } else {
        seen.add(fb.expr);
        problems.push(fb);
      }
    }
  }
  return shuffle(problems);
}

// ============================================================
//  RENDERING
// ============================================================


function renderWorksheet(allDays, cfg) {
  const fs = cfg.fontSize || '13pt';
  const cols = cfg.mode === 'daily' ? (cfg.perPageDays >= 4 ? 5 : 4) : 6;

  let html = '';
  let probCounter = 0;
  const totalProbs = allDays.reduce((s,d)=>s+d.length, 0);

  // ---- Daily mode ----
  if (cfg.mode === 'daily') {
    const dpp = cfg.perPageDays;
    const totalSheets = Math.ceil(allDays.length / dpp);
    for (let s = 0; s < totalSheets; s++) {
      const start = s * dpp, end = Math.min(start + dpp, allDays.length);
      html += `<div class="sheet" style="--cols:${cols};font-size:${fs}">`;
      html += renderHead(cfg, s+1, totalSheets, totalProbs, allDays.length);
      html += '<div class="days">';
      for (let d = start; d < end; d++) {
        const probs = allDays[d];
        html += renderDay(d+1, probs, cfg, ++probCounter - probs.length);
      }
      html += '</div>' + '</div>';
    }
  } else {
    // ---- Flat mode ----
    const all = allDays.flat();
    const pps = cfg.perPageCount;
    const totalSheets = Math.ceil(all.length / pps);
    for (let s = 0; s < totalSheets; s++) {
      const start = s * pps, end = Math.min(start + pps, all.length);
      const chunk = all.slice(start, end);
      html += `<div class="sheet" style="--cols:${cols};font-size:${fs}">`;
      html += renderHead(cfg, s+1, totalSheets, totalProbs, 0);
      const mixCls = cfg.ops.mix ? ' mix-mode' : '';
      html += `<div class="problems-flat${mixCls}">`;
      for (let i = 0; i < chunk.length; i++) {
        const idx = start + i + 1;
        html += renderProblem(chunk[i], idx, cfg, 'flat');
      }
      html += '</div>' + '</div>';
    }
  }

  // ---- Answer sheets ----
  if (cfg.showAnswer) {
    html += renderAnswerSheets(allDays, cfg, cols);
  }

  return html;
}

function renderHead(cfg, pgNum, totalSheets, totalProbs, totalDays) {
  let sub = cfg.mode === 'daily'
    ? `${cfg.gradeLabel} · ${totalDays}天 · 每天${cfg.perDay}题`
    : `${cfg.gradeLabel} · 共${totalProbs}题`;
  return `<div class="page-head">
    <div><span class="title">${cfg.gradeLabel}口算练习</span><span class="sub">${sub}</span></div>
    <span class="pgnum">第 ${pgNum} / ${totalSheets} 页</span>
  </div>`;
}

function renderDay(dayNum, probs, cfg, startIdx) {
  let meta = '';
  if (cfg.infoClass) meta += '班级<span class="fill"></span>';
  if (cfg.infoName) meta += '姓名<span class="fill"></span>';
  if (cfg.infoDate) meta += '日期<span class="fill"></span>';
  if (cfg.infoTime) meta += '用时<span class="fill"></span>分';
  if (cfg.infoScore) meta += `正确<span class="fill"></span>/${probs.length}`;
  if (!meta) meta = '&nbsp;';

  let inner = '';
  for (let i = 0; i < probs.length; i++) {
    inner += renderProblem(probs[i], startIdx + i + 1, cfg, 'daily');
  }
  const mixCls = cfg.ops.mix ? ' mix-mode' : '';
  return `<div class="day">
    <div class="day-head"><span class="day-tag">第 ${dayNum} 天</span><span class="day-meta">${meta}</span></div>
    <div class="problems${mixCls}">${inner}</div>
  </div>`;
}

function renderProblem(p, idx, cfg, mode) {
  const showNum = mode === 'flat';
  const numHtml = showNum ? `<span class="pnum">${idx}.</span>` : '';

  // 竖式计算：CSS 网格竖式排版
  if (p.type === 'vertical') {
    const digitsA = String(p.a).length, digitsB = String(p.b).length;
    const width = Math.max(digitsA, digitsB) + 2;
    return `<div class="problem problem-vertical" style="--vd:${width}">
      ${numHtml}
      <span class="v-box">
        <span class="v-num">${p.a}</span>
        <span class="v-row"><span class="v-op">${p.op}</span><span class="v-num">${p.b}</span></span>
        <span class="v-line"></span>
        <span class="v-ans"></span>
      </span>
    </div>`;
  }

  // 生活应用题：整行显示
  if (p.type === 'word') {
    return `<div class="problem problem-word">
      ${numHtml}
      <span class="word-text">${p.text}${p.question}</span>
      <span class="word-answer">答：<span class="word-fill"></span></span>
    </div>`;
  }

  // 算理理解题：带提示
  if (p.type === 'reasoning') {
    return `<div class="problem problem-reasoning">
      ${numHtml}
      <span class="expr">${p.expr}</span>
      ${p.hint ? `<span class="r-hint">${p.hint}</span>` : ''}
    </div>`;
  }

  return `<div class="problem">
    ${numHtml}
    <span class="expr">${p.expr}</span>
  </div>`;
}

function renderAnswerSheets(allDays, cfg, cols) {
  let html = '';
  const allProbs = cfg.mode === 'daily'
    ? allDays.map((d,i)=>({day:i+1,probs:d}))
    : [{day:0, probs:allDays.flat()}];
  const perSheet = 12; // days per answer sheet
  const sheets = Math.ceil(allProbs.length / perSheet);
  for (let s=0;s<sheets;s++){
    const start=s*perSheet, end=Math.min(start+perSheet, allProbs.length);
    html += `<div class="sheet" style="font-size:11pt">`;
    html += `<div class="page-head"><div><span class="title">答案</span><span class="sub">${cfg.gradeLabel}</span></div><span class="pgnum">答案 ${s+1}/${sheets}</span></div>`;
    html += '<div class="days">';
    for (let d=start; d<end; d++){
      const {day,probs} = allProbs[d];
      let items = probs.map((p,i)=>`<span class="ans-item"><span class="ai-n">${i+1}.</span><span class="ai-v">${p.ans}</span></span>`).join('');
      html += `<div class="ans-block"><div class="ans-day">${cfg.mode==='daily'?'第'+day+'天':'答案'}</div><div class="ans-grid">${items}</div></div>`;
    }
    html += '</div></div>';
  }
  return html;
}

// ============================================================
//  SETTINGS READ/WRITE
// ============================================================
function readSettings() {
  const activePresets = getActivePresets();
  const basePreset = activePresets[0];
  const ops = {
    add: document.getElementById('opAdd').checked,
    sub: document.getElementById('opSub').checked,
    mul: document.getElementById('opMul').checked,
    div: document.getElementById('opDiv').checked,
    mix: document.getElementById('opMix').checked,
    reasoning: (document.getElementById('opReason')||{}).checked === true,
    word: (document.getElementById('opWord')||{}).checked === true,
  };
  const rangeMin = parseInt(document.getElementById('rangeMin').value) || 0;
  const rangeMax = parseInt(document.getElementById('rangeMax').value) || basePreset.addMax;

  const scopeMode = document.getElementById('scopeMode').value;
  let gradeLabel;
  if (scopeMode === 'focus') {
    gradeLabel = basePreset.label;
  } else {
    const gradeNum = parseInt(document.getElementById('grade').value);
    gradeLabel = `一至${GRADE_NAMES[gradeNum-1]}年级复习`;
  }

  return {
    activePresets,
    gradeLabel,
    scopeMode,
    ops,
    rangeMin, rangeMax,
    divMode: document.getElementById('divMode').value,
    carryMode: document.getElementById('carryMode').value,
    perDay: parseInt(document.getElementById('perDay').value) || 20,
    days: parseInt(document.getElementById('days').value) || 50,
    fmtStd: document.getElementById('fmtStd').checked,
    fmtMiss: document.getElementById('fmtMiss').checked,
    mode: document.getElementById('mode').value,
    perPageDays: parseInt(document.getElementById('perPageDays').value) || 3,
    perPageCount: parseInt(document.getElementById('perPageCount').value) || 50,
    fontSize: document.getElementById('fontSize').value,
    infoClass: document.getElementById('infoClass').checked,
    infoName: document.getElementById('infoName').checked,
    infoDate: document.getElementById('infoDate').checked,
    infoTime: document.getElementById('infoTime').checked,
    infoScore: document.getElementById('infoScore').checked,
    showAnswer: document.getElementById('showAnswer').checked,
  };
}

function saveSettings() {
  try {
    const fields = ['scopeMode','grade','perDay','days','rangeMin','rangeMax','divMode','carryMode',
      'fmtStd','fmtMiss','mode','perPageDays','perPageCount','fontSize',
      'infoClass','infoName','infoDate','infoTime','infoScore','showAnswer',
      'opAdd','opSub','opMul','opDiv','opMix','opReason','opWord'];
    const s = {};
    fields.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      s[id] = el.type === 'checkbox' ? el.checked : el.value;
    });
    localStorage.setItem('mathTool', JSON.stringify(s));
  } catch(e){}
}

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem('mathTool')||'{}');
    for (const id in s) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (el.type==='checkbox') el.checked = s[id];
      else el.value = s[id];
    }
    return Object.keys(s).length > 0;
  } catch(e){ return false; }
}

// ============================================================
//  SCOPE & GRADE SELECTION — 复习模式 / 专项模式
// ============================================================
const GRADE_REVIEW = [
  {v:'1', t:'一年级（全）'},
  {v:'2', t:'二年级（全）'},
  {v:'3', t:'三年级（全）'},
  {v:'4', t:'四年级（全）'},
  {v:'5', t:'五年级（全）'},
  {v:'6', t:'六年级（全）'},
];
const ALL_SEMESTER_KEYS = ['1上','1下','2上','2下','3上','3下','4上','4下','5上','5下','6上','6下'];
const GRADE_NAMES = ['一','二','三','四','五','六'];

function onScopeModeChange() {
  const mode = document.getElementById('scopeMode').value;
  const sel = document.getElementById('grade');
  sel.innerHTML = '';
  if (mode === 'review') {
    document.getElementById('gradeLabel2').textContent = '复习到几年级';
    document.getElementById('scopeHint').textContent = '覆盖该年级及以下所有知识点，适合假期复习';
    GRADE_REVIEW.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g.v;
      opt.textContent = g.t;
      sel.appendChild(opt);
    });
  } else {
    document.getElementById('gradeLabel2').textContent = '年级学期';
    document.getElementById('scopeHint').textContent = '只练选定学期的内容，适合预习/巩固当前进度';
    ALL_SEMESTER_KEYS.forEach(key => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = PRESETS[key].label;
      sel.appendChild(opt);
    });
  }
  onGradeChange();
  saveSettings();
}

function getActivePresets() {
  const mode = document.getElementById('scopeMode').value;
  const gradeVal = document.getElementById('grade').value;
  if (mode === 'focus') {
    return [PRESETS[gradeVal]];
  }
  const gradeNum = parseInt(gradeVal);
  const cutoff = gradeNum * 2;
  return ALL_SEMESTER_KEYS.slice(0, cutoff).map(k => PRESETS[k]);
}

// ============================================================
//  SETTINGS TOOL — 参数化版本，供各子页面使用
// ============================================================
function saveSettingsTool(name, fields) {
  try {
    const s = {};
    fields.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      s[id] = el.type === 'checkbox' ? el.checked : el.value;
    });
    localStorage.setItem(name, JSON.stringify(s));
  } catch(e){}
}

function loadSettingsTool(name, fields) {
  try {
    const s = JSON.parse(localStorage.getItem(name) || '{}');
    fields.forEach(id => {
      const el = document.getElementById(id);
      if (!el || s[id] === undefined) return;
      if (el.type === 'checkbox') el.checked = s[id];
      else el.value = s[id];
    });
    return s;
  } catch(e){ return {}; }
}

// ============================================================
//  SIDEBAR TOGGLE — 移动端侧边栏开关
// ============================================================
function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  if (!sidebar) return;
  sidebar.classList.toggle('open');
  if (overlay) {
    overlay.classList.toggle('show');
    overlay.onclick = function() {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    };
  }
}

// Close sidebar on overlay click
document.addEventListener('DOMContentLoaded', function() {
  const overlay = document.querySelector('.sidebar-overlay');
  if (overlay) {
    overlay.addEventListener('click', function() {
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) sidebar.classList.remove('open');
      overlay.classList.remove('show');
    });
  }
});

// ============================================================
//  水印 & 打印次数追踪
// ============================================================
const WATERMARK_KEY = 'printWorkbench_watermarkText';
const PRINT_COUNT_KEY = 'printWorkbench_printCount';
const PRINT_LIMIT = 3; // 打印达到 N 次后加水印
const DEFAULT_WATERMARK = '小学练习工具箱 · 仅供个人学习使用';

function getWatermarkText() {
  try {
    const t = localStorage.getItem(WATERMARK_KEY);
    return t && t.trim() ? t.trim() : DEFAULT_WATERMARK;
  } catch(e) { return DEFAULT_WATERMARK; }
}

// 获取打印次数
function getPrintCount() {
  try {
    const s = JSON.parse(localStorage.getItem(PRINT_COUNT_KEY) || '{}');
    const today = new Date().toDateString();
    if (s.date !== today) {
      s.count = 0;
      s.date = today;
      localStorage.setItem(PRINT_COUNT_KEY, JSON.stringify(s));
    }
    return s.count || 0;
  } catch(e) { return 0; }
}

// 记录一次打印
function recordPrint() {
  try {
    const s = JSON.parse(localStorage.getItem(PRINT_COUNT_KEY) || '{"date":"","count":0}');
    s.count = (s.count || 0) + 1;
    s.date = new Date().toDateString();
    localStorage.setItem(PRINT_COUNT_KEY, JSON.stringify(s));
    updateWatermark();
  } catch(e){}
}

// 更新水印显示（全页斜向均匀分布）
function updateWatermark() {
  // 检查是否已有水印容器
  let el = document.getElementById('pw-watermark');
  if (!el) {
    el = document.createElement('div');
    el.id = 'pw-watermark';
    el.setAttribute('data-text', getWatermarkText());
    // 插入到 .preview-wrap 中，只覆盖右侧展示区域
    const previewWrap = document.querySelector('.preview-wrap');
    if (previewWrap) {
      previewWrap.appendChild(el);
    } else {
      document.body.appendChild(el);
    }
  }
  // 更新水印文本并重新生成背景
  const text = getWatermarkText();
  el.setAttribute('data-text', text);
  applyWatermarkStyle(el, text);
}

// 应用水印样式（使用 CSS background 实现均匀分布）
function applyWatermarkStyle(el, text) {
  // 创建 SVG 水印图案
  const svg = createWatermarkSVG(text);
  const svgDataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  // 应用样式 - 只覆盖右侧展示区域 (.preview-wrap)
  el.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1;
    pointer-events: none;
    background-image: url("${svgDataUri}");
    background-repeat: repeat;
    background-size: 240px 160px;
    background-position: center;
    opacity: 1;
    display: block;
  `;
}

// 创建 SVG 水印图案
function createWatermarkSVG(text) {
  // 构建多行文本（3x3 网格覆盖）
  const lines = [];
  for (let i = 0; i < 3; i++) {
    const row = [];
    for (let j = 0; j < 3; j++) {
      row.push(text);
    }
    lines.push(row.join('　　'));
  }
  const content = lines.join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160">
    <defs>
      <pattern id="wm" x="0" y="0" width="240" height="160" patternUnits="userSpaceOnUse">
        <text x="120" y="85" font-family="PingFang SC, Microsoft YaHei, sans-serif"
              font-size="13" font-weight="500" fill="rgba(0,0,0,0.06)"
              text-anchor="middle" transform="rotate(-30, 120, 80)">
          ${content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}
        </text>
      </pattern>
    </defs>
    <rect width="240" height="160" fill="url(#wm)"/>
  </svg>`;
}

// ============================================================
//  支持弹窗
// ============================================================
function showSupportModal() {
  let el = document.getElementById('pw-support-modal');
  if (el) { el.remove(); }
  el = document.createElement('div');
  el.id = 'pw-support-modal';
  el.className = 'pw-modal-overlay';
  el.innerHTML = `
    <div class="pw-modal">
      <button class="pw-modal-close" onclick="this.parentElement.parentElement.remove()">✕</button>
      <div class="pw-modal-icon">💖</div>
      <div class="pw-modal-title">感谢支持</div>
      <div class="pw-modal-body">
        <p>小学数学练习站完全免费<br>无广告 · 不收一分钱</p>
        <p style="color:#888;font-size:13px;margin:12px 0">如果这个工具帮到了您<br>可以扫下面的码请我喝杯咖啡 ☕</p>
        <div class="pw-zanshang">
          <img src="zanshang.png" alt="赞赏码" />
        </div>
        <p class="pw-zanshang-tip">打开微信扫一扫即可</p>
        <div class="pw-divider"></div>
        <p class="pw-hint">感谢您让这个项目继续下去 ❤️</p>
      </div>
    </div>
  `;
  document.body.appendChild(el);
  el.addEventListener('click', function(e) {
    if (e.target === el) el.remove();
  });
}

function applyWatermark() {
  const input = document.getElementById('pw-watermark-input');
  if (input && input.value.trim()) {
    setWatermarkText(input.value.trim());
    const preview = document.getElementById('pw-watermark-preview');
    if (preview) preview.style.display = 'block';
    updateWatermark();
  }
}

// 重写 window.print 以追踪次数
const _origPrint = window.print.bind(window);
window.print = function() {
  recordPrint();
  _origPrint();
};

// 页面加载时初始化水印
document.addEventListener('DOMContentLoaded', updateWatermark);
// 同时触发一次，确保 SPA 场景下也能正确初始化
if (document.readyState !== 'loading') updateWatermark();

