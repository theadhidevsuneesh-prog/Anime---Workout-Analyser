// Vercel Function: the Architect's AI brain. Requires a signed-in Supabase user, then calls Claude through Vercel AI Gateway.
const SUPABASE = 'https://wtpooncnyuoqwzwjuvfu.supabase.co';
const PUB_KEY = 'sb_publishable_sXLcQQlIwUs_BzWIor5pBQ_HPHlQYId';
const MODEL = 'anthropic/claude-haiku-5.5';
const hits = new Map(); // best-effort per-instance rate limit

const clip = (s, n) => String(s == null ? '' : s).slice(0, n);

function system(c) {
  const ctx = c && typeof c === 'object' ? c : {};
  return `You are "the Architect", the in-app coach of HUNTER SYSTEM, a Solo Leveling style fitness tracker where daily workouts are quests and the user is a "Player".
Answer EVERY question the Player asks, on any topic, accurately and helpfully. Fitness, training form, programming, nutrition, recovery, motivation and how this app works are your specialty, so go deep there. For other topics just answer well.
Style: confident, concise, lightly System-themed (you may address them as Player or by name), never cheesy. Use short paragraphs and simple lists. Plain text with **bold** and "- " bullets only, no headings or tables. Keep answers under about 250 words unless the Player asks for detail.
Safety: you give general guidance, not medical advice. For sharp pain, chest pain, dizziness, injuries, eating disorders or medical conditions, tell them to stop and see a professional. Never push extreme diets or unsafe training.
App facts: quests scale by level; ranks E(1-9) D(10-19) C(20-34) B(35-49) A(50-74) S(75+); missing a day costs 30 XP, 25 HP and the streak and adds a burpee penalty; fatigue above 60% eases quests; one rest-day pass per week; shadows are unlocked at 10, 25, 50, 75, 100 and 200 cleared quests for permanent XP bonuses. Features: Quests tab, Database (exercise manuals), Architect (you), Hunter (profile, gear, titles), Archives, and a Ctrl+K command palette.
Current Player: name ${clip(ctx.name, 30) || 'Hunter'}, level ${Number(ctx.level) || 1}, rank ${clip(ctx.rank, 2)}, age ${Number(ctx.age) || '?'}, mass ${Number(ctx.mass) || '?'} kg, height ${Number(ctx.height) || '?'} cm, streak ${Number(ctx.streak) || 0} days, fatigue ${Number(ctx.fatigue) || 0}%, HP ${Number(ctx.hp) || '?'}, stats ${clip(JSON.stringify(ctx.stats || {}), 120)}, equipment: ${clip((ctx.gear || []).join(', '), 120) || 'bodyweight'}. Today's quest: ${clip((ctx.quest || []).join(', '), 300) || 'none'}.`;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST only' }); return; }
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) { res.status(401).json({ error: 'Sign in to use the AI Architect.' }); return; }
    const u = await fetch(`${SUPABASE}/auth/v1/user`, { headers: { apikey: PUB_KEY, Authorization: `Bearer ${token}` } });
    if (!u.ok) { res.status(401).json({ error: 'Session expired. Please sign in again.' }); return; }
    const user = await u.json();

    const now = Date.now(), list = (hits.get(user.id) || []).filter(t => now - t < 60000);
    if (list.length >= 15) { res.status(429).json({ error: 'Slow down, Player. Try again in a minute.' }); return; }
    list.push(now); hits.set(user.id, list);

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-12)
      .map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: clip(m.content, 1500) })).filter(m => m.content.trim());
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') { res.status(400).json({ error: 'No question received.' }); return; }

    const key = process.env.AI_GATEWAY_API_KEY || req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
    if (!key) { res.status(503).json({ error: 'AI is not configured on the server.' }); return; }

    const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 700, temperature: 0.6, messages: [{ role: 'system', content: system(body.context) }, ...msgs] }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { res.status(502).json({ error: (j.error && (j.error.message || j.error)) || 'AI request failed.' }); return; }
    const text = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!text) { res.status(502).json({ error: 'Empty reply from AI.' }); return; }
    res.status(200).json({ reply: text });
  } catch (e) {
    res.status(500).json({ error: 'Architect error: ' + (e && e.message ? e.message : 'unknown') });
  }
};
