# GameForge AI — Setup Guide 🚀

Get fully operational in ~30 minutes. Follow these steps in order.

---

## Step 1 — Firebase (User Accounts) · ~5 min

Firebase stores user accounts and profiles for free.

1. Go to **[firebase.google.com](https://firebase.google.com)** → click **Get Started**
2. Sign in with Google → click **Add project**
3. Name it `gameforgeai` → disable Google Analytics (optional) → **Create project**
4. In the left sidebar: **Build → Authentication → Get started**
5. Click **Email/Password** → Enable it → Save
6. In the left sidebar: **Build → Firestore Database → Create database**
   - Choose **Start in production mode** → pick a region near you → Enable
7. Go to **Project Settings** (gear icon top-left) → scroll to **Your apps** → click `</>` (web)
8. Name it `gameforgeai-web` → click **Register app**
9. Copy the `firebaseConfig` object — it looks like this:

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "gameforgeai-xxxxx.firebaseapp.com",
  projectId: "gameforgeai-xxxxx",
  storageBucket: "gameforgeai-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123:web:abc123"
};
```

10. Open `js/config.js` and paste these values into the `firebase:` section.

### Firestore Security Rules
Go to **Firestore → Rules** and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /usernames/{username} {
      allow read: if true;
      allow create: if request.auth != null;
    }
  }
}
```

---

## Step 2 — Stripe (Payments) · ~10 min

1. Go to **[stripe.com](https://stripe.com)** → Create account
2. Complete your business profile (you can use your personal details as a sole trader/individual)
3. Add your Swedish bank account in **Settings → Bank accounts** to receive payouts in SEK

### Get your API key
4. Go to **Developers → API keys** → copy your **Publishable key** (starts with `pk_live_` or `pk_test_`)
5. Paste it in `js/config.js` under `stripe.publishableKey`

### Create products
6. Go to **Products → Add product** — create 3 products:

| Product | Monthly Price | Yearly Price |
|---------|--------------|-------------|
| Creator Plan | $12 USD/month | $9 USD/month |
| Studio Plan | $29 USD/month | $22 USD/month |
| Pro Studio Plan | $79 USD/month | $59 USD/month |

7. After creating each price, copy the **Price ID** (starts with `price_...`)
8. Paste them into `js/config.js` under `stripe.prices`

### Create Payment Links (easiest approach)
9. For each price, go to **Payment Links → Create link** → select the price → Create
10. Copy each link and add to `js/config.js`:

```js
stripe: {
  publishableKey: "pk_live_...",
  prices: {
    creator_monthly: "price_...",
    // etc
  },
  paymentLinks: {
    creator_monthly: "https://buy.stripe.com/...",
    creator_yearly:  "https://buy.stripe.com/...",
    studio_monthly:  "https://buy.stripe.com/...",
    studio_yearly:   "https://buy.stripe.com/...",
    pro_monthly:     "https://buy.stripe.com/...",
    pro_yearly:      "https://buy.stripe.com/...",
  }
}
```

### Webhook (to auto-update user plans after payment)
11. Go to **Developers → Webhooks → Add endpoint**
12. Endpoint URL: `https://yourdomain.com/api/webhook` *(requires a backend — see Advanced section)*
13. For now, you can manually upgrade users in Firestore after payment, or use the plan URL param approach (see dashboard.html)

---

## Step 3 — Anthropic API Key (Claude AI text) · ~5 min

1. Go to **[console.anthropic.com](https://console.anthropic.com)**
2. Create account → **API Keys → Create key**
3. Copy the key (starts with `sk-ant-...`)
4. Paste into `js/config.js` under `anthropic.apiKey`

> ⚠️ **Security note:** API keys in frontend code are visible to anyone who views source.
> For production, set up a simple backend proxy (see Advanced section below).
> For getting started and testing, the frontend approach is fine.

---

## Step 4 — OpenAI API Key (DALL-E images) · ~5 min

1. Go to **[platform.openai.com](https://platform.openai.com)**
2. Create account → **API Keys → Create new secret key**
3. Add a small credit (DALL-E 3 costs ~$0.04 per image)
4. Copy the key (starts with `sk-...`)
5. Paste into `js/config.js` under `openai.apiKey`

---

## Step 5 — Deploy to GitHub Pages · ~5 min

```bash
# 1. Create a new repo on github.com, then:
git init
git add .
git commit -m "Initial GameForge AI deploy"
git remote add origin https://github.com/YOUR_USERNAME/gameforgeai.git
git push -u origin main

# 2. Go to repo Settings → Pages
# 3. Source: Deploy from branch → main → / (root)
# 4. Your site: https://YOUR_USERNAME.github.io/gameforgeai/
```

Or drag-drop the folder to **[netlify.com/drop](https://app.netlify.com/drop)** for instant hosting.

---

## Tester Account

The tester account (`tester123` / `testing`) is automatically created in Firebase on first login attempt. It always has **Pro Studio** access so you can test all features.

---

## Advanced: Backend Proxy for API Keys (Recommended for Production)

To keep API keys secure, set up a simple proxy using **Vercel Edge Functions** (free):

1. Create `api/generate.js`:
```js
export default async function handler(req, res) {
  const { prompt, type } = req.body;
  // Call Anthropic/OpenAI with server-side key
  // process.env.ANTHROPIC_API_KEY (set in Vercel dashboard)
}
```

2. Add env vars in Vercel dashboard: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`
3. Update `js/ai.js` to call `/api/generate` instead of the APIs directly

---

## Revenue Estimate

| Users | Paid (5%) | Avg Plan | Monthly Revenue |
|-------|-----------|----------|----------------|
| 1,000 | 50 | $12 | $600 |
| 5,000 | 250 | $18 | $4,500 |
| 20,000 | 1,000 | $20 | $20,000 |

Stripe takes 2.9% + $0.30 per transaction. Firebase free tier handles up to 50k auth users and 1GB Firestore.

---

## Support

Questions? Contact: [your email here]
