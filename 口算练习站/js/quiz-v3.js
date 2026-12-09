/**
 * 在线答题优化版 v3
 * 特性：
 * 1. 题目后直接是文本框，无边框横线
 * 2. 只允许输入数字
 * 3. 点击确定或按回车，自动跳到下一题
 * 4. 进度条实时显示
 * 5. 结果页更友好
 */

const TOOL_FIELDS = ['scopeMode','grade','opAdd','opSub','opMul','opDiv','opMix','count','timeLimit','rangeMax','quizMode'];
let quizProblems = [];
let quizStartTime = 0;
let quizTimer = null;
let quizSubmitted = false;
let currentInputIndex = 0;
let comboCount = 0;        // 当前连击数
let maxCombo = 0;          // 本次最大连击

// ============================================================
//  开始答题
// ============================================================
function startQuiz() {
  const cfg = readCfg();
  const anyOp = cfg.ops.add || cfg.ops.sub || cfg.ops.mul || cfg.ops.div || cfg.ops.mix;
  if (!anyOp) { showToast('请至少选择一种题型'); return; }

  // 生成题目
  quizProblems = generateDay(cfg, cfg.count);
  quizSubmitted = false;
  quizStartTime = Date.now();
  currentInputIndex = 0;
  comboCount = 0;
  maxCombo = 0;

  // 渲染答题区
  renderQuizGrid(cfg);
  
  // 显示工具栏
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();

  // 冲刺模式：60 秒固定倒计时
  if (cfg.quizMode === 'sprint') {
    const sprintLimit = 60;
    document.getElementById('timerText').textContent = '1:00';
    document.getElementById('timerFill').style.width = '100%';
    quizTimer = setInterval(() => updateTimer(sprintLimit), 1000);
  } else {
    // 聚焦第一个输入框
    setTimeout(() => focusInput(0), 100);
    // 计时器
    if (cfg.timeLimit > 0) {
      updateTimer(cfg.timeLimit);
      quizTimer = setInterval(() => updateTimer(cfg.timeLimit), 1000);
    } else {
      document.getElementById('timerFill').style.width = '100%';
      document.getElementById('timerText').textContent = '不限时';
    }
  }
}

// 从错题本开始（只练错题）
function startWrongBook() {
  let wrongBook = [];
  try { wrongBook = JSON.parse(localStorage.getItem('wrongBook') || '[]'); } catch(e) {}
  if (wrongBook.length === 0) { showToast('错题本是空的，先做一轮练习积累错题吧'); return; }
  // 用错题生成题目
  quizProblems = wrongBook.map((w, i) => ({
    expr: w.expr, ans: w.ans, fromWrongBook: true
  }));
  quizSubmitted = false;
  quizStartTime = Date.now();
  currentInputIndex = 0;
  comboCount = 0;
  maxCombo = 0;

  const cfg = readCfg();
  renderQuizGrid(cfg);
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();
  setTimeout(() => focusInput(0), 100);
  if (cfg.timeLimit > 0) {
    updateTimer(cfg.timeLimit);
    quizTimer = setInterval(() => updateTimer(cfg.timeLimit), 1000);
  } else {
    document.getElementById('timerFill').style.width = '100%';
    document.getElementById('timerText').textContent = '不限时';
  }
}

// ============================================================
//  渲染答题网格
// ============================================================
function renderQuizGrid(cfg) {
  const cols = getCols(cfg.count);
  let html = `<div class="quiz-grid-v3" style="--qcols:${cols}">`;
  
  quizProblems.forEach((p, i) => {
    // 处理分数显示；等号后的 ___ 不显示占位符，直接留空接输入框
    const exprHtml = p.expr
      .replace(/___/g, '')
      .replace(/×/g, '×')
      .replace(/÷/g, '÷');
    
    // 分数/小数答案提示（答案填小数）
    const needDecimal = typeof p.ans === 'string' && /[\/又]/.test(p.ans);
    const tip = needDecimal ? '<span class="q-ans-tip">填小数</span>' : '';
    
    html += `
      <div class="q-row-v3" id="qrow-${i}">
        <span class="q-num-v3">${i + 1}</span>
        <span class="q-expr-v3">${exprHtml}${tip}</span>
        <input type="text"
          id="a${i}"
          class="q-input-v3"
          inputmode="decimal"
          autocomplete="off"
          size="4"
          maxlength="5"
          data-idx="${i}"
          onkeydown="handleInputKey(event, ${i})"
          oninput="sanitizeInput(this); scheduleSubmit(${i})"
          placeholder="">
      </div>
    `;
  });
  
  html += '</div>';
  document.getElementById('quizArea').innerHTML = html;
}

// 输入清洗：允许数字和一个小数点
function sanitizeInput(el) {
  let v = el.value.replace(/[^0-9.]/g, '');
  const firstDot = v.indexOf('.');
  if (firstDot !== -1) {
    v = v.slice(0, firstDot + 1) + v.slice(firstDot + 1).replace(/\./g, '');
  }
  el.value = v;
}

// 输入停顿后自动提交（替代"确定"按钮）：输入停止 500ms 后判定
let submitTimer = null;
function scheduleSubmit(idx) {
  clearTimeout(submitTimer);
  const input = document.getElementById('a' + idx);
  if (!input || input.value.trim() === '') return;
  submitTimer = setTimeout(() => submitAnswer(idx), 500);
}

// 答案规范化：支持整数、小数、分数（如 5/6、1又1/3）→ 数值
function normAns(a) {
  if (typeof a === 'number') return a;
  const s = String(a).trim();
  if (!s) return NaN;
  if (/^\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  // 带分数：1又1/3
  const m = s.match(/^(\d+)又(\d+)\/(\d+)$/);
  if (m) return parseInt(m[1]) + parseInt(m[2]) / parseInt(m[3]);
  // 真分数：5/6
  const f = s.match(/^(\d+)\/(\d+)$/);
  if (f) return parseInt(f[1]) / parseInt(f[2]);
  return NaN;
}

// 答案比较：数值容差 0.01
function ansEqual(userStr, correct) {
  const u = parseFloat(userStr);
  const c = normAns(correct);
  if (isNaN(u) || isNaN(c)) return false;
  return Math.abs(u - c) < 0.01;
}

// ============================================================
//  输入处理
// ============================================================
function handleInputKey(e, idx) {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitAnswer(idx);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault();
    focusInput(idx + 1);
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault();
    focusInput(idx - 1);
  }
}

function submitAnswer(idx) {
  const input = document.getElementById(`a${idx}`);
  if (!input) return;
  
  const val = input.value.trim();
  const currentProblem = quizProblems[idx];
  
  if (val === '') {
    markWrong(idx, '（空）');
  } else if (ansEqual(val, currentProblem.ans)) {
    markCorrect(idx);
  } else {
    markWrong(idx, val);
  }
  
  // 跳到下一题
  if (idx < quizProblems.length - 1) {
    setTimeout(() => focusInput(idx + 1), 200);
  } else {
    // 最后一题，自动交卷
    setTimeout(() => submitQuiz(), 300);
  }
}

function markCorrect(idx) {
  const input = document.getElementById(`a${idx}`);
  const row = document.getElementById(`qrow-${idx}`);
  if (input) {
    input.classList.add('correct');
    input.disabled = true;
  }
  if (row) row.classList.add('correct');
  // 连击
  comboCount++;
  if (comboCount > maxCombo) maxCombo = comboCount;
  if (comboCount >= 3) {
    showComboToast(comboCount);
  }
}

function markWrong(idx, userAns) {
  const input = document.getElementById(`a${idx}`);
  const row = document.getElementById(`qrow-${idx}`);
  if (input) {
    input.classList.add('wrong');
    input.disabled = true;
  }
  if (row) row.classList.add('wrong');
  comboCount = 0; // 连击中断
}

// 连击提示浮层
function showComboToast(n) {
  let el = document.getElementById('comboToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'comboToast';
    el.className = 'combo-toast';
    document.body.appendChild(el);
  }
  el.textContent = `🔥 连击 ×${n}`;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 700);
}

function focusInput(idx) {
  if (idx < 0 || idx >= quizProblems.length) return;
  const input = document.getElementById(`a${idx}`);
  if (input && !input.disabled) {
    input.focus();
    currentInputIndex = idx;
    // 滚动到可见区域
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// ============================================================
//  进度更新
// ============================================================
function updateProgress() {
  let answered = 0;
  for (let i = 0; i < quizProblems.length; i++) {
    const inp = document.getElementById(`a${i}`);
    if (inp && inp.disabled) answered++;
  }
  document.getElementById('quizProgress').textContent = `${answered} / ${quizProblems.length}`;
  
  // 更新进度条
  const pct = (answered / quizProblems.length) * 100;
  document.getElementById('progressFill').style.width = pct + '%';
}

// ============================================================
//  计时器（limit 参数：冲刺模式传 60，普通模式读 timeLimit）
// ============================================================
function updateTimer(limitParam) {
  const isSprint = (document.getElementById('quizMode')||{}).value === 'sprint';
  const limit = isSprint ? 60 : (limitParam || parseInt(document.getElementById('timeLimit').value) || 0);
  if (limit <= 0) return;
  
  const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
  const remaining = Math.max(0, limit - elapsed);
  const pct = (remaining / limit) * 100;
  
  const fill = document.getElementById('timerFill');
  fill.style.width = pct + '%';
  fill.className = 'quiz-timer-fill' + (pct < 15 ? ' danger' : pct < 40 ? ' warn' : '');
  
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  document.getElementById('timerText').textContent = `${m}:${s.toString().padStart(2, '0')}`;
  
  if (remaining <= 0 && !quizSubmitted) {
    submitQuiz();
  }
}

// ============================================================
//  交卷
// ============================================================
function submitQuiz() {
  if (quizSubmitted) return;
  quizSubmitted = true;
  if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
  
  // 收集所有答案
  let correct = 0, wrong = 0, blank = 0;
  const wrongList = [];
  
  for (let i = 0; i < quizProblems.length; i++) {
    const inp = document.getElementById(`a${i}`);
    const userAns = inp ? inp.value.trim() : '';
    const correctAns = quizProblems[i].ans;
    
    if (userAns === '') {
      blank++;
      wrongList.push({ idx: i + 1, expr: quizProblems[i].expr, your: '（空）', right: correctAns });
    } else if (ansEqual(userAns, correctAns)) {
      correct++;
    } else {
      wrong++;
      wrongList.push({ idx: i + 1, expr: quizProblems[i].expr, your: userAns, right: correctAns });
    }
  }
  
  const total = quizProblems.length;
  const score = Math.round(correct / total * 100);
  const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  const timeStr = `${m}:${s.toString().padStart(2, '0')}`;
  
  // 保存历史 + 排行榜
  saveHistory(score, correct, total, timeStr);
  saveRanking(score, correct, total, maxCombo, timeStr);
  // 保存错题到错题本
  saveWrongBook(wrongList);
  
  // 渲染结果
  renderResult(score, correct, wrong, blank, total, timeStr, wrongList, maxCombo);
}

// ============================================================
//  错题本
// ============================================================
function saveWrongBook(wrongList) {
  try {
    let book = JSON.parse(localStorage.getItem('wrongBook') || '[]');
    // 加入新错题（去重，最多保留 100 条）
    wrongList.forEach(w => {
      const exists = book.some(b => b.expr === w.expr && String(b.ans) === String(w.right));
      if (!exists) book.unshift({ expr: w.expr, ans: w.right, date: new Date().toLocaleDateString() });
    });
    book = book.slice(0, 100);
    localStorage.setItem('wrongBook', JSON.stringify(book));
    displayWrongBook();
  } catch(e) {}
}

function displayWrongBook() {
  try {
    const book = JSON.parse(localStorage.getItem('wrongBook') || '[]');
    const el = document.getElementById('wrongBookDisplay');
    const btn = document.getElementById('wrongBookBtn');
    if (book.length === 0) {
      if (el) el.textContent = '暂无错题';
      if (btn) btn.style.display = 'none';
      return;
    }
    if (el) el.innerHTML = `共 <b>${book.length}</b> 道错题，可点击下方按钮重练`;
    if (btn) btn.style.display = 'block';
  } catch(e) {}
}

// ============================================================
//  渲染结果
// ============================================================
function renderResult(score, correct, wrong, blank, total, timeStr, wrongList, maxCombo) {
  // 星级评价（5星制）
  let stars = '';
  if (score === 100) stars = '★★★★★';
  else if (score >= 90) stars = '★★★★☆';
  else if (score >= 75) stars = '★★★☆☆';
  else if (score >= 60) stars = '★★☆☆☆';
  else if (score >= 40) stars = '★☆☆☆☆';
  else stars = '☆';
  
  // 鼓励语
  let encouragement = '';
  if (score === 100) encouragement = '🎉 太棒了！全部答对！';
  else if (score >= 90) encouragement = '👏 非常优秀！继续保持！';
  else if (score >= 70) encouragement = '👍 不错哦！再加把劲！';
  else if (score >= 50) encouragement = '💪 加油！多练习会更好！';
  else encouragement = '📚 别灰心，多练习就会进步！';
  
  // 连击显示
  const comboHtml = maxCombo >= 3
    ? `<div class="combo-result">🔥 最高连击 <b>${maxCombo}</b> 题</div>`
    : '';
  
  let html = `
    <div class="result-container-v3">
      <div class="result-header-v3">
        <div class="result-score-v3">${score}<span class="score-unit">分</span></div>
        <div class="result-stars">${stars}</div>
        <div class="result-encouragement">${encouragement}</div>
        ${comboHtml}
      </div>
      
      <div class="result-stats-v3">
        <div class="stat-item-v3">
          <div class="stat-num-v3 green">${correct}</div>
          <div class="stat-label-v3">正确</div>
        </div>
        <div class="stat-item-v3">
          <div class="stat-num-v3 red">${wrong + blank}</div>
          <div class="stat-label-v3">错误/未答</div>
        </div>
        <div class="stat-item-v3">
          <div class="stat-num-v3 blue">${timeStr}</div>
          <div class="stat-label-v3">用时</div>
        </div>
        <div class="stat-item-v3">
          <div class="stat-num-v3">${total}</div>
          <div class="stat-label-v3">总题数</div>
        </div>
      </div>
      
      <div class="result-actions-v3">
        <button class="btn-primary-v3" onclick="startQuiz()">🔄 再来一局</button>
        ${wrongList.length > 0 ? `<button class="btn-secondary-v3" onclick="showWrongList()">📋 错题 (${wrongList.length})</button><button class="btn-secondary-v3" onclick="startWrongBook()">🎯 只练这些错题</button>` : ''}
        <button class="btn-secondary-v3" onclick="resetQuiz()">⚙️ 重设</button>
      </div>
    </div>
  `;
  
  // 排行榜 Top5
  html += renderRanking();
  
  if (wrongList.length > 0 && wrongList.length <= 50) {
    html += `
      <div class="wrong-list-v3">
        <h3>错题解析</h3>
        ${wrongList.map(w => `
          <div class="wrong-item-v3">
            <span class="wrong-idx">${w.idx}.</span>
            <span class="wrong-expr">${w.expr}</span>
            <span class="wrong-your">${w.your}</span>
            <span class="wrong-arrow">→</span>
            <span class="wrong-right">${w.right}</span>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  document.getElementById('quizArea').innerHTML = html;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '⚡ 开始答题';
}

// ============================================================
//  本地排行榜 Top5（localStorage，跨设备同浏览器共享）
// ============================================================
function saveRanking(score, correct, total, combo, timeStr) {
  try {
    let r = JSON.parse(localStorage.getItem('quizRanking') || '[]');
    r.push({ score, correct, total, combo, timeStr, date: new Date().toLocaleDateString() });
    r.sort((a, b) => b.score - a.score || b.correct - a.correct || a.timeStr.localeCompare(b.timeStr));
    r = r.slice(0, 5);
    localStorage.setItem('quizRanking', JSON.stringify(r));
  } catch(e) {}
}

function renderRanking() {
  try {
    const r = JSON.parse(localStorage.getItem('quizRanking') || '[]');
    if (r.length === 0) return '';
    const medals = ['🥇', '🥈', '🥉', '4', '5'];
    let items = r.map((row, i) => `
      <div class="rank-item-v3">
        <span class="rank-medal">${medals[i]}</span>
        <span class="rank-score">${row.score}分</span>
        <span class="rank-detail">${row.correct}/${row.total}${row.combo >= 3 ? ' · 🔥' + row.combo : ''} · ${row.timeStr}</span>
        <span class="rank-date">${row.date}</span>
      </div>`).join('');
    return `<div class="ranking-v3"><div class="rank-title">🏆 本机最佳纪录</div>${items}</div>`;
  } catch(e) { return ''; }
}

function showWrongList() {
  // 滚动到错题区域
  const wrongList = document.querySelector('.wrong-list-v3');
  if (wrongList) {
    wrongList.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function resetQuiz() {
  document.getElementById('quizArea').innerHTML = `
    <div class="empty-state-v3">
      <h2>选择年级和题型，点击「开始答题」</h2>
      <p>题目后直接输入答案 · 输入完稍等自动判定 · 按 Enter 立即提交</p>
      <p style="margin-top:8px;font-size:12px;color:var(--text-muted)">💡 只允许输入数字</p>
    </div>
  `;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '⚡ 开始答题';
}

// ============================================================
//  历史记录
// ============================================================
function saveHistory(score, correct, total, timeStr) {
  try {
    let h = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    h.unshift({ score, correct, total, timeStr, date: new Date().toLocaleDateString() });
    h = h.slice(0, 10);
    localStorage.setItem('quizHistory', JSON.stringify(h));
    displayHistory();
  } catch(e) {}
}

function displayHistory() {
  try {
    const h = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    if (h.length === 0) { 
      document.getElementById('historyDisplay').textContent = '暂无记录'; 
      return; 
    }
    let html = h.map(r => `${r.date} · ${r.score}分 · ${r.correct}/${r.total} · ${r.timeStr}`).join('<br>');
    document.getElementById('historyDisplay').innerHTML = html;
  } catch(e) {}
}

// ============================================================
//  Toast 提示
// ============================================================
function showToast(msg, duration = 2000) {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed;bottom:24px;left:50%;transform:translateX(-50%);
    background:#1f2329;color:#fff;padding:12px 24px;border-radius:8px;
    font-size:14px;z-index:9999;animation:pwSlideUp 0.2s ease;
    box-shadow:0 4px 12px rgba(0,0,0,0.15);
  `;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.3s';
    setTimeout(() => el.remove(), 300);
  }, duration);
}

// ============================================================
//  辅助函数
// ============================================================
function getCols(count) {
  if (count <= 10) return 2;
  if (count <= 20) return 3;
  if (count <= 50) return 3;
  if (count <= 100) return 4;
  return 4;
}

function readCfg() {
  const scopeMode = document.getElementById('scopeMode').value;
  const gradeVal = document.getElementById('grade').value;
  const activePresets = getActivePresets(scopeMode, gradeVal);
  return {
    activePresets,
    ops: {
      add: document.getElementById('opAdd').checked,
      sub: document.getElementById('opSub').checked,
      mul: document.getElementById('opMul').checked,
      div: document.getElementById('opDiv').checked,
      mix: document.getElementById('opMix').checked,
    },
    rangeMin: 0,
    rangeMax: parseInt(document.getElementById('rangeMax').value) || 100,
    count: parseInt(document.getElementById('count').value) || 50,
    timeLimit: parseInt(document.getElementById('timeLimit').value) || 0,
    quizMode: (document.getElementById('quizMode')||{}).value || 'normal',
    fmtStd: true,
    fmtMiss: false,
    divMode: 'exact',
    carryMode: 'any',
    gradeLabel: scopeMode === 'focus' ? activePresets[0].label : `一至${GRADE_NAMES[parseInt(gradeVal)-1]}年级`,
  };
}

// ============================================================
//  初始化
// ============================================================
function init() {
  const saved = loadSettingsTool('quizTool', TOOL_FIELDS);
  const scopeMode = saved.scopeMode || 'review';
  document.getElementById('scopeMode').value = scopeMode;
  const sel = document.getElementById('grade');
  sel.innerHTML = '';
  
  if (scopeMode === 'review') {
    document.getElementById('gradeLabel2').textContent = '复习到几年级';
    document.getElementById('scopeHint').textContent = '覆盖该年级及以下所有知识点';
    GRADE_REVIEW.forEach(g => {
      const o = document.createElement('option');
      o.value = g.v;
      o.textContent = g.t;
      sel.appendChild(o);
    });
  } else {
    document.getElementById('gradeLabel2').textContent = '年级学期';
    document.getElementById('scopeHint').textContent = '只练选定学期的内容';
    ALL_SEMESTER_KEYS.forEach(key => {
      const o = document.createElement('option');
      o.value = key;
      o.textContent = PRESETS[key].label;
      sel.appendChild(o);
    });
  }
  
  sel.value = saved.grade || (scopeMode === 'review' ? '2' : '2上');
  TOOL_FIELDS.forEach(id => {
    const el = document.getElementById(id);
    if (!el || saved[id] === undefined) return;
    if (el.type === 'checkbox') el.checked = saved[id];
    else el.value = saved[id];
  });
  onGradeChange();
  displayHistory();
  displayWrongBook();
  onQuizModeChange();
}

// 练习模式切换：冲刺模式隐藏"限时"选项（固定60秒）
function onQuizModeChange() {
  const mode = (document.getElementById('quizMode')||{}).value || 'normal';
  const timeGroup = document.getElementById('timeGroup');
  if (timeGroup) timeGroup.style.display = mode === 'sprint' ? 'none' : '';
  const hint = document.getElementById('modeHint');
  if (hint) hint.textContent = mode === 'sprint' ? '冲刺：60秒答对越多越好，答错继续' : '普通：做完所有题 · 可设定时';
  saveSettingsTool('quizTool', TOOL_FIELDS);
}

// ============================================================
//  年级切换：自动填充题型勾选（页面级）
// ============================================================
function onGradeChange() {
  const scopeMode = document.getElementById('scopeMode').value;
  const gradeVal = document.getElementById('grade').value;
  const presets = getActivePresets();
  if (presets.length === 1) {
    const p = presets[0];
    document.getElementById('gradeHint').textContent = p.desc;
    document.getElementById('opAdd').checked = p.ops.add;
    document.getElementById('opSub').checked = p.ops.sub;
    document.getElementById('opMul').checked = p.ops.mul;
    document.getElementById('opDiv').checked = p.ops.div;
    document.getElementById('opMix').checked = p.ops.mix;
    document.getElementById('rangeMax').value = p.addMax;
  } else {
    const gradeNum = parseInt(gradeVal);
    document.getElementById('gradeHint').textContent = '覆盖一至' + GRADE_NAMES[gradeNum-1] + '年级全部内容';
    let maxAdd = 0;
    presets.forEach(p => { maxAdd = Math.max(maxAdd, p.addMax); });
    document.getElementById('rangeMax').value = maxAdd;
  }
  onOpsChange();
}

function onOpsChange() { saveSettingsTool('quizTool', TOOL_FIELDS); }init();
