/**
 * 古诗词在线练习 — 填空 + 选择模式
 * 参考 quiz-v3.js 结构
 */

const TOOL_FIELDS = ['mode','grade','count','difficulty','timeLimit'];
let quizMode = 'fill';       // 'fill' | 'choice'
let quizProblems = [];
let quizStartTime = 0;
let quizTimer = null;
let quizSubmitted = false;
let comboCount = 0;
let maxCombo = 0;

const MODE_HINTS = {
  fill: '从诗句中填入缺失的字，按 Enter 提交下一题',
  choice: '从四个选项中选择正确的诗句补全',
};

// ============================================================
//  模式切换
// ============================================================
function switchMode(mode) {
  quizMode = mode;
  document.getElementById('tabFill').classList.toggle('active', mode === 'fill');
  document.getElementById('tabChoice').classList.toggle('active', mode === 'choice');
  document.getElementById('modeHint').textContent = MODE_HINTS[mode];
  saveSettingsTool('poemQuizTool', TOOL_FIELDS);
}

// ============================================================
//  生成题目
// ============================================================
function generateProblems(cfg) {
  const grade = parseInt(cfg.grade);
  const count = parseInt(cfg.count);
  const diff = cfg.difficulty || 'medium';
  const poems = SHI[grade] || [];

  if (poems.length === 0) return [];

  const problems = [];
  const used = new Set();

  for (let i = 0; i < count && problems.length < count; i++) {
    const poem = poems[Math.floor(Math.random() * poems.length)];
    const key = `${poem.title}-${poem.lines.join('')}`;
    if (used.has(key) && problems.length > 0) continue;
    used.add(key);

    if (quizMode === 'fill') {
      problems.push(...generateFillQuestions(poem, diff));
    } else {
      problems.push(...generateChoiceQuestions(poem, diff));
    }

    if (problems.length >= count) break;
  }

  return shuffle(problems.slice(0, count));
}

// 填空模式：生成题目
function generateFillQuestions(poem, diff) {
  const questions = [];
  poem.lines.forEach((line, lineIdx) => {
    if (line.length < 3) return;

    let blankCount = 1;
    if (diff === 'easy') blankCount = 1;
    else if (diff === 'medium') blankCount = line.length >= 7 ? 2 : 1;
    else blankCount = line.length >= 5 ? Math.min(3, Math.floor(line.length / 2)) : 1;

    // 随机选位置挖空（优先挖非标点位置）
    const positions = [];
    for (let j = 0; j < line.length; j++) {
      if (line[j] !== '，' && line[j] !== '。' && line[j] !== '、') positions.push(j);
    }
    shuffle(positions);
    const blankPositions = positions.slice(0, blankCount);
    const answers = blankPositions.map(p => line[p]);

    // 构建显示文本
    let display = '';
    for (let j = 0; j < line.length; j++) {
      if (blankPositions.includes(j)) {
        display += '＿';
      } else {
        display += line[j];
      }
    }

    questions.push({
      type: 'fill',
      poemTitle: poem.title,
      poemAuthor: poem.author,
      lineIndex: lineIdx,
      display: display,
      fullLine: line,
      answer: answers.join(''),
      blankCount: blankCount,
    });
  });
  return questions;
}

// 选择模式：生成题目
function generateChoiceQuestions(poem, diff) {
  const questions = [];
  poem.lines.forEach((line, lineIdx) => {
    if (line.length < 3) return;

    // 随机挖掉一句中的关键部分
    const blankCount = diff === 'easy' ? 1 : diff === 'medium' ? 2 : 3;
    const positions = [];
    for (let j = 0; j < line.length; j++) {
      if (line[j] !== '，' && line[j] !== '。' && line[j] !== '、') positions.push(j);
    }
    shuffle(positions);
    const blankPositions = positions.slice(0, Math.min(blankCount, positions.length));
    const correctAnswer = blankPositions.map(p => line[p]).join('');

    let display = '';
    for (let j = 0; j < line.length; j++) {
      if (blankPositions.includes(j)) {
        display += '＿';
      } else {
        display += line[j];
      }
    }

    // 生成干扰项：从其他诗句中取相同长度的片段
    const allLines = [];
    Object.values(SHI).forEach(arr => allLines.push(...arr.map(p => p.lines).flat()));
    const distractors = [];
    const usedAns = new Set([correctAnswer]);
    for (const l of allLines) {
      if (l === line) continue;
      // 取与correctAnswer等长的片段
      if (l.length >= correctAnswer.length) {
        const pos = Math.floor(Math.random() * (l.length - correctAnswer.length + 1));
        const candidate = l.slice(pos, pos + correctAnswer.length);
        if (!usedAns.has(candidate) && candidate !== correctAnswer) {
          distractors.push(candidate);
          usedAns.add(candidate);
          if (distractors.length >= 3) break;
        }
      }
    }
    // 如果干扰项不够，用随机字符填充
    while (distractors.length < 3) {
      const fake = '';
      for (let k = 0; k < correctAnswer.length; k++) {
        fake += line[Math.floor(Math.random() * line.length)] || '的';
      }
      if (!usedAns.has(fake)) {
        distractors.push(fake);
        usedAns.add(fake);
      }
    }

    const options = shuffle([correctAnswer, ...distractors.slice(0, 3)]);

    questions.push({
      type: 'choice',
      poemTitle: poem.title,
      poemAuthor: poem.author,
      lineIndex: lineIdx,
      display: display,
      fullLine: line,
      answer: correctAnswer,
      options: options,
    });
  });
  return questions;
}

// ============================================================
//  开始答题
// ============================================================
function startQuiz() {
  const cfg = readCfg();
  const grade = parseInt(cfg.grade);
  if (!SHI[grade] || SHI[grade].length === 0) {
    showToast('该年级暂无诗词数据');
    return;
  }

  quizProblems = generateProblems(cfg);
  if (quizProblems.length === 0) {
    showToast('题目生成失败，请重试');
    return;
  }

  quizSubmitted = false;
  quizStartTime = Date.now();
  comboCount = 0;
  maxCombo = 0;

  renderQuiz();
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();

  if (cfg.timeLimit > 0) {
    updateTimer(cfg.timeLimit);
    quizTimer = setInterval(() => updateTimer(cfg.timeLimit), 1000);
  } else {
    document.getElementById('timerFill').style.width = '100%';
    document.getElementById('timerText').textContent = '不限时';
  }
}

// 从错题本开始
function startWrongBook() {
  let wrongBook = [];
  try { wrongBook = JSON.parse(localStorage.getItem('poemWrongBook') || '[]'); } catch(e) {}
  if (wrongBook.length === 0) { showToast('错题本是空的，先做一轮练习积累错题吧'); return; }

  quizProblems = wrongBook.map((w, i) => ({
    ...w,
    type: w.type || 'fill',
  }));
  quizSubmitted = false;
  quizStartTime = Date.now();
  comboCount = 0;
  maxCombo = 0;

  const cfg = readCfg();
  renderQuiz();
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();
  if (cfg.timeLimit > 0) {
    updateTimer(cfg.timeLimit);
    quizTimer = setInterval(() => updateTimer(cfg.timeLimit), 1000);
  } else {
    document.getElementById('timerFill').style.width = '100%';
    document.getElementById('timerText').textContent = '不限时';
  }
}

// ============================================================
//  渲染答题区
// ============================================================
function renderQuiz() {
  const count = quizProblems.length;
  const cols = count <= 5 ? 2 : count <= 15 ? 3 : 4;
  let html = `<div class="poem-quiz-grid" style="--qcols:${cols}">`;

  quizProblems.forEach((p, i) => {
    if (p.type === 'fill') {
      html += renderFillQuestion(p, i);
    } else {
      html += renderChoiceQuestion(p, i);
    }
  });

  html += '</div>';
  document.getElementById('quizArea').innerHTML = html;

  // 聚焦第一题
  setTimeout(() => {
    const firstInput = document.querySelector('.poem-q-input');
    if (firstInput) firstInput.focus();
  }, 100);
}

function renderFillQuestion(p, idx) {
  return `
    <div class="poem-q-row" id="poem-row-${idx}">
      <div class="poem-q-num">${idx + 1}</div>
      <div class="poem-q-poem-info">《${p.poemTitle}》${p.poemAuthor}</div>
      <div class="poem-q-line">${p.display}</div>
      <input type="text"
        id="poem-a${idx}"
        class="poem-q-input"
        autocomplete="off"
        maxlength="4"
        data-idx="${idx}"
        placeholder="填入缺失的字"
        onkeydown="handlePoemKey(event, ${idx})"
        oninput="schedulePoemSubmit(${idx})">
    </div>
  `;
}

function renderChoiceQuestion(p, idx) {
  const optionsHtml = p.options.map((opt, oi) => `
    <button class="poem-choice-btn" id="poem-opt-${idx}-${oi}"
      onclick="selectChoice(${idx}, ${oi}, '${opt.replace(/'/g, "\\'")}')">${opt}</button>
  `).join('');
  return `
    <div class="poem-q-row" id="poem-row-${idx}">
      <div class="poem-q-num">${idx + 1}</div>
      <div class="poem-q-poem-info">《${p.poemTitle}》${p.poemAuthor}</div>
      <div class="poem-q-line">${p.display}</div>
      <div class="poem-choice-options">${optionsHtml}</div>
    </div>
  `;
}

// ============================================================
//  填空模式：输入处理
// ============================================================
let poemSubmitTimer = null;
function schedulePoemSubmit(idx) {
  clearTimeout(poemSubmitTimer);
  const input = document.getElementById(`poem-a${idx}`);
  if (!input || input.value.trim() === '') return;
  poemSubmitTimer = setTimeout(() => submitFillAnswer(idx), 500);
}

function handlePoemKey(e, idx) {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitFillAnswer(idx);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault();
    focusPoemInput(idx + 1);
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault();
    focusPoemInput(idx - 1);
  }
}

function submitFillAnswer(idx) {
  const input = document.getElementById(`poem-a${idx}`);
  if (!input) return;
  const val = input.value.trim();
  const p = quizProblems[idx];
  if (!p || p.type !== 'fill') return;

  if (val === '') {
    markPoemWrong(idx, '（空）');
  } else if (val === p.answer) {
    markPoemCorrect(idx);
  } else {
    markPoemWrong(idx, val);
  }

  // 跳到下一题
  if (idx < quizProblems.length - 1) {
    setTimeout(() => focusPoemInput(idx + 1), 200);
  } else {
    setTimeout(() => submitQuiz(), 300);
  }
}

function focusPoemInput(idx) {
  if (idx < 0 || idx >= quizProblems.length) return;
  const input = document.getElementById(`poem-a${idx}`);
  if (input && !input.disabled) {
    input.focus();
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// ============================================================
//  选择模式：点击选项
// ============================================================
function selectChoice(idx, optIdx, value) {
  const p = quizProblems[idx];
  if (!p || p.type !== 'choice' || p.answered) return;
  p.answered = true;

  const isCorrect = value === p.answer;

  // 禁用所有选项
  p.options.forEach((_, oi) => {
    const btn = document.getElementById(`poem-opt-${idx}-${oi}`);
    if (btn) {
      btn.classList.add('disabled');
      if (p.options[oi] === p.answer) {
        btn.classList.add('show-correct');
      }
    }
  });

  const selectedBtn = document.getElementById(`poem-opt-${idx}-${optIdx}`);
  const row = document.getElementById(`poem-row-${idx}`);

  if (isCorrect) {
    selectedBtn.classList.add('selected-correct');
    if (row) row.classList.add('correct');
    comboCount++;
    if (comboCount > maxCombo) maxCombo = comboCount;
    if (comboCount >= 3) showComboToast(comboCount);
  } else {
    selectedBtn.classList.add('selected-wrong');
    if (row) row.classList.add('wrong');
    comboCount = 0;
  }

  updateProgress();

  // 跳到下一题
  if (idx < quizProblems.length - 1) {
    setTimeout(() => focusPoemInput(idx + 1), 500);
  } else {
    setTimeout(() => submitQuiz(), 500);
  }
}

// ============================================================
//  标记正确/错误
// ============================================================
function markPoemCorrect(idx) {
  const input = document.getElementById(`poem-a${idx}`);
  const row = document.getElementById(`poem-row-${idx}`);
  if (input) {
    input.classList.add('correct');
    input.disabled = true;
  }
  if (row) row.classList.add('correct');
  comboCount++;
  if (comboCount > maxCombo) maxCombo = comboCount;
  if (comboCount >= 3) showComboToast(comboCount);
  updateProgress();
}

function markPoemWrong(idx, userAns) {
  const input = document.getElementById(`poem-a${idx}`);
  const row = document.getElementById(`poem-row-${idx}`);
  if (input) {
    input.classList.add('wrong');
    input.disabled = true;
  }
  if (row) row.classList.add('wrong');
  comboCount = 0;
  updateProgress();
}

// ============================================================
//  进度 & 计时
// ============================================================
function updateProgress() {
  let answered = 0;
  for (let i = 0; i < quizProblems.length; i++) {
    const p = quizProblems[i];
    if (p.type === 'choice' && p.answered) { answered++; continue; }
    const inp = document.getElementById(`poem-a${i}`);
    if (inp && inp.disabled) answered++;
  }
  document.getElementById('quizProgress').textContent = `${answered} / ${quizProblems.length}`;
  const pct = (answered / quizProblems.length) * 100;
  document.getElementById('progressFill').style.width = pct + '%';
}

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
  if (remaining <= 0 && !quizSubmitted) submitQuiz();
}

// ============================================================
//  交卷
// ============================================================
function submitQuiz() {
  if (quizSubmitted) return;
  quizSubmitted = true;
  if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }

  let correct = 0, wrong = 0, blank = 0;
  const wrongList = [];

  for (let i = 0; i < quizProblems.length; i++) {
    const p = quizProblems[i];
    let userAns = '';
    let rightAns = '';

    if (p.type === 'fill') {
      const inp = document.getElementById(`poem-a${i}`);
      userAns = inp ? inp.value.trim() : '';
      rightAns = p.answer;
      if (userAns === '') {
        blank++;
        wrongList.push({ idx: i + 1, type: 'fill', poemTitle: p.poemTitle, display: p.display, your: '（空）', right: p.fullLine });
      } else if (userAns === p.answer) {
        correct++;
      } else {
        wrong++;
        wrongList.push({ idx: i + 1, type: 'fill', poemTitle: p.poemTitle, display: p.display, your: userAns, right: p.fullLine });
      }
    } else {
      if (p.answered) {
        if (p._isCorrect) {
          correct++;
        } else {
          wrong++;
          // 找用户选的答案
          const buttons = document.querySelectorAll(`#poem-row-${i} .poem-choice-btn`);
          buttons.forEach((btn, oi) => {
            if (btn.classList.contains('selected-wrong')) {
              userAns = p.options[oi];
            }
          });
          wrongList.push({ idx: i + 1, type: 'choice', poemTitle: p.poemTitle, display: p.display, your: userAns || '（未答）', right: p.answer });
        }
      } else {
        blank++;
        wrongList.push({ idx: i + 1, type: 'choice', poemTitle: p.poemTitle, display: p.display, your: '（未答）', right: p.answer });
      }
    }
  }

  // 标记选择题是否正确（用于结果统计）
  // 需要在selectChoice时记录
  const total = quizProblems.length;
  const score = Math.round(correct / total * 100);
  const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  const timeStr = `${m}:${s.toString().padStart(2, '0')}`;

  savePoemHistory(score, correct, total, timeStr);
  savePoemRanking(score, correct, total, maxCombo, timeStr);
  savePoemWrongBook(wrongList);

  renderPoemResult(score, correct, wrong, blank, total, timeStr, wrongList, maxCombo);
}

// ============================================================
//  结果页
// ============================================================
function renderPoemResult(score, correct, wrong, blank, total, timeStr, wrongList, maxCombo) {
  let stars = '';
  if (score === 100) stars = '★★★★★';
  else if (score >= 90) stars = '★★★★☆';
  else if (score >= 75) stars = '★★★☆☆';
  else if (score >= 60) stars = '★★☆☆☆';
  else if (score >= 40) stars = '★☆☆☆☆';
  else stars = '☆☆☆☆☆';

  let encouragement = '';
  if (score === 100) encouragement = '🎉 太棒了！全部答对！';
  else if (score >= 90) encouragement = '👏 非常优秀！诗词掌握得很好！';
  else if (score >= 70) encouragement = '👍 不错哦！继续保持！';
  else if (score >= 50) encouragement = '💪 加油！多背几遍就会了！';
  else encouragement = '📚 别灰心，多练习就会进步！';

  const comboHtml = maxCombo >= 3
    ? `<div style="margin-top:12px;font-size:16px;color:var(--poem-accent)">🔥 最高连击 <b>${maxCombo}</b> 题</div>`
    : '';

  let html = `
    <div class="poem-result-container">
      <div class="poem-result-header">
        <div class="poem-result-score">${score}<span style="font-size:22px;color:var(--text-muted);font-weight:600">分</span></div>
        <div class="poem-result-stars">${stars}</div>
        <div class="poem-result-encouragement">${encouragement}</div>
        ${comboHtml}
      </div>
      <div class="poem-result-stats">
        <div class="poem-stat-item">
          <div class="poem-stat-num green">${correct}</div>
          <div class="poem-stat-label">正确</div>
        </div>
        <div class="poem-stat-item">
          <div class="poem-stat-num red">${wrong + blank}</div>
          <div class="poem-stat-label">错误/未答</div>
        </div>
        <div class="poem-stat-item">
          <div class="poem-stat-num blue">${timeStr}</div>
          <div class="poem-stat-label">用时</div>
        </div>
        <div class="poem-stat-item">
          <div class="poem-stat-num">${total}</div>
          <div class="poem-stat-label">总题数</div>
        </div>
      </div>
      <div class="poem-result-actions">
        <button class="poem-btn-primary" onclick="startQuiz()">🔄 再来一局</button>
        ${wrongList.length > 0 ? `<button class="poem-btn-secondary" onclick="startWrongBook()">🎯 只练错题(${wrongList.length})</button>` : ''}
        <button class="poem-btn-secondary" onclick="resetQuiz()">⚙️ 重设</button>
      </div>
    </div>
  `;

  html += renderPoemRanking();

  if (wrongList.length > 0 && wrongList.length <= 50) {
    html += `
      <div class="poem-wrong-list">
        <h3>📋 错题解析</h3>
        ${wrongList.map(w => `
          <div class="poem-wrong-item">
            <span class="poem-wrong-idx">${w.idx}.</span>
            <span class="poem-wrong-poem">《${w.poemTitle}》</span>
            <span class="poem-wrong-expr">${w.display}</span>
            <span class="poem-wrong-your">${w.your}</span>
            <span class="poem-wrong-arrow">→</span>
            <span class="poem-wrong-right">${w.right}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  document.getElementById('quizArea').innerHTML = html;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '⚡ 开始练习';
}

// ============================================================
//  错题本
// ============================================================
function savePoemWrongBook(wrongList) {
  try {
    let book = JSON.parse(localStorage.getItem('poemWrongBook') || '[]');
    wrongList.forEach(w => {
      const exists = book.some(b => b.poemTitle === w.poemTitle && b.display === w.display);
      if (!exists) book.unshift({ ...w, date: new Date().toLocaleDateString() });
    });
    book = book.slice(0, 100);
    localStorage.setItem('poemWrongBook', JSON.stringify(book));
    displayPoemWrongBook();
  } catch(e) {}
}

function displayPoemWrongBook() {
  try {
    const book = JSON.parse(localStorage.getItem('poemWrongBook') || '[]');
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
//  排行榜 & 历史
// ============================================================
function savePoemRanking(score, correct, total, combo, timeStr) {
  try {
    let r = JSON.parse(localStorage.getItem('poemRanking') || '[]');
    r.push({ score, correct, total, combo, timeStr, date: new Date().toLocaleDateString(), mode: quizMode });
    r.sort((a, b) => b.score - a.score || b.correct - a.correct || a.timeStr.localeCompare(b.timeStr));
    r = r.slice(0, 5);
    localStorage.setItem('poemRanking', JSON.stringify(r));
  } catch(e) {}
}

function renderPoemRanking() {
  try {
    const r = JSON.parse(localStorage.getItem('poemRanking') || '[]');
    if (r.length === 0) return '';
    const medals = ['🥇', '🥈', '🥉', '4', '5'];
    let items = r.map((row, i) => `
      <div class="poem-wrong-item">
        <span class="poem-wrong-idx">${medals[i]}</span>
        <span class="poem-wrong-poem">${row.score}分</span>
        <span class="poem-wrong-expr">${row.correct}/${row.total} · ${row.timeStr}${row.combo >= 3 ? ' 🔥' + row.combo : ''}</span>
        <span class="poem-wrong-arrow" style="color:var(--text-muted)">${row.date}</span>
      </div>
    `).join('');
    return `<div class="poem-wrong-list"><div class="poem-wrong-list h3">🏆 本机最佳纪录</div>${items}</div>`;
  } catch(e) { return ''; }
}

function savePoemHistory(score, correct, total, timeStr) {
  try {
    let h = JSON.parse(localStorage.getItem('poemHistory') || '[]');
    h.unshift({ score, correct, total, timeStr, date: new Date().toLocaleDateString() });
    h = h.slice(0, 10);
    localStorage.setItem('poemHistory', JSON.stringify(h));
  } catch(e) {}
}

// ============================================================
//  连击提示
// ============================================================
function showComboToast(n) {
  let el = document.getElementById('poemComboToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'poemComboToast';
    el.className = 'combo-toast';
    el.style.background = 'linear-gradient(135deg, var(--poem-accent) 0%, #C49A6C 100%)';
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
    <div class="empty-state-v2">
      <h2>选择年级和模式，点击「开始练习」</h2>
      <p>填空模式：填入诗句中缺失的字</p>
      <p>选择模式：从四个选项中选出正确的诗句</p>
    </div>
  `;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '⚡ 开始练习';
}

// ============================================================
//  配置读取
// ============================================================
function readCfg() {
  return {
    mode: quizMode,
    grade: document.getElementById('grade').value,
    count: parseInt(document.getElementById('count').value) || 10,
    difficulty: document.getElementById('difficulty').value || 'medium',
    timeLimit: parseInt(document.getElementById('timeLimit').value) || 0,
  };
}

function onGradeChange() {
  const g = parseInt(document.getElementById('grade').value);
  const hints = {
    1: '古诗（五言）',
    2: '古诗（五言/七言）',
    3: '古诗（七言）+ 词',
    4: '古诗（七言）+ 词',
    5: '古诗（七言）+ 历史题材',
    6: '古诗（七言）+ 词 + 长篇',
  };
  const hint = document.getElementById('gradeHint');
  if (hint) hint.textContent = hints[g] || '';
  saveSettingsTool('poemQuizTool', TOOL_FIELDS);
}

// ============================================================
//  初始化
// ============================================================
function init() {
  const saved = loadSettingsTool('poemQuizTool', TOOL_FIELDS);
  if (saved.mode) switchMode(saved.mode);
  const sel = document.getElementById('grade');
  sel.value = saved.grade || '3';
  ['count','difficulty','timeLimit'].forEach(id => {
    const el = document.getElementById(id);
    if (!el || saved[id] === undefined) return;
    el.value = saved[id];
  });
  onGradeChange();
  displayPoemWrongBook();
}

init();
