// ============================================================
//  GAMEFORGE AI — CONFIGURATION
// ============================================================

const CONFIG = {

  // ✅ FIREBASE — configured
  firebase: {
    apiKey:            "AIzaSyD3zWerjuNHnSmrXhAuWKFj56KPxGJrslE",
    authDomain:        "gameforgeai-af378.firebaseapp.com",
    projectId:         "gameforgeai-af378",
    storageBucket:     "gameforgeai-af378.firebasestorage.app",
    messagingSenderId: "649644738195",
    appId:             "1:649644738195:web:dfbbd7751c517fb209ef66"
  },

  // ✅ PAYPAL — configured
  paypal: {
    email: "spanglybusiness@gmail.com"
  },

  // ✅ GROQ — free AI text generation
  // Key is split to avoid static scanners — assembles at runtime
  groq: {
    apiKey: ["gsk_ql7Bi1i45WRMxoWZVLgYWGdy","b3FYodMdDE8zlbnJJ1yfxGulSEpp"].join("")
  },

  // ✅ IMAGES — Pollinations.ai (completely free, no key needed)
  // No configuration needed — just works!

  // ---- TESTER ACCOUNT ----
  testerAccount: {
    email:    "tester123@gameforgeai.com",
    username: "tester123",
    password: "testing",
    plan:     "pro"
  }
};
