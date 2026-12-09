/**
 * 汉字笔画在线选择题练习
 * 模式：给出汉字，选择正确笔画数（四选一）
 */

const TOOL_FIELDS = ['grade', 'count', 'timeLimit'];
let quizProblems = [];
let quizStartTime = 0;
let quizTimer = null;
let quizSubmitted = false;
let comboCount = 0;
let maxCombo = 0;
let answeredCount = 0;

// ============================================================
//  开始练习
// ============================================================
function startQuiz() {
  const cfg = readCfg();
  const grade = parseInt(cfg.grade);
  const count = parseInt(cfg.count);
  const chars = getCharactersByGrade(grade);

  if (chars.length === 0) {
    showToast('该年级暂无汉字数据');
    return;
  }

  // 生成题目
  quizProblems = generateProblems(chars, count);
  if (quizProblems.length === 0) {
    showToast('题目生成失败，请重试');
    return;
  }

  quizSubmitted = false;
  quizStartTime = Date.now();
  comboCount = 0;
  maxCombo = 0;
  answeredCount = 0;

  // 渲染答题区
  renderQuizGrid();

  // 显示工具栏
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();

  // 计时器
  if (cfg.timeLimit > 0) {
    updateTimer(cfg.timeLimit);
    quizTimer = setInterval(() => updateTimer(cfg.timeLimit), 1000);
  } else {
    document.getElementById('timerFill').style.width = '100%';
    document.getElementById('timerText').textContent = '不限时';
  }
}

// ============================================================
//  生成题目
// ============================================================
function generateProblems(chars, count) {
  const problems = [];
  const used = new Set();
  // 原循环按 count 次数抽取，抽到重复字会直接跳过，导致题数不足
  // （如 10 题常只出 9 题）；改成抽满为止，上限 guard 防死循环
  let guard = 0;
  while (problems.length < count && guard++ < count * 10) {
    const charData = chars[Math.floor(Math.random() * chars.length)];
    const key = charData.char;
    if (used.has(key)) continue;
    used.add(key);

    const correctStrokes = charData.strokes;
    const options = generateOptions(correctStrokes, 4);

    problems.push({
      char: charData.char,
      grade: charData.grade,
      correctStrokes: correctStrokes,
      options: options,
      answered: false,
      selectedOption: -1,
      isCorrect: false,
    });
  }

  return problems;
}

// 生成四选一选项（包含正确答案）
function generateOptions(correct, count) {
  const options = new Set();
  options.add(correct);

  // 生成干扰项（正确答案±1~3）
  while (options.size < count) {
    const offset = Math.floor(Math.random() * 6) - 3; // -3 ~ +3
    const candidate = correct + offset;
    if (candidate > 0 && candidate <= 30 && candidate !== correct) {
      options.add(candidate);
    }
  }

  // 转为数组并打乱顺序
  const arr = Array.from(options);
  shuffle(arr);
  return arr;
}

// ============================================================
//  渲染答题区
// ============================================================
function renderQuizGrid() {
  const cols = getCols(quizProblems.length);
  let html = `<div class="stroke-quiz-grid" style="--qcols:${cols}">`;

  quizProblems.forEach((p, i) => {
    const optionsHtml = p.options.map((opt, optIdx) => `
      <button class="stroke-choice-btn" 
              id="opt-${i}-${optIdx}"
              onclick="selectOption(${i}, ${optIdx}, ${opt})"
              data-idx="${optIdx}">
        ${opt}画
      </button>
    `).join('');

    html += `
      <div class="stroke-q-row" id="qrow-${i}">
        <div class="stroke-q-num">${i + 1}</div>
        <div class="stroke-q-char">${p.char}</div>
        <div class="stroke-q-question">这个字有几画？</div>
        <div class="stroke-choice-options">
          ${optionsHtml}
        </div>
        <div class="stroke-q-result" id="result-${i}"></div>
      </div>
    `;
  });

  html += '</div>';
  document.getElementById('quizArea').innerHTML = html;
}

// ============================================================
//  选择答案
// ============================================================
function selectOption(probIdx, optIdx, selectedValue) {
  if (quizSubmitted || quizProblems[probIdx].answered) return;

  quizProblems[probIdx].answered = true;
  quizProblems[probIdx].selectedOption = optIdx;
  quizProblems[probIdx].isCorrect = (selectedValue === quizProblems[probIdx].correctStrokes);
  answeredCount++;

  const prob = quizProblems[probIdx];
  const row = document.getElementById(`qrow-${probIdx}`);

  // 更新选项样式
  prob.options.forEach((opt, idx) => {
    const btn = document.getElementById(`opt-${probIdx}-${idx}`);
    btn.classList.add('disabled');
    btn.disabled = true;

    if (opt === prob.correctStrokes) {
      btn.classList.add('correct');
    }
    if (idx === optIdx && !prob.isCorrect) {
      btn.classList.add('wrong');
    }
  });

  // 更新行样式
  if (prob.isCorrect) {
    row.classList.add('correct');
    comboCount++;
    if (comboCount > maxCombo) maxCombo = comboCount;
    showComboToast(comboCount);
  } else {
    row.classList.add('wrong');
    comboCount = 0;
  }

  // 显示结果
  const resultEl = document.getElementById(`result-${probIdx}`);
  resultEl.innerHTML = prob.isCorrect
    ? '<span class="stroke-result-correct">✓ 正确！</span>'
    : `<span class="stroke-result-wrong">✗ 正确答案：${prob.correctStrokes}画</span>`;

  // 更新进度
  updateProgress();

  // 检查是否全部完成
  if (answeredCount >= quizProblems.length) {
    setTimeout(() => submitQuiz(), 800);
  }
}

// ============================================================
//  提交试卷
// ============================================================
function submitQuiz() {
  if (quizSubmitted) return;
  quizSubmitted = true;

  if (quizTimer) {
    clearInterval(quizTimer);
    quizTimer = null;
  }

  // 计算成绩
  const correctCount = quizProblems.filter(p => p.isCorrect).length;
  const total = quizProblems.length;
  const score = Math.round((correctCount / total) * 100);

  // 生成结果页
  renderResult(correctCount, total, score);
}

// ============================================================
//  渲染结果页
// ============================================================
function renderResult(correctCount, total, score) {
  const stars = score >= 90 ? '★★★' : score >= 70 ? '★★☆' : score >= 50 ? '★☆☆' : '☆☆☆';
  const encouragements = [
    { min: 90, text: '太棒了！你是汉字笔画小达人！' },
    { min: 70, text: '不错哦！继续加油！' },
    { min: 50, text: '还需要多练习，相信自己！' },
    { min: 0, text: '别灰心，再来一次吧！' },
  ];
  const encouragement = encouragements.find(e => score >= e.min) || encouragements[3];

  // 错题列表
  const wrongItems = quizProblems
    .filter(p => !p.isCorrect)
    .map(p => `
      <div class="stroke-wrong-item">
        <span class="stroke-wrong-char">${p.char}</span>
        <span>选了 ${p.options[p.selectedOption]}画</span>
        <span class="stroke-wrong-arrow">→</span>
        <span class="stroke-wrong-correct">正确答案 ${p.correctStrokes}画</span>
      </div>
    `).join('');

  const html = `
    <div class="stroke-result-container">
      <div class="stroke-result-header">
        <div class="stroke-result-score">${score}</div>
        <div class="stroke-result-label">分</div>
        <div class="stroke-result-stars">${stars}</div>
        <div class="stroke-result-encouragement">${encouragement.text}</div>
      </div>
      
      <div class="stroke-result-stats">
        <div class="stroke-stat-item">
          <div class="stroke-stat-num stroke-stat-green">${correctCount}</div>
          <div class="stroke-stat-label">正确</div>
        </div>
        <div class="stroke-stat-item">
          <div class="stroke-stat-num stroke-stat-red">${total - correctCount}</div>
          <div class="stroke-stat-label">错误</div>
        </div>
        <div class="stroke-stat-item">
          <div class="stroke-stat-num stroke-stat-blue">${total}</div>
          <div class="stroke-stat-label">总题数</div>
        </div>
        <div class="stroke-stat-item">
          <div class="stroke-stat-num stroke-stat-orange">${maxCombo}</div>
          <div class="stroke-stat-label">最大连击</div>
        </div>
      </div>

      <div class="stroke-result-actions">
        <button class="stroke-btn-primary" onclick="startQuiz()">🔄 再来一轮</button>
        <button class="stroke-btn-secondary" onclick="goHome()">🏠 返回首页</button>
      </div>

      ${wrongItems ? `
        <div class="stroke-wrong-list">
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
  const colors = ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff'];
  toast.style.background = colors[Math.floor(Math.random() * colors.length)];
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 1200);
}

// ============================================================
//  进度更新
// ============================================================
function updateProgress() {
  document.getElementById('quizProgress').textContent = `${answeredCount} / ${quizProblems.length}`;
  const pct = quizProblems.length > 0 ? (answeredCount / quizProblems.length) * 100 : 0;
  document.getElementById('progressFill').style.width = pct + '%';
}

// ============================================================
//  计时器
// ============================================================
function updateTimer(limit) {
  const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
  const remaining = Math.max(0, limit - elapsed);
  const min = Math.floor(remaining / 60);
  const sec = remaining % 60;
  document.getElementById('timerText').textContent = `${min}:${sec.toString().padStart(2, '0')}`;
  const pct = (remaining / limit) * 100;
  const fill = document.getElementById('timerFill');
  fill.style.width = pct + '%';
  fill.className = 'quiz-timer-fill' + (pct < 20 ? ' danger' : pct < 50 ? ' warn' : '');

  if (remaining <= 0) {
    clearInterval(quizTimer);
    quizTimer = null;
    showToast('时间到！');
    submitQuiz();
  }
}

// ============================================================
//  返回主页
// ============================================================
function goHome() {
  window.location.href = 'index.html';
}
