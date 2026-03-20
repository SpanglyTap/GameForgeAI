// ============================================================
//  GAMEFORGE AI — DASHBOARD
// ============================================================

// ---- Init ----
document.addEventListener('DOMContentLoaded', async () => {
  await Auth.init();
  Payments.init();
  await Payments.handleSuccess();
  Coupons.checkExpiry();
  setupNav();
  setupTools();
  setupSidebar();
  setupCoupons();
});

// ---- Auth guard ----
document.addEventListener('authStateChanged', (e) => {
  const { user, profile } = e.detail;
  if (!user) {
    window.location.href = 'index.html';
    return;
  }
  updateUI(profile);
});

// ---- Update UI with user data ----
function updateUI(profile) {
  if (!profile) return;

  const initial = (profile.displayName || profile.username || '?')[0].toUpperCase();
  const plan = Auth.getPlan();
  const planName = Auth.getPlanName();
  const limits = Auth.getPlanLimits();

  // Sidebar
  document.getElementById('sidebarAvatar').textContent = initial;
  document.getElementById('sidebarUsername').textContent = profile.displayName || profile.username;
  const pb = document.getElementById('sidebarPlanBadge'); if(pb) pb.textContent = planName + ' Plan';

  // Usage
  const usage = profile.usageToday?.count || 0;
  const limit = limits.dailyGens >= 999 ? '∞' : limits.dailyGens;
  document.getElementById('usageCount').textContent = usage;
  document.getElementById('usageLimit').textContent = limit;

  // Settings
  document.getElementById('settingsAvatar').textContent = initial;
  document.getElementById('settingsUsername').textContent = profile.displayName || profile.username;
  document.getElementById('settingsEmail').textContent = profile.email || '';
  document.getElementById('settingsPlan').textContent = planName + ' Plan';
  document.getElementById('settingsPlanSub').textContent = limits.dailyGens >= 999 ? 'Unlimited generations' : limits.dailyGens + ' generations/day';
  document.getElementById('totalGens').textContent = (profile.totalGenerations || 0).toLocaleString();

  const since = profile.createdAt?.toDate?.() || (profile.createdAt ? new Date(profile.createdAt) : null);
  document.getElementById('memberSince').textContent = since ? since.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Today';

  const pct = limits.dailyGens >= 999 ? 5 : Math.min(100, (usage / limits.dailyGens) * 100);
  document.getElementById('settingsUsageBar').style.width = pct + '%';
  document.getElementById('settingsUsageCount').textContent = usage;
  document.getElementById('settingsUsageLimit').textContent = limit;

  // Upgrade button in settings
  const upgradeBtn = document.getElementById('upgradeBtn');
  if (upgradeBtn) {
    if (plan === 'pro') {
      upgradeBtn.textContent = '✅ Pro Studio — Max Plan';
      upgradeBtn.style.background = 'rgba(0,212,170,0.08)';
      upgradeBtn.style.borderColor = 'rgba(0,212,170,0.3)';
      upgradeBtn.style.color = 'var(--teal)';
      upgradeBtn.style.pointerEvents = 'none';
      upgradeBtn.removeAttribute('href');
    } else {
      upgradeBtn.textContent = '⚡ Upgrade Plan';
      upgradeBtn.style.background = '';
      upgradeBtn.setAttribute('href', 'index.html#pricing');
    }
  }

  // Lock icons on restricted tools
  document.querySelectorAll('.sidebar-link[data-requires]').forEach(link => {
    const req = link.dataset.requires;
    const planOrder = ['free', 'creator', 'studio', 'pro'];
    const userIdx = planOrder.indexOf(plan);
    const reqIdx = planOrder.indexOf(req);
    const hasAccess = userIdx >= reqIdx;

    // Remove existing lock
    link.querySelector('.lock-icon')?.remove();
    if (!hasAccess) {
      const lock = document.createElement('span');
      lock.className = 'lock-icon';
      lock.textContent = '🔒';
      link.appendChild(lock);
    }
  });

  // Image generation gate
  const limits2 = Auth.getPlanLimits();
  const imageGates = document.querySelectorAll('.plan-gate');
  imageGates.forEach(gate => {
    const panelId = gate.closest('.tool-panel')?.id?.replace('panel-', '');
    if ((panelId === 'thumbnails' || panelId === 'icons') && limits2.images > 0) {
      gate.style.display = 'none';
    } else if ((panelId === 'thumbnails' || panelId === 'icons') && limits2.images === 0) {
      gate.style.display = 'flex';
    }
  });

  loadHistory();
}

// ---- Navigation ----
function setupNav() {
  document.querySelectorAll('.sidebar-link[data-tool]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const tool = link.dataset.tool;
      switchTool(tool);
      // Close sidebar on mobile
      document.getElementById('sidebar').classList.remove('open');
    });
  });
}

function switchTool(tool) {
  // Update links
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
  document.querySelector(`[data-tool="${tool}"]`)?.classList.add('active');

  // Update panels
  document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById(`panel-${tool}`);
  if (panel) panel.classList.add('active');

  // Update topbar
  const titles = {
    ideas: '💡 Game Ideas', scripts: '📜 Script Generator', scriptfix: '🔧 Script Editor',
    thumbnails: '🖼️ Thumbnails', icons: '🎮 Game Icons',
    monetize: '💰 Monetization', marketing: '📢 Marketing',
    events: '🎃 Events & Updates', analyzer: '🔍 Game Analyzer',
    history: '📋 History', settings: '⚙️ Settings'
  };
  document.getElementById('topbarTitle').textContent = titles[tool] || tool;
}

// ---- Sidebar toggle (mobile) ----
function setupSidebar() {
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

// ---- Tool Setup ----
function setupTools() {

  // ---- Generic text tool ----
  function setupTextTool(toolId, genFn, limitType) {
    const inputEl  = document.getElementById(`${toolId}-input`);
    const outputEl = document.getElementById(`${toolId}-output`);
    const genBtn   = document.getElementById(`${toolId}-generate`);
    const copyBtn  = document.getElementById(`${toolId}-copy`);
    const chipsRow = document.getElementById(`${toolId}-chips`);
    const checkType = limitType || 'text';

    // Chips
    chipsRow?.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        chipsRow.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        if (inputEl && !inputEl.value) {
          inputEl.value = chip.dataset.val || chip.textContent.trim();
        }
      });
    });

    // Generate
    genBtn?.addEventListener('click', async () => {
      const check = await Auth.checkLimit(checkType);
      if (!check.allowed) {
        showLimitModal(check.reason, check.upgrade);
        return;
      }

      const input = inputEl?.value?.trim() || '';
      const selectedChip = chipsRow?.querySelector('.chip.selected')?.dataset.val || '';

      genBtn.disabled = true;
      genBtn.innerHTML = '<span class="spin-inline">⚙️</span> Generating...';
      outputEl.classList.add('loading');
      outputEl.innerHTML = '';

      try {
        const result = await genFn(input, selectedChip);
        typeOutput(outputEl, result);
        if (copyBtn) copyBtn.style.display = '';
        await Auth.incrementUsage();
        saveHistory(toolId, input || selectedChip, result);
        updateUsageBadge();
      } catch(err) {
        outputEl.classList.remove('loading');
        outputEl.innerHTML = `<div style="color:#ff6060">❌ Error: ${err.message}</div>`;
      } finally {
        genBtn.disabled = false;
        genBtn.innerHTML = '✨ Generate Again';
      }
    });

    // Copy
    copyBtn?.addEventListener('click', () => {
      const text = outputEl.textContent;
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.textContent = '✅ Copied!';
        setTimeout(() => copyBtn.textContent = '📋 Copy', 2000);
      });
    });
  }

  // ---- Generic image tool ----
  function setupImageTool(toolId, genFn) {
    const inputEl    = document.getElementById(`${toolId}-input`);
    const outputEl   = document.getElementById(`${toolId}-output`);
    const genBtn     = document.getElementById(`${toolId}-generate`);
    const downloadEl = document.getElementById(`${toolId}-download`);
    const chipsRow   = document.getElementById(`${toolId}-chips`);

    let selectedStyle = '';

    chipsRow?.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        chipsRow.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        selectedStyle = chip.dataset.val || chip.textContent.trim();
      });
    });

    genBtn?.addEventListener('click', async () => {
      const check = await Auth.checkLimit('image');
      if (!check.allowed) { showLimitModal(check.reason, check.upgrade); return; }

      const input = inputEl?.value?.trim() || 'Roblox game scene';
      genBtn.disabled = true;
      genBtn.innerHTML = '<span class="spin-inline">⚙️</span> Generating...';
      outputEl.classList.add('loading');

      // Show animated waiting state
      outputEl.innerHTML = `
        <div class="img-loading-state">
          <div class="img-spinner"></div>
          <div style="font-weight:700;margin-bottom:4px;color:var(--text);">Generating your image...</div>
          <div style="font-size:0.8rem;color:var(--text3);">Using free community AI — takes 20–90 seconds</div>
        </div>`;

      try {
        const result = await genFn(input, selectedStyle);
        outputEl.classList.remove('loading');

        if (result.type === 'canvas') {
          // Canvas-generated image — always works, instant
          const dataUrl = result.value;
          outputEl.innerHTML = `
            <div style="text-align:center;width:100%;">
              <img src="${dataUrl}" alt="Generated image" style="max-width:100%;border-radius:10px;display:block;margin:0 auto;"/>
              <div style="margin-top:8px;font-size:0.75rem;color:var(--text3);">✨ AI-styled game art</div>
            </div>`;
          if (downloadEl) {
            downloadEl.style.display = '';
            downloadEl.href = dataUrl;
            downloadEl.download = 'gameforge-' + toolId + '-' + Date.now() + '.png';
          }
        } else {
          // URL from Stable Horde or other API
          const url = result.value;
          outputEl.innerHTML = `
            <div style="text-align:center;width:100%;">
              <img src="${url}" alt="Generated image" style="max-width:100%;border-radius:10px;display:block;margin:0 auto;"/>
              <a href="${url}" target="_blank" rel="noopener" style="display:inline-block;margin-top:8px;font-size:0.75rem;color:var(--text3);text-decoration:underline;">Open full size ↗</a>
            </div>`;
          if (downloadEl) {
            downloadEl.style.display = '';
            downloadEl.href = url;
            downloadEl.download = 'gameforge-' + toolId + '-' + Date.now() + '.png';
          }
        }

        await Auth.incrementUsage();
        saveHistory(toolId, input, '[Generated Image]');
        updateUsageBadge();

      } catch(err) {
        outputEl.classList.remove('loading');
        outputEl.innerHTML = `<div style="color:#ff6060;padding:20px;text-align:center;">❌ ${err.message}</div>`;
      } finally {
        genBtn.disabled = false;
        genBtn.innerHTML = '🎨 Generate Again';
      }
    });
  }

  // ---- Wire up all tools ----
  setupTextTool('ideas',     (input, chip) => AI.generateGameIdea(input, chip),    'text');
  setupTextTool('scripts',   (input, chip) => AI.generateScript(input, chip),      'text');
  setupScriptEditor();
  setupTextTool('monetize',  (input, chip) => AI.generateMonetization(input, chip),'text');
  setupTextTool('marketing', (input, chip) => AI.generateMarketing(input, chip),   'marketing');
  setupTextTool('events',    (input, chip) => AI.generateEvent(input, null, chip), 'events');

  setupImageTool('thumbnails', (input, style) => AI.generateThumbnail(input, style));
  setupImageTool('icons',      (input, style) => AI.generateIcon(input, style));

  // Analyzer (special: has URL field + textarea)
  const analyzerBtn  = document.getElementById('analyzer-generate');
  const analyzerOut  = document.getElementById('analyzer-output');
  const analyzerCopy = document.getElementById('analyzer-copy');

  analyzerBtn?.addEventListener('click', async () => {
    const check = await Auth.checkLimit('analyzer');
    if (!check.allowed) {
      showLimitModal(check.reason, check.upgrade);
      return;
    }

    const url  = document.getElementById('analyzer-url')?.value?.trim() || '';
    const desc = document.getElementById('analyzer-input')?.value?.trim() || '';

    if (!url && !desc) {
      alert('Please enter a game URL or description to analyze.');
      return;
    }

    analyzerBtn.disabled = true;
    analyzerBtn.innerHTML = '<span class="spin-inline">⚙️</span> Analyzing...';
    analyzerOut.classList.add('loading');
    analyzerOut.innerHTML = '';

    try {
      const result = await AI.analyzeGame(url, desc);
      typeOutput(analyzerOut, result);
      if (analyzerCopy) analyzerCopy.style.display = '';
      await Auth.incrementUsage();
      saveHistory('analyzer', url || desc, result);
      updateUsageBadge();
    } catch(err) {
      analyzerOut.classList.remove('loading');
      analyzerOut.innerHTML = `<div style="color:#ff6060">❌ ${err.message}</div>`;
    } finally {
      analyzerBtn.disabled = false;
      analyzerBtn.innerHTML = '🔍 Analyze Again';
    }
  });

  analyzerCopy?.addEventListener('click', () => {
    navigator.clipboard.writeText(analyzerOut.textContent).then(() => {
      analyzerCopy.textContent = '✅ Copied!';
      setTimeout(() => analyzerCopy.textContent = '📋 Copy', 2000);
    });
  });
}

// ---- Typewriter effect ----
function typeOutput(el, text) {
  el.classList.remove('loading');
  // Render markdown-like formatting nicely
  el.innerHTML = formatOutput(text);
  el.scrollTop = 0;
}

function formatOutput(text) {
  if (!text) return '';
  // Escape HTML first
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Code blocks ```...```
  html = html.replace(/```[\w]*\n?([\s\S]*?)```/g, (_, code) =>
    '<pre style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:14px;overflow-x:auto;font-family:\'Space Mono\',monospace;font-size:0.78rem;color:#7dd3fc;margin:10px 0;white-space:pre;">' + code.trim() + '</pre>'
  );

  // Inline code `...`
  html = html.replace(/`([^`]+)`/g, '<code style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;padding:2px 6px;font-family:\'Space Mono\',monospace;font-size:0.82em;color:#7dd3fc;">$1</code>');

  // Emoji headers (line starting with emoji then text)
  html = html.replace(/^((?:[\u{1F300}-\u{1FFFF}]|[\u2600}-\u27FF]|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDE4F])[^\n]*)/gmu,
    '<div style="font-size:1rem;font-weight:800;color:var(--text);margin:18px 0 6px;letter-spacing:-0.01em;">$1</div>'
  );

  // **bold**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong style="color:var(--text);font-weight:700;">$1</strong>');
  // *italic*
  html = html.replace(/\*([^*\n]+)\*/g, '<em style="color:var(--text2);">$1</em>');

  // Bullet points
  html = html.replace(/^[ \t]*[-•*][ \t]+(.+)$/gm,
    '<div style="display:flex;gap:8px;margin:3px 0;"><span style="color:var(--accent2);flex-shrink:0;margin-top:2px;">▸</span><span>$1</span></div>'
  );

  // Numbered lists
  html = html.replace(/^[ \t]*(\d+)[.)\s]+(.+)$/gm,
    '<div style="display:flex;gap:8px;margin:3px 0;"><span style="color:var(--accent2);flex-shrink:0;font-weight:700;min-width:18px;">$1.</span><span>$2</span></div>'
  );

  // Horizontal rules
  html = html.replace(/^---+$/gm, '<hr style="border:none;border-top:1px solid var(--border);margin:14px 0;"/>');

  // Line breaks → <br> but avoid double-spacing
  html = html.replace(/\n\n/g, '<div style="height:8px;"></div>');
  html = html.replace(/\n/g, '<br/>');

  return '<div style="line-height:1.75;font-size:0.875rem;color:var(--text2);">' + html + '</div>';
}

// ---- Usage badge update ----
function updateUsageBadge() {
  const profile = Auth.getProfile();
  if (!profile) return;
  const usage = profile.usageToday?.count || 0;
  const limits = Auth.getPlanLimits();
  const limit = limits.dailyGens >= 999 ? '∞' : limits.dailyGens;
  document.getElementById('usageCount').textContent = usage;
  document.getElementById('usageLimit').textContent = limit;
  document.getElementById('settingsUsageCount').textContent = usage;
  const pct = limits.dailyGens >= 999 ? 5 : Math.min(100, (usage / limits.dailyGens) * 100);
  document.getElementById('settingsUsageBar').style.width = pct + '%';
}

// ---- History ----
const HISTORY_KEY = 'gf_history';

function saveHistory(type, prompt, output) {
  const history = getHistory();
  history.unshift({
    type, prompt: prompt.slice(0, 100),
    output, date: new Date().toISOString()
  });
  // Keep last 50
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); }
  catch(e) { return []; }
}

function loadHistory() {
  const history = getHistory();
  const listEl = document.getElementById('history-list');
  if (!listEl) return;

  if (history.length === 0) {
    listEl.innerHTML = '<div class="output-empty" style="padding:40px;"><div class="empty-icon">📋</div><div>No history yet. Start generating!</div></div>';
    return;
  }

  const typeEmoji = { ideas:'💡', scripts:'📜', thumbnails:'🖼️', icons:'🎮', monetize:'💰', marketing:'📢', events:'🎃', analyzer:'🔍' };
  const typeLabel = { ideas:'Game Idea', scripts:'Script', thumbnails:'Thumbnail', icons:'Icon', monetize:'Monetization', marketing:'Marketing', events:'Event Plan', analyzer:'Game Analysis' };

  listEl.innerHTML = history.map((item, i) => `
    <div class="history-item" onclick="restoreHistory(${i})">
      <div class="history-item-header">
        <span class="history-item-type">${typeEmoji[item.type] || '⚙️'} ${typeLabel[item.type] || item.type}</span>
        <span class="history-item-date">${new Date(item.date).toLocaleDateString('en-US', {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</span>
      </div>
      <div class="history-item-prompt">${item.prompt || 'No prompt'}</div>
    </div>
  `).join('');
}

function restoreHistory(index) {
  const history = getHistory();
  const item = history[index];
  if (!item) return;

  switchTool(item.type);

  const outputEl = document.getElementById(`${item.type}-output`);
  const copyBtn = document.getElementById(`${item.type}-copy`);
  if (outputEl && item.output && item.output !== '[Generated Image]') {
    outputEl.textContent = item.output;
    outputEl.classList.remove('loading');
    if (copyBtn) copyBtn.style.display = '';
  }
}

// ---- Limit modal ----
function showLimitModal(reason, showUpgrade) {
  const existing = document.getElementById('limitModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'limitModal';
  modal.className = 'modal-overlay open';
  modal.innerHTML = `
    <div class="modal">
      <button class="modal-close" onclick="document.getElementById('limitModal').remove(); document.body.style.overflow=''">✕</button>
      <h2 style="font-size:1.4rem;">⚠️ Limit Reached</h2>
      <p style="color:var(--text2); margin:12px 0 24px;">${reason}</p>
      ${showUpgrade ? `<a href="index.html#pricing" class="btn btn-primary" style="display:inline-flex; width:100%; justify-content:center; padding:12px;">Upgrade Plan →</a>` : ''}
    </div>
  `;
  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';
  modal.addEventListener('click', e => {
    if (e.target === modal) { modal.remove(); document.body.style.overflow = ''; }
  });
}

// ---- Coupon redemption ----
function setupCoupons() {
  const input  = document.getElementById('coupon-input');
  const btn    = document.getElementById('coupon-submit');
  const result = document.getElementById('coupon-result');
  if (!btn) return;

  // Auto uppercase as user types
  input?.addEventListener('input', () => {
    const pos = input.selectionStart;
    input.value = input.value.toUpperCase();
    input.setSelectionRange(pos, pos);
  });

  // Enter key
  input?.addEventListener('keydown', e => { if (e.key === 'Enter') attemptRedeem(); });
  btn.addEventListener('click', attemptRedeem);

  async function attemptRedeem() {
    const code = input?.value?.trim() || '';
    if (!code) return;

    btn.disabled = true;
    btn.textContent = 'Checking...';
    result.style.display = 'none';

    try {
      const coupon = await Coupons.redeem(code);

      // Success!
      result.style.display = 'block';
      result.style.cssText = 'display:block; background:rgba(0,212,170,0.1); border:1px solid rgba(0,212,170,0.3); border-radius:10px; padding:16px; margin-top:8px;';
      result.innerHTML = `
        <div style="font-size:24px; margin-bottom:8px;">🎉</div>
        <div style="font-weight:700; color:var(--teal); margin-bottom:4px;">Code Redeemed!</div>
        <div style="font-size:0.875rem; color:var(--text2);">${coupon.label}</div>
      `;

      input.value = '';
      btn.textContent = 'Redeem Another Code';

      // Reload after 2s to show new plan
      setTimeout(() => window.location.reload(), 2000);

    } catch(err) {
      result.style.display = 'block';
      result.style.cssText = 'display:block; background:rgba(255,60,60,0.08); border:1px solid rgba(255,60,60,0.25); border-radius:10px; padding:16px; margin-top:8px;';
      result.innerHTML = `<div style="color:#ff7070; font-size:0.875rem;">❌ ${err.message}</div>`;
      btn.disabled = false;
      btn.textContent = '🎟️ Redeem Code';
    }
  }
}

// ---- Script Editor ----
function setupScriptEditor() {
  const scriptInput  = document.getElementById('scriptfix-input');
  const issueInput   = document.getElementById('scriptfix-issue');
  const outputEl     = document.getElementById('scriptfix-output');
  const genBtn       = document.getElementById('scriptfix-generate');
  const copyBtn      = document.getElementById('scriptfix-copy');
  const editAgainBtn = document.getElementById('scriptfix-send-to-editor');
  const chipsRow     = document.getElementById('scriptfix-chips');

  if (!genBtn) return;

  // Chips fill the issue textarea
  chipsRow?.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chipsRow.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      issueInput.value = chip.dataset.val || chip.textContent.trim();
    });
  });

  // Generate button
  genBtn.addEventListener('click', async () => {
    const script = scriptInput?.value?.trim() || '';
    const issue  = issueInput?.value?.trim() || '';

    if (!script) {
      outputEl.innerHTML = '<div style="color:#ff6060;padding:16px;">⚠️ Please paste your script first.</div>';
      scriptInput?.focus();
      return;
    }

    const check = await Auth.checkLimit('text');
    if (!check.allowed) { showLimitModal(check.reason, check.upgrade); return; }

    genBtn.disabled = true;
    genBtn.innerHTML = '<span class="spin-inline">⚙️</span> Fixing script...';
    outputEl.classList.add('loading');
    outputEl.innerHTML = '';

    try {
      const result = await AI.fixScript(script, issue);
      outputEl.classList.remove('loading');
      // Render as code
      outputEl.innerHTML = formatOutput(result);
      if (copyBtn) copyBtn.style.display = '';
      if (editAgainBtn) editAgainBtn.style.display = '';
      await Auth.incrementUsage();
      saveHistory('scriptfix', issue || 'Script fix', result);
      updateUsageBadge();
    } catch(err) {
      outputEl.classList.remove('loading');
      outputEl.innerHTML = `<div style="color:#ff6060;padding:16px;">❌ ${err.message}</div>`;
    } finally {
      genBtn.disabled = false;
      genBtn.innerHTML = '🔧 Fix / Edit Script';
    }
  });

  // Copy button
  copyBtn?.addEventListener('click', () => {
    // Extract plain text (strip HTML tags)
    const text = outputEl.innerText || outputEl.textContent;
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = '✅ Copied!';
      setTimeout(() => copyBtn.textContent = '📋 Copy', 2000);
    });
  });

  // "Edit Again" — sends output back into input so user can keep iterating
  editAgainBtn?.addEventListener('click', () => {
    const fixedText = outputEl.innerText || outputEl.textContent;
    if (fixedText && fixedText.length > 10) {
      scriptInput.value = fixedText.trim();
      issueInput.value = '';
      issueInput.focus();
      issueInput.placeholder = 'What else should be changed?';
      chipsRow?.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
      // Scroll to top of input
      scriptInput.scrollTop = 0;
    }
  });
}

// ---- Account deletion ----
function confirmDeleteAccount() {
  const m = document.createElement('div');
  m.className = 'modal-overlay open';
  m.id = 'deleteModal';
  m.innerHTML = `
    <div class="modal" style="max-width:380px;text-align:center;">
      <div style="font-size:40px;margin-bottom:12px;">⚠️</div>
      <h2 style="font-size:1.2rem;font-weight:800;margin-bottom:8px;">Delete Account?</h2>
      <p style="color:var(--text2);font-size:0.88rem;margin-bottom:20px;line-height:1.6;">
        This permanently deletes your account, all your data, and cancels your plan.<br>
        <strong>This cannot be undone.</strong>
      </p>
      <input type="text" id="delete-confirm-input" placeholder='Type "DELETE" to confirm'
        style="width:100%;background:var(--bg);border:1px solid var(--border2);border-radius:8px;padding:10px 12px;color:var(--text);font-family:'Syne',sans-serif;font-size:0.9rem;outline:none;box-sizing:border-box;margin-bottom:12px;text-align:center;text-transform:uppercase;"/>
      <div style="display:flex;gap:10px;">
        <button onclick="document.getElementById('deleteModal').remove();document.body.style.overflow=''"
          style="flex:1;padding:11px;background:var(--surface);border:1px solid var(--border);border-radius:9px;color:var(--text2);font-family:'Syne',sans-serif;font-weight:600;cursor:pointer;">
          Cancel
        </button>
        <button id="delete-confirm-btn" disabled
          style="flex:1;padding:11px;background:rgba(255,60,60,0.12);border:1px solid rgba(255,60,60,0.3);border-radius:9px;color:#ff6060;font-family:'Syne',sans-serif;font-weight:700;cursor:not-allowed;opacity:0.45;transition:all 0.2s;"
          onclick="doDeleteAccount()">
          Delete Forever
        </button>
      </div>
    </div>`;
  document.body.appendChild(m);
  document.body.style.overflow = 'hidden';
  m.addEventListener('click', e => { if(e.target===m){m.remove();document.body.style.overflow='';} });

  document.getElementById('delete-confirm-input').addEventListener('input', function() {
    const btn = document.getElementById('delete-confirm-btn');
    const ok = this.value.trim().toUpperCase() === 'DELETE';
    btn.disabled = !ok;
    btn.style.opacity = ok ? '1' : '0.45';
    btn.style.cursor  = ok ? 'pointer' : 'not-allowed';
  });
}

async function doDeleteAccount() {
  const btn = document.getElementById('delete-confirm-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Deleting...'; }
  try {
    await Auth.deleteAccount();
  } catch(err) {
    document.getElementById('deleteModal')?.remove();
    document.body.style.overflow = '';
    alert('Error: ' + err.message);
  }
}

// ---- Spin animation ----
const style = document.createElement('style');
style.textContent = `.spin-inline { display:inline-block; animation: spin 1s linear infinite; } @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`;
document.head.appendChild(style);
