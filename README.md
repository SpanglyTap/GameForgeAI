# GameForge AI 🎮⚒️

**The AI-Powered Roblox Game Studio** — Build, launch, and monetize Roblox games 10× faster with AI.

## 🚀 Features

- **AI Game Idea Generator** — Full game concepts with gameplay loop, progression & monetization
- **Roblox Script Generator** — Working LuaU scripts for any system
- **Thumbnail & Icon Generator** — High-CTR discovery-page optimized visuals
- **Monetization Planner** — Gamepass, dev products & cosmetic strategies
- **Update & Event Generator** — Keep games alive with seasonal content
- **Advertising Strategy Generator** — TikTok, YouTube, Discord & Roblox Ads
- **AI Game Analyzer** — Paste your game link for a full audit

## 📁 Project Structure

```
gameforgeai/
├── index.html          # Main landing page
├── css/
│   ├── style.css       # Main stylesheet
│   └── mobile.css      # Mobile enhancements
├── js/
│   └── main.js         # All interactivity
└── images/
    └── favicon.svg     # Site favicon
```

## 🛠 Setup

This is a **pure static website** — no build tools, no npm, no dependencies.

### Run locally
```bash
# Option 1: Python (built-in)
python3 -m http.server 3000

# Option 2: Node.js
npx serve .

# Option 3: Just open index.html in your browser
```

### Deploy to GitHub Pages
1. Push this folder to a GitHub repository
2. Go to **Settings → Pages**
3. Set source to **Deploy from a branch → main → / (root)**
4. Your site will be live at `https://yourusername.github.io/repo-name/`

### Deploy to Netlify (recommended)
1. Drag and drop the `gameforgeai/` folder to [netlify.com/drop](https://app.netlify.com/drop)
2. Instant deployment with a free `.netlify.app` URL

### Deploy to Vercel
```bash
npx vercel --yes
```

## 💳 Adding Payments

The pricing section is ready. To add real payments:

1. Sign up at [Stripe.com](https://stripe.com)
2. Create products matching the 4 plans ($12, $29, $79/month)
3. Replace the `data-modal="signup"` buttons with Stripe Checkout links
4. Or integrate [Stripe.js](https://stripe.com/docs/js) for inline checkout

Example Stripe button replacement:
```html
<!-- Replace this: -->
<button class="btn-plan btn-plan-primary" data-modal="signup">Start Creator Plan</button>

<!-- With this: -->
<a href="https://buy.stripe.com/YOUR_LINK" class="btn-plan btn-plan-primary">Start Creator Plan</a>
```

## 🎨 Customization

All colors are CSS variables in `css/style.css`:
```css
:root {
  --accent: #ff5c35;    /* Primary orange-red */
  --accent2: #ff8c14;   /* Secondary orange */
  --blue: #4f8fff;      /* Accent blue */
  --purple: #9b5fff;    /* Accent purple */
}
```

## 📊 Pricing Plans

| Plan | Monthly | Yearly |
|------|---------|--------|
| Free | $0 | $0 |
| Creator | $12/mo | $9/mo |
| Studio | $29/mo | $22/mo |
| Pro Studio | $79/mo | $59/mo |

## ⚙️ Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Custom properties, Grid, Flexbox, animations
- **Vanilla JS** — No frameworks, no dependencies
- **Google Fonts** — Syne + Space Mono
- **Zero build tools** — Works as-is, everywhere

---

© 2025 GameForge AI. Not affiliated with Roblox Corporation.
