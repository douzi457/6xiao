/**
 * 在线答题优化版
 * 特性：
 * 1. 等号后直接是输入框
 * 2. 移动端自动弹出数字键盘
 * 3. 输入完按 Enter 自动跳到下一题
 * 4. 进度条实时显示
 * 5. 结果页更友好
 */

const TOOL_FIELDS = ['scopeMode','grade','opAdd','opSub','opMul','opDiv','opMix','count','timeLimit','rangeMax'];
let quizProblems = [];
let quizStartTime = 0;
let quizTimer = null;
let quizSubmitted = false;
let currentInputIndex = 0;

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

  // 渲染答题区
  renderQuizGrid(cfg);
  
  // 显示工具栏
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();

  // 聚焦第一个输入框
  setTimeout(() => focusInput(0), 100);

  // 计时器
  if (cfg.timeLimit > 0) {
    updateTimer();
    quizTimer = setInterval(updateTimer, 1000);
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
  let html = `<div class="quiz-grid-v2" style="--qcols:${cols}">`;
  
  quizProblems.forEach((p, i) => {
    const isLast = i === quizProblems.length - 1;
    html += `
      <div class="q-row-v2" id="qrow-${i}">
        <span class="q-num-v2">${i + 1}</span>
        <span class="q-expr-v2">${p.expr}</span>
        <input type="text" 
          id="a${i}" 
          class="q-input-v2"
          autocomplete="off" 
          inputmode="numeric" 
          pattern="[0-9]*"
          data-idx="${i}"
          onkeydown="handleInputKey(event, ${i})"
          oninput="onInputAnswer(${i})">
        <span class="q-correct-v2" id="correct-${i}"></span>
      </div>
    `;
  });
  
  html += '</div>';
  document.getElementById('quizArea').innerHTML = html;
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

function onInputAnswer(idx) {
  const input = document.getElementById(`a${idx}`);
  if (!input) return;
  
  const val = input.value.trim();
  
  // 自动提交：输入完整答案后自动跳转
  const currentProblem = quizProblems[idx];
  if (val === String(currentProblem.ans)) {
    // 答案正确，自动跳到下一题
    markCorrect(idx);
    if (idx < quizProblems.length - 1) {
      setTimeout(() => focusInput(idx + 1), 150);
    } else {
      // 最后一题，自动交卷
      setTimeout(() => submitQuiz(), 200);
    }
  }
  
  updateProgress();
}

function submitAnswer(idx) {
  const input = document.getElementById(`a${idx}`);
  if (!input) return;
  
  const val = input.value.trim();
  const currentProblem = quizProblems[idx];
  
  if (val === '') {
    // 空答案，标记为错误
    markWrong(idx, '（空）');
  } else if (val === String(currentProblem.ans)) {
    markCorrect(idx);
  } else {
    markWrong(idx, val);
  }
  
  // 跳到下一题
  if (idx < quizProblems.length - 1) {
    setTimeout(() => focusInput(idx + 1), 200);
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
}

function markWrong(idx, userAns) {
  const input = document.getElementById(`a${idx}`);
  const row = document.getElementById(`qrow-${idx}`);
  const correctSpan = document.getElementById(`correct-${idx}`);
  if (input) {
    input.classList.add('wrong');
    input.disabled = true;
  }
  if (row) row.classList.add('wrong');
  if (correctSpan) {
    correctSpan.textContent = `→ ${quizProblems[idx].ans}`;
    correctSpan.style.display = 'block';
  }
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
//  计时器
// ============================================================
function updateTimer() {
  const limit = parseInt(document.getElementById('timeLimit').value) || 0;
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
    const correctAns = String(quizProblems[i].ans);
    
    if (userAns === '') {
      blank++;
      wrongList.push({ idx: i + 1, expr: quizProblems[i].expr, your: '（空）', right: correctAns });
    } else if (userAns === correctAns) {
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
  
  // 保存历史
  saveHistory(score, correct, total, timeStr);
  
  // 渲染结果
  renderResult(score, correct, wrong, blank, total, timeStr, wrongList);
}

// ============================================================
//  渲染结果
// ============================================================
function renderResult(score, correct, wrong, blank, total, timeStr, wrongList) {
  // 星级评价
  let stars = '';
  if (score >= 90) stars = '⭐⭐⭐';
  else if (score >= 70) stars = '⭐⭐';
  else if (score >= 50) stars = '⭐';
  
  // 鼓励语
  let encouragement = '';
  if (score === 100) encouragement = '🎉 太棒了！全部答对！';
  else if (score >= 90) encouragement = '👏 非常优秀！继续保持！';
  else if (score >= 70) encouragement = '👍 不错哦！再加把劲！';
  else if (score >= 50) encouragement = '💪 加油！多练习会更好！';
  else encouragement = '📚 别灰心，多练习就会进步！';
  
  let html = `
    <div class="result-container-v2">
      <div class="result-header-v2">
        <div class="result-score-v2">${score}<span class="score-unit">分</span></div>
        <div class="result-stars">${stars}</div>
        <div class="result-encouragement">${encouragement}</div>
      </div>
      
      <div class="result-stats-v2">
        <div class="stat-item-v2">
          <div class="stat-num-v2 green">${correct}</div>
          <div class="stat-label-v2">正确</div>
        </div>
        <div class="stat-item-v2">
          <div class="stat-num-v2 red">${wrong + blank}</div>
          <div class="stat-label-v2">错误/未答</div>
        </div>
        <div class="stat-item-v2">
          <div class="stat-num-v2 blue">${timeStr}</div>
          <div class="stat-label-v2">用时</div>
        </div>
        <div class="stat-item-v2">
          <div class="stat-num-v2">${total}</div>
          <div class="stat-label-v2">总题数</div>
        </div>
      </div>
      
      <div class="result-actions-v2">
        <button class="btn-primary-v2" onclick="startQuiz()">🔄 再来一局</button>
        ${wrongList.length > 0 ? `<button class="btn-secondary-v2" onclick="showWrongList()">📋 错题 (${wrongList.length})</button>` : ''}
        <button class="btn-secondary-v2" onclick="resetQuiz()">⚙️ 重设</button>
      </div>
    </div>
  `;
  
  if (wrongList.length > 0 && wrongList.length <= 50) {
    html += `
      <div class="wrong-list-v2">
        <h3>错题解析</h3>
        ${wrongList.map(w => `
          <div class="wrong-item-v2">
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

function showWrongList() {
  // 滚动到错题区域
  const wrongList = document.querySelector('.wrong-list-v2');
  if (wrongList) {
    wrongList.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function resetQuiz() {
  document.getElementById('quizArea').innerHTML = `
    <div class="empty-state-v2">
      <h2>选择年级和题型，点击「开始答题」</h2>
      <p>等号后直接输入答案 · 按 Enter 提交 · 自动跳转下一题</p>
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
//  辅助函数
// ============================================================
function getCols(count) {
  if (count <= 20) return 3;
  if (count <= 50) return 4;
  if (count <= 100) return 5;
  return 6;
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
}
