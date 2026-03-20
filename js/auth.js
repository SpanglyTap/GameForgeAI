// ============================================================
//  GAMEFORGE AI — AUTH MODULE
//  Handles Firebase Auth, user profiles, plan management
// ============================================================

const Auth = (() => {

  let firebaseApp = null;
  let db = null;
  let auth = null;
  let currentUser = null;
  let currentProfile = null;

  // ---- Plan limits ----
  const PLAN_LIMITS = {
    free:    { dailyGens: 5,   scripts: 5,   images: 3,   analyzer: false, events: false, marketing: true,  team: false },
    creator: { dailyGens: 999, scripts: 100,  images: 20,  analyzer: false, events: false, marketing: true,  team: false },
    studio:  { dailyGens: 999, scripts: 999,  images: 100, analyzer: true,  events: true,  marketing: true,  team: true  },
    pro:     { dailyGens: 999, scripts: 999,  images: 999, analyzer: true,  events: true,  marketing: true,  team: true  }
  };

  const PLAN_NAMES = { free: 'Free', creator: 'Creator', studio: 'Studio', pro: 'Pro Studio' };

  // ---- Initialize Firebase ----
  async function init() {
    try {
      firebaseApp = firebase.initializeApp(CONFIG.firebase);
      auth = firebase.auth();
      db   = firebase.firestore();

      auth.onAuthStateChanged(async (user) => {
        if (user) {
          currentUser = user;
          currentProfile = await loadProfile(user.uid);
          document.dispatchEvent(new CustomEvent('authStateChanged', { detail: { user, profile: currentProfile } }));
        } else {
          currentUser = null;
          currentProfile = null;
          document.dispatchEvent(new CustomEvent('authStateChanged', { detail: { user: null } }));
        }
      });

      await seedTesterAccount();
      
    } catch (err) {
      console.warn('Firebase not configured yet. Using demo mode.', err.message);
      initDemoMode();
    }
  }

  // ---- Demo mode (no Firebase keys) ----
  function initDemoMode() {
    const stored = localStorage.getItem('gf_demo_user');
    if (stored) {
      currentProfile = JSON.parse(stored);
      currentUser = { uid: currentProfile.uid, email: currentProfile.email };
      document.dispatchEvent(new CustomEvent('authStateChanged', { detail: { user: currentUser, profile: currentProfile } }));
    }
  }

  // ---- Seed tester account (Firebase only) ----
  async function seedTesterAccount() {
    if (!db) return;
    try {
      const ref = db.collection('usernames').doc('tester123');
      const snap = await ref.get();
      if (!snap.exists) {
        // Create via Firebase Auth REST (can't create from client without logging in)
        // Instead we store it so first login attempt triggers creation
        await ref.set({ reserved: true, plan: 'pro' });
      }
    } catch(e) {}
  }

  // ---- Load user profile from Firestore ----
  async function loadProfile(uid) {
    if (!db) return null;
    try {
      const snap = await db.collection('users').doc(uid).get();
      if (snap.exists) return snap.data();
      return null;
    } catch(e) { return null; }
  }

  // ---- Sign Up ----
  async function signUp(email, username, password) {
    username = username.trim().toLowerCase();
    email    = email.trim().toLowerCase();

    // Validate username format
    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      throw new Error('Username must be 3–20 characters: letters, numbers, or underscores only.');
    }

    // Block reserved/preset usernames
    const reserved = ['tester123', 'julian', 'admin', 'gameforge', 'support', 'moderator'];
    if (reserved.includes(username)) {
      throw new Error('That username is reserved. Please choose another.');
    }

    if (!db) {
      return demoSignUp(email, username, password);
    }

    // Check username is not already taken
    const usernameDoc = await db.collection('usernames').doc(username).get();
    if (usernameDoc.exists) {
      throw new Error('Username already taken. Please choose a different one.');
    }

    // Firebase Auth will automatically reject duplicate emails with a clear error
    let cred;
    try {
      cred = await auth.createUserWithEmailAndPassword(email, password);
    } catch(firebaseErr) {
      if (firebaseErr.code === 'auth/email-already-in-use') {
        throw new Error('An account with that email already exists. Try signing in instead.');
      }
      if (firebaseErr.code === 'auth/weak-password') {
        throw new Error('Password must be at least 6 characters.');
      }
      if (firebaseErr.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      }
      throw new Error(firebaseErr.message || 'Sign up failed. Please try again.');
    }
    const uid = cred.user.uid;

    // Save profile to Firestore
    const profile = {
      uid,
      email,
      username,
      displayName: username,
      plan: 'free',
      stripeCustomerId: null,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      usageToday: { date: todayStr(), count: 0 },
      totalGenerations: 0
    };

    await db.collection('users').doc(uid).set(profile);
    await db.collection('usernames').doc(username).set({ uid, email });

    currentProfile = profile;
    return profile;
  }

  // ---- Demo sign up ----
  function demoSignUp(email, username, password) {
    // Check tester account
    if (username === 'tester123' && password === 'testing') {
      return demoLogin(username, password);
    }
    const uid = 'demo_' + Math.random().toString(36).slice(2);
    const profile = { uid, email, username, displayName: username, plan: 'free', usageToday: { date: todayStr(), count: 0 }, totalGenerations: 0 };
    localStorage.setItem('gf_demo_user', JSON.stringify(profile));
    currentUser = { uid, email };
    currentProfile = profile;
    document.dispatchEvent(new CustomEvent('authStateChanged', { detail: { user: currentUser, profile } }));
    return profile;
  }

  // ---- Sign In ----
  async function signIn(emailOrUsername, password) {
    if (!db) return demoLogin(emailOrUsername, password);

    let email = emailOrUsername;

    // If not an email, look up by username
    if (!emailOrUsername.includes('@')) {
      const username = emailOrUsername.trim().toLowerCase();

      // Special preset accounts
      if (username === 'tester123' && password === 'testing') {
        return signInTester('tester123');
      }
      if (username === 'julian' && password === 'SUBTOTHEBLUI123?a') {
        return signInTester('julian');
      }

      const snap = await db.collection('usernames').doc(username).get();
      if (!snap.exists) throw new Error('Username not found.');
      email = snap.data().email;
    }

    const cred = await auth.signInWithEmailAndPassword(email, password);
    currentProfile = await loadProfile(cred.user.uid);
    return currentProfile;
  }

  // ---- Preset accounts (tester123 + julian) ----
  const PRESET_ACCOUNTS = {
    'tester123': { email: 'tester123@gameforgeai.com', password: 'testing',             plan: 'pro' },
    'julian':    { email: 'julian@gameforgeai.com',    password: 'SUBTOTHEBLUI123?a',   plan: 'pro' }
  };

  async function signInTester(username) {
    const account = PRESET_ACCOUNTS[username];
    if (!account) throw new Error('Preset account not found.');

    try {
      const cred = await auth.signInWithEmailAndPassword(account.email, account.password);
      currentProfile = await loadProfile(cred.user.uid);
      if (!currentProfile) {
        currentProfile = {
          uid: cred.user.uid,
          email: account.email,
          username: username,
          displayName: username,
          plan: account.plan,
          createdAt: new Date().toISOString(),
          usageToday: { date: todayStr(), count: 0 },
          totalGenerations: 0
        };
        await db.collection('users').doc(cred.user.uid).set(currentProfile);
        await db.collection('usernames').doc(username).set({ uid: cred.user.uid, email: account.email });
      }
      return currentProfile;
    } catch(e) {
      // Account doesn't exist yet — create it
      try {
        const cred = await auth.createUserWithEmailAndPassword(account.email, account.password);
        currentProfile = {
          uid: cred.user.uid,
          email: account.email,
          username: username,
          displayName: username,
          plan: account.plan,
          createdAt: new Date().toISOString(),
          usageToday: { date: todayStr(), count: 0 },
          totalGenerations: 0
        };
        await db.collection('users').doc(cred.user.uid).set(currentProfile);
        await db.collection('usernames').doc(username).set({ uid: cred.user.uid, email: account.email });
        return currentProfile;
      } catch(e2) {
        throw new Error('Could not sign in: ' + e2.message);
      }
    }
  }

  // ---- Demo login ----
  function demoLogin(usernameOrEmail, password) {
    const demoAccounts = {
      'tester123': { uid: 'demo_tester',  email: 'tester123@gameforgeai.com', password: 'testing',           plan: 'pro' },
      'julian':    { uid: 'demo_julian',  email: 'julian@gameforgeai.com',    password: 'SUBTOTHEBLUI123?a', plan: 'pro' }
    };
    const matchedDemo = Object.entries(demoAccounts).find(([uname, acc]) =>
      (usernameOrEmail === uname || usernameOrEmail === acc.email) && password === acc.password
    );
    if (matchedDemo) {
      const [uname, acc] = matchedDemo;
      const profile = {
        uid: acc.uid,
        email: acc.email,
        username: uname,
        displayName: uname,
        plan: acc.plan,
        usageToday: { date: todayStr(), count: 0 },
        totalGenerations: 0
      };
      localStorage.setItem('gf_demo_user', JSON.stringify(profile));
      currentUser = { uid: acc.uid, email: acc.email };
      currentProfile = profile;
      document.dispatchEvent(new CustomEvent('authStateChanged', { detail: { user: currentUser, profile } }));
      return profile;
    }
    // Generic demo login with stored data
    const stored = localStorage.getItem('gf_demo_user');
    if (stored) {
      const profile = JSON.parse(stored);
      currentUser = { uid: profile.uid, email: profile.email };
      currentProfile = profile;
      document.dispatchEvent(new CustomEvent('authStateChanged', { detail: { user: currentUser, profile } }));
      return profile;
    }
    throw new Error('Account not found. Please sign up first.');
  }

  // ---- Sign Out ----
  async function signOut() {
    if (auth) await auth.signOut();
    localStorage.removeItem('gf_demo_user');
    currentUser = null;
    currentProfile = null;
    window.location.href = 'index.html';
  }

  // ---- Check usage limit ----
  async function checkLimit(type) {
    if (!currentProfile) return { allowed: false, reason: 'Please sign in.' };
    const plan = currentProfile.plan || 'free';
    const limits = PLAN_LIMITS[plan];

    // Reset daily count if it's a new day
    const usage = currentProfile.usageToday || { date: '', count: 0 };
    if (usage.date !== todayStr()) {
      usage.date = todayStr();
      usage.count = 0;
    }

    // --- Tool-specific plan gates ---
    if (type === 'image' && limits.images === 0) {
      return { allowed: false, reason: 'Image generation requires Creator plan or higher.', upgrade: true };
    }
    if (type === 'analyzer' && !limits.analyzer) {
      return { allowed: false, reason: 'Game Analyzer requires Studio plan or higher.', upgrade: true };
    }
    if (type === 'events' && !limits.events) {
      return { allowed: false, reason: 'Events & Updates requires Studio plan or higher.', upgrade: true };
    }
    if (type === 'marketing' && !limits.marketing) {
      return { allowed: false, reason: 'Marketing requires Creator plan or higher.', upgrade: true };
    }

    // --- Daily generation cap ---
    if (limits.dailyGens < 999 && usage.count >= limits.dailyGens) {
      return { allowed: false, reason: `Daily limit reached (${limits.dailyGens} generations). Upgrade for more.`, upgrade: true };
    }

    return { allowed: true };
  }

  // ---- Increment usage ----
  async function incrementUsage() {
    if (!currentProfile) return;
    const usage = currentProfile.usageToday || { date: '', count: 0 };
    if (usage.date !== todayStr()) { usage.date = todayStr(); usage.count = 0; }
    usage.count++;
    currentProfile.usageToday = usage;
    currentProfile.totalGenerations = (currentProfile.totalGenerations || 0) + 1;

    if (db && currentUser) {
      await db.collection('users').doc(currentUser.uid).update({
        usageToday: usage,
        totalGenerations: firebase.firestore.FieldValue.increment(1)
      }).catch(()=>{});
    } else {
      localStorage.setItem('gf_demo_user', JSON.stringify(currentProfile));
    }
  }

  // ---- Update plan (called after Stripe success) ----
  async function updatePlan(plan) {
    if (!currentProfile) return;
    currentProfile.plan = plan;
    if (db && currentUser) {
      await db.collection('users').doc(currentUser.uid).update({ plan });
    } else {
      localStorage.setItem('gf_demo_user', JSON.stringify(currentProfile));
    }
  }

  // ---- Helpers ----
  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function getProfile()     { return currentProfile; }
  function getUser()        { return currentUser; }
  function isLoggedIn()     { return !!currentUser; }
  function getPlan()        { return currentProfile?.plan || 'free'; }
  function getPlanName()    { return PLAN_NAMES[getPlan()] || 'Free'; }
  function getPlanLimits()  { return PLAN_LIMITS[getPlan()]; }
  function getPlanAllLimits() { return PLAN_LIMITS; }

  function _getDb() { return db; }

  // ---- Password Reset ----
  async function resetPassword(email) {
    if (!auth) throw new Error('Service not available.');
    try {
      await auth.sendPasswordResetEmail(email.trim().toLowerCase());
    } catch(e) {
      if (e.code === 'auth/user-not-found') throw new Error('No account found with that email address.');
      if (e.code === 'auth/invalid-email')  throw new Error('Please enter a valid email address.');
      throw new Error(e.message || 'Failed to send reset email.');
    }
  }

  // ---- Delete Account ----
  async function deleteAccount() {
    if (!auth || !currentUser) throw new Error('Not signed in.');
    const uid = currentUser.uid;
    try {
      // Delete Firestore data first
      if (db) {
        const profile = currentProfile;
        await db.collection('users').doc(uid).delete().catch(() => {});
        if (profile?.username) {
          await db.collection('usernames').doc(profile.username).delete().catch(() => {});
        }
      }
      // Delete Firebase Auth account
      await auth.currentUser.delete();
      localStorage.removeItem('gf_demo_user');
      localStorage.removeItem('gf_used_codes');
      localStorage.removeItem('gf_bonus_gens');
      localStorage.removeItem('gf_plan_expiry');
      currentUser    = null;
      currentProfile = null;
      window.location.href = 'index.html';
    } catch(e) {
      if (e.code === 'auth/requires-recent-login') {
        throw new Error('For security, please sign out and sign back in before deleting your account.');
      }
      throw new Error(e.message || 'Failed to delete account.');
    }
  }

  return { init, signUp, signIn, signOut, resetPassword, deleteAccount, checkLimit, incrementUsage, updatePlan, getProfile, getUser, isLoggedIn, getPlan, getPlanName, getPlanLimits, getPlanAllLimits, PLAN_NAMES, _getDb };
})();
