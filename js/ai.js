// ============================================================
//  GAMEFORGE AI — AI MODULE
//  Text: Groq API | Images: Stable Horde (free) → Canvas fallback
// ============================================================

const AI = (() => {

  // ================================================================
  //  TEXT GENERATION (Groq)
  // ================================================================
  async function generateText(systemPrompt, userPrompt, maxTokens = 1024) {
    const key = CONFIG.groq.apiKey;
    let res;
    try {
      res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          max_tokens: maxTokens,
          stream: false,
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }]
        })
      });
    } catch(e) {
      throw new Error('Network error — site must be hosted, not opened as a local file.');
    }
    if (!res.ok) {
      let msg = 'AI error ' + res.status;
      try { msg = (await res.json())?.error?.message || msg; } catch(_) {}
      if (res.status === 401) throw new Error('Invalid Groq API key.');
      if (res.status === 429) throw new Error('Rate limited — wait a moment and try again.');
      throw new Error(msg);
    }
    const raw = await res.text();
    if (raw.trimStart().startsWith('{')) {
      try { const j = JSON.parse(raw); const c = j?.choices?.[0]?.message?.content; if (c) return c; } catch(_) {}
    }
    if (raw.includes('data:')) {
      let out = '';
      for (const line of raw.split('\n')) {
        const t = line.trim();
        if (!t.startsWith('data:')) continue;
        const s = t.slice(5).trim();
        if (s === '[DONE]') continue;
        try { out += JSON.parse(s)?.choices?.[0]?.delta?.content || ''; } catch(_) {}
      }
      if (out) return out;
    }
    throw new Error('Unexpected response. Please try again.');
  }

  // ================================================================
  //  IMAGE GENERATION
  //  1st: Stable Horde (free community AI, no key needed for anon)
  //  2nd: Canvas-generated stylized game art as fallback
  // ================================================================
  async function generateImage(prompt, style) {
    // Try Stable Horde first — fully free, no API key needed for anonymous
    try {
      const url = await generateViaStableHorde(prompt);
      if (url) return { type: 'url', value: url };
    } catch(e) {
      
    }
    // Fallback: generate stylized canvas art
    return { type: 'canvas', value: generateCanvasImage(prompt, style) };
  }

  // ---- Stable Horde (free community AI) ----
  async function generateViaStableHorde(prompt) {
    // Submit generation job
    const submitRes = await fetch('https://stablehorde.net/api/v2/generate/async', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': '0000000000' },
      body: JSON.stringify({
        prompt: prompt + ', digital art, game art style, vibrant colors, high quality',
        params: { width: 512, height: 512, steps: 20, n: 1, sampler_name: 'k_euler' },
        r2: true,
        shared: false,
        slow_workers: true,
        models: ['stable_diffusion']
      })
    });

    if (!submitRes.ok) throw new Error('Horde submit failed: ' + submitRes.status);
    const { id } = await submitRes.json();
    if (!id) throw new Error('No job ID');

    // Poll for result (up to 90 seconds)
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 3000));
      const checkRes = await fetch('https://stablehorde.net/api/v2/generate/check/' + id);
      const check = await checkRes.json();
      if (check.done) {
        const statusRes = await fetch('https://stablehorde.net/api/v2/generate/status/' + id);
        const status = await statusRes.json();
        const imgUrl = status?.generations?.[0]?.img;
        if (imgUrl) return imgUrl;
        throw new Error('No image in response');
      }
      if (check.faulted) throw new Error('Generation faulted');
    }
    throw new Error('Timed out');
  }

  // ---- Canvas image generator (guaranteed to work, no external API) ----
  function generateCanvasImage(prompt, style) {
    const canvas = document.createElement('canvas');
    canvas.width  = 1024;
    canvas.height = 576;
    const ctx = canvas.getContext('2d');

    // Pick color palette based on style/prompt keywords
    const p = (prompt || '').toLowerCase();
    let palette;
    if (style === 'horror' || p.includes('horror') || p.includes('scary') || p.includes('dark')) {
      palette = { bg1: '#0a0010', bg2: '#1a0030', accent: '#8B0000', glow: '#ff4444', stars: '#660020', ground: '#1a0020' };
    } else if (style === 'cute' || p.includes('cute') || p.includes('pet') || p.includes('animal')) {
      palette = { bg1: '#1a1060', bg2: '#2d1b8a', accent: '#ff69b4', glow: '#ffaadd', stars: '#ffcc00', ground: '#4a3080' };
    } else if (style === 'funny' || p.includes('tycoon') || p.includes('simulator')) {
      palette = { bg1: '#0a2040', bg2: '#1a4060', accent: '#00cc88', glow: '#00ffaa', stars: '#ffcc00', ground: '#1a5030' };
    } else if (style === 'epic' || p.includes('rpg') || p.includes('fantasy') || p.includes('battle')) {
      palette = { bg1: '#050020', bg2: '#0a0040', accent: '#8844ff', glow: '#aa66ff', stars: '#ffddaa', ground: '#1a0840' };
    } else if (p.includes('racing') || p.includes('speed') || p.includes('car')) {
      palette = { bg1: '#000a20', bg2: '#001040', accent: '#ff6600', glow: '#ffaa00', stars: '#ffffff', ground: '#0a1a30' };
    } else {
      // Default: vibrant action
      palette = { bg1: '#050510', bg2: '#0a1030', accent: '#ff5c35', glow: '#ff8c00', stars: '#ffffff', ground: '#0a2040' };
    }

    // ── Background gradient ──
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGrad.addColorStop(0, palette.bg1);
    bgGrad.addColorStop(1, palette.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // ── Stars / particles ──
    ctx.fillStyle = palette.stars;
    for (let i = 0; i < 120; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height * 0.75;
      const r = Math.random() * 2.5;
      ctx.globalAlpha = Math.random() * 0.8 + 0.2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // ── Ground / horizon ──
    const groundGrad = ctx.createLinearGradient(0, canvas.height * 0.6, 0, canvas.height);
    groundGrad.addColorStop(0, palette.ground);
    groundGrad.addColorStop(1, palette.bg1);
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height * 0.65);
    ctx.quadraticCurveTo(canvas.width / 2, canvas.height * 0.55, canvas.width, canvas.height * 0.65);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();
    ctx.fill();

    // ── Glow orb (central light source) ──
    const glowX = canvas.width / 2 + (Math.random() - 0.5) * 200;
    const glowY = canvas.height * 0.35;
    const glowRad = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, 280);
    glowRad.addColorStop(0, palette.glow + 'aa');
    glowRad.addColorStop(0.4, palette.accent + '44');
    glowRad.addColorStop(1, 'transparent');
    ctx.fillStyle = glowRad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // ── Blocky Roblox-style character silhouettes ──
    drawRobloxCharacter(ctx, canvas.width * 0.35, canvas.height * 0.55, 90, palette.accent, palette.glow);
    drawRobloxCharacter(ctx, canvas.width * 0.65, canvas.height * 0.58, 75, palette.glow, palette.accent);
    // Smaller background character
    ctx.globalAlpha = 0.45;
    drawRobloxCharacter(ctx, canvas.width * 0.15, canvas.height * 0.62, 50, palette.stars, palette.accent);
    drawRobloxCharacter(ctx, canvas.width * 0.82, canvas.height * 0.63, 45, palette.glow, palette.stars);
    ctx.globalAlpha = 1;

    // ── Floating geometric shapes (game elements) ──
    drawGameElements(ctx, canvas, palette);

    // ── Vignette ──
    const vig = ctx.createRadialGradient(canvas.width/2, canvas.height/2, canvas.height*0.3, canvas.width/2, canvas.height/2, canvas.width*0.8);
    vig.addColorStop(0, 'transparent');
    vig.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // ── Game title area (top bar glow) ──
    const titleGrad = ctx.createLinearGradient(0, 0, 0, 80);
    titleGrad.addColorStop(0, palette.accent + '33');
    titleGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = titleGrad;
    ctx.fillRect(0, 0, canvas.width, 80);

    // ── "ROBLOX GAME" label ──
    ctx.font = 'bold 42px Arial Black, Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ffffff';
    const label = extractGameName(prompt);
    ctx.fillText(label, canvas.width / 2, 52);
    ctx.shadowBlur = 0;

    // ── Bottom gradient bar ──
    const botGrad = ctx.createLinearGradient(0, canvas.height - 60, 0, canvas.height);
    botGrad.addColorStop(0, 'transparent');
    botGrad.addColorStop(1, palette.accent + '88');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, canvas.height - 60, canvas.width, 60);

    return canvas.toDataURL('image/png');
  }

  function drawRobloxCharacter(ctx, x, y, size, bodyColor, headColor) {
    const s = size;
    // Head (square)
    ctx.fillStyle = headColor;
    ctx.shadowColor = headColor;
    ctx.shadowBlur = 15;
    ctx.fillRect(x - s*0.3, y - s*1.4, s*0.6, s*0.55);
    // Body
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x - s*0.35, y - s*0.85, s*0.7, s*0.65);
    // Arms
    ctx.fillRect(x - s*0.6, y - s*0.8, s*0.22, s*0.5);
    ctx.fillRect(x + s*0.38, y - s*0.8, s*0.22, s*0.5);
    // Legs
    ctx.fillStyle = headColor;
    ctx.fillRect(x - s*0.3, y - s*0.2, s*0.25, s*0.45);
    ctx.fillRect(x + s*0.05, y - s*0.2, s*0.25, s*0.45);
    ctx.shadowBlur = 0;
  }

  function drawGameElements(ctx, canvas, palette) {
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 12;
    // Floating stars / coins
    for (let i = 0; i < 8; i++) {
      const x = 80 + Math.random() * (canvas.width - 160);
      const y = 60 + Math.random() * (canvas.height * 0.5);
      const size = 8 + Math.random() * 14;
      ctx.fillStyle = i % 2 === 0 ? palette.accent : palette.stars;
      ctx.globalAlpha = 0.7 + Math.random() * 0.3;
      // Draw diamond shape
      ctx.beginPath();
      ctx.moveTo(x, y - size); ctx.lineTo(x + size*0.6, y);
      ctx.lineTo(x, y + size); ctx.lineTo(x - size*0.6, y);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    // Platforms (blocky)
    ctx.fillStyle = palette.accent + 'aa';
    for (let i = 0; i < 3; i++) {
      const px = 100 + i * 300 + Math.random() * 100;
      const py = canvas.height * 0.45 + Math.random() * 80;
      ctx.fillRect(px, py, 120, 18);
    }
  }

  function extractGameName(prompt) {
    const p = prompt || '';
    const keywords = ['Horror', 'RPG', 'Tycoon', 'Simulator', 'Battle', 'Racing', 'Adventure', 'Survival', 'Obby', 'Pet'];
    for (const k of keywords) {
      if (p.toLowerCase().includes(k.toLowerCase())) return k.toUpperCase() + ' GAME';
    }
    // Take first 3 meaningful words from prompt
    const words = p.replace(/[^a-zA-Z0-9 ]/g, '').split(' ').filter(w => w.length > 2).slice(0, 3);
    return words.length ? words.join(' ').toUpperCase().slice(0, 22) : 'ROBLOX GAME';
  }

  // ================================================================
  //  TOOL FUNCTIONS
  // ================================================================
  async function generateGameIdea(input, genre) {
    return generateText(
      'You are an expert Roblox game designer. Generate detailed, creative, monetizable Roblox game concepts. Use these emoji section headers on their own lines:\n🎮 GAME NAME\n📖 OVERVIEW\n🔄 GAMEPLAY LOOP\n📈 PROGRESSION SYSTEM\n💰 MONETIZATION IDEAS\n🔥 VIRAL HOOK\nBe specific and practical.',
      'Create a complete Roblox game concept for: "' + (input || genre + ' game') + '"', 1024
    );
  }
  async function generateScript(input, scriptType) {
    return generateText(
      'You are an expert Roblox LuaU developer. Write complete, working, well-commented scripts. Always include: the full script, where to place it in Roblox Studio, and step-by-step setup instructions.',
      'Write a complete Roblox LuaU script for: "' + (input || scriptType) + '".', 1500
    );
  }
  async function generateMonetization(input, gameType) {
    return generateText(
      'You are a Roblox monetization expert. Create detailed strategies with Gamepasses + Robux prices, Dev Products, cosmetics, VIP perks, revenue estimates. Use emoji section headers.',
      'Create a full monetization plan for: "' + (input || gameType + ' game') + '"', 1024
    );
  }
  async function generateMarketing(input, platforms) {
    return generateText(
      'You are a viral Roblox marketing expert. Create specific strategies with TikTok hooks, YouTube titles, Discord setup, Roblox ads, and a week-by-week content calendar.',
      'Marketing strategy for: "' + (input || 'Roblox game') + '". Platforms: ' + (platforms || 'TikTok, YouTube, Discord') + '.', 1024
    );
  }
  async function generateEvent(input, gameType, season) {
    return generateText(
      'You are a Roblox live service expert. Create seasonal events with: name, limited items, special currency, daily challenges, rewards, promo plan. Use emoji section headers.',
      'Create a ' + (season || 'seasonal') + ' event for: "' + (input || gameType + ' game') + '"', 1024
    );
  }
  async function analyzeGame(gameUrl, description) {
    return generateText(
      'You are a Roblox game analyst. Give a structured audit:\n📊 SCORES — rate retention, monetization, growth (each /10)\n⚠️ TOP ISSUES — specific problems\n🗺️ IMPROVEMENT ROADMAP — ordered by priority',
      'Analyze this Roblox game' + (gameUrl ? ' at ' + gameUrl : '') + ': ' + (description || 'No description.'), 1200
    );
  }
  async function fixScript(script, issue) {
    if (!script || script.trim().length < 5) {
      throw new Error('Please paste a script first.');
    }
    const task = issue || 'Fix any bugs and improve this script';
    return generateText(
      'You are an expert Roblox LuaU developer. The user has an existing script they want modified. ' +
      'Your job is to return the COMPLETE fixed/edited script — not just the changed parts. ' +
      'Include a short comment block at the top listing what you changed (max 5 bullet points). ' +
      'Keep all original logic unless it needs to change. ' +
      'Only return the script code — no extra explanation outside the code.',
      'TASK: ' + task + '\n\n' +
      'EXISTING SCRIPT:\n```lua\n' + script.trim() + '\n```\n\n' +
      'Return the complete edited script with a comment block at the top showing what changed.',
      2000
    );
  }

  async function generateThumbnail(gameDescription, style) {
    return generateImage(gameDescription, style);
  }
  async function generateIcon(gameDescription) {
    return generateImage(gameDescription, 'icon');
  }

  return { generateGameIdea, generateScript, generateMonetization, generateMarketing, generateEvent, analyzeGame, generateThumbnail, generateIcon, generateText };
})();
