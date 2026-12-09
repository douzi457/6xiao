/**
 * 高级版功能增强 — 诗词页面
 * 集成付费触发点
 */

// ============================================================
//  诗词查询增强
// ============================================================
async function searchPoem(title) {
  // 检查免费次数限制
  const usageCount = getUsageCount('poems');
  const isPremium = await hasPremium('fullPoems');
  
  if (!isPremium && usageCount >= PREMIUM_CONFIG.FREE_LIMITS.poems) {
    showPaywall('poem');
    return null;
  }
  
  // 调用 API
  try {
    const token = getToken();
    const res = await fetch(`${PREMIUM_CONFIG.API_BASE}/api/poems/${encodeURIComponent(title)}`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {}
    });
    
    if (res.status === 403) {
      showPaywall('poem');
      return null;
    }
    
    const data = await res.json();
    if (!isPremium) incrementUsage('poems');
    return data;
  } catch(e) {
    console.error('诗词查询失败:', e);
    return null;
  }
}

// ============================================================
//  成语查询增强
// ============================================================
async function searchChengyu(word) {
  const usageCount = getUsageCount('chengyu');
  const isPremium = await hasPremium('fullChengyu');
  
  if (!isPremium && usageCount >= PREMIUM_CONFIG.FREE_LIMITS.chengyu) {
    showPaywall('chengyu');
    return null;
  }
  
  try {
    const token = getToken();
    const res = await fetch(`${PREMIUM_CONFIG.API_BASE}/api/chengyu/${encodeURIComponent(word)}`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {}
    });
    
    if (res.status === 403) {
      showPaywall('chengyu');
      return null;
    }
    
    const data = await res.json();
    if (!isPremium) incrementUsage('chengyu');
    return data;
  } catch(e) {
    console.error('成语查询失败:', e);
    return null;
  }
}

// ============================================================
//  显示诗词详情（高级版）
// ============================================================
function showPoemDetail(poem) {
  if (!poem) return;
  
  const modal = document.createElement('div');
  modal.className = 'pw-modal-overlay';
  modal.innerHTML = `
    <div class="pw-modal" style="max-width:500px;max-height:80vh;overflow-y:auto">
      <button class="pw-modal-close" onclick="this.parentElement.parentElement.remove()">✕</button>
      <div class="pw-modal-title">${poem.title}</div>
      <div class="pw-modal-body" style="text-align:left">
        ${poem.pinyin ? `<p style="color:var(--accent);font-size:14px;margin-bottom:8px">🔊 ${poem.pinyin}</p>` : ''}
        <p style="font-size:14px;color:var(--text-muted);margin-bottom:12px">
          ${poem.dynasty ? `<span class="pw-dynasty">${poem.dynasty}</span> · ` : ''}${poem.author}
        </p>
        <div style="font-size:18px;line-height:2.2;padding:16px;background:#f8f9fb;border-radius:8px;margin-bottom:12px">
          ${poem.lines ? poem.lines.join('<br>') : poem.content}
        </div>
        ${poem.meaning ? `<div style="font-size:13px;color:var(--text-mid);line-height:1.8"><b>【释义】</b>${poem.meaning}</div>` : ''}
        ${poem.authorInfo ? `<div style="font-size:13px;color:var(--text-mid);line-height:1.8;margin-top:8px"><b>【作者简介】</b>${poem.authorInfo}</div>` : ''}
        ${poem.source ? `<div style="font-size:13px;color:var(--text-mid);line-height:1.8;margin-top:8px"><b>【出处】</b>${poem.source}</div>` : ''}
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// ============================================================
//  动态加载更多诗词（滚动触发）
// ============================================================
let poemLoadPage = 1;
const POEM_PAGE_SIZE = 20;

async function loadMorePoems(grade) {
  const isPremium = await hasPremium('fullPoems');
  if (!isPremium) {
    showPaywall('poem');
    return;
  }
  
  try {
    const token = getToken();
    const res = await fetch(
      `${PREMIUM_CONFIG.API_BASE}/api/poems?grade=${grade}&page=${poemLoadPage}&size=${POEM_PAGE_SIZE}`,
      { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }
    );
    
    if (res.status === 403) {
      showPaywall('poem');
      return;
    }
    
    const data = await res.json();
    poemLoadPage++;
    
    // 渲染到页面
    const container = document.getElementById('poem-list');
    if (container && data.data) {
      data.data.forEach(poem => {
        const el = document.createElement('div');
        el.className = 'poem-item';
        el.innerHTML = `
          <div class="poem-title">${poem.title} <span class="poem-author">${poem.author}</span></div>
          <div class="poem-lines">${poem.lines ? poem.lines.join('<br>') : ''}</div>
        `;
        el.onclick = () => showPoemDetail(poem);
        container.appendChild(el);
      });
    }
  } catch(e) {
    console.error('加载诗词失败:', e);
  }
}

// 滚动监听
window.addEventListener('scroll', () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 200) {
    // 滚动到底部，可以触发加载更多
  }
});
