/**
 * 付费功能预留模块（当前全部免费，预留接口）
 * 
 * 使用说明：
 * 1. 将 ENABLE_PREMIUM 设为 true 开启付费功能
 * 2. 配置 API_BASE 为你的服务器地址
 * 3. 配置 LINKS 为各功能页面路径
 */

const PREMIUM_CONFIG = {
  ENABLE_PREMIUM: false,  // 暂时关闭付费功能
  API_BASE: 'https://api.yourdomain.com',
  LINKS: {
    upgrade: '/pricing.html',
    wrongBook: '/features/wrong-book.html',
    report: '/features/report.html',
    support: '/support.html',
    vocab: '/features/vocab-premium.html',
  }
};

// 付费墙弹窗
function showPaywall(context) {
  if (!PREMIUM_CONFIG.ENABLE_PREMIUM) return;
  
  const config = {
    poem: { title: '📚 解锁完整诗词库', desc: '免费版 101 首，高级版 50,000+ 首', link: PREMIUM_CONFIG.LINKS.upgrade },
    chengyu: { title: '📝 解锁完整成语库', desc: '免费版 152 个，高级版 50,000+ 个', link: PREMIUM_CONFIG.LINKS.upgrade },
    vocab: { title: '🔤 解锁英语发音', desc: '标准发音 · 英英释义 · 例句', link: PREMIUM_CONFIG.LINKS.vocab },
    wrongbook: { title: '📝 错题本', desc: '自动收集错题，智能查漏补缺', link: PREMIUM_CONFIG.LINKS.wrongBook },
    report: { title: '📊 学习报告', desc: '学习数据可视化，掌握学习进度', link: PREMIUM_CONFIG.LINKS.report },
  }[context] || { title: '🔒 高级功能', desc: '解锁更多功能', link: PREMIUM_CONFIG.LINKS.upgrade };
  
  const overlay = document.createElement('div');
  overlay.className = 'pw-modal-overlay';
  overlay.innerHTML = `
    <div class="pw-modal">
      <button class="pw-modal-close" onclick="this.parentElement.parentElement.remove()">✕</button>
      <div class="pw-modal-title">${config.title}</div>
      <div class="pw-modal-body">
        <p>${config.desc}</p>
        <div class="pw-divider"></div>
        <a href="${config.link}" target="_blank" 
          style="display:block;width:100%;padding:14px;background:linear-gradient(135deg,#2b5ed6,#1f4dbf);color:#fff;text-align:center;border-radius:8px;font-size:16px;font-weight:700;text-decoration:none">
          了解详情
        </a>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
}

// 显示支持按钮
function showSupportModal() {
  window.open(PREMIUM_CONFIG.LINKS.support, '_blank');
}

// 辅助样式（动态注入）
const style = document.createElement('style');
style.textContent = `
  @keyframes pwSlideUp { from { transform:translateY(20px); opacity:0; } to { transform:translateY(0); opacity:1; } }
  .pw-modal { animation: pwSlideUp 0.25s ease; }
  .pw-modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.45); z-index:10000; display:flex; align-items:center; justify-content:center; }
  .pw-modal { background:#fff; border-radius:16px; padding:28px 24px 24px; max-width:400px; width:90%; position:relative; box-shadow:0 20px 60px rgba(0,0,0,0.2); }
  .pw-modal-close { position:absolute; top:12px; right:14px; background:none; border:none; font-size:18px; color:#9ca3af; cursor:pointer; padding:4px 8px; border-radius:4px; }
  .pw-modal-close:hover { background:#f3f4f6; color:#374151; }
  .pw-modal-title { font-size:18px; font-weight:800; margin-bottom:14px; color:#1f2329; text-align:center; }
  .pw-modal-body { font-size:13px; color:#4b5563; line-height:1.7; text-align:center; }
  .pw-divider { height:1px; background:#e2e4ea; margin:14px 0; }
`;
document.head.appendChild(style);
