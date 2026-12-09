/**
 * 高级版功能增强 — 英语词汇页面
 * 集成付费触发点
 */

// ============================================================
//  单词发音
// ============================================================
async function playAudio(word) {
  const isPremium = await hasPremium('vocabAudio');
  const usageCount = getUsageCount('vocabAudio');
  
  if (!isPremium && usageCount >= PREMIUM_CONFIG.FREE_LIMITS.vocabAudio) {
    showPaywall('vocab');
    return;
  }
  
  try {
    const token = getToken();
    const res = await fetch(
      `${PREMIUM_CONFIG.API_BASE}/api/vocab/${encodeURIComponent(word)}/audio`,
      { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }
    );
    
    if (res.status === 403) {
      showPaywall('vocab');
      return;
    }
    
    const data = await res.json();
    if (data.audio) {
      const audio = new Audio(data.audio);
      audio.play();
      if (!isPremium) incrementUsage('vocabAudio');
    }
  } catch(e) {
    console.error('发音失败:', e);
  }
}

// ============================================================
//  单词详情（高级版）
// ============================================================
async function showVocabDetail(word) {
  const isPremium = await hasPremium('vocabMeaning');
  
  if (!isPremium) {
    showPaywall('vocab');
    return;
  }
  
  try {
    const token = getToken();
    const res = await fetch(
      `${PREMIUM_CONFIG.API_BASE}/api/vocab/${encodeURIComponent(word)}`,
      { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }
    );
    
    if (res.status === 403) {
      showPaywall('vocab');
      return;
    }
    
    const data = await res.json();
    if (!data || data.error) return;
    
    const modal = document.createElement('div');
    modal.className = 'pw-modal-overlay';
    modal.innerHTML = `
      <div class="pw-modal" style="max-width:480px">
        <button class="pw-modal-close" onclick="this.parentElement.parentElement.remove()">✕</button>
        <div class="pw-modal-title">${data.word || word}</div>
        <div class="pw-modal-body" style="text-align:left">
          ${data.phonetic ? `<p style="color:var(--accent);font-size:14px;margin-bottom:8px">
            🔊 ${data.phonetic} 
            <button onclick="playAudio('${word}')" style="background:none;border:none;color:var(--accent);cursor:pointer;font-size:16px">▶</button>
          </p>` : ''}
          ${data.meanings ? data.meanings.map(m => `
            <div style="margin-bottom:12px">
              <div style="font-weight:700;color:var(--text);margin-bottom:4px">${m.partOfSpeech}</div>
              <ol style="margin:0;padding-left:20px;font-size:13px;color:var(--text-mid);line-height:1.8">
                ${m.definitions.map(d => `<li>${d.definition}${d.example ? `<br><em style="color:var(--text-muted)">"${d.example}"</em>` : ''}</li>`).join('')}
              </ol>
            </div>
          `).join('') : ''}
          ${data.origin ? `<div style="font-size:13px;color:var(--text-mid);margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
            <b>【词源】</b>${data.origin}
          </div>` : ''}
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
  } catch(e) {
    console.error('查询单词详情失败:', e);
  }
}

// ============================================================
//  随机单词练习
// ============================================================
async function randomVocabPractice() {
  const isPremium = await hasPremium('vocabAudio');
  if (!isPremium) {
    showPaywall('vocab');
    return;
  }
  
  try {
    const token = getToken();
    const res = await fetch(
      `${PREMIUM_CONFIG.API_BASE}/api/vocab/random`,
      { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }
    );
    
    if (res.status === 403) {
      showPaywall('vocab');
      return;
    }
    
    const data = await res.json();
    if (data) {
      // 显示随机单词
      const container = document.getElementById('vocab-practice');
      if (container) {
        container.innerHTML = `
          <div class="vocab-card">
            <div class="vocab-word">${data.word}</div>
            ${data.phonetic ? `<div class="vocab-phonetic">${data.phonetic}</div>` : ''}
            <button onclick="playAudio('${data.word}')" class="vocab-audio-btn">🔊 发音</button>
            <div class="vocab-meaning">${data.meanings?.[0]?.definitions?.[0]?.definition || '点击查看释义'}</div>
          </div>
        `;
      }
    }
  } catch(e) {
    console.error('获取随机单词失败:', e);
  }
}
