// ============================================================
//  GAMEFORGE AI — PAYMENTS MODULE
//  PayPal checkout + gift subscriptions via email
// ============================================================

const Payments = (() => {

  const PLAN_ORDER = ['free', 'creator', 'studio', 'pro'];

  const PLANS = {
    creator: { name: 'Creator Plan',    monthly: 12, yearly: 9  },
    studio:  { name: 'Studio Plan',     monthly: 29, yearly: 22 },
    pro:     { name: 'Pro Studio Plan', monthly: 79, yearly: 59 }
  };

  const PAYPAL_EMAIL = CONFIG.paypal.email;

  function init() {}

  // ---- Called from pricing page / upgrade buttons ----
  function checkout(planKey, isYearly) {
    const profile = Auth.getProfile();
    if (!profile) { window.location.href = 'index.html'; return; }

    const plan = PLANS[planKey];
    if (!plan) return;

    // Block downgrade — can't buy a worse plan than current
    const currentIdx = PLAN_ORDER.indexOf(Auth.getPlan());
    const newIdx     = PLAN_ORDER.indexOf(planKey);
    if (newIdx <= currentIdx) {
      showAlreadyOnPlanModal(Auth.getPlanName());
      return;
    }

    const amount = isYearly ? plan.yearly : plan.monthly;
    showCheckoutModal(plan.name, planKey, amount, isYearly ? 'yearly' : 'monthly', profile);
  }

  // ---- Already on this plan (or better) modal ----
  function showAlreadyOnPlanModal(currentPlanName) {
    _removeModal('paypalModal');
    const m = _createModal('paypalModal');
    m.innerHTML = `
      <div class="modal" style="max-width:380px;text-align:center;">
        <button class="modal-close" data-close>✕</button>
        <div style="font-size:48px;margin-bottom:12px;">✅</div>
        <h2 style="font-size:1.3rem;font-weight:800;margin-bottom:8px;">You're already on ${currentPlanName}!</h2>
        <p style="color:var(--text2);font-size:0.9rem;margin-bottom:20px;">
          You can't downgrade to a lower plan. You already have access to everything included in that tier.
        </p>
        <button class="gen-btn" data-close style="max-width:200px;margin:0 auto;">Got it</button>
      </div>`;
    _attachModal(m);
  }

  // ---- Main checkout modal ----
  function showCheckoutModal(planName, planKey, amount, period, profile) {
    _removeModal('paypalModal');

    const paypalUrl =
      `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick` +
      `&business=${encodeURIComponent(PAYPAL_EMAIL)}` +
      `&item_name=${encodeURIComponent('GameForgeAI ' + planName + ' — ' + (profile.username || profile.email))}` +
      `&amount=${amount}&currency_code=USD&no_shipping=1`;

    const m = _createModal('paypalModal');
    m.innerHTML = `
      <div class="modal" style="max-width:460px;">
        <button class="modal-close" data-close>✕</button>

        <div style="text-align:center;margin-bottom:22px;">
          <div style="font-size:40px;margin-bottom:8px;">💳</div>
          <h2 style="font-size:1.35rem;font-weight:800;letter-spacing:-0.02em;margin-bottom:4px;">Upgrade to ${planName}</h2>
          <p style="color:var(--text2);font-size:0.85rem;">Manual payment · Activates within minutes</p>
        </div>

        <!-- Order summary -->
        <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:16px;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="color:var(--text2);font-size:0.88rem;">${planName}</span>
            <span style="font-weight:800;">$${amount}<span style="font-size:0.72rem;font-weight:400;color:var(--text3);">/${period}</span></span>
          </div>
          <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border);">
            <span style="color:var(--text3);font-size:0.78rem;">Account</span>
            <span style="color:var(--text2);font-size:0.8rem;">${profile.email}</span>
          </div>
        </div>

        <!-- Gift toggle -->
        <div style="margin-bottom:16px;">
          <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:0.88rem;color:var(--text2);">
            <input type="checkbox" id="gift-toggle" style="width:16px;height:16px;accent-color:var(--accent);cursor:pointer;"/>
            🎁 This is a gift for someone else
          </label>
          <div id="gift-section" style="display:none;margin-top:12px;padding:14px;background:rgba(255,92,53,0.06);border:1px solid rgba(255,92,53,0.2);border-radius:10px;">
            <label style="display:block;font-size:0.72rem;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px;">Recipient's Email</label>
            <input type="email" id="gift-email" placeholder="friend@example.com"
              style="width:100%;background:var(--bg);border:1px solid var(--border2);border-radius:8px;padding:9px 12px;color:var(--text);font-size:0.88rem;outline:none;box-sizing:border-box;font-family:'Syne',sans-serif;"/>
            <div style="font-size:0.72rem;color:var(--text3);margin-top:5px;">A gift code will be sent to this email after payment</div>
          </div>
        </div>

        <!-- Steps -->
        <div style="background:rgba(255,180,0,0.06);border:1px solid rgba(255,180,0,0.18);border-radius:10px;padding:13px;margin-bottom:16px;font-size:0.82rem;color:var(--text2);line-height:1.75;">
          <strong style="color:#f5a623;">How it works:</strong><br>
          1. Click <strong>Pay with PayPal</strong> or <strong>Pay by Card</strong><br>
          2. Complete the $${amount} payment<br>
          3. Return here and enter your <strong>Transaction ID</strong>
        </div>

        <!-- PayPal button -->
        <a id="paypal-pay-link" href="${paypalUrl}" target="_blank" rel="noopener"
           style="display:block;text-align:center;padding:13px;background:#0070ba;color:white;border-radius:10px;font-weight:700;font-size:0.92rem;text-decoration:none;margin-bottom:9px;transition:opacity 0.2s;"
           onmouseover="this.style.opacity='.88'" onmouseout="this.style.opacity='1'">
          🔵 Pay $${amount} with PayPal
        </a>

        <!-- Card button (PayPal guest checkout) -->
        <a href="${paypalUrl}&landing_page=Guest" target="_blank" rel="noopener"
           style="display:block;text-align:center;padding:11px;background:var(--surface);border:1px solid var(--border2);color:var(--text2);border-radius:10px;font-size:0.85rem;text-decoration:none;margin-bottom:16px;transition:all 0.2s;"
           onmouseover="this.style.borderColor='var(--accent)';this.style.color='var(--text)'"
           onmouseout="this.style.borderColor='var(--border2)';this.style.color='var(--text2)'">
          💳 Pay with Credit / Debit Card
        </a>

        <!-- Confirm section — hidden until pay link clicked -->
        <div id="paypal-confirm-section" style="display:none;border-top:1px solid var(--border);padding-top:16px;">
          <label style="display:block;font-size:0.72rem;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:7px;">
            PayPal Transaction ID
          </label>
          <input type="text" id="paypal-txn-input" placeholder="e.g. 3TU12345XY678901Z"
            style="width:100%;background:var(--bg);border:1px solid var(--border2);border-radius:8px;padding:10px 12px;color:var(--text);font-family:'Space Mono',monospace;font-size:0.85rem;outline:none;box-sizing:border-box;margin-bottom:6px;text-transform:uppercase;"/>
          <div style="font-size:0.7rem;color:var(--text3);margin-bottom:12px;">Found in your PayPal confirmation email under "Transaction ID"</div>
          <button id="paypal-confirm-btn" disabled
            style="width:100%;padding:12px;background:rgba(0,212,170,0.1);border:1px solid rgba(0,212,170,0.25);border-radius:10px;color:var(--teal);font-family:'Syne',sans-serif;font-weight:700;font-size:0.9rem;cursor:not-allowed;opacity:0.45;transition:all 0.2s;">
            ✅ Confirm & Activate Plan
          </button>
        </div>

        <p style="text-align:center;font-size:0.7rem;color:var(--text3);margin-top:14px;">
          Payments go to ${PAYPAL_EMAIL} · Contact support if you have issues
        </p>
      </div>`;

    _attachModal(m);

    // Gift toggle
    document.getElementById('gift-toggle').addEventListener('change', function() {
      document.getElementById('gift-section').style.display = this.checked ? 'block' : 'none';
    });

    // Show confirm section 3s after clicking pay
    const revealConfirm = () => {
      setTimeout(() => {
        const sec = document.getElementById('paypal-confirm-section');
        if (sec) sec.style.display = 'block';
      }, 3000);
    };
    document.getElementById('paypal-pay-link').addEventListener('click', revealConfirm);
    m.querySelectorAll('a[href*="landing_page"]').forEach(a => a.addEventListener('click', revealConfirm));

    // Enable confirm button when txn ID looks valid
    const txnInput  = document.getElementById('paypal-txn-input');
    const confirmBtn = document.getElementById('paypal-confirm-btn');
    txnInput.addEventListener('input', () => {
      txnInput.value = txnInput.value.toUpperCase();
      const valid = txnInput.value.trim().length >= 10;
      confirmBtn.disabled = !valid;
      confirmBtn.style.opacity = valid ? '1' : '0.45';
      confirmBtn.style.cursor  = valid ? 'pointer' : 'not-allowed';
    });

    confirmBtn.addEventListener('click', () => {
      const txnId    = txnInput.value.trim();
      const isGift   = document.getElementById('gift-toggle')?.checked;
      const giftEmail = document.getElementById('gift-email')?.value?.trim();
      if (isGift && giftEmail) {
        processGift(planKey, planName, amount, period, txnId, giftEmail);
      } else {
        activatePlan(planKey, txnId);
      }
    });
  }

  // ---- Activate plan for self ----
  async function activatePlan(planKey, txnId) {
    const btn = document.getElementById('paypal-confirm-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Activating...'; }

    try {
      await Auth.updatePlan(planKey);
      await _saveTxn(planKey, txnId);
      _removeModal('paypalModal');
      document.body.style.overflow = '';
      showSuccessModal(PLANS[planKey]?.name || planKey, null);
      setTimeout(() => window.location.reload(), 2800);
    } catch(err) {
      if (btn) { btn.disabled = false; btn.textContent = '✅ Confirm & Activate Plan'; }
      alert('Error activating plan: ' + err.message);
    }
  }

  // ---- Process gift subscription ----
  async function processGift(planKey, planName, amount, period, txnId, recipientEmail) {
    const btn = document.getElementById('paypal-confirm-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending gift...'; }

    try {
      // Generate a unique gift code
      const code = generateGiftCode(planKey);

      // Store gift code in Firestore so recipient can redeem it
      const db   = Auth._getDb?.();
      const user = Auth.getUser();
      const giftData = {
        code,
        planKey,
        planName,
        amount,
        period,
        txnId,
        fromUid:   user?.uid || 'unknown',
        fromEmail: Auth.getProfile()?.email || 'unknown',
        toEmail:   recipientEmail,
        createdAt: new Date().toISOString(),
        redeemed:  false
      };

      if (db) {
        await db.collection('gifts').doc(code).set(giftData);
      }

      // Also add to coupons so it can be redeemed in the redeem panel
      // We store it in localStorage as a dynamic coupon
      const dynamicCodes = JSON.parse(localStorage.getItem('gf_dynamic_codes') || '{}');
      dynamicCodes[code] = { type: 'plan_forever', plan: planKey, label: `${planName} — Gift from a friend! 🎁` };
      localStorage.setItem('gf_dynamic_codes', JSON.stringify(dynamicCodes));

      // Show gift success
      _removeModal('paypalModal');
      document.body.style.overflow = '';
      showSuccessModal(planName, { code, recipientEmail });
    } catch(err) {
      if (btn) { btn.disabled = false; btn.textContent = 'Sending gift...'; }
      alert('Error processing gift: ' + err.message);
    }
  }

  // ---- Generate a unique gift code ----
  function generateGiftCode(planKey) {
    const prefix = planKey.toUpperCase().slice(0, 3);
    const chars  = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const rand   = k => Array.from({ length: k }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `GIFT-${prefix}-${rand(4)}-${rand(4)}`;
  }

  // ---- Success modal (for self OR gift) ----
  function showSuccessModal(planName, gift) {
    _removeModal('successModal');
    const m = _createModal('successModal');

    if (gift) {
      // Gift success
      m.innerHTML = `
        <div class="modal" style="max-width:400px;text-align:center;">
          <div style="font-size:52px;margin-bottom:12px;">🎁</div>
          <h2 style="font-size:1.4rem;font-weight:800;margin-bottom:8px;">Gift Sent!</h2>
          <p style="color:var(--text2);font-size:0.9rem;margin-bottom:18px;">
            Share this code with <strong style="color:var(--accent2)">${gift.recipientEmail}</strong> — they can redeem it in the dashboard.
          </p>
          <div style="background:var(--bg);border:1px solid var(--border2);border-radius:12px;padding:16px;margin-bottom:18px;">
            <div style="font-size:0.7rem;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px;">Gift Code</div>
            <div style="font-family:'Space Mono',monospace;font-size:1.3rem;font-weight:700;color:var(--accent2);letter-spacing:0.08em;">${gift.code}</div>
          </div>
          <button class="gen-btn" onclick="navigator.clipboard.writeText('${gift.code}').then(()=>{this.textContent='✅ Copied!';setTimeout(()=>this.textContent='📋 Copy Code',2000)})">
            📋 Copy Code
          </button>
          <p style="font-size:0.75rem;color:var(--text3);margin-top:14px;">They enter this code in Dashboard → Redeem Code</p>
        </div>`;
    } else {
      // Self upgrade success
      m.innerHTML = `
        <div class="modal" style="max-width:360px;text-align:center;">
          <div style="font-size:52px;margin-bottom:14px;">🎉</div>
          <h2 style="font-size:1.4rem;font-weight:800;margin-bottom:8px;">Welcome to ${planName}!</h2>
          <p style="color:var(--text2);font-size:0.9rem;">All features are now unlocked. Let's build something great.</p>
          <div style="margin-top:18px;color:var(--text3);font-size:0.82rem;">Reloading dashboard...</div>
        </div>`;
    }
    _attachModal(m);
  }

  // ---- Save transaction to Firestore ----
  async function _saveTxn(planKey, txnId) {
    if (!txnId) return;
    const profile = Auth.getProfile();
    if (!profile) return;
    const db   = Auth._getDb?.();
    const user = Auth.getUser();
    if (db && user) {
      await db.collection('users').doc(user.uid).update({
        lastTxnId: txnId, lastTxnPlan: planKey, lastTxnDate: new Date().toISOString()
      }).catch(() => {});
    }
  }

  async function handleSuccess() {
    const params = new URLSearchParams(window.location.search);
    const plan   = params.get('plan');
    if (plan && PLANS[plan]) {
      await Auth.updatePlan(plan);
      window.history.replaceState({}, '', window.location.pathname);
      return true;
    }
    return false;
  }

  // ---- Modal helpers ----
  function _createModal(id) {
    const m = document.createElement('div');
    m.id = id;
    m.className = 'modal-overlay open';
    return m;
  }
  function _removeModal(id) {
    document.getElementById(id)?.remove();
  }
  function _attachModal(m) {
    document.body.appendChild(m);
    document.body.style.overflow = 'hidden';
    m.addEventListener('click', e => { if (e.target === m) { m.remove(); document.body.style.overflow = ''; } });
    m.querySelectorAll('[data-close]').forEach(el => {
      el.addEventListener('click', () => { m.remove(); document.body.style.overflow = ''; });
    });
  }

  return { init, checkout, activatePlan, handleSuccess, generateGiftCode };
})();
