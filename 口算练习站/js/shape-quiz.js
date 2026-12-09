/**
 * 数图形在线选择题练习
 * 特性：
 * 1. 图形计数选择题（三角形/正方形/长方形/组合图形）
 * 2. 四选一选择题模式
 * 3. 即时反馈（答对绿色/答错红色）
 * 4. 连击系统
 * 5. 可选计时模式
 * 6. 错题本 + 排行榜
 */

const TOOL_FIELDS = ['grade','count','timeLimit','quizMode','shapeType'];
let quizProblems = [];
let quizStartTime = 0;
let quizTimer = null;
let quizSubmitted = false;
let comboCount = 0;
let maxCombo = 0;

// ============================================================
//  图形生成器
// ============================================================
function countTrianglesInLine(n) {
  // 底边上有n个小三角形的图形
  return n * (n + 1) / 2;
}

function countTrianglesInSquare(n) {
  // n×n网格中的三角形数量
  if (n === 1) return 4;
  if (n === 2) return 20;
  if (n === 3) return 56;
  // 通用公式
  return Math.floor(n * (n + 2) * (2 * n + 1) / 8);
}

function countRectangles(m, n) {
  // m×n网格中的长方形数量
  return m * (m + 1) / 2 * n * (n + 1) / 2;
}

function countSquares(m, n) {
  // m×n网格中的正方形数量
  let count = 0;
  const minDim = Math.min(m, n);
  for (let k = 1; k <= minDim; k++) {
    count += (m - k + 1) * (n - k + 1);
  }
  return count;
}

function countLinesInStar(points) {
  // 星形图形的线段数
  return points * 2;
}

function countTrianglesInTriangle(n) {
  // 从顶点引n条线到对边的三角形数
  // 基础是n+1条线把对边分成n+1段
  const segments = n + 1;
  let count = 0;
  for (let i = 1; i <= segments; i++) {
    count += i;
  }
  return count;
}

// ============================================================
//  图形 SVG 渲染器
// ============================================================
function renderShapeSVG(shapeType, grade) {
  const size = 200;
  let svg = '';
  
  if (shapeType === 'triangle_line') {
    // 三角形底边分点
    const n = Math.min(grade + 1, 5);
    const baseY = size - 20;
    const topX = size / 2;
    const topY = 30;
    const baseLeft = 30;
    const baseRight = size - 30;
    const segmentWidth = (baseRight - baseLeft) / n;
    
    svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    svg += `<polygon points="${topX},${topY} ${baseLeft},${baseY} ${baseRight},${baseY}" fill="none" stroke="#3498DB" stroke-width="2"/>`;
    // 从顶点到底边的分割线
    for (let i = 1; i < n; i++) {
      const x = baseLeft + i * segmentWidth;
      svg += `<line x1="${topX}" y1="${topY}" x2="${x}" y2="${baseY}" stroke="#3498DB" stroke-width="1.5" stroke-dasharray="4,2"/>`;
    }
    // 标注分段数
    svg += `<text x="${size/2}" y="${baseY + 18}" text-anchor="middle" font-size="12" fill="#666">底边分${n}段</text>`;
    svg += '</svg>';
    
  } else if (shapeType === 'rectangle_grid') {
    // 长方形网格
    const m = Math.min(grade, 4);
    const n = Math.min(grade + 1, 5);
    const cellW = (size - 40) / n;
    const cellH = (size - 40) / m;
    
    svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    // 绘制网格
    for (let i = 0; i <= n; i++) {
      const x = 20 + i * cellW;
      svg += `<line x1="${x}" y1="20" x2="${x}" y2="${size - 20}" stroke="#3498DB" stroke-width="1.5"/>`;
    }
    for (let j = 0; j <= m; j++) {
      const y = 20 + j * cellH;
      svg += `<line x1="20" y1="${y}" x2="${size - 20}" y2="${y}" stroke="#3498DB" stroke-width="1.5"/>`;
    }
    svg += `<text x="${size/2}" y="${size - 5}" text-anchor="middle" font-size="11" fill="#666">${m}行×${n}列</text>`;
    svg += '</svg>';
    
  } else if (shapeType === 'square_grid') {
    // 正方形网格
    const n = Math.min(grade, 4);
    const cellSize = (size - 40) / n;
    
    svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    for (let i = 0; i <= n; i++) {
      const x = 20 + i * cellSize;
      const y = 20 + i * cellSize;
      svg += `<line x1="${x}" y1="20" x2="${x}" y2="${size - 20}" stroke="#3498DB" stroke-width="1.5"/>`;
      svg += `<line x1="20" y1="${y}" x2="${size - 20}" y2="${y}" stroke="#3498DB" stroke-width="1.5"/>`;
    }
    svg += `<text x="${size/2}" y="${size - 5}" text-anchor="middle" font-size="11" fill="#666">${n}×${n}网格</text>`;
    svg += '</svg>';
    
  } else if (shapeType === 'star') {
    // 星形
    const points = Math.min(grade + 3, 8);
    const cx = size / 2;
    const cy = size / 2;
    const outerR = 70;
    const innerR = 30;
    
    svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    let starPoints = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI / points) - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      starPoints.push(`${x},${y}`);
    }
    svg += `<polygon points="${starPoints.join(' ')}" fill="none" stroke="#3498DB" stroke-width="2"/>`;
    svg += `<text x="${cx}" y="${size - 10}" text-anchor="middle" font-size="11" fill="#666">${points}角星</text>`;
    svg += '</svg>';
    
  } else if (shapeType === 'triangle_grid') {
    // 三角形网格（从顶点引线）
    const n = Math.min(grade, 4);
    const baseY = size - 30;
    const topX = size / 2;
    const topY = 20;
    const baseLeft = 30;
    const baseRight = size - 30;
    
    svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    svg += `<polygon points="${topX},${topY} ${baseLeft},${baseY} ${baseRight},${baseY}" fill="none" stroke="#3498DB" stroke-width="2"/>`;
    // 从顶点向对边画线
    for (let i = 1; i <= n; i++) {
      const x = baseLeft + i * (baseRight - baseLeft) / (n + 1);
      svg += `<line x1="${topX}" y1="${topY}" x2="${x}" y2="${baseY}" stroke="#E74C3C" stroke-width="1.5"/>`;
    }
    svg += `<text x="${size/2}" y="${size - 8}" text-anchor="middle" font-size="11" fill="#666">从顶点画${n}条线</text>`;
    svg += '</svg>';
  }
  
  return svg;
}

function generateShapeProblem(shapeType, grade) {
  let problem = null;
  let correct = 0;
  
  if (shapeType === 'triangle_line') {
    // 三角形底边分点
    const n = Math.min(grade + 1, 5); // 1-6年级对应2-6段
    correct = countTrianglesInLine(n);
    problem = {
      type: 'triangle_line',
      desc: `下图是一个大三角形，底边被分成${n}段，图中共有多少个三角形？`,
      correct: correct,
      grade: grade
    };
  } else if (shapeType === 'triangle_grid') {
    // 三角形网格
    const n = Math.min(grade, 4);
    correct = countTrianglesInTriangle(n);
    problem = {
      type: 'triangle_grid',
      desc: `下图是一个大三角形，从顶点向对边画了${n}条线，图中共有多少个三角形？`,
      correct: correct,
      grade: grade
    };
  } else if (shapeType === 'rectangle_grid') {
    // 长方形网格
    const m = Math.min(grade, 4);
    const n = Math.min(grade + 1, 5);
    correct = countRectangles(m, n);
    problem = {
      type: 'rectangle_grid',
      desc: `下图是一个${m}行${n}列的长方形网格，图中共有多少个长方形？`,
      correct: correct,
      grade: grade
    };
  } else if (shapeType === 'square_grid') {
    // 正方形网格
    const n = Math.min(grade, 4);
    correct = countSquares(n, n);
    problem = {
      type: 'square_grid',
      desc: `下图是一个${n}×${n}的正方形网格，图中共有多少个正方形？`,
      correct: correct,
      grade: grade
    };
  } else if (shapeType === 'star') {
    // 星形
    const points = Math.min(grade + 3, 8);
    correct = countLinesInStar(points);
    problem = {
      type: 'star',
      desc: `下图是一个${points}角星，图中共有多少条线段？`,
      correct: correct,
      grade: grade
    };
  } else if (shapeType === 'mixed') {
    // 随机混合
    const types = ['triangle_line', 'rectangle_grid', 'square_grid', 'star'];
    const selectedType = types[Math.floor(Math.random() * types.length)];
    return generateShapeProblem(selectedType, grade);
  }
  
  return problem;
}

function generateOptions(correct) {
  // 生成4个选项（1个正确 + 3个错误）
  const options = [correct];
  const range = Math.max(correct * 0.5, 5);
  
  while (options.length < 4) {
    // 生成干扰项
    let distractor;
    const r = Math.random();
    if (r < 0.33) {
      distractor = correct + Math.floor(Math.random() * range) + 1;
    } else if (r < 0.66) {
      distractor = correct - Math.floor(Math.random() * range) - 1;
    } else {
      distractor = Math.abs(correct + (Math.random() - 0.5) * range * 2);
    }
    distractor = Math.max(1, Math.round(distractor));
    if (!options.includes(distractor) && distractor !== correct) {
      options.push(distractor);
    }
  }
  
  // 排序选项
  return options.sort((a, b) => a - b);
}

// ============================================================
//  开始答题
// ============================================================
function startQuiz() {
  const grade = parseInt(document.getElementById('grade').value);
  const count = parseInt(document.getElementById('count').value);
  const shapeType = document.getElementById('shapeType').value;

  quizProblems = [];
  quizSubmitted = false;
  quizStartTime = Date.now();
  comboCount = 0;
  maxCombo = 0;

  // 去重策略：根据年级调整
  // 低年级（1-2）允许少量重复，高年级（3-6）严格去重
  const strictDedup = grade >= 3;

  if (strictDedup) {
    // 高年级：严格去重
    const seen = new Set();
    let attempts = 0;
    const maxAttempts = count * 20;

    while (quizProblems.length < count && attempts < maxAttempts) {
      attempts++;
      const problem = generateShapeProblem(shapeType, grade);
      if (!problem) continue;

      const key = `${problem.type}_${problem.grade}_${problem.desc}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const options = generateOptions(problem.correct);
      quizProblems.push({
        desc: problem.desc,
        correct: problem.correct,
        options: options,
        answered: false,
        svg: renderShapeSVG(problem.type, problem.grade)
      });
    }
  } else {
    // 低年级：适度去重，允许相同描述但不同选项顺序
    const seenDesc = new Set();
    let attempts = 0;
    const maxAttempts = count * 20;

    while (quizProblems.length < count && attempts < maxAttempts) {
      attempts++;
      const problem = generateShapeProblem(shapeType, grade);
      if (!problem) continue;

      // 使用描述+答案作为key（允许相同题目但选项不同）
      const key = `${problem.type}_${problem.desc}_${problem.correct}`;
      if (seenDesc.has(key) && attempts > 50) continue;
      seenDesc.add(key);

      const options = generateOptions(problem.correct);
      quizProblems.push({
        desc: problem.desc,
        correct: problem.correct,
        options: options,
        answered: false,
        svg: renderShapeSVG(problem.type, problem.grade)
      });
    }
  }

  // 如果仍然不够，补充简单题目
  while (quizProblems.length < count) {
    const types = ['triangle_line', 'rectangle_grid', 'square_grid', 'star'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const problem = generateShapeProblem(randomType, grade);
    if (problem) {
      const options = generateOptions(problem.correct);
      quizProblems.push({
        desc: problem.desc,
        correct: problem.correct,
        options: options,
        answered: false,
        svg: renderShapeSVG(problem.type, problem.grade)
      });
    } else {
      break;
    }
  }

  // 确保至少有1题
  if (quizProblems.length === 0) {
    const problem = generateShapeProblem(shapeType, grade);
    if (problem) {
      const options = generateOptions(problem.correct);
      quizProblems.push({
        desc: problem.desc,
        correct: problem.correct,
        options: options,
        answered: false,
        svg: renderShapeSVG(problem.type, problem.grade)
      });
    }
  }
  
  renderQuizGrid();
  
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();
  
  // 计时器
  const timeLimit = parseInt(document.getElementById('timeLimit').value);
  const quizMode = document.getElementById('quizMode').value;
  if (quizMode === 'sprint' || timeLimit > 0) {
    const limit = quizMode === 'sprint' ? 60 : timeLimit;
    document.getElementById('timerText').textContent = formatTime(limit);
    document.getElementById('timerFill').style.width = '100%';
    quizTimer = setInterval(() => updateTimer(limit), 1000);
  } else {
    document.getElementById('timerFill').style.width = '100%';
    document.getElementById('timerText').textContent = '不限时';
  }
  
  window.scrollTo(0, 0);
}

// ============================================================
//  渲染答题网格
// ============================================================
function renderQuizGrid() {
  const count = quizProblems.length;
  const cols = count <= 10 ? 1 : count <= 20 ? 2 : 2;
  
  let html = `<div class="shape-quiz-grid" style="--qcols:${cols}">`;
  
  quizProblems.forEach((p, i) => {
    const optionsHtml = p.options.map((opt, j) => `
      <button class="shape-opt" 
        id="opt-${i}-${j}" 
        onclick="selectAnswer(${i}, ${j}, ${opt === p.correct})"
        data-idx="${i}" data-opt="${j}">
        ${opt}
      </button>
    `).join('');
    
    html += `
      <div class="shape-q-card" id="qcard-${i}">
        <div class="shape-q-num">第 ${i + 1} 题</div>
        <div class="shape-svg-container">${p.svg || ''}</div>
        <div class="shape-desc">${p.desc}</div>
        <div class="shape-options">${optionsHtml}</div>
      </div>
    `;
  });
  
  html += '</div>';
  document.getElementById('quizArea').innerHTML = html;
}

// ============================================================
//  选择答案
// ============================================================
function selectAnswer(qIdx, optIdx, isCorrect) {
  if (quizSubmitted) return;
  
  const card = document.getElementById(`qcard-${qIdx}`);
  if (!card || card.classList.contains('answered')) return;
  card.classList.add('answered');
  
  // 禁用所有选项
  card.querySelectorAll('.shape-opt').forEach(btn => {
    btn.classList.add('disabled');
    btn.onclick = null;
  });
  
  const selectedBtn = document.getElementById(`opt-${qIdx}-${optIdx}`);
    // 记录所选答案，交卷时错题解析才能显示「你选了」
  quizProblems[qIdx].selectedOption = quizProblems[qIdx].options[optIdx];

  if (isCorrect) {
    selectedBtn.classList.add('correct');
    card.classList.add('correct');
    comboCount++;
    if (comboCount > maxCombo) maxCombo = comboCount;
    if (comboCount >= 3) showComboToast(comboCount);
  } else {
    selectedBtn.classList.add('wrong');
    card.classList.add('wrong');
    comboCount = 0;
    
    // 显示正确答案
    quizProblems[qIdx].options.forEach((opt, j) => {
      if (opt === quizProblems[qIdx].correct) {
        document.getElementById(`opt-${qIdx}-${j}`).classList.add('correct');
      }
    });
  }
  
  updateProgress();
  
  // 自动跳到下一题
  if (qIdx < quizProblems.length - 1) {
    setTimeout(() => {
      const nextCard = document.getElementById(`qcard-${qIdx + 1}`);
      if (nextCard) {
        nextCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 400);
  } else {
    // 最后一题，自动交卷
    setTimeout(() => submitQuiz(), 600);
  }
}

// ============================================================
//  进度更新
// ============================================================
function updateProgress() {
  const answered = document.querySelectorAll('.shape-q-card.answered').length;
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
  fill.className = 'shape-timer-fill' + (pct < 15 ? ' danger' : pct < 40 ? ' warn' : '');
  
  document.getElementById('timerText').textContent = formatTime(remaining);
  
  if (remaining <= 0 && !quizSubmitted) {
    submitQuiz();
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ============================================================
//  交卷
// ============================================================
function submitQuiz() {
  if (quizSubmitted) return;
  quizSubmitted = true;
  if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
  
  let correct = 0, wrong = 0;
  const wrongList = [];
  
  for (let i = 0; i < quizProblems.length; i++) {
    const card = document.getElementById(`qcard-${i}`);
    if (!card) continue;
    
    const isCorrect = card.classList.contains('correct');
    if (isCorrect) {
      correct++;
    } else {
      wrong++;
      wrongList.push({
        idx: i + 1,
        desc: quizProblems[i].desc,
        your: quizProblems[i].selectedOption || '（未答）',
        right: quizProblems[i].correct
      });
    }
  }
  
  const total = quizProblems.length;
  const score = Math.round(correct / total * 100);
  const elapsed = Math.floor((Date.now() - quizStartTime) / 1000);
  const timeStr = formatTime(elapsed);
  
  saveHistory(score, correct, total, timeStr);
  saveRanking(score, correct, total, maxCombo, timeStr);
  saveWrongBook(wrongList);
  
  renderResult(score, correct, wrong, total, timeStr, wrongList, maxCombo);
}

// ============================================================
//  错题本
// ============================================================
function saveWrongBook(wrongList) {
  try {
    let book = JSON.parse(localStorage.getItem('shapeWrongBook') || '[]');
    wrongList.forEach(w => {
      const exists = book.some(b => b.desc === w.desc && String(b.right) === String(w.right));
      if (!exists) book.unshift({ ...w, date: new Date().toLocaleDateString() });
    });
    book = book.slice(0, 100);
    localStorage.setItem('shapeWrongBook', JSON.stringify(book));
    displayWrongBook();
  } catch(e) {}
}

function displayWrongBook() {
  try {
    const book = JSON.parse(localStorage.getItem('shapeWrongBook') || '[]');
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

function startWrongBook() {
  let wrongBook = [];
  try { wrongBook = JSON.parse(localStorage.getItem('shapeWrongBook') || '[]'); } catch(e) {}
  if (wrongBook.length === 0) { showToast('错题本是空的'); return; }
  
  quizProblems = wrongBook.map(w => ({
    desc: w.desc,
    correct: w.right,
    options: generateOptions(w.right),
    answered: false,
    selectedOption: w.your
  }));
  
  quizSubmitted = false;
  quizStartTime = Date.now();
  comboCount = 0;
  maxCombo = 0;
  
  renderQuizGrid();
  document.getElementById('quizToolbar').style.display = 'flex';
  document.getElementById('startBtn').textContent = '🔄 重新开始';
  updateProgress();
}

// ============================================================
//  渲染结果
// ============================================================
function renderResult(score, correct, wrong, total, timeStr, wrongList, maxCombo) {
  let stars = '';
  if (score === 100) stars = '★★★★★';
  else if (score >= 90) stars = '★★★★☆';
  else if (score >= 75) stars = '★★★☆☆';
  else if (score >= 60) stars = '★★☆☆☆';
  else if (score >= 40) stars = '★☆☆☆☆';
  else stars = '☆';
  
  let encouragement = '';
  if (score === 100) encouragement = '🎉 太棒了！全部答对！';
  else if (score >= 90) encouragement = '👏 非常优秀！';
  else if (score >= 70) encouragement = '👍 不错哦！';
  else if (score >= 50) encouragement = '💪 加油！';
  else encouragement = '📚 多练习就会进步！';
  
  const comboHtml = maxCombo >= 3
    ? `<div class="combo-result">🔥 最高连击 <b>${maxCombo}</b> 题</div>`
    : '';
  
  let html = `
    <div class="result-container">
      <div class="result-header">
        <div class="result-score">${score}<span class="score-unit">分</span></div>
        <div class="result-stars">${stars}</div>
        <div class="result-encouragement">${encouragement}</div>
        ${comboHtml}
      </div>
      
      <div class="result-stats">
        <div class="stat-item">
          <div class="stat-num green">${correct}</div>
          <div class="stat-label">正确</div>
        </div>
        <div class="stat-item">
          <div class="stat-num red">${wrong}</div>
          <div class="stat-label">错误</div>
        </div>
        <div class="stat-item">
          <div class="stat-num blue">${timeStr}</div>
          <div class="stat-label">用时</div>
        </div>
        <div class="stat-item">
          <div class="stat-num">${total}</div>
          <div class="stat-label">总题数</div>
        </div>
      </div>
      
      <div class="result-actions">
        <button class="btn-primary" onclick="startQuiz()">🔄 再来一局</button>
        ${wrongList.length > 0 ? `<button class="btn-secondary" onclick="showWrongList()">📋 错题 (${wrongList.length})</button><button class="btn-secondary" onclick="startWrongBook()">🎯 只练这些错题</button>` : ''}
        <button class="btn-secondary" onclick="resetQuiz()">⚙️ 重设</button>
      </div>
    </div>
  `;
  
  html += renderRanking();
  
  if (wrongList.length > 0 && wrongList.length <= 50) {
    html += `
      <div class="wrong-list">
        <h3>错题解析</h3>
        ${wrongList.map(w => `
          <div class="wrong-item">
            <span class="wrong-idx">${w.idx}.</span>
            <span class="wrong-desc">${w.desc}</span>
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
//  历史记录
// ============================================================
function saveHistory(score, correct, total, timeStr) {
  try {
    let h = JSON.parse(localStorage.getItem('shapeHistory') || '[]');
    h.unshift({ score, correct, total, timeStr, date: new Date().toLocaleDateString() });
    h = h.slice(0, 10);
    localStorage.setItem('shapeHistory', JSON.stringify(h));
    displayHistory();
  } catch(e) {}
}

function displayHistory() {
  try {
    const h = JSON.parse(localStorage.getItem('shapeHistory') || '[]');
    if (h.length === 0) {
      document.getElementById('historyDisplay').textContent = '暂无记录';
      return;
    }
    let html = h.map(r => `${r.date} · ${r.score}分 · ${r.correct}/${r.total} · ${r.timeStr}`).join('<br>');
    document.getElementById('historyDisplay').innerHTML = html;
  } catch(e) {}
}

function saveRanking(score, correct, total, combo, timeStr) {
  try {
    let r = JSON.parse(localStorage.getItem('shapeRanking') || '[]');
    r.push({ score, correct, total, combo, timeStr, date: new Date().toLocaleDateString() });
    r.sort((a, b) => b.score - a.score || b.correct - a.correct || a.timeStr.localeCompare(b.timeStr));
    r = r.slice(0, 5);
    localStorage.setItem('shapeRanking', JSON.stringify(r));
  } catch(e) {}
}

function renderRanking() {
  try {
    const r = JSON.parse(localStorage.getItem('shapeRanking') || '[]');
    if (r.length === 0) return '';
    const medals = ['🥇', '🥈', '🥉', '4', '5'];
    let items = r.map((row, i) => `
      <div class="rank-item">
        <span class="rank-medal">${medals[i]}</span>
        <span class="rank-score">${row.score}分</span>
        <span class="rank-detail">${row.correct}/${row.total}${row.combo >= 3 ? ' · 🔥' + row.combo : ''} · ${row.timeStr}</span>
        <span class="rank-date">${row.date}</span>
      </div>`).join('');
    return `<div class="ranking"><div class="rank-title">🏆 本机最佳纪录</div>${items}</div>`;
  } catch(e) { return ''; }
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
    <div class="empty-state">
      <h2>选择年级和题型，点击「开始答题」</h2>
      <p>数图形选择题 · 自动判定 · 错题本 + 冲刺模式</p>
    </div>
  `;
  document.getElementById('quizToolbar').style.display = 'none';
  document.getElementById('startBtn').textContent = '⚡ 开始答题';
}

// ============================================================
//  初始化
// ============================================================
function init() {
  const saved = loadSettingsTool('shapeQuiz', TOOL_FIELDS);
  const grade = saved.grade || '1';
  document.getElementById('grade').value = grade;
  
  TOOL_FIELDS.forEach(id => {
    const el = document.getElementById(id);
    if (!el || saved[id] === undefined) return;
    if (el.type === 'checkbox') el.checked = saved[id];
    else el.value = saved[id];
  });
  
  displayHistory();
  displayWrongBook();
}

function loadSettingsTool(name, fields) {
  try {
    const s = JSON.parse(localStorage.getItem(name) || '{}');
    return s;
  } catch(e) { return {}; }
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) {
    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => toast.classList.remove('show'), 2000);
  } else {
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2000);
  }
}

// 页面加载
document.addEventListener('DOMContentLoaded', init);
