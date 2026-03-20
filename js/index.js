// ============================================================
//  GAMEFORGE AI — INDEX PAGE AUTH
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
  await Auth.init();
  Payments.init();
  setupAuthModal();
  setupPricingButtons();
  setupNavAuthState();
  setupPricingCoupon();
});

// If already logged in, update nav
document.addEventListener('authStateChanged', (e) => {
  const { user, profile } = e.detail;
  if (user && profile) {
    updateNavForLoggedIn(profile);
  }
});

// ---- Auth modal ----
function setupAuthModal() {
  const overlay = document.getElementById('authModal');
  if (!overlay) return;

  // Build login/signup forms
  overlay.querySelector('.modal').innerHTML = `
    <button class="modal-close" onclick="closeAuthModal()">✕</button>
    
    <!-- Sign Up Form -->
    <div id="signupForm">
      <h2 class="modal-title" style="font-size:1.6rem; font-weight:800; letter-spacing:-0.03em; margin-bottom:6px;">Create your account</h2>
      <p style="color:var(--text2); font-size:0.9rem; margin-bottom:24px;">Start building Roblox games with AI. Free forever.</p>
      
      <div class="form-group">
        <label class="form-label">Username</label>
        <input type="text" class="form-input" id="signup-username" placeholder="yourname (3–20 chars, letters/numbers/_)" autocomplete="username"/>
        <div style="font-size:0.75rem; color:var(--text3); margin-top:4px;">This will be your public display name.</div>
      </div>
      <div class="form-group">
        <label class="form-label">Email Address</label>
        <input type="email" class="form-input" id="signup-email" placeholder="you@example.com" autocomplete="email"/>
      </div>
      <div class="form-group">
        <label class="form-label">Password</label>
        <input type="password" class="form-input" id="signup-password" placeholder="At least 6 characters" autocomplete="new-password"/>
      </div>
      
      <div id="auth-error" style="display:none; background:rgba(255,60,60,0.1); border:1px solid rgba(255,60,60,0.25); border-radius:8px; padding:10px 14px; font-size:0.85rem; color:#ff7070; margin-bottom:12px;"></div>
      
      <button id="signup-submit" class="btn btn-primary" style="width:100%; padding:14px; font-size:1rem; border-radius:10px; justify-content:center; margin-top:4px;">
        ⚒️ Create Free Account
      </button>
      
      <p style="text-align:center; margin-top:16px; font-size:0.85rem; color:var(--text3);">
        Already have an account? <a href="#" style="color:var(--accent2);" onclick="showLoginForm(); return false;">Sign in</a>
      </p>
    </div>

    <!-- Login Form -->
    <div id="loginForm" style="display:none;">
      <h2 style="font-size:1.6rem; font-weight:800; letter-spacing:-0.03em; margin-bottom:6px;">Welcome back</h2>
      <p style="color:var(--text2); font-size:0.9rem; margin-bottom:24px;">Sign in to your GameForge AI account.</p>
      
      <div class="form-group">
        <label class="form-label">Username or Email</label>
        <input type="text" class="form-input" id="login-user" placeholder="username or email@example.com" autocomplete="username"/>
      </div>
      <div class="form-group">
        <label class="form-label">Password</label>
        <input type="password" class="form-input" id="login-password" placeholder="Your password" autocomplete="current-password"/>
      </div>
      
      <div id="login-error" style="display:none; background:rgba(255,60,60,0.1); border:1px solid rgba(255,60,60,0.25); border-radius:8px; padding:10px 14px; font-size:0.85rem; color:#ff7070; margin-bottom:12px;"></div>
      <div style="text-align:right;margin-bottom:8px;"><a href="#" id="forgot-password-link" style="font-size:0.8rem;color:var(--text3);text-decoration:underline;">Forgot password?</a></div>
      
      <button id="login-submit" class="btn btn-primary" style="width:100%; padding:14px; font-size:1rem; border-radius:10px; justify-content:center; margin-top:4px;">
        Sign In →
      </button>
      
      <p style="text-align:center; margin-top:16px; font-size:0.85rem; color:var(--text3);">
        Don't have an account? <a href="#" style="color:var(--accent2);" onclick="showSignupForm(); return false;">Sign up free</a>
      </p>
    </div>
  `;

  // Submit handlers
  document.getElementById('signup-submit').addEventListener('click', handleSignup);
  document.getElementById('login-submit').addEventListener('click', handleLogin);

  // Forgot password link
  const forgotLink = document.getElementById('forgot-password-link');
  if (forgotLink) {
    forgotLink.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-user').value.trim();
      if (!email || email.includes('@') === false) {
        showError(document.getElementById('login-error'), 'Enter your email address above first, then click Forgot Password.');
        return;
      }
      try {
        await Auth.resetPassword(email);
        const errEl = document.getElementById('login-error');
        errEl.style.display = 'block';
        errEl.style.background = 'rgba(0,212,170,0.08)';
        errEl.style.borderColor = 'rgba(0,212,170,0.25)';
        errEl.style.color = 'var(--teal)';
        errEl.textContent = '✅ Password reset email sent! Check your inbox.';
      } catch(err) {
        showError(document.getElementById('login-error'), err.message);
      }
    });
  }

  // Enter key
  document.getElementById('signup-password').addEventListener('keydown', e => { if (e.key === 'Enter') handleSignup(); });
  document.getElementById('login-password').addEventListener('keydown', e => { if (e.key === 'Enter') handleLogin(); });
}

async function handleSignup() {
  const username = document.getElementById('signup-username').value.trim();
  const email    = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;
  const errEl    = document.getElementById('auth-error');
  const btn      = document.getElementById('signup-submit');

  errEl.style.display = 'none';

  if (!username || !email || !password) {
    showError(errEl, 'Please fill in all fields.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Creating account...';

  try {
    await Auth.signUp(email, username, password);
    window.location.href = 'dashboard.html';
  } catch(err) {
    showError(errEl, err.message);
    btn.disabled = false;
    btn.innerHTML = '⚒️ Create Free Account';
  }
}

async function handleLogin() {
  const userVal  = document.getElementById('login-user').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');
  const btn      = document.getElementById('login-submit');

  errEl.style.display = 'none';

  if (!userVal || !password) {
    showError(errEl, 'Please fill in all fields.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Signing in...';

  try {
    await Auth.signIn(userVal, password);
    window.location.href = 'dashboard.html';
  } catch(err) {
    showError(errEl, err.message);
    btn.disabled = false;
    btn.textContent = 'Sign In →';
  }
}

function showError(el, msg) {
  el.textContent = msg;
  el.style.display = 'block';
}

function showLoginForm() {
  document.getElementById('signupForm').style.display = 'none';
  document.getElementById('loginForm').style.display = 'block';
}

function showSignupForm() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('signupForm').style.display = 'block';
}

// Global open/close
function openModal(type) {
  const overlay = document.getElementById('authModal');
  if (!overlay) return;
  if (type === 'login') { showLoginForm(); } else { showSignupForm(); }
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() { closeAuthModal(); }
function closeAuthModal() {
  document.getElementById('authModal')?.classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('authModal')?.addEventListener('click', e => {
  if (e.target.id === 'authModal') closeAuthModal();
});

// ---- Pricing buttons ----
function setupPricingButtons() {
  const PLAN_ORDER = ['free', 'creator', 'studio', 'pro'];
  const pricingMap = {
    'Start Creator Plan': 'creator',
    'Start Studio Plan':  'studio',
    'Start Pro Plan':     'pro',
  };

  function refreshButtons() {
    const userPlan    = Auth.isLoggedIn() ? Auth.getPlan() : null;
    const userPlanIdx = userPlan ? PLAN_ORDER.indexOf(userPlan) : -1;

    document.querySelectorAll('.btn-plan').forEach(btn => {
      const originalText = btn.dataset.originalText || btn.textContent.trim();
      btn.dataset.originalText = originalText;

      const planKey = pricingMap[originalText];

      // Free plan button
      if (originalText === 'Get Started Free') {
        if (userPlan) {
          btn.textContent = 'Go to Dashboard';
          btn.style.opacity = '';
          btn.style.cursor  = '';
        } else {
          btn.textContent = originalText;
        }
        return;
      }

      if (!planKey) return;
      const planIdx = PLAN_ORDER.indexOf(planKey);

      if (!userPlan) {
        btn.textContent = originalText;
        btn.style.opacity = '';
        btn.style.cursor  = '';
        btn.classList.remove('btn-current', 'btn-downgrade');
        return;
      }

      if (planIdx === userPlanIdx) {
        btn.textContent = '✅ Current Plan';
        btn.style.opacity = '0.55';
        btn.style.cursor  = 'default';
        btn.classList.add('btn-current');
      } else if (planIdx < userPlanIdx) {
        btn.textContent = '✗ Plan Included';
        btn.style.opacity = '0.45';
        btn.style.cursor  = 'default';
        btn.classList.add('btn-downgrade');
      } else {
        btn.textContent = originalText;
        btn.style.opacity = '';
        btn.style.cursor  = '';
        btn.classList.remove('btn-current', 'btn-downgrade');
      }
    });
  }

  document.querySelectorAll('.btn-plan').forEach(btn => {
    btn.addEventListener('click', () => {
      const originalText = btn.dataset.originalText || btn.textContent.trim();
      const planKey = pricingMap[originalText];

      // Free / dashboard button
      if (originalText === 'Get Started Free' || btn.textContent === 'Go to Dashboard') {
        if (Auth.isLoggedIn()) { window.location.href = 'dashboard.html'; }
        else { openModal('signup'); }
        return;
      }

      // Blocked states
      if (btn.classList.contains('btn-current') || btn.classList.contains('btn-downgrade')) return;

      if (!Auth.isLoggedIn()) { openModal('signup'); return; }
      if (!planKey) return;

      const isYearly = document.getElementById('pricingToggle')?.classList.contains('active') || false;
      Payments.checkout(planKey, isYearly);
    });
  });

  // Refresh button states when auth changes
  document.addEventListener('authStateChanged', refreshButtons);
  refreshButtons();
}

// ---- Nav auth state ----
function setupNavAuthState() {
  // Will be called when authStateChanged fires
}

function updateNavForLoggedIn(profile) {
  const cta = document.querySelector('.nav-cta');
  if (!cta) return;
  cta.innerHTML = `
    <a href="dashboard.html" class="btn btn-ghost">Dashboard</a>
    <a href="dashboard.html" class="btn btn-primary">⚒️ ${profile.displayName || profile.username}</a>
  `;
}


// ---- Coupon box on pricing page ----
function setupPricingCoupon() {
  const input  = document.getElementById('pricing-coupon-input');
  const btn    = document.getElementById('pricing-coupon-btn');
  const result = document.getElementById('pricing-coupon-result');
  if (!btn || !input) return;

  // Auto uppercase
  input.addEventListener('input', () => {
    const pos = input.selectionStart;
    input.value = input.value.toUpperCase();
    input.setSelectionRange(pos, pos);
  });

  input.addEventListener('keydown', e => { if (e.key === 'Enter') attemptRedeem(); });
  btn.addEventListener('click', attemptRedeem);

  async function attemptRedeem() {
    const code = input.value.trim();
    if (!code) { input.focus(); return; }

    // Must be logged in
    if (!Auth.isLoggedIn()) {
      openModal('signup');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Checking...';
    result.style.display = 'none';

    try {
      const coupon = await Coupons.redeem(code);
      result.className = 'coupon-success';
      result.innerHTML = `🎉 <strong>Code redeemed!</strong> ${coupon.label} — redirecting to dashboard...`;
      result.style.display = 'block';
      input.value = '';
      btn.textContent = '✅ Redeemed!';
      setTimeout(() => window.location.href = 'dashboard.html', 2000);
    } catch(err) {
      result.className = 'coupon-error';
      result.innerHTML = `❌ ${err.message}`;
      result.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Redeem';
    }
  }
}
