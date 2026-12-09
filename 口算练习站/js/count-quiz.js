/**
 * 看图写数 - 在线选择题练习
 * 特性：
 * 1. 展示emoji图标组，学生数数量
 * 2. 四选一选择题
 * 3. 多种图标类型（水果/动物/星星/爱心）
 * 4. 进度条 + 计时器
 * 5. 错题本 + 历史记录
 */

const TOOL_FIELDS = ['countRange','countNum','displayMode','iconFruit','iconAnimal','iconStar','iconHeart','optRange','timerMode'];

let quizProblems = [];
let quizStartTime = 0;
let quizTimer = null;
let quizSubmitted = false;
let currentQuestionIndex = 0;
let comboCount = 0;
let maxCombo = 0;
let correctCount = 0;

// 图标库
const ICON_TYPES = {
  fruit: ['🍎','🍊','🍋','🍇','🍓','🍑','🍒','🥝','🍌','🍈'],
  animal: ['🐱','🐶','🐰','🐼','🦊','🐸','🐵','🦁','🐯','🐮'],
  star: ['⭐','🌟','✨','💫','☀️'],
  heart: ['❤️','💕','💖','💗','💝']
};

// ============================================================
//  生成题目
// ============================================================
function generateProblems() {
  const range = parseInt(document.getElementById('countRange').value) || 20;
  const count = parseInt(document.getElementById('countNum').value) || 20;
  const displayMode = document.getElementById('displayMode').value || 'inline';
  const timerMode = parseInt(document.getElementById('timerMode').value) || 0;
  
  const usedIcons = [];
  if (document.getElementById('iconFruit').checked) usedIcons.push(...ICON_TYPES.fruit);
  if (document.getElementById('iconAnimal').checked) usedIcons.push(...ICON_TYPES.animal);
  if (document.getElementById('iconStar').checked) usedIcons.push(...ICON_TYPES.star);
  if (document.getElementById('iconHeart').checked) usedIcons.push(...ICON_TYPES.heart);
  
  if (usedIcons.length === 0) {
    showToast('请至少选择一种图标类型');
    return null;
  }
  
  const problems = [];
  const usedNums = new Set();
  
  for (let i = 0; i < count; i++) {
    // 生成不重复的数量
    let num;
    let attempts = 0;
    do {
      num = Math.floor(Math.random() * range) + 1;
      attempts++;
    } while (usedNums.has(num) && attempts < 100);
    usedNums.add(num);
    
    // 选择图标
    const icon = usedIcons[Math.floor(Math.random() * usedIcons.length)];
    
    // 生成选项
    const options = generateOptions(num, range);
    
    // 确定排列方式
    let layout = displayMode;
    if (num <= 10) layout = 'inline';
    else if (num <= 20) layout = 'two-row';
    
    problems.push({
      num: num,
      icon: icon,
      options: options,
      layout: layout,
      answer: num
    });
  }
  
  // 打乱顺序
  return shuffle(problems);
}

// 生成四选一选项
function generateOptions(correct, maxRange) {
  const opts = [correct];
  const range = Math.min(Math.ceil(correct / 3), 5); // 干扰项范围
  
  while (opts.length < 4) {
    let wrong;
    const r = Math.random();
    if (r < 0.3) {
      // 附近干扰
      wrong = correct + Math.floor(Math.random() * range * 2 + 1) - range;
    } else if (r < 0.6) {
      // 随机干扰
      wrong = Math.floor(Math.random() * maxRange) + 1;
    } else {
      // 相邻数
      wrong = correct + (Math.random() < 0.5 ? -1 : 1);
    }
    
    if (wrong > 0 && wrong <= maxRange && !opts.includes(wrong)) {
      opts.push(wrong);
    }
  }
  
  return shuffle(opts);
}

// ============================================================
//  开始答题
// ============================================================
function startQuiz() {
  const problems = generateProblems();
  if (!problems) return;
  
  quizProblems = problems;
  quizSubmitted = false;
  quizStartTime = Date.now();
  currentQuestionIndex = 0;
  comboCount = 0;
  maxCombo = 0;
  correctCount = 0;
  
  renderQuestion();
  
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();
  
  // 计时器
  const timerMode = parseInt(document.getElementById('timerMode').value) || 0;
  if (timerMode > 0) {
    updateTimer(timerMode);
    quizTimer = setInterval(() => updateTimer(timerMode), 1000);
  } else {
    document.getElementById('timerFill').style.width = '100%';
    document.getElementById('timerText').textContent = '不限时';
  }
  
  // 显示交卷按钮（可选）
  document.getElementById('submitBtn').style.display = 'block';
}

// ============================================================
//  渲染题目
// ============================================================
function renderQuestion() {
  const q = quizProblems[currentQuestionIndex];
  if (!q) return;
  
  // 生成图标显示
  const iconHTML = generateIconDisplay(q.icon, q.num, q.layout);
  
  // 生成选项
  const optionsHTML = q.options.map((opt, idx) => `
    <button class="option-btn" onclick="selectOption(${opt}, this)" data-value="${opt}">
      <span class="opt-num">${opt}</span>
    </button>
  `).join('');
  
  const html = `
    <div class="question-card">
      <div class="question-header">
        <span class="q-index">第 ${currentQuestionIndex + 1} / ${quizProblems.length} 题</span>
        <span class="q-score" id="liveScore">✓ ${correctCount} 正确</span>
      </div>
      
      <div class="icon-display">
        ${iconHTML}
      </div>
      
      <div class="question-prompt">
        一共有多少个？
      </div>
      
      <div class="options-grid">
        ${optionsHTML}
      </div>
    </div>
  `;
  
  document.getElementById('quizArea').innerHTML = html;
}

// 生成图标排列
function generateIconDisplay(icon, num, layout) {
  let html = '';
  const gap = num <= 10 ? 'gap-sm' : 'gap-lg';
  
  if (layout === 'inline' || num <= 10) {
    html = `<div class="icon-row ${gap}">`;
    for (let i = 0; i < num; i++) {
      html += `<span class="icon-item">${icon}</span>`;
    }
    html += '</div>';
  } else if (layout === 'two-row') {
    const perRow = Math.ceil(num / 2);
    html = `<div class="icon-grid">`;
    html += `<div class="icon-row ${gap}">`;
    for (let i = 0; i < perRow; i++) {
      html += `<span class="icon-item">${icon}</span>`;
    }
    html += `</div><div class="icon-row ${gap}">`;
    for (let i = perRow; i < num; i++) {
      html += `<span class="icon-item">${icon}</span>`;
    }
    html += `</div></div>`;
  } else {
    // 随机分组（如 5+5 或 3+7）
    const groups = splitNumber(num);
    html = '<div class="icon-groups">';
    groups.forEach(group => {
      html += `<div class="icon-row ${gap}">`;
      for (let i = 0; i < group; i++) {
        html += `<span class="icon-item">${icon}</span>`;
      }
      html += `</div>`;
    });
    html += '</div>';
  }
  
  return html;
}

// 将数字拆分成两组（用于随机分组模式）
function splitNumber(n) {
  if (n <= 2) return [n];
  const split = Math.floor(Math.random() * (n - 1)) + 1;
  return [split, n - split];
}

// ============================================================
//  选择答案
// ============================================================
function selectOption(value, btn) {
  if (quizSubmitted) return;
  
  const q = quizProblems[currentQuestionIndex];
  const isCorrect = value === q.answer;
  
  // 禁用所有选项
  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach(b => {
    b.disabled = true;
    const optVal = parseInt(b.dataset.value);
    if (optVal === q.answer) {
      b.classList.add('correct');
    } else if (b === btn && !isCorrect) {
      b.classList.add('wrong');
    }
  });
  
  // 统计
  if (isCorrect) {
    correctCount++;
    comboCount++;
    if (comboCount > maxCombo) maxCombo = comboCount;
    if (comboCount >= 3) showComboToast(comboCount);
  } else {
    comboCount = 0;
    // 保存错题
    saveWrongAnswer(q);
  }
  
  updateProgress();
  
  // 延迟进入下一题
  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < quizProblems.length) {
      renderQuestion();
    } else {
      submitQuiz();
    }
  }, 600);
}

// ============================================================
//  进度更新
// ============================================================
function updateProgress() {
  const answered = currentQuestionIndex + (quizSubmitted ? 0 : 0);
  const total = quizProblems.length;
  document.getElementById('quizProgress').textContent = `${answered} / ${total}`;
  
  const pct = (answered / total) * 100;
  document.getElementById('progressFill').style.width = pct + '%';
}

// ============================================================
//  计时器
// ============================================================
function updateTimer(limit) {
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
  
  const total = quizProblems.length;
  const score = Math.round(correctCount / total * 100);
  const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  const timeStr = `${m}:${s.toString().padStart(2, '0')}`;
  
  // 保存历史
  saveHistory(score, correctCount, total, timeStr);
  
  // 渲染结果
  renderResult(score, correctCount, total - correctCount, total, timeStr, maxCombo);
}

// ============================================================
//  渲染结果
// ============================================================
function renderResult(score, correct, wrong, total, timeStr, maxCombo) {
  // 星级
  let stars = '';
  if (score === 100) stars = '★★★★★';
  else if (score >= 80) stars = '★★★★☆';
  else if (score >= 60) stars = '★★★☆☆';
  else if (score >= 40) stars = '★★☆☆☆';
  else stars = '★☆☆☆☆';
  
  // 鼓励语
  let encouragement = '';
  if (score === 100) encouragement = '🎉 太棒了！全部答对！';
  else if (score >= 90) encouragement = '👏 非常优秀！继续保持！';
  else if (score >= 70) encouragement = '👍 不错哦！再加把劲！';
  else if (score >= 50) encouragement = '💪 加油！多练习会更好！';
  else encouragement = '📚 别灰心，多练习就会进步！';
  
  const comboHtml = maxCombo >= 3 
    ? `<div class="combo-result">🔥 最高连击 <b>${maxCombo}</b> 题</div>` 
    : '';
  
  const html = `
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
          <div class="stat-num-v3 red">${wrong}</div>
          <div class="stat-label-v3">错误</div>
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
        <button class="btn-secondary-v3" onclick="showWrongAnswers()">📋 错题回顾</button>
        <button class="btn-secondary-v3" onclick="resetQuiz()">⚙️ 重设</button>
      </div>
    </div>
  `;
  
  document.getElementById('quizArea').innerHTML = html;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '🎯 开始练习';
}

// ============================================================
//  错题本
// ============================================================
function saveWrongAnswer(problem) {
  try {
    let book = JSON.parse(localStorage.getItem('countQuizWrong') || '[]');
    const exists = book.some(w => w.num === problem.num && w.icon === problem.icon);
    if (!exists) {
      book.unshift({
        num: problem.num,
        icon: problem.icon,
        answer: problem.answer,
        date: new Date().toLocaleDateString()
      });
    }
    book = book.slice(0, 50);
    localStorage.setItem('countQuizWrong', JSON.stringify(book));
  } catch(e) {}
}

function showWrongAnswers() {
  try {
    const book = JSON.parse(localStorage.getItem('countQuizWrong') || '[]');
    if (book.length === 0) {
      showToast('没有错题记录');
      return;
    }
    
    let html = '<div class="wrong-list-v3"><h3>📋 错题回顾</h3>';
    book.forEach((w, i) => {
      const iconHTML = generateIconDisplay(w.icon, w.num, 'inline');
      html += `
        <div class="wrong-item-v3">
          <div class="wrong-icon">${iconHTML}</div>
          <div class="wrong-info">
            <span class="wrong-num">共 ${w.num} 个</span>
            <span class="wrong-date">${w.date}</span>
          </div>
        </div>
      `;
    });
    html += '</div>';
    
    html += `
      <div style="text-align:center;margin-top:20px;">
        <button class="btn-secondary-v3" onclick="clearWrongAnswers()">🗑️ 清空错题</button>
        <button class="btn-secondary-v3" onclick="startQuiz()">🔄 继续练习</button>
      </div>
    `;
    
    document.getElementById('quizArea').innerHTML = html;
  } catch(e) {
    showToast('加载错题失败');
  }
}

function clearWrongAnswers() {
  localStorage.setItem('countQuizWrong', '[]');
  showToast('错题已清空');
  startQuiz();
}

// ============================================================
//  历史记录
// ============================================================
function saveHistory(score, correct, total, timeStr) {
  try {
    let h = JSON.parse(localStorage.getItem('countQuizHistory') || '[]');
    h.unshift({ score, correct, total, timeStr, date: new Date().toLocaleDateString() });
    h = h.slice(0, 10);
    localStorage.setItem('countQuizHistory', JSON.stringify(h));
    displayHistory();
  } catch(e) {}
}

function displayHistory() {
  try {
    const h = JSON.parse(localStorage.getItem('countQuizHistory') || '[]');
    const el = document.getElementById('historyDisplay');
    if (h.length === 0) {
      el.textContent = '暂无记录';
      return;
    }
    let html = h.map(r => `${r.date} · ${r.score}分 · ${r.correct}/${r.total} · ${r.timeStr}`).join('<br>');
    el.innerHTML = html;
  } catch(e) {}
}

// ============================================================
//  连击提示
// ============================================================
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

// ============================================================
//  重置
// ============================================================
function resetQuiz() {
  document.getElementById('quizArea').innerHTML = `
    <div class="empty-state-v3">
      <h2>🎨 看图写数练习</h2>
      <p>数出图中物品的数量，选择正确答案</p>
      <p style="margin-top:12px;font-size:13px;color:var(--text-muted)">💡 点击选项即可答题，自动进入下一题</p>
    </div>
  `;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '🎯 开始练习';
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
//  初始化
// ============================================================
function init() {
  const saved = loadSettingsTool('countQuizTool', TOOL_FIELDS);
  
  // 恢复设置
  document.getElementById('countRange').value = saved.countRange || '20';
  document.getElementById('countNum').value = saved.countNum || '20';
  document.getElementById('displayMode').value = saved.displayMode || 'inline';
  document.getElementById('iconFruit').checked = saved.iconFruit !== false;
  document.getElementById('iconAnimal').checked = saved.iconAnimal !== false;
  document.getElementById('iconStar').checked = saved.iconStar !== false;
  document.getElementById('iconHeart').checked = saved.iconHeart !== false;
  document.getElementById('optRange').checked = saved.optRange !== false;
  document.getElementById('timerMode').value = saved.timerMode || '0';
  
  // 绑定保存事件
  TOOL_FIELDS.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', () => saveSettingsTool('countQuizTool', TOOL_FIELDS));
    el.addEventListener('input', () => saveSettingsTool('countQuizTool', TOOL_FIELDS));
  });
  
  displayHistory();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
