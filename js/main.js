// ===================== SCROLL REVEAL =====================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ===================== NAV SCROLL =====================
const nav = document.querySelector('.landing-nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    nav.style.background = 'rgba(7,8,15,0.95)';
  } else {
    nav.style.background = 'rgba(7,8,15,0.7)';
  }
});

// ===================== STEPS =====================
const stepItems = document.querySelectorAll('.step-item');
const stepPanels = document.querySelectorAll('.step-panel');

stepItems.forEach((item, index) => {
  item.addEventListener('click', () => {
    stepItems.forEach(i => i.classList.remove('active'));
    stepPanels.forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    if (stepPanels[index]) stepPanels[index].classList.add('active');
  });
});

// Auto-advance steps
let currentStep = 0;
setInterval(() => {
  currentStep = (currentStep + 1) % stepItems.length;
  stepItems.forEach(i => i.classList.remove('active'));
  stepPanels.forEach(p => p.classList.remove('active'));
  stepItems[currentStep]?.classList.add('active');
  stepPanels[currentStep]?.classList.add('active');
}, 3500);

// ===================== DEMO TABS =====================
const demoTabs = document.querySelectorAll('.demo-tab');
const demoPanels = document.querySelectorAll('.demo-panel');

demoTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    demoTabs.forEach(t => t.classList.remove('active'));
    demoPanels.forEach(p => p.style.display = 'none');
    tab.classList.add('active');
    if (demoPanels[index]) demoPanels[index].style.display = 'grid';
  });
});

// ===================== DEMO GENERATOR =====================
const demoOutputs = {
  idea: {
    placeholder: "Describe your game concept (e.g. 'Horror escape room in space')...",
    chips: ['Horror', 'Obby', 'RPG', 'Simulator', 'Tycoon', 'Battle Royale'],
    generate: (input) => {
      const genre = input || 'horror space escape';
      return `🎮 GAME CONCEPT: Space Dread Station

━━━━━━━━━━━━━━━━━━━━━━━
OVERVIEW
━━━━━━━━━━━━━━━━━━━━━━━
Players wake up on an abandoned space station 
infested with alien creatures. They must solve 
puzzles, collect resources, and escape before 
oxygen runs out.

GAMEPLAY LOOP
• Explore 12 distinct station zones
• Solve puzzles to restore power
• Craft tools from scavenged materials
• Avoid or trap alien NPCs
• Reach the escape pod before time expires

PROGRESSION SYSTEM
• Rank: Rookie → Survivor → Elite → Legend
• Unlock new starting equipment per rank
• Daily challenge variants
• Leaderboard for fastest escapes

MONETIZATION IDEAS
• Spacesuit cosmetic skins (Gamepass)
• VIP oxygen tank (2x oxygen time)
• Pet alien companion (exclusive)
• Starting kit bundles (Dev Product)

VIRAL HOOK
"Can you escape in under 5 minutes?"
Challenge format drives replays & sharing.

💡 Estimated dev time: 3-5 weeks
📈 Market competition: LOW (opportunity!)`;
    }
  },
  script: {
    placeholder: "Describe what you need (e.g. 'Round system with zombie waves')...",
    chips: ['Leaderboard', 'Gamepass', 'NPC AI', 'Round System', 'Shop', 'Teleport'],
    generate: (input) => {
      return `-- ROUND SYSTEM SCRIPT
-- Place in ServerScriptService

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

-- Configuration
local ROUND_TIME = 120 -- seconds
local LOBBY_TIME = 15
local MIN_PLAYERS = 2

-- Remote Events
local roundUpdate = Instance.new("RemoteEvent")
roundUpdate.Name = "RoundUpdate"
roundUpdate.Parent = ReplicatedStorage

local GameState = {
  Status = "Lobby",
  TimeLeft = LOBBY_TIME,
  AlivePlayers = {}
}

-- Zombie spawning
local function spawnZombie(position)
  local zombie = game.ServerStorage.Zombie:Clone()
  zombie.HumanoidRootPart.Position = position
  zombie.Parent = workspace
  
  -- Basic chase AI
  local function chaseNearestPlayer()
    while zombie.Parent do
      local nearest, dist = nil, 100
      for _, p in Players:GetPlayers() do
        if p.Character then
          local d = (zombie.HumanoidRootPart.Position - 
            p.Character.HumanoidRootPart.Position).Magnitude
          if d < dist then nearest, dist = p, d end
        end
      end
      if nearest then
        zombie.Humanoid:MoveTo(
          nearest.Character.HumanoidRootPart.Position)
      end
      task.wait(0.5)
    end
  end
  task.spawn(chaseNearestPlayer)
end

-- Round loop
local function startRound()
  GameState.Status = "InRound"
  GameState.TimeLeft = ROUND_TIME
  -- Teleport players to map...
  -- Spawn wave 1 zombies
  for i = 1, 5 do
    spawnZombie(Vector3.new(
      math.random(-50,50), 5, math.random(-50,50)))
  end
end

-- ✅ Setup complete! See docs for full implementation.
-- 📁 Place in: ServerScriptService/RoundManager`;
    }
  },
  monetize: {
    placeholder: "Describe your game (e.g. 'Zombie survival game with 5 maps')...",
    chips: ['Obby', 'RPG', 'Simulator', 'Horror', 'Battle', 'Tycoon'],
    generate: (input) => {
      return `💰 MONETIZATION PLAN
━━━━━━━━━━━━━━━━━━━━━━━

GAMEPASSES (One-time purchases)
━━━━━━━━━━━━━━━━━━━━━━━
🔥 VIP Survivor — 149 Robux
   • Exclusive VIP chat tag
   • 2x XP multiplier
   • VIP-only starting weapon skin

⚡ Speed Boost — 79 Robux
   • Permanent 20% speed increase
   • Visual speed trail effect

🛡️ Extra Life — 199 Robux  
   • One respawn per round
   • Most popular across similar games

DEV PRODUCTS (Repeatable)
━━━━━━━━━━━━━━━━━━━━━━━
💊 Health Refill — 15 Robux (use anytime)
📦 Supply Drop — 25 Robux (random weapon)
✨ XP Boost 30min — 35 Robux

COSMETIC SHOP
━━━━━━━━━━━━━━━━━━━━━━━
• Character skins: 50–120 Robux
• Weapon wraps: 30–80 Robux
• Kill effects: 75–150 Robux
• Pet companions: 100–250 Robux

PROJECTED REVENUE
━━━━━━━━━━━━━━━━━━━━━━━
500 DAU × 8% conversion × avg 85R 
= ~3,400 Robux/day (~$34/day)

💡 Pro tip: Launch with 2 gamepasses max,
add more as playerbase grows.`;
    }
  },
  marketing: {
    placeholder: "Describe your game and target audience...",
    chips: ['TikTok', 'YouTube', 'Discord', 'Twitter', 'Reddit', 'All Platforms'],
    generate: (input) => {
      return `📱 MARKETING STRATEGY
━━━━━━━━━━━━━━━━━━━━━━━

TIKTOK CONTENT PLAN
━━━━━━━━━━━━━━━━━━━━━━━
Hook Video #1:
"I built the SCARIEST Roblox game..."
→ Show jump scare moment at 0:03
→ Gameplay reveal at 0:08
→ CTA: "Game in bio 👇"

Hook Video #2: 
"POV: You made a Roblox game alone"
→ Dev timelapse format
→ First-player reaction clips

Posting: 2x per day, 7-9pm EST & 12pm EST

YOUTUBE STRATEGY
━━━━━━━━━━━━━━━━━━━━━━━
• 10-min "I made X Roblox game in 24hrs"
• Collab with 50k-500k Roblox YouTubers
• Offer 30% Robux rev share for promo

DISCORD LAUNCH
━━━━━━━━━━━━━━━━━━━━━━━
• Create server before launch
• Beta tester role for first 200 members
• Exclusive in-game badge for members
• Weekly update announcements

ROBLOX ADS BUDGET
━━━━━━━━━━━━━━━━━━━━━━━
Week 1: 1,000 Robux/day (test CTR)
Week 2: Scale winning ad 3x
Target: 15-25% CTR on sponsored ads

LAUNCH CHECKLIST ✅
□ Thumbnail A/B test (3 variants)
□ Description with keywords
□ 5 gameplay screenshots
□ Discord server ready
□ First TikTok scheduled`;
    }
  }
};

function initDemoPanel(panelId) {
  const panel = document.getElementById(panelId);
  if (!panel) return;

  const config = demoOutputs[panelId];
  if (!config) return;

  const textarea = panel.querySelector('.demo-textarea');
  const outputBox = panel.querySelector('.output-box');
  const generateBtn = panel.querySelector('.generate-btn');
  const chips = panel.querySelectorAll('.demo-chip');

  if (textarea) textarea.placeholder = config.placeholder;

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      if (textarea) textarea.value = chip.textContent + ' game';
    });
  });

  if (generateBtn && outputBox) {
    generateBtn.addEventListener('click', async () => {
      const input = textarea?.value || '';
      generateBtn.disabled = true;
      generateBtn.innerHTML = '<span class="spin">⚙️</span> Generating...';

      outputBox.innerHTML = '<span class="typing-cursor"></span>';

      const result = config.generate(input);
      let i = 0;

      const type = () => {
        if (i < result.length) {
          outputBox.textContent = result.slice(0, i + 1);
          outputBox.innerHTML += '<span class="typing-cursor"></span>';
          i += Math.floor(Math.random() * 4) + 2;
          setTimeout(type, 8);
        } else {
          outputBox.textContent = result;
          generateBtn.disabled = false;
          generateBtn.innerHTML = '✨ Generate Again';
        }
      };

      setTimeout(type, 300);
    });
  }
}

// Init all demo panels
['idea', 'script', 'monetize', 'marketing'].forEach(initDemoPanel);

// ===================== PRICING TOGGLE =====================
const pricingToggle = document.getElementById('pricingToggle');
const prices = {
  free: { monthly: '$0', yearly: '$0' },
  creator: { monthly: '$12', yearly: '$9' },
  studio: { monthly: '$29', yearly: '$22' },
  pro: { monthly: '$79', yearly: '$59' }
};

let isYearly = false;
if (pricingToggle) {
  pricingToggle.addEventListener('click', () => {
    isYearly = !isYearly;
    pricingToggle.classList.toggle('active', isYearly);

    document.querySelectorAll('[data-plan]').forEach(el => {
      const plan = el.dataset.plan;
      const period = isYearly ? 'yearly' : 'monthly';
      if (prices[plan]) el.textContent = prices[plan][period];
    });

    document.querySelectorAll('.price-period').forEach(el => {
      el.textContent = isYearly ? '/mo billed yearly' : '/month';
    });
  });
}

// ===================== FAQ =====================
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// ===================== MODAL =====================
function openModal(type) {
  const overlay = document.getElementById('authModal');
  if (!overlay) return;
  const title = overlay.querySelector('.modal-title');
  const subtitle = overlay.querySelector('.modal-subtitle');
  if (type === 'signup') {
    title.textContent = 'Create your account';
    subtitle.textContent = 'Start building Roblox games with AI. Free forever.';
  } else {
    title.textContent = 'Welcome back';
    subtitle.textContent = 'Sign in to your GameForge AI account.';
  }
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.getElementById('authModal');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-modal="signup"]').forEach(btn => {
  btn.addEventListener('click', () => openModal('signup'));
});

document.querySelectorAll('[data-modal="login"]').forEach(btn => {
  btn.addEventListener('click', () => openModal('login'));
});

document.getElementById('authModal')?.addEventListener('click', (e) => {
  if (e.target.id === 'authModal') closeModal();
});

// ===================== COUNTER ANIMATION =====================
function animateCounter(el, end, suffix = '') {
  const start = 0;
  const duration = 2000;
  const startTime = performance.now();

  const update = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (end - start) * eased);
    el.textContent = current.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };

  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const counters = entry.target.querySelectorAll('[data-count]');
      counters.forEach(counter => {
        const end = parseInt(counter.dataset.count);
        const suffix = counter.dataset.suffix || '';
        animateCounter(counter, end, suffix);
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.hero-stats').forEach(el => statsObserver.observe(el));

// ===================== MOBILE NAV =====================
const hamburger = document.querySelector('.nav-hamburger');
const mobileNav = document.getElementById('mobileNav');

hamburger?.addEventListener('click', () => {
  mobileNav?.classList.toggle('open');
});

// ===================== SMOOTH ANCHOR =====================
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      mobileNav?.classList.remove('open');
    }
  });
});
