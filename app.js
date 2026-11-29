(() => {
'use strict';

/* =====================================================================
   HELPERS
   ===================================================================== */
const BASE_KEY = 'sl-hunter-v2', OLD_KEY = 'sl-hunter-v1';
let KEY = BASE_KEY; // per-account key once signed in
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dstr(new Date());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); };
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 86400000);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const round5 = n => Math.max(5, Math.round(n / 5) * 5);
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

/* =====================================================================
   SYSTEM RULES
   ===================================================================== */
const DIFF = { easy: { label: 'Easy', m: 0.7 }, normal: { label: 'Normal', m: 1 }, hard: { label: 'Hard', m: 1.35 } };
const STAT_DEFS = [
  ['str', 'STRENGTH (STR)', 'Muscle leverage & lift vector'],
  ['agi', 'AGILITY (AGI)', 'Neuromuscular acceleration'],
  ['vit', 'VITALITY (VIT)', 'Recovery, HP and tissue health'],
  ['int', 'INTELLIGENCE (INT)', 'Mind-muscle link & mana pool'],
  ['sen', 'SENSE (SEN)', 'Balance, form & body awareness'],
];
const RANKS = [
  { r: 'E', min: 1, title: 'Weakest Hunter', c: '#9aa5b8', quest: 'Preparation to Become Strong' },
  { r: 'D', min: 10, title: 'Awakened Hunter', c: '#4ade80', quest: 'Awakening of the Weak' },
  { r: 'C', min: 20, title: 'Gate Raider', c: '#56beff', quest: 'Trial of the Hunter' },
  { r: 'B', min: 35, title: 'Elite Hunter', c: '#a78bfa', quest: 'Forge of the Elite' },
  { r: 'A', min: 50, title: 'National-Level Hunter', c: '#fbbf24', quest: 'Path of the Strongest' },
  { r: 'S', min: 75, title: 'Shadow Monarch', c: '#ff5c78', quest: "Sovereign's Decree" },
];
const PROGRAM = {
  E: ['Push-ups', 'Sit-ups', 'Bodyweight Squats', 'Plank', 'Easy Run'],
  D: ['Push-ups', 'Sit-ups', 'Lunges', 'Bodyweight Squats', 'Plank', 'Easy Run'],
  C: ['Diamond Push-ups', 'Leg Raises', 'Jump Squats', 'Plank', 'Mountain Climbers', 'Easy Run'],
  B: ['Decline Push-ups', 'Leg Raises', 'Bulgarian Split Squats', 'Hollow Body Hold', 'Burpees', 'Easy Run'],
  A: ['Archer Push-ups', 'Leg Raises', 'Pistol Squats', 'Hollow Body Hold', 'Burpees', 'Easy Run'],
  S: ['Clap Push-ups', 'Leg Raises', 'Pistol Squats', 'Burpees', 'Handstand Hold (wall)', 'Easy Run'],
};
const SPLITS = {
  full: ['Full Body', ['chest', 'back', 'legs', 'shoulders', 'core', 'cardio']],
  chest: ['Chest Specialization', ['chest']],
  biceps: ['Biceps Focus', ['biceps']],
  shoulders: ['Shoulder Conditioning', ['shoulders']],
  triceps: ['Triceps Isolation', ['triceps']],
  legs: ['Legs Fortification', ['legs']],
  back: ['Back Lat Development', ['back']],
  core: ['Core Forge', ['core']],
  cardio: ['Cardio Gauntlet', ['cardio']],
};
const MUSCLE_STAT = { chest: 'str', back: 'str', shoulders: 'str', biceps: 'str', triceps: 'str', legs: 'vit', cardio: 'agi', core: 'sen' };
const TABS = [
  { id: 'quests', label: 'Quests', icon: 'target' },
  { id: 'database', label: 'Database', icon: 'book' },
  { id: 'architect', label: 'Architect', icon: 'cpu' },
  { id: 'hunter', label: 'Hunter', icon: 'user' },
  { id: 'archives', label: 'Archives', icon: 'chart' },
];
const ACCENTS = [
  { id: 'cyan', name: 'Cyan', rgb: '86,190,255' }, { id: 'violet', name: 'Violet', rgb: '167,139,250' },
  { id: 'crimson', name: 'Crimson', rgb: '255,92,120' }, { id: 'emerald', name: 'Emerald', rgb: '70,220,160' },
];

const rankIdx = l => RANKS.reduce((a, r, i) => (l >= r.min ? i : a), 0);
const rankOf = l => RANKS[rankIdx(l)];
const xpNeed = l => Math.round(100 * Math.pow(l, 1.2));
const tierMax = () => (S.level < 10 ? 1 : S.level < 35 ? 2 : 3);
const maxHP = () => 100 + (S.stats.vit - 10) * 8 + S.level * 4;
const maxMP = () => 50 + (S.stats.int - 10) * 5 + S.level * 2;
const combatPower = () => 2 * Object.values(S.stats).reduce((a, b) => a + b, 0) + 3 * S.level;
const shadowBonus = () => SHADOWS.filter(s => S.shadows.includes(s.id)).reduce((a, s) => a + s.bonus, 0);
const exByName = n => EXERCISES.find(e => e.name === n);
const gearOk = e => e.gear === 'bodyweight' || S.gear.includes(e.gear);
const fmtPlan = e => (e.unit === 'km' ? `${e.reps} km` : `${e.sets} × ${e.reps}${e.unit === 'sec' ? 's' : ''}`);
const unitLabel = u => (u === 'sec' ? 'seconds' : u);

/* =====================================================================
   STATE
   ===================================================================== */
const fresh = () => ({
  v: 2, profile: { name: '', age: 24, mass: 70, height: 175 }, introSeen: false, created: null, lastDay: null,
  diff: 'normal', level: 1, xp: 0, totalXp: 0, points: 0, stats: { str: 10, agi: 10, vit: 10, int: 10, sen: 10 },
  hp: 100, mp: 50, fatigue: 0, penaltyDebt: 0, streak: 0, best: 0, lastClaim: null, lastRest: null,
  done: 0, dungeons: 0, sessions: 0, gear: ['bodyweight'], quests: {}, log: [], favs: [], prs: {}, measures: [],
  ach: {}, shadows: [], title: 'awakened', titles: ['awakened'], flags: {}, sound: true, ui: { accent: 'cyan', fx: true },
});
let S = fresh();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.v === 2) { merge(raw); return; }
  } catch { /* fall through */ }
  try { // migrate from v1
    const o = JSON.parse(localStorage.getItem(OLD_KEY));
    if (o) {
      S = fresh();
      S.profile.name = o.name || '';
      S.level = o.level || 1; S.xp = o.xp || 0; S.totalXp = o.totalXp || 0; S.points = o.points || 0;
      if (o.stats) { S.stats.str = o.stats.str || 10; S.stats.agi = o.stats.agi || 10; S.stats.vit = o.stats.vit || 10; S.stats.int = o.stats.end || 10; S.stats.sen = o.stats.sense || 10; }
      S.streak = o.streak || 0; S.best = o.best || 0; S.lastClaim = o.lastClaim || null; S.done = o.done || 0;
      S.diff = o.diff || 'normal'; S.introSeen = true; S.created = today(); S.lastDay = today();
      S.hp = maxHP(); S.mp = maxMP();
      return;
    }
  } catch { /* ignore */ }
  S = fresh();
}
function merge(raw) {
  const f = fresh();
  S = Object.assign(f, raw, {
    profile: Object.assign(f.profile, raw.profile), stats: Object.assign(f.stats, raw.stats),
    flags: Object.assign({}, raw.flags), ui: Object.assign(f.ui, raw.ui),
  });
  S.hp = clamp(S.hp, 1, maxHP()); S.mp = clamp(S.mp, 0, maxMP());
}
function save() {
  S.savedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage blocked */ }
  if (Cloud.user) Cloud.queue(S);
}
const streakNow = () => (S.lastClaim === today() || S.lastClaim === addDays(today(), -1) ? S.streak : 0);

/* =====================================================================
   QUEST GENERATION
   ===================================================================== */
function adaptFactor() {
  let f = DIFF[S.diff].m;
  if (S.fatigue > 80) f *= 0.7; else if (S.fatigue > 60) f *= 0.85;
  if (S.hp < maxHP() * 0.3) f *= 0.8;
  return f;
}
function scaleTarget(e, f) {
  const L = S.level;
  if (e.unit === 'km') return clamp(Math.round((1 + L * 0.12) * f * 2) / 2, 1, 10);
  if (e.unit === 'sec') return clamp(Math.round(((20 + L * 3) * f * (e.tier === 3 ? 0.4 : e.tier === 2 ? 0.8 : 1)) / 10) * 10, 10, 240);
  const tf = [0, 1, 0.6, 0.38][e.tier];
  return Math.min(100, round5((15 + L * 1.25) * f * tf));
}
function raidTarget(e, f) {
  if (e.unit === 'km') return Math.max(1, Math.round(e.reps * f * 2) / 2);
  if (e.unit === 'sec') return Math.max(10, Math.round((e.sets * e.reps * f) / 5) * 5);
  return Math.max(5, Math.round(e.sets * e.reps * f));
}
function makeItem(e, target, extra = {}) {
  return Object.assign({ id: 'ex' + e.id, exId: e.id, name: e.name, target, unit: e.unit, progress: 0, rest: e.rest || 60 }, extra);
}
function penaltyItem() {
  const e = exByName('Burpees');
  return makeItem(e, Math.min(40, 10 * S.penaltyDebt), { id: 'penalty', name: 'Penalty: Burpees', penalty: true });
}
function getQuest(date = today()) {
  if (S.quests[date]) return S.quests[date];
  const rk = rankOf(S.level), f = adaptFactor();
  const items = PROGRAM[rk.r].map(n => { const e = exByName(n); return makeItem(e, scaleTarget(e, f)); });
  if (S.penaltyDebt > 0) items.push(penaltyItem());
  const eased = f < DIFF[S.diff].m - 0.001;
  const q = { date, rank: rk.r, title: rk.quest, kind: 'daily', items, claimed: false, penalized: false, adapt: eased };
  S.quests[date] = q; save();
  return q;
}
const Q = () => getQuest();
const questDone = q => q.items.length > 0 && q.items.every(i => i.progress >= i.target - 1e-9);
const projStreak = () => (S.lastClaim === addDays(today(), -1) ? S.streak + 1 : 1);
const baseXp = q => 100 + rankIdx(S.level) * 20 + q.items.filter(i => i.bonus).length * 25 + Math.min(projStreak(), 10) * 5;
const stepOf = it => (it.unit === 'km' ? 1 : it.unit === 'sec' ? 10 : it.target <= 20 ? 5 : 10);
const sliderStep = it => (it.unit === 'km' ? 0.5 : it.unit === 'sec' ? 5 : 1);
const fmtN = n => Math.round(n * 10) / 10;
const isDone = it => it.progress >= it.target - 1e-9;

/* =====================================================================
   DAY ROLLOVER, PENALTIES
   ===================================================================== */
function rollDay() {
  const t = today(); let missed = 0;
  if (!S.lastDay) { S.lastDay = t; return 0; }
  if (S.lastDay === t) return 0;
  const gap = clamp(daysBetween(S.lastDay, t), 0, 30);
  S.hp = Math.min(maxHP(), S.hp + 5 * gap);
  for (let i = 0; i < gap; i++) {
    const d = addDays(S.lastDay, i), q = S.quests[d];
    if (q && (q.claimed || q.penalized)) continue;
    S.quests[d] = Object.assign(q || { date: d, items: [], stub: true }, { penalized: true, claimed: false });
    missed++;
    S.hp = Math.max(1, S.hp - 25); S.xp = Math.max(0, S.xp - 30); S.streak = 0; S.penaltyDebt = Math.min(3, S.penaltyDebt + 1);
  }
  S.fatigue = Math.max(0, S.fatigue - 30 * gap);
  S.mp = maxMP(); S.lastDay = t;
  save();
  return missed;
}

/* =====================================================================
   XP / CLAIM / REST
   ===================================================================== */
function addXp(n) {
  let ups = 0; S.xp += n; S.totalXp += n;
  while (S.xp >= xpNeed(S.level)) { S.xp -= xpNeed(S.level); S.level++; S.points += 5; ups++; }
  if (ups) { S.hp = maxHP(); S.mp = maxMP(); }
  return ups;
}
function autoStat(q) {
  const c = {};
  q.items.forEach(i => { const m = EXERCISES[i.exId] && EXERCISES[i.exId].muscle; const k = MUSCLE_STAT[m] || 'str'; c[k] = (c[k] || 0) + 1; });
  return (Object.entries(c).sort((a, b) => b[1] - a[1])[0] || ['str'])[0];
}
function checkAch() {
  const got = [];
  ACHIEVEMENTS.forEach(a => {
    if (!S.ach[a.id] && a.test(S)) {
      S.ach[a.id] = today(); got.push(a);
      if (a.title && !S.titles.includes(a.title)) S.titles.push(a.title);
    }
  });
  if (got.length) SFX.play('ach');
  return got;
}
function claim() {
  const q = Q();
  if (q.claimed || q.rest || !questDone(q)) return;
  const prevLvl = S.level, prevRank = rankOf(S.level).r;
  let xp = baseXp(q); // uses the projected streak, so compute before updating it
  S.streak = projStreak();
  S.best = Math.max(S.best, S.streak);
  const sb = shadowBonus();
  xp = Math.round(xp * (1 + sb / 100));
  const weak = S.hp < maxHP() * 0.3;
  if (weak) xp = Math.round(xp / 2);
  q.claimed = true; q.xp = xp;
  S.lastClaim = today(); S.done++; S.points += 3;
  if (q.kind === 'custom') S.dungeons++;
  if (q.items.some(i => i.penalty)) { S.penaltyDebt = 0; S.flags.penaltyCleared = true; }
  const bonusN = q.items.filter(i => i.bonus).length;
  S.fatigue = Math.min(100, S.fatigue + 25 + 8 * bonusN);
  S.hp = Math.min(maxHP(), S.hp + 50);
  if (new Date().getHours() < 8) S.flags.early = true;
  const stat = autoStat(q); S.stats[stat]++;
  const ups = addXp(xp);
  q.hpAfter = Math.round(S.hp);
  S.log.unshift({ date: today(), xp, rank: rankOf(S.level).r, lvl: S.level, tot: S.totalXp, n: q.items.length, kind: q.kind, hp: Math.round(S.hp), title: q.title });
  S.log = S.log.slice(0, 400);
  const newShadows = SHADOWS.filter(s => S.done >= s.at && !S.shadows.includes(s.id));
  newShadows.forEach(s => S.shadows.push(s.id));
  const ach = checkAch();
  save(); render();
  const newRank = rankOf(S.level);
  SFX.play(ups ? 'level' : 'done');
  if (ups) FX.levelUp(newRank.r !== prevRank ? `RANK ${newRank.r}` : 'LEVEL UP', newRank.c);
  else FX.burst(innerWidth / 2, innerHeight * 0.4, 70);
  const parts = [`<p class="sys-msg">Daily quest cleared. <b>+${xp} XP</b>${sb ? ` <span class="dim">(shadow bonus +${sb}%)</span>` : ''}${weak ? ' <span class="warn">(halved: HP critical)</span>' : ''}</p>`];
  if (ups) parts.push(`<div class="big">LV ${prevLvl} → ${S.level}</div>`);
  if (newRank.r !== prevRank) parts.push(`<p class="rankup" style="color:${newRank.c}">RANK UP: ${newRank.r}-RANK — ${esc(newRank.title)}</p><p class="dim">New quest program unlocked.</p>`);
  parts.push(`<p class="dim">+${3 + 5 * ups} stat points · ${STAT_DEFS.find(s => s[0] === stat)[1].split(' ')[0]} +1 · HP +50 · Fatigue +${25 + 8 * bonusN}%</p>`);
  newShadows.forEach(s => parts.push(`<div class="arise"><b>ARISE</b><br>${esc(s.name)}, ${esc(s.role)}, joins your army. <span class="dim">+${s.bonus}% XP permanently.</span></div>`));
  ach.forEach(a => parts.push(`<p class="ach-line">${ic('trophy')} Achievement: <b>${esc(a.name)}</b>${a.title ? ' · title unlocked' : ''}</p>`));
  setTimeout(() => modal(`<div class="win"><div class="win-title"><i>${ic('check')}</i>${ups ? 'Level Up' : 'Quest Complete'}</div>${parts.join('')}<p><button class="btn" data-act="close">Continue</button></p></div>`), ups ? 900 : 250);
}
function restDay() {
  const q = Q();
  if (q.claimed) return;
  if (S.lastRest && daysBetween(S.lastRest, today()) < 7) { toast(`Rest pass available in ${7 - daysBetween(S.lastRest, today())} day(s).`); return; }
  if (q.items.some(i => i.progress > 0)) { toast('You already started today. Finish the quest instead.'); return; }
  q.items = []; q.rest = true; q.claimed = true; q.title = 'Rest Day';
  S.lastRest = today(); S.lastClaim = today();
  S.fatigue = Math.max(0, S.fatigue - 30); S.hp = Math.min(maxHP(), S.hp + 20);
  save(); render(); SFX.play('ok'); toast('Rest day activated. Recover well, Player.');
}

/* =====================================================================
   UI PLUMBING
   ===================================================================== */
let tab = 'quests', FLASH = -1;
const A = { split: 'full', preview: null };
const DB = { muscle: 'chest', q: '', fav: false, sel: null, all: false };
const CH = [];
const main = $('#main'), side = $('#side');
const barPrev = {};

function modal(html) { const m = $('#modal'); m.innerHTML = html; m.classList.remove('hidden'); }
function closeModal() { endSessionTimer(); const m = $('#modal'); m.classList.add('hidden'); m.innerHTML = ''; }
function toast(msg, kind = '') {
  const box = $('#notes'); if (!box) return;
  const n = document.createElement('div');
  n.className = 'note-win ' + kind;
  n.innerHTML = `<div class="nw-h"><i>${ic('info')}</i><span>NOTIFICATION</span></div><div class="nw-b">${esc(msg)}</div>`;
  box.appendChild(n);
  while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 450); }, 3200);
}
const bar = (cls, pct, key = '') => {
  pct = clamp(pct, 0, 100);
  const from = key && key in barPrev ? barPrev[key] : 0;
  if (key) barPrev[key] = pct;
  return `<div class="bar ${cls}"><div style="--w:${pct}%;--from:${from}%"></div></div>`;
};
const ringSvg = (pct, key, cls = '') => {
  pct = clamp(pct, 0, 100);
  const r = 34, c = +(2 * Math.PI * r).toFixed(1), prev = key in barPrev ? barPrev[key] : 0;
  barPrev[key] = pct;
  return `<svg viewBox="0 0 80 80" class="ringsvg ${cls}" aria-hidden="true"><circle class="rt" cx="40" cy="40" r="${r}"/><circle class="rp" cx="40" cy="40" r="${r}" transform="rotate(-90 40 40)" stroke-dasharray="${c}" style="--of:${(c * (1 - prev / 100)).toFixed(1)};--o:${(c * (1 - pct / 100)).toFixed(1)}"/></svg>`;
};
const chip = (label, on, attrs) => `<button class="chip ${on ? 'on' : ''}" ${attrs}>${label}</button>`;

const TAB_TITLES = {
  quests: () => `QUEST INFO:<br>DAILY QUEST: ${esc((Q().title || '').toUpperCase())}`,
  database: () => 'DATABASE:<br>SYSTEM TRAINING MANUALS',
  architect: () => 'ARCHITECT:<br>SYSTEM COACH',
  hunter: () => 'HUNTER:<br>PLAYER PROFILE',
  archives: () => 'ARCHIVES:<br>QUEST RECORDS',
};
function goTab(id) { tab = id; render(true); window.scrollTo({ top: 0 }); }
function openDb(id) { DB.sel = id; DB.pinned = true; DB.q = ''; DB.muscle = EXERCISES[id].muscle; DB.all = true; goTab('database'); }

function renderNav() {
  const h = TABS.map(t => `<button data-act="tab" data-tab="${t.id}" aria-label="${t.label}">${ic(t.icon)}<span>${t.label}</span></button>`).join('');
  $('#tabs').innerHTML = h; $('#bnav').innerHTML = h;
  $('#icSearch').innerHTML = ic('search'); $('#btnExport').innerHTML = ic('download'); $('#btnImport').innerHTML = ic('upload'); $('#btnReset').innerHTML = ic('reset');
}
function applyUI() {
  document.documentElement.dataset.accent = S.ui.accent;
  document.body.classList.toggle('no-fx', !S.ui.fx);
  FX.setAccent(); FX.enable(S.ui.fx);
}
function render(animate = false) {
  if (!S.profile.name) return;
  renderHeader(); renderSide();
  document.body.classList.toggle('enter', animate);
  main.classList.toggle('enter', animate); side.classList.toggle('enter', animate);
  $$('[data-act=tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  main.innerHTML = ({ quests: vQuests, database: vDatabase, architect: vArchitect, hunter: vHunter, archives: vArchives })[tab]();
  FLASH = -1;
  if (tab === 'database') updateDb();
  if (tab === 'architect') { const l = $('#chatLog'); if (l) l.scrollTop = l.scrollHeight; }
  FX.countUp(main); tickClock();
}
function renderHeader() {
  const h = $('#hTitle'); const html = TAB_TITLES[tab]();
  if (h.dataset.t !== html) { h.dataset.t = html; h.innerHTML = html; h.style.animation = 'none'; void h.offsetWidth; h.style.animation = ''; }
  $('#hWho').innerHTML = `${esc(S.profile.name)} <span class="lv">LV ${S.level}</span>`;
  const sb = $('#btnSound'); sb.innerHTML = ic(SFX.on ? 'volume' : 'mute'); sb.classList.toggle('off', !SFX.on);
}

/* ---------- radar ---------- */
function radar() {
  const keys = ['str', 'agi', 'vit', 'int', 'sen'], labels = ['STR', 'AGI', 'VIT', 'INT', 'SEN'];
  const max = Math.max(20, ...keys.map(k => S.stats[k])) * 1.1, cx = 100, cy = 100, R = 66;
  const pt = (i, v) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [(cx + Math.cos(a) * R * v / max).toFixed(1), (cy + Math.sin(a) * R * v / max).toFixed(1)]; };
  const ring = f => keys.map((_, i) => pt(i, max * f).join(',')).join(' ');
  const poly = keys.map((k, i) => pt(i, S.stats[k]).join(',')).join(' ');
  return `<svg class="radar" viewBox="0 0 200 200" role="img" aria-label="Stat radar chart">
    ${[0.25, 0.5, 0.75, 1].map(f => `<polygon class="gr" points="${ring(f)}"/>`).join('')}
    ${keys.map((_, i) => `<line class="ax" x1="100" y1="100" x2="${pt(i, max)[0]}" y2="${pt(i, max)[1]}"/>`).join('')}
    <polygon class="dp" points="${poly}"/>
    ${keys.map((k, i) => { const p = pt(i, S.stats[k]); return `<circle cx="${p[0]}" cy="${p[1]}" r="2.4"/>`; }).join('')}
    ${keys.map((k, i) => { const p = pt(i, max * 1.2); return `<text x="${p[0]}" y="${+p[1] + 3}">${labels[i]} ${S.stats[k]}</text>`; }).join('')}</svg>`;
}

/* ---------- sidebar ---------- */
function renderSide() {
  const rk = rankOf(S.level), need = xpNeed(S.level), tl = TITLES.find(t => t.id === S.title) || TITLES[0];
  const hp = S.hp, mhp = maxHP(), mp = S.mp, mmp = maxMP(), fa = Math.round(S.fatigue), st = streakNow(), bp = combatPower();
  side.innerHTML = `
  <section class="panel" style="--rank:${rk.c}">
    <div class="eyebrow">PLAYER TITLE</div>
    <div class="hp-row">
      <div class="lvl-ring">${ringSvg((S.xp / need) * 100, 'lv')}<div class="lr-in"><small>LV</small><b data-count="${S.level}" data-k="lvl">${S.level}</b></div></div>
      <div><div class="p-title">${esc(tl.name)}</div>
        <div class="tags"><span class="tag rank">RANK ${rk.r}</span>${st ? `<span class="tag fire">${ic('flame')} ${st}D STREAK</span>` : ''}</div>
        <div class="cf">COMBAT FACTOR<b><span data-count="${bp}" data-k="bp">${bp}</span> BP</b></div></div>
    </div>
    <div class="id-tiles">
      <div class="tile"><span>CODENAME</span><b>${esc(S.profile.name)}</b></div>
      <div class="tile"><span>AGE CORE</span><b>${esc(S.profile.age)} YRS</b></div>
      <div class="tile"><span>MASS</span><b>${esc(S.profile.mass)} KG</b></div>
    </div>
    <div class="meter"><div class="m-top red"><span>[HP] HEALTH POINTS</span><b>${Math.round(hp)} / ${mhp}</b></div>${bar('red', (hp / mhp) * 100, 'hp')}</div>
    <div class="meter"><div class="m-top cyan"><span>[MP] MANA POTENTIAL</span><b>${Math.round(mp)} / ${mmp}</b></div>${bar('', (mp / mmp) * 100, 'mp')}</div>
    <div class="meter"><div class="m-top purple"><span>[FATIGUE] ACCUMULATED BIOLOAD</span><b>${fa}%</b></div>${bar('purple', fa, 'fa')}
      ${fa > 70 ? '<div class="note warn">OVERLOAD: rest recommended</div>' : ''}${hp < mhp * 0.3 ? '<div class="note warn">HP CRITICAL: XP halved until healed</div>' : ''}</div>
    <div class="meter"><div class="m-top"><span>EXPERIENCE</span><b>${S.xp} / ${need} XP</b></div>${bar('gold', (S.xp / need) * 100, 'xp')}</div>
  </section>
  <section class="panel">
    <div class="sec-h"><span>STATUS PARAMETERS</span><span class="dim">${S.points > 0 ? `${S.points} POINTS` : 'CALIBRATED'}</span></div>
    ${radar()}
    ${STAT_DEFS.map(([k, n, d]) => `<div class="stat"><div><b>${n}</b><small>${d}</small></div><span class="sv" data-count="${S.stats[k]}" data-k="s-${k}">${S.stats[k]}</span>
      <button class="plus" data-act="stat" data-k="${k}" aria-label="Add point to ${n}" ${S.points > 0 ? '' : 'disabled'}>${ic('plus')}</button></div>`).join('')}
  </section>`;
  FX.countUp(side);
}

/* ---------- quests ---------- */
function weekStrip() {
  const t = today(), cells = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(t, -i), q = S.quests[d], dn = parseD(d).toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3);
    let st = '', icon = '';
    if (q) { if (q.rest) { st = 'r'; icon = 'moon'; } else if (q.claimed) { st = 'c'; icon = 'check'; } else if (q.penalized) { st = 'f'; icon = 'x'; } else if (d === t) st = 'p'; }
    cells.push(`<div class="wd ${st} ${d === t ? 't' : ''}" title="${d}"><small>${dn}</small><i>${icon ? ic(icon) : ''}</i></div>`);
  }
  return `<div class="week">${cells.join('')}</div>`;
}
function vQuests() {
  const q = Q(), rk = rankOf(S.level);
  if (q.rest) return restView() + architectPanel(q);
  const done = questDone(q), cleared = q.items.filter(isDone).length, total = q.items.length;
  const nx = q.items.find(i => !isDone(i));
  const items = q.items.map((it, i) => {
    const d = isDone(it), step = stepOf(it), pct = (it.progress / it.target) * 100;
    return `<div class="obj ${d ? 'done' : ''} ${it.penalty ? 'pen' : ''} ${i === FLASH ? 'flash' : ''}" style="--i:${i}">
      <div class="obj-h"><span class="obj-n">${i + 1}. ${esc(it.name).toUpperCase()}${it.bonus ? '<small>BONUS</small>' : ''}${it.penalty ? '<small class="red">PENALTY</small>' : ''}</span>
        <span class="cnt">${fmtN(it.progress)} / ${fmtN(it.target)} ${unitLabel(it.unit)}</span></div>
      <input type="range" class="rng" data-i="${i}" min="0" max="${it.target}" step="${sliderStep(it)}" value="${it.progress}" style="--p:${pct}%" ${q.claimed ? 'disabled' : ''} aria-label="${esc(it.name)} progress">
      ${q.claimed ? '' : `<div class="obj-b">
        <button class="btn small ghost" data-act="adj" data-i="${i}" data-d="-${step}">−${step}</button>
        <button class="btn small" data-act="adj" data-i="${i}" data-d="${step}">+${step} ${it.unit === 'sec' ? 'sec' : it.unit}</button>
        <button class="btn small ghost" data-act="fin" data-i="${i}">MAX</button>
        ${it.exId != null ? `<button class="btn small ghost" data-act="dbopen" data-id="${it.exId}" title="How to" aria-label="How to do ${esc(it.name)}">${ic('info')}</button>` : ''}
        ${it.bonus ? `<button class="btn small ghost" data-act="rm" data-i="${i}" aria-label="Remove objective">${ic('x')}</button>` : ''}
      </div>`}
    </div>`;
  }).join('');
  const xp = Math.round(baseXp(q) * (1 + shadowBonus() / 100));
  return `
  <section class="panel quest ${q.claimed ? '' : 'live'}">
    <div class="q-hero">
      <div class="q-ring">${ringSvg((cleared / total) * 100, 'q', done ? 'good' : '')}<div class="lr-in"><b>${cleared}/${total}</b><small>CLEARED</small></div></div>
      <div class="q-meta">
        <span class="pill ${q.claimed ? 'ok' : ''}">RANK ${esc(q.rank || rk.r)} ${q.claimed ? 'CLEARED' : 'ACTIVE'}</span>
        <h2>${q.kind === 'custom' ? 'CUSTOM QUEST' : 'DAILY QUEST'}: ${esc((q.title || '').toUpperCase())}</h2>
        ${q.claimed ? '<div class="next">Reward collected. Return tomorrow.</div>'
          : nx ? `<div class="next">${ic('arrow')} NEXT OBJECTIVE <b>${esc(nx.name.toUpperCase())}</b> · ${fmtN(nx.target - nx.progress)} ${unitLabel(nx.unit)} to go</div>`
            : `<div class="next">${ic('check')} <b>ALL OBJECTIVES CLEARED</b>. Claim your reward.</div>`}
      </div>
      ${q.claimed ? '' : '<div class="cd"><b id="cd">--:--:--</b><small>BEFORE PENALTY TRIGGER</small></div>'}
    </div>
    ${weekStrip()}
    ${q.adapt && !q.claimed ? '<div class="note">SYSTEM ADAPTATION: targets eased by 15–30% because of fatigue or low HP.</div>' : ''}
    ${S.penaltyDebt > 0 && !q.claimed ? '<div class="note warn">PENALTY ACTIVE: clear the penalty objective to wipe your debt.</div>' : ''}
    ${items}
    <div class="rewards"><span class="eyebrow">[QUEST REWARDS]</span>
      <div class="rw"><span>XP +${q.claimed ? q.xp : xp}</span><span>STAT POINTS +3</span><span>HP +50</span><span>FATIGUE +${25 + 8 * q.items.filter(i => i.bonus).length}%</span></div></div>
    <div class="q-actions">
      ${q.claimed ? '' : `
        <button class="btn" data-act="raid">${ic('play')} Guided raid</button>
        <button class="btn ghost" data-act="rest">${ic('moon')} Rest-day pass</button>
        <button class="btn ${done ? 'go' : 'gold'}" data-act="claim" ${done ? '' : 'disabled'}>${ic('trophy')} ${done ? `Claim +${xp} XP` : 'Clear all objectives'}</button>`}
    </div>
  </section>
  ${architectPanel(q)}`;
}
function restView() {
  return `<section class="panel quest"><div class="q-hero" style="grid-template-columns:1fr"><div class="q-meta"><span class="pill ok">REST DAY ACTIVE</span><h2>RECOVERY PROTOCOL</h2>
    <p class="sys-msg">Rest-day pass in effect. Your streak is safe. Fatigue −30%, HP +20.</p></div></div>${weekStrip()}
    <p class="dim" style="margin-top:12px">Hydrate, sleep 8 hours, and take a light walk. A new quest unlocks tomorrow.</p></section>`;
}
function architectPanel(q) {
  if (!A.preview) A.preview = genPreview(A.split);
  const f = adaptFactor();
  const list = A.preview.map((id, i) => { const e = EXERCISES[id]; return `<li style="--i:${i}"><span class="idx">[${i + 1}]</span><span>${esc(e.name)} <span class="tag sm">${esc(MUSCLES[e.muscle])}</span></span><b>${raidTarget(e, f)} ${e.unit === 'sec' ? 's' : e.unit}</b></li>`; }).join('');
  return `<section class="panel">
    <div class="sec-h"><span>[SYSTEM INSTANCE: DUNGEON GENERATOR]</span><span class="dim">RANK ${rankOf(S.level).r}</span></div>
    <p class="dim">Acquire randomized custom training targets via the Architect · ${A.preview.length} movements · gear: ${S.gear.map(g => GEAR[g]).join(', ')}</p>
    <label class="eyebrow" for="splitSel">TARGET MUSCLE SPLIT</label>
    <div class="row"><select id="splitSel">${Object.entries(SPLITS).map(([k, v]) => `<option value="${k}" ${A.split === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
      <button class="btn" data-act="reroll">${ic('bolt')} Summon</button></div>
    <div class="pre"><div class="eyebrow">[STATUS: STANDBY ARCHITECT SELECTION]</div><h3>${esc(SPLITS[A.split][0].toUpperCase())}</h3>
      <ul class="plist">${list || '<li class="dim">No movements match your gear and rank.</li>'}</ul>
      <div class="row"><button class="btn go" data-act="summon" ${q.claimed || !A.preview.length ? 'disabled' : ''}>Bind as active quest</button>
        <button class="btn" data-act="addpreview" ${q.claimed || !A.preview.length ? 'disabled' : ''}>Add as bonus</button>
        <button class="btn ghost" data-act="reroll">Re-roll</button></div></div>
  </section>`;
}
function genPreview(split) {
  const n = [4, 5, 5, 6, 6, 7][rankIdx(S.level)], mt = tierMax(), [, ms] = SPLITS[split];
  let pool = EXERCISES.filter(e => ms.includes(e.muscle) && e.tier <= mt && gearOk(e) && e.unit !== 'km');
  if (pool.length < 3) pool = EXERCISES.filter(e => ms.includes(e.muscle) && gearOk(e) && e.unit !== 'km');
  pool = shuffle(pool);
  const picked = [], used = {};
  while (picked.length < n && pool.length) {
    pool.sort((a, b) => (used[a.muscle] || 0) - (used[b.muscle] || 0));
    const e = pool.shift(); picked.push(e.id); used[e.muscle] = (used[e.muscle] || 0) + 1;
  }
  return picked;
}
function summon(asBonus) {
  const q = Q(); if (q.claimed) { toast('Today\'s quest is already cleared.'); return; }
  const f = adaptFactor(), items = A.preview.map(id => makeItem(EXERCISES[id], raidTarget(EXERCISES[id], f), asBonus ? { bonus: true } : {}));
  if (asBonus) {
    let n = 0; items.forEach(it => { if (!q.items.some(x => x.id === it.id)) { q.items.push(it); n++; } });
    save(); render(); toast(n ? `${n} bonus objectives added.` : 'Those objectives are already in your quest.'); SFX.play('ok');
  } else {
    const apply = () => {
      const pen = q.items.filter(i => i.penalty);
      q.items = items.concat(pen); q.kind = 'custom'; q.title = `${SPLITS[A.split][0]} Gate`;
      save(); closeModal(); render(true); toast('Custom quest bound.'); SFX.play('ok');
    };
    if (q.items.some(i => i.progress > 0)) {
      modal(`<div class="win warn-win"><div class="win-title"><i>${ic('alert')}</i>Warning</div><p class="sys-msg">Binding a custom quest replaces today's objectives and erases their progress.</p>
        <p><button class="btn danger" id="confirmSummon">Replace quest</button> <button class="btn ghost" data-act="close">Cancel</button></p></div>`);
      $('#confirmSummon').onclick = apply;
    } else apply();
  }
}

/* ---------- guided raid ---------- */
const SS = { idx: -1, sd: {}, phase: 'ready', end: 0, amt: 0, iv: null };
function endSessionTimer() { if (SS.iv) { clearInterval(SS.iv); SS.iv = null; } SS.phase = 'ready'; }
const setsFor = it => (it.unit === 'km' ? 1 : clamp(Math.ceil(it.target / (it.unit === 'sec' ? 60 : 25)), 2, 5));
function nextIdx(from) { const q = Q(); for (let i = from; i < q.items.length; i++) if (!isDone(q.items[i])) return i; return -1; }
function startRaid() {
  SS.sd = {}; endSessionTimer();
  SS.idx = nextIdx(0);
  if (SS.idx < 0) { toast('All objectives are already cleared.'); return; }
  showRaid();
}
function showRaid() {
  const q = Q();
  if (SS.idx < 0) return finishRaid();
  const it = q.items[SS.idx], n = setsFor(it), done = SS.sd[SS.idx] || 0, left = Math.max(1, n - done);
  const amt = Math.min(it.target - it.progress, Math.ceil(((it.target - it.progress) / left) * 2) / 2);
  SS.amt = it.unit === 'km' ? fmtN(amt) : Math.ceil(amt);
  const total = q.items.length, cleared = q.items.filter(isDone).length;
  const e = it.exId != null ? EXERCISES[it.exId] : null;
  let body;
  if (SS.phase === 'rest') {
    body = `<div class="big" id="sTime">0:00</div><p class="sys-msg">Rest. Breathe deep.</p>
      <p class="dim">Next up: ${esc(it.name)} — set ${done + 1}/${n}</p>
      <p><button class="btn ghost" data-act="rest-plus">+15s</button> <button class="btn" data-act="rest-skip">Skip rest</button></p>`;
  } else if (SS.phase === 'hold') {
    body = `<div class="big" id="sTime">0:00</div><p class="sys-msg">Hold. Steady breathing.</p><p><button class="btn ghost" data-act="rest-skip">Finish hold</button></p>`;
  } else {
    body = `${e ? Diagram.render(e) : ''}
      <div class="raid-target"><span class="eyebrow" style="justify-content:center">SET ${done + 1} / ${n}</span><div class="big">${SS.amt} <small>${unitLabel(it.unit)}</small></div></div>
      ${e ? `<p class="dim">${esc(e.tip)}</p>` : ''}
      <p>${it.unit === 'sec' ? `<button class="btn go" data-act="hold">${ic('play')} Start hold</button> <button class="btn ghost" data-act="set">Done</button>` : `<button class="btn go" data-act="set">${ic('check')} Set complete</button>`}
        <button class="btn ghost" data-act="skipex">Skip</button></p>`;
  }
  modal(`<div class="win raid"><div class="win-title"><i>${ic('sword')}</i>Dungeon Raid</div>
    <div class="m-top"><span>${cleared} / ${total} objectives</span><b>${esc(it.name.toUpperCase())}</b></div>${bar('gold', (cleared / total) * 100)}
    <div class="raid-body">${body}</div>
    <p class="center"><button class="btn small danger" data-act="endraid">End raid</button></p></div>`);
  if (SS.phase === 'rest' || SS.phase === 'hold') { if (!SS.iv) SS.iv = setInterval(raidTick, 250); raidTick(); }
}
function raidTick() {
  const el = $('#sTime'); if (!el) return;
  const left = Math.max(0, Math.ceil((SS.end - Date.now()) / 1000));
  el.textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  if (left <= 0) {
    clearInterval(SS.iv); SS.iv = null; SFX.play('ding');
    if (SS.phase === 'hold') raidSetDone(); else { SS.phase = 'ready'; showRaid(); }
  }
}
function raidSetDone() {
  const q = Q(), it = q.items[SS.idx];
  it.progress = Math.min(it.target, Math.round((it.progress + SS.amt) * 10) / 10);
  SS.sd[SS.idx] = (SS.sd[SS.idx] || 0) + 1;
  S.mp = Math.max(0, S.mp - 4);
  save(); renderSide(); SFX.play('ok');
  if (isDone(it)) {
    SS.idx = nextIdx(SS.idx + 1);
    if (SS.idx < 0) return finishRaid();
    SS.phase = 'rest'; SS.end = Date.now() + 30000;
  } else { SS.phase = 'rest'; SS.end = Date.now() + (it.rest || 60) * 1000; }
  showRaid();
}
function finishRaid() {
  endSessionTimer(); const q = Q();
  if (!q.sessionDone) { q.sessionDone = true; S.sessions++; S.stats.int++; }
  const ach = checkAch(); save(); render(); SFX.play('done'); FX.burst(innerWidth / 2, innerHeight / 2, 80);
  modal(`<div class="win"><div class="win-title"><i>${ic('check')}</i>Raid Complete</div><p class="sys-msg">${questDone(q) ? 'All objectives cleared.' : 'Raid ended with objectives remaining.'} INT +1 (mind-muscle link).</p>
    ${ach.map(a => `<p class="ach-line">${ic('trophy')} <b>${esc(a.name)}</b></p>`).join('')}
    <p class="dim">Claim your reward on the Quests tab.</p><p><button class="btn" data-act="close">Continue</button></p></div>`);
}

/* ---------- database ---------- */
function dbList() {
  const q = DB.q.trim().toLowerCase();
  return EXERCISES.filter(e =>
    (q || DB.muscle === 'all' || e.muscle === DB.muscle) &&
    (!q || e.name.toLowerCase().includes(q) || MUSCLES[e.muscle].toLowerCase().includes(q) || GEAR[e.gear].toLowerCase().includes(q)) &&
    (!DB.fav || S.favs.includes(e.id)) && (DB.all || gearOk(e)));
}
function vDatabase() {
  return `<section class="panel"><div class="sec-h"><span>[DATABASE: SYSTEM TRAINING MANUALS]</span><span class="dim">${EXERCISES.length} MANUALS</span></div>
    <p class="dim">Dungeon-vetted exercise database to build optimized muscle structures. Filter by muscle, search, or press <kbd>Ctrl</kbd> <kbd>K</kbd>.</p></section>
  <div class="db">
    <div class="db-l">
      <section class="panel"><div class="eyebrow">MUSCLE CLASSIFICATION</div>
        <div class="mgrid">${chip('ALL', DB.muscle === 'all', 'data-act="dbm" data-v="all"')}${Object.entries(MUSCLES).map(([k, v]) => chip(v.toUpperCase(), DB.muscle === k, `data-act="dbm" data-v="${k}"`)).join('')}</div>
        <input type="text" id="dbSearch" placeholder="Search exercises, gear…" value="${esc(DB.q)}" autocomplete="off" aria-label="Search exercises">
        <div class="chips" style="margin-top:8px">${chip(`${ic('star')} FAVORITES`, DB.fav, 'data-act="dbfav"')}${chip('SHOW ALL GEAR', DB.all, 'data-act="dball"')}</div></section>
      <section class="panel"><div class="eyebrow">AVAILABLE EXERCISES <span id="dbCount"></span></div><div id="dbList" class="dblist"></div></section>
    </div>
    <div class="db-r" id="dbDetail"></div>
  </div>`;
}
function updateDb() {
  const list = dbList();
  if (DB.sel == null || (!list.some(e => e.id === DB.sel) && list.length && !DB.pinned)) DB.sel = list.length ? list[0].id : null;
  $('#dbCount').textContent = `(${list.length} RECORDS)`;
  $('#dbList').innerHTML = list.map((e, i) => `<button class="dbitem ${e.id === DB.sel ? 'sel' : ''}" style="--i:${Math.min(i, 12)}" data-act="dbsel" data-id="${e.id}">
    <b>${S.favs.includes(e.id) ? ic('star', 'fill') : ''}${esc(e.name)}</b><small>Target: ${esc(fmtPlan(e))} · ${esc(GEAR[e.gear])}</small></button>`).join('') || '<div class="empty">No exercises match. Try "Show all gear".</div>';
  const e = EXERCISES[DB.sel];
  const d = $('#dbDetail'); d.innerHTML = e ? detailHtml(e) : '<div class="panel empty">Select a manual.</div>';
  if (e) { d.firstElementChild.style.animation = 'none'; void d.offsetWidth; d.firstElementChild.style.animation = ''; }
}
function detailHtml(e) {
  const pr = S.prs[e.id], fav = S.favs.includes(e.id);
  const tiles = e.unit === 'km'
    ? `<div><span>DISTANCE</span><b>${e.reps} km</b></div>`
    : `<div><span>SETS</span><b>${e.sets}</b></div><div><span>${e.unit === 'sec' ? 'SECONDS' : 'REPS'}</span><b>${e.reps}</b></div><div><span>REST</span><b>${e.rest}s</b></div>`;
  return `<section class="panel det"><span class="pill">${esc(MUSCLES[e.muscle].toUpperCase())} MODULE</span>
    <div class="det-h"><h2>${esc(e.name.toUpperCase())}</h2><div class="stat3">${tiles}</div></div>
    ${Diagram.render(e)}
    <h4>[EXECUTION ORDER]</h4><p>${esc(e.how)}</p>
    <div class="caution"><h4>${ic('alert')} CRITICAL POSTURE MODIFIERS</h4><p>${esc(e.tip)}</p></div>
    <div class="tags" style="margin-top:14px"><span class="tag">${esc(GEAR[e.gear])}</span><span class="tag rank" style="--rank:${RANKS[e.tier === 1 ? 0 : e.tier === 2 ? 2 : 4].c}">${['', 'E–D', 'C–B', 'A–S'][e.tier]} RANK</span></div>
    <div class="row" style="margin-top:14px"><button class="btn" data-act="addex" data-id="${e.id}">${ic('plus')} Add to quest</button>
      <button class="btn ghost" data-act="favtog" data-id="${e.id}">${ic('star', fav ? 'fill' : '')} ${fav ? 'Favorited' : 'Favorite'}</button></div>
    <div class="pr"><span class="eyebrow">PERSONAL RECORD${pr ? `: <b style="color:#fff;font-weight:400">${pr.v} ${e.unit === 'sec' ? 's' : e.unit === 'km' ? 'km' : 'reps'}</b> (${esc(pr.date)})` : ''}</span>
      <div class="row"><input type="number" id="prIn" min="0" step="any" placeholder="${e.unit === 'sec' ? 'seconds' : e.unit === 'km' ? 'km' : 'reps in one set'}" aria-label="Personal record value">
        <button class="btn small" data-act="pr" data-id="${e.id}">Log record</button></div></div>
  </section>`;
}

/* ---------- architect (coach) ---------- */
let chatBusy = false;
const stripHtml = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
function vArchitect() {
  if (!CH.length) CH.push({ b: 1, h: `Greetings, ${esc(S.profile.name)}. I am the System Architect. ${Cloud.user ? 'Ask me <b>anything</b>: form, programming, nutrition, recovery, or whatever is on your mind.' : 'Guest mode runs on the built-in coach (form, muscles, splits, recovery, how the System works). <b>Sign in</b> to unlock the AI Architect that answers anything.'}` });
  const sugg = ['Build me a 4-day plan', 'Form for push-ups', 'Am I overtraining?', 'How much protein do I need?', 'How do I do my first pull-up?', 'How does XP work?'];
  return `<section class="panel chat"><div class="sec-h"><span>[SYSTEM COMPILER: ARCHITECT COACH]</span><span class="dim">${Cloud.user ? 'AI ONLINE' : 'LOCAL COACH'}</span></div>
    <p class="dim" style="margin-bottom:12px">Ask any question. The Architect knows your level, stats, gear and today's quest.</p>
    <div class="chatlog" id="chatLog" aria-live="polite">${CH.map(chatMsg).join('')}</div>
    <div class="chips" style="margin:12px 0">${sugg.map(s => chip(esc(s), false, `data-act="ask" data-q="${esc(s)}"`)).join('')}</div>
    <div class="row"><input type="text" id="chatIn" placeholder="Ask the Architect anything…" autocomplete="off" maxlength="800" aria-label="Message the Architect"><button class="btn" data-act="send">Send</button></div></section>`;
}
const chatMsg = m => `<div class="msg ${m.b ? 'bot' : 'me'}">${m.b ? m.h : esc(m.t)}</div>`;
function drawChat() { const l = $('#chatLog'); if (l) { l.innerHTML = CH.map(chatMsg).join(''); l.scrollTop = l.scrollHeight; } }
/* Safe rendering of the AI's plain text: escape first, then allow only **bold**, "- " lists and line breaks. */
function fmtAI(t) {
  const lines = esc(t).split(/\n/); let out = '', inList = false;
  for (const raw of lines) {
    const ln = raw.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<b>$1</b>');
    const li = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(ln);
    if (li) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${li[1]}</li>`; continue; }
    if (inList) { out += '</ul>'; inList = false; }
    if (ln.trim()) out += `<p>${ln}</p>`;
  }
  return out + (inList ? '</ul>' : '');
}
function exChips(text) {
  const low = text.toLowerCase(), hit = EXERCISES.filter(e => gearOk(e) && low.includes(e.name.toLowerCase())).slice(0, 4);
  return hit.length ? `<div class="chat-btns">${hit.map(e => `<button class="btn small" data-act="addex" data-id="${e.id}">${ic('plus')} ${esc(e.name)}</button>`).join('')}</div>` : '';
}
function chatContext() {
  const q = Q();
  return { name: S.profile.name, age: S.profile.age, mass: S.profile.mass, height: S.profile.height, level: S.level, rank: rankOf(S.level).r, streak: streakNow(), fatigue: Math.round(S.fatigue), hp: Math.round(S.hp), stats: S.stats, gear: S.gear.map(g => GEAR[g]), quest: q.items.map(i => `${i.name} ${fmtN(i.target)} ${i.unit}`) };
}
async function askAI(text) {
  const hist = CH.filter(m => m.t || m.r).slice(-11).map(m => (m.b ? { role: 'assistant', content: m.r } : { role: 'user', content: m.t }));
  hist.push({ role: 'user', content: text });
  const token = await Cloud.token();
  const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ messages: hist, context: chatContext() }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.reply) { const e = new Error(j.error || 'AI unavailable'); e.status = r.status; throw e; }
  return j.reply;
}
function localReply(text) { return Coach.reply(text, { S, ex: EXERCISES, gearOk, tierMax, fmtPlan, muscles: MUSCLES, gearName: GEAR }); }
async function ask(text) {
  text = text.trim(); if (!text || chatBusy) return;
  chatBusy = true; CH.push({ t: text }); drawChat();
  const l = $('#chatLog');
  if (l) { l.insertAdjacentHTML('beforeend', '<div class="msg bot"><span class="typing"><i></i><i></i><i></i></span></div>'); l.scrollTop = l.scrollHeight; }
  const i = $('#chatIn'); if (i) { i.value = ''; i.focus(); }
  SFX.play('click');
  let msg;
  if (Cloud.user) {
    try { const a = await askAI(text); msg = { b: 1, r: a, h: fmtAI(a) + exChips(a) }; }
    catch (e) {
      const h = localReply(text);
      msg = { b: 1, r: stripHtml(h), h: `${h}<p class="dim small">${ic('alert')} AI offline (${esc(e.message)}). Answered by the built-in coach.</p>` };
    }
  } else {
    const h = localReply(text);
    msg = { b: 1, r: stripHtml(h), h };
  }
  CH.push(msg); chatBusy = false; drawChat(); SFX.play('ok');
}
/* ---------- hunter (profile, titles, achievements, shadows) ---------- */
function vHunter() {
  const p = S.profile;
  const acct = Cloud.user
    ? `<div class="acct"><div><div class="eyebrow">SIGNED IN</div><b>${esc(Cloud.user.email)}</b></div>
        <div class="acct-s"><span class="eyebrow">CLOUD SAVE</span><b id="acStatus">${esc(($('#syncDot span') || {}).textContent || 'CLOUD')}</b></div>
        <div class="row"><button class="btn small" data-act="syncnow">${ic('bolt')} Sync now</button><button class="btn small danger" data-act="logout">Sign out</button></div></div>`
    : `<div class="acct"><div><div class="eyebrow">GUEST MODE</div><b>Saved on this device only</b></div><button class="btn small go" data-act="logout">Sign in to sync</button></div>`;
  return `<section class="panel"><div class="sec-h"><span>ACCOUNT</span></div>${acct}</section>
  <section class="panel"><div class="sec-h"><span>PLAYER PROFILE</span></div>
    <div class="form">
      <label>Codename<input type="text" data-field="name" maxlength="20" value="${esc(p.name)}"></label>
      <label>Age<input type="number" data-field="age" min="10" max="99" value="${esc(p.age)}"></label>
      <label>Mass (kg)<input type="number" data-field="mass" min="30" max="250" step="0.1" value="${esc(p.mass)}"></label>
      <label>Height (cm)<input type="number" data-field="height" min="120" max="230" value="${esc(p.height)}"></label>
    </div>
    <div class="eyebrow" style="margin-top:16px">QUEST DIFFICULTY (applies to new days)</div>
    <div class="chips" style="margin-top:6px">${Object.entries(DIFF).map(([k, v]) => chip(v.label, S.diff === k, `data-act="diff" data-v="${k}"`)).join('')}</div>
    <div class="eyebrow" style="margin-top:16px">MY GEAR (limits quests, architect and database)</div>
    <div class="chips" style="margin-top:6px">${Object.entries(GEAR).map(([k, v]) => k === 'bodyweight' ? chip(v, true, 'disabled') : chip(v, S.gear.includes(k), `data-act="gear" data-v="${k}"`)).join('')}</div>
  </section>
  <section class="panel"><div class="sec-h"><span>INTERFACE</span></div>
    <div class="eyebrow">ACCENT COLOR</div>
    <div class="chips" style="margin:8px 0 14px">${ACCENTS.map(a => `<button class="swatch ${S.ui.accent === a.id ? 'on' : ''}" style="--sw:${a.rgb}" data-act="accent" data-v="${a.id}" aria-label="${a.name} accent" title="${a.name}"></button>`).join('')}</div>
    <div class="chips">${chip(`${ic('bolt')} BACKGROUND EFFECTS: ${S.ui.fx ? 'ON' : 'OFF'}`, S.ui.fx, 'data-act="fx"')}${chip(`${ic(SFX.on ? 'volume' : 'mute')} SOUND: ${SFX.on ? 'ON' : 'OFF'}`, SFX.on, 'data-act="sound"')}</div>
  </section>
  <section class="panel"><div class="sec-h"><span>TITLES</span></div>
    <div class="cards">${TITLES.map((t, i) => { const has = S.titles.includes(t.id); return `<div class="card ${has ? '' : 'locked'}" style="--i:${i}"><b>${esc(t.name)}</b><small>${esc(t.desc)}</small>
      ${has ? `<button class="btn small ${S.title === t.id ? '' : 'ghost'}" data-act="equip" data-id="${t.id}" ${S.title === t.id ? 'disabled' : ''}>${S.title === t.id ? 'Equipped' : 'Equip'}</button>` : `<span class="dim">${ic('lock')} Locked</span>`}</div>`; }).join('')}</div></section>
  <section class="panel"><div class="sec-h"><span>SHADOW ARMY</span><span class="dim">+${shadowBonus()}% XP</span></div>
    <div class="cards">${SHADOWS.map((s, i) => { const has = S.shadows.includes(s.id); return `<div class="card shadow ${has ? '' : 'locked'}" style="--i:${i}"><b>${has ? esc(s.name) : '???'}</b><small>${has ? esc(s.role) : 'Locked'}</small>
      <small>${has ? `+${s.bonus}% XP` : `Clear ${s.at} quests (${Math.min(S.done, s.at)}/${s.at})`}</small></div>`; }).join('')}</div></section>
  <section class="panel"><div class="sec-h"><span>ACHIEVEMENTS</span><span class="dim">${Object.keys(S.ach).length} / ${ACHIEVEMENTS.length}</span></div>
    <div class="cards">${ACHIEVEMENTS.map((a, i) => { const has = S.ach[a.id]; return `<div class="card ${has ? '' : 'locked'}" style="--i:${Math.min(i, 14)}"><b>${ic(has ? 'trophy' : 'lock')}${esc(a.name)}</b><small>${esc(a.desc)}</small>${has ? `<small class="dim">${esc(has)}</small>` : ''}</div>`; }).join('')}</div></section>`;
}

/* ---------- archives ---------- */
function lineChart(pts, unit) {
  if (pts.length < 2) return '<div class="empty">Not enough data yet. Keep training.</div>';
  const w = 560, h = 160, p = 24, ys = pts.map(q => q.y), lo = Math.min(...ys), hi = Math.max(...ys), span = hi - lo || 1;
  const x = i => p + (i / (pts.length - 1)) * (w - 2 * p), y = v => h - p - ((v - lo) / span) * (h - 2 * p);
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(q.y).toFixed(1)}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Progress chart"><path d="${d} L${x(pts.length - 1)},${h - p} L${p},${h - p} Z" class="area"/><path d="${d}" class="ln"/>
    ${pts.map((q, i) => `<circle cx="${x(i)}" cy="${y(q.y)}" r="3"><title>${esc(q.l)}: ${q.y}${unit}</title></circle>`).join('')}
    <text x="${p}" y="12">${hi}${unit}</text><text x="${p}" y="${h - 6}">${lo}${unit}</text></svg>`;
}
function vArchives() {
  const t = today(), days = [];
  for (let i = 83; i >= 0; i--) days.push(addDays(t, -i));
  const heat = days.map(d => {
    const q = S.quests[d]; let c = '';
    if (q) c = q.rest ? 'r' : q.claimed ? 'c' : q.penalized ? 'f' : (q.items && q.items.some(i => i.progress > 0) ? 'p' : '');
    return `<div class="${c} ${d === t ? 't' : ''}" title="${d}"></div>`;
  }).join('');
  const xpPts = [...S.log].reverse().map(l => ({ y: l.tot, l: l.date }));
  const masses = S.measures.map(m => ({ y: m.v, l: m.date }));
  const hist = S.log.slice(0, 30).map(l => `<div class="log-i"><div><b>${esc(l.date)}</b> <span class="dim">${l.kind === 'custom' ? 'Custom dungeon' : 'Daily quest'} · ${l.n} objectives · ${esc(l.rank)}-rank LV ${l.lvl}</span></div><b class="gold">+${l.xp} XP</b></div>`).join('')
    || '<div class="empty">No archives documented. Complete a daily quest to begin.</div>';
  return `
  <div class="tiles4">
    <div class="tile big"><span>ACTIVE TRAINING STREAK</span><b><span data-count="${streakNow()}" data-k="a-st">${streakNow()}</span> Days</b></div>
    <div class="tile big"><span>BEST STREAK</span><b><span data-count="${S.best}" data-k="a-bs">${S.best}</span> Days</b></div>
    <div class="tile big"><span>COMPLETED QUESTS</span><b><span data-count="${S.done}" data-k="a-dn">${S.done}</span></b></div>
    <div class="tile big"><span>RAIDS / RECORDS</span><b>${S.sessions} / ${Object.keys(S.prs).length}</b></div>
  </div>
  <section class="panel"><div class="sec-h"><span>[HUNTER LEVEL PROGRESSION HISTORY]</span><span class="dim">TOTAL XP ${S.totalXp}</span></div>${lineChart(xpPts, ' XP')}</section>
  <section class="panel"><div class="sec-h"><span>CONSISTENCY MAP (12 WEEKS)</span></div><div class="heat">${heat}</div>
    <p class="dim small" style="margin-top:10px">Bright = cleared · green = rest day · red = failed · blue = in progress · gold outline = today</p></section>
  ${masses.length > 1 ? `<section class="panel"><div class="sec-h"><span>BODY MASS LOG</span></div>${lineChart(masses, ' kg')}</section>` : ''}
  <section class="panel"><div class="sec-h"><span>QUEST EXECUTION ARCHIVES</span></div>${hist}</section>`;
}

/* ---------- command palette ---------- */
const PAL = { q: '', sel: 0, items: [] };
function toggleSound() { SFX.set(!SFX.on); S.sound = SFX.on; save(); renderHeader(); if (SFX.on) SFX.play('ok'); if (tab === 'hunter') render(); }
function setAccent(id) { S.ui.accent = id; save(); applyUI(); render(); }
function toggleFx() { S.ui.fx = !S.ui.fx; save(); applyUI(); render(); }
function palItems() {
  const raw = PAL.q.trim(), q = raw.toLowerCase(), out = [], qu = Q();
  const mk = (g, label, icon, hint, run, keys = '') => ({ g, label, icon, hint, run, keys: (label + ' ' + keys).toLowerCase() });
  TABS.forEach((t, i) => out.push(mk('Navigate', `Go to ${t.label}`, t.icon, String(i + 1), () => goTab(t.id), t.id)));
  out.push(mk('Actions', 'Start guided raid', 'play', '', () => { goTab('quests'); startRaid(); }, 'workout begin train'));
  if (!qu.claimed && !qu.rest && questDone(qu)) out.push(mk('Actions', 'Claim quest reward', 'trophy', '', claim, 'complete finish'));
  out.push(mk('Actions', 'Use rest-day pass', 'moon', '', restDay, 'rest recover'));
  out.push(mk('Actions', SFX.on ? 'Mute sound' : 'Unmute sound', SFX.on ? 'mute' : 'volume', '', toggleSound, 'audio'));
  out.push(mk('Actions', 'Export save file', 'download', '', exportData, 'backup'));
  ACCENTS.forEach(a => out.push(mk('Theme', `Accent: ${a.name}`, 'bolt', '', () => setAccent(a.id), 'color theme')));
  out.push(mk('Theme', S.ui.fx ? 'Disable background effects' : 'Enable background effects', 'bolt', '', toggleFx, 'animations particles'));
  if (!q) return out.slice(0, 12);
  const res = out.filter(o => o.keys.includes(q));
  EXERCISES.filter(e => `${e.name} ${MUSCLES[e.muscle]} ${GEAR[e.gear]}`.toLowerCase().includes(q)).slice(0, 6)
    .forEach(e => res.push(mk('Exercises', e.name, 'book', MUSCLES[e.muscle], () => openDb(e.id))));
  res.push(mk('Architect', `Ask the Architect: "${raw}"`, 'cpu', '', () => { goTab('architect'); ask(raw); }));
  return res;
}
function openPalette() {
  if (!S.profile.name) return;
  PAL.q = ''; PAL.sel = 0;
  const p = $('#palette'); p.classList.remove('hidden');
  p.innerHTML = `<div class="pal-box"><div class="pal-in">${ic('search')}<input id="palIn" type="text" placeholder="Type a command, exercise or question…" autocomplete="off" aria-label="Command palette"><kbd>Esc</kbd></div>
    <div class="pal-list" id="palList" role="listbox"></div>
    <div class="pal-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> run</span><span><kbd>Esc</kbd> close</span></div></div>`;
  updatePal(); $('#palIn').focus(); SFX.play('click');
}
function closePalette() { const p = $('#palette'); p.classList.add('hidden'); p.innerHTML = ''; }
const palOpen = () => !$('#palette').classList.contains('hidden');
function updatePal() {
  PAL.items = palItems(); PAL.sel = clamp(PAL.sel, 0, Math.max(0, PAL.items.length - 1));
  let g = '', h = '';
  PAL.items.forEach((it, i) => {
    if (it.g !== g) { g = it.g; h += `<div class="pal-g">${esc(g)}</div>`; }
    h += `<button class="pal-i ${i === PAL.sel ? 'sel' : ''}" data-act="palrun" data-i="${i}" role="option">${ic(it.icon)}<span>${esc(it.label)}</span>${it.hint ? `<small>${esc(it.hint)}</small>` : ''}</button>`;
  });
  $('#palList').innerHTML = h || '<div class="empty">No matches.</div>';
  const s = $('#palList .sel'); if (s) s.scrollIntoView({ block: 'nearest' });
}
function runPal(i) { const it = PAL.items[i]; if (!it) return; closePalette(); it.run(); }

/* ---------- clock ---------- */
let lastDay = today();
function tickClock() {
  const n = new Date(), clk = $('#clock');
  if (clk) clk.textContent = `${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())}`;
  const cd = $('#cd');
  if (cd) { const mid = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, Math.floor((mid - n) / 1000)); cd.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`; }
}
setInterval(() => {
  if (!S.profile.name) return;
  if (today() !== lastDay) {
    lastDay = today(); const missed = rollDay(); render(true);
    if (missed) showPenalty(missed);
  } else tickClock();
}, 1000);

/* =====================================================================
   INTRO / ONBOARDING / PENALTY
   ===================================================================== */
function showPenalty(n) {
  SFX.play('warn');
  modal(`<div class="win warn-win"><div class="win-title"><i>${ic('alert')}</i>Penalty Triggered</div>
    <p class="sys-msg">You failed to complete the daily quest${n > 1 ? ` (${n} times)` : ''}.</p>
    <p class="warn">Penalty: −${30 * n} XP · −${25 * n} HP · streak reset</p>
    <p class="dim">A penalty objective (burpees) was added to your quest. Clear it to wipe the debt.</p>
    <p><button class="btn danger" data-act="close">Accept penalty</button></p></div>`);
}
function intro() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lines = [
    ['warn', '[WARNING: HEAVY TRAUMA DETECTED]'],
    ['', 'Physical capacity is below the survival threshold.'],
    ['', 'The System has located a viable host.'],
    ['cy', 'ESTABLISHING PLAYER PROTOCOL…'],
  ];
  const el = $('#intro'); el.classList.remove('hidden');
  el.innerHTML = `<div class="intro-in">${lines.map((l, i) => `<p class="${l[0]}" data-t="${esc(l[1])}" style="animation-delay:${reduce ? 0 : i * 1.3}s">${l[1]}</p>`).join('')}
    <button class="btn" id="introGo" style="animation-delay:${reduce ? 0 : lines.length * 1.3}s">Accept</button></div>
    <button class="skip" id="introSkip">[ SKIP SYSTEM INTRO ]</button>`;
  const go = () => { el.classList.add('hidden'); el.innerHTML = ''; S.introSeen = true; onboard(); };
  $('#introGo').onclick = go; $('#introSkip').onclick = go;
}
function onboard() {
  modal(`<div class="win"><div class="win-title"><i>${ic('info')}</i>Player Registration</div>
    <p class="sys-msg">You have acquired the qualifications to be a Player. Register your data.</p>
    <div class="form one">
      <label>Codename<input type="text" id="obName" maxlength="20" placeholder="Hunter" autocomplete="off"></label>
      <div class="form"><label>Age<input type="number" id="obAge" min="10" max="99" value="24"></label>
        <label>Mass (kg)<input type="number" id="obMass" min="30" max="250" step="0.1" value="70"></label>
        <label>Height (cm)<input type="number" id="obH" min="120" max="230" value="175"></label></div>
      <label>Difficulty<select id="obDiff"><option value="easy">Easy — beginner friendly</option><option value="normal" selected>Normal — standard</option><option value="hard">Hard — a true hunter</option></select></label>
    </div>
    <p class="dim small">Quests scale with your level. Skipping a day triggers a penalty. This app gives general fitness guidance, not medical advice. Train within your limits.</p>
    <p><button class="btn go" data-act="register">Accept</button></p></div>`);
  setTimeout(() => { const i = $('#obName'); if (i) i.focus(); }, 60);
}
function register() {
  const num = (id, d, lo, hi) => clamp(parseFloat($(id).value) || d, lo, hi);
  S.profile = { name: ($('#obName').value.trim() || 'Hunter').slice(0, 20), age: num('#obAge', 24, 10, 99), mass: num('#obMass', 70, 30, 250), height: num('#obH', 175, 120, 230) };
  S.diff = $('#obDiff').value; S.created = today(); S.lastDay = today(); S.introSeen = true;
  S.measures.push({ date: today(), v: S.profile.mass });
  S.hp = maxHP(); S.mp = maxMP(); save(); closeModal(); render(true); SFX.play('ok');
  setTimeout(() => toast('Tip: press Ctrl+K anywhere to search, run commands or ask the Architect.'), 800);
}

/* =====================================================================
   DATA: EXPORT / IMPORT / RESET
   ===================================================================== */
function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hunter-system-${today()}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Save file exported.');
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const raw = JSON.parse(r.result);
      if (!raw || raw.v !== 2 || !raw.profile || typeof raw.level !== 'number') throw new Error('bad');
      merge(raw); lastDay = today(); const missed = rollDay(); save(); applyUI(); render(true); toast('Save imported.');
      if (missed) showPenalty(missed);
    } catch { toast('That file is not a valid Hunter System save.'); }
  };
  r.readAsText(file);
}

/* =====================================================================
   EVENTS
   ===================================================================== */
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el || el.disabled) return;
  const a = el.dataset.act, i = +el.dataset.i;
  if (a !== 'set' && a !== 'close') SFX.play('click');
  switch (a) {
    case 'tab': ev.preventDefault(); goTab(el.dataset.tab); break;
    case 'close': closeModal(); break;
    case 'palette': palOpen() ? closePalette() : openPalette(); break;
    case 'palrun': runPal(i); break;
    case 'register': register(); break;
    case 'stat': if (S.points > 0) { S.points--; S.stats[el.dataset.k]++; if (el.dataset.k === 'vit') S.hp = Math.min(maxHP(), S.hp + 8); save(); render(); } break;
    case 'adj': { const it = Q().items[i], d = parseFloat(el.dataset.d), was = isDone(it); it.progress = clamp(Math.round((it.progress + d) * 10) / 10, 0, it.target); if (!was && isDone(it)) { FLASH = i; SFX.play('ok'); } save(); render(); break; }
    case 'fin': { const it = Q().items[i]; if (!isDone(it)) FLASH = i; it.progress = it.target; save(); render(); SFX.play('ok'); break; }
    case 'rm': Q().items.splice(i, 1); save(); render(); break;
    case 'claim': claim(); break;
    case 'rest': restDay(); break;
    case 'raid': startRaid(); break;
    case 'set': SS.phase = 'ready'; raidSetDone(); break;
    case 'hold': SS.phase = 'hold'; SS.end = Date.now() + SS.amt * 1000; showRaid(); break;
    case 'rest-plus': SS.end += 15000; raidTick(); break;
    case 'rest-skip': { const wasHold = SS.phase === 'hold'; endSessionTimer(); if (wasHold) raidSetDone(); else showRaid(); break; }
    case 'skipex': SS.idx = nextIdx(SS.idx + 1); SS.phase = 'ready'; showRaid(); break;
    case 'endraid': closeModal(); render(); break;
    case 'reroll': { const s = $('#splitSel'); if (s) A.split = s.value; A.preview = genPreview(A.split); render(); break; }
    case 'summon': summon(false); break;
    case 'addpreview': summon(true); break;
    case 'dbm': DB.muscle = el.dataset.v; DB.q = ''; DB.pinned = false; render(); break;
    case 'dbfav': DB.fav = !DB.fav; render(); break;
    case 'dball': DB.all = !DB.all; render(); break;
    case 'dbsel': DB.sel = +el.dataset.id; DB.pinned = true; updateDb(); if (matchMedia('(max-width:1100px)').matches) $('#dbDetail').scrollIntoView({ behavior: 'smooth' }); break;
    case 'dbopen': openDb(+el.dataset.id); break;
    case 'favtog': { const id = +el.dataset.id; S.favs = S.favs.includes(id) ? S.favs.filter(x => x !== id) : [...S.favs, id]; save(); updateDb(); break; }
    case 'pr': {
      const v = parseFloat($('#prIn').value); if (!(v > 0)) { toast('Enter a value above zero.'); break; }
      const id = +el.dataset.id, old = S.prs[id];
      if (old && v <= old.v) { toast(`Your record is ${old.v}. Beat it to update.`); break; }
      S.prs[id] = { v, date: today() }; const ach = checkAch(); save(); updateDb(); SFX.play('done'); toast(old ? 'New personal record!' : 'Record logged.', 'gold'); if (ach.length) toast(`Achievement: ${ach[0].name}`, 'gold'); break;
    }
    case 'addex': {
      const e = EXERCISES[+el.dataset.id], q = Q();
      if (q.claimed) { toast('Today\'s quest is already cleared.'); break; }
      if (q.items.some(x => x.id === 'ex' + e.id)) { toast(`${e.name} is already in today's quest.`); break; }
      q.items.push(makeItem(e, raidTarget(e, adaptFactor()), { bonus: true })); save(); renderSide(); toast(`${e.name} added as a bonus objective.`); SFX.play('ok');
      if (tab === 'quests') render(); break;
    }
    case 'addmany': {
      const q = Q(); if (q.claimed) { toast('Today\'s quest is already cleared.'); break; }
      let n = 0; el.dataset.ids.split(',').forEach(id => { const e = EXERCISES[+id]; if (!q.items.some(x => x.id === 'ex' + e.id)) { q.items.push(makeItem(e, raidTarget(e, adaptFactor()), { bonus: true })); n++; } });
      save(); toast(n ? `${n} bonus objectives added.` : 'Already in your quest.'); break;
    }
    case 'ask': ask(el.dataset.q); break;
    case 'send': ask($('#chatIn').value); break;
    case 'diff': S.diff = el.dataset.v; save(); render(); toast(`Difficulty: ${DIFF[S.diff].label}. Applies from tomorrow.`); break;
    case 'gear': { const v = el.dataset.v; S.gear = S.gear.includes(v) ? S.gear.filter(x => x !== v) : [...S.gear, v]; A.preview = null; save(); render(); break; }
    case 'equip': S.title = el.dataset.id; save(); render(); break;
    case 'accent': setAccent(el.dataset.v); break;
    case 'fx': toggleFx(); break;
    case 'sound': toggleSound(); break;
    case 'export': exportData(); break;
    case 'import': $('#importFile').click(); break;
    case 'reset':
      modal(`<div class="win warn-win"><div class="win-title"><i>${ic('alert')}</i>Warning</div><p class="sys-msg">Delete ALL progress? Level, stats, records, and history will be erased permanently. Export a save first if unsure.</p>
        <p><button class="btn danger" data-act="reset-ok">Erase everything</button> <button class="btn ghost" data-act="close">Cancel</button></p></div>`); break;
    case 'reset-ok': (async () => {
      localStorage.removeItem(KEY); if (!Cloud.user) localStorage.removeItem(OLD_KEY);
      if (Cloud.user) await Cloud.remove();
      S = fresh(); A.preview = null; CH.length = 0; tab = 'quests'; closeModal(); side.innerHTML = ''; main.innerHTML = ''; enterApp();
    })(); break;
    case 'logout': (async () => { await Cloud.signOut(); location.reload(); })(); break;
    case 'syncnow': Cloud.queue(S); Cloud.flush().then(() => toast(Cloud.status === 'synced' ? 'Cloud save is up to date.' : 'Sync failed. Will retry.')); break;
    case 'authmode': authMode(el.dataset.v); break;
    case 'guest': hideAuth(); GUEST = true; enterApp(); break;
    case 'forgot': { const em = $('#auEmail').value.trim(); if (!em) { authMsg('Enter your email first.', true); break; } Cloud.reset(em).then(() => authMsg('Password reset email sent.'), e => authMsg(e.message, true)); break; }
  }
});

document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.classList.contains('rng')) {
    const it = Q().items[+t.dataset.i]; it.progress = parseFloat(t.value);
    const row = t.closest('.obj'); $('.cnt', row).textContent = `${fmtN(it.progress)} / ${fmtN(it.target)} ${unitLabel(it.unit)}`;
    t.style.setProperty('--p', `${(it.progress / it.target) * 100}%`);
    row.classList.toggle('done', isDone(it));
  } else if (t.id === 'dbSearch') { DB.q = t.value; DB.pinned = false; updateDb(); }
  else if (t.id === 'palIn') { PAL.q = t.value; PAL.sel = 0; updatePal(); }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.classList.contains('rng')) { const i = +t.dataset.i, it = Q().items[i]; if (isDone(it)) { FLASH = i; SFX.play('ok'); } save(); render(); }
  else if (t.id === 'splitSel') { A.split = t.value; A.preview = genPreview(A.split); render(); }
  else if (t.dataset && t.dataset.field) {
    const f = t.dataset.field, v = t.value.trim();
    if (f === 'name') S.profile.name = (v || S.profile.name).slice(0, 20);
    else { const n = parseFloat(v); if (n > 0) { S.profile[f] = n; if (f === 'mass') { const last = S.measures[S.measures.length - 1]; if (last && last.date === today()) last.v = n; else S.measures.push({ date: today(), v: n }); } } }
    save(); renderSide(); renderHeader(); toast('Profile updated.');
  }
});
document.addEventListener('keydown', ev => {
  if (palOpen()) {
    if (ev.key === 'Escape') { ev.preventDefault(); closePalette(); }
    else if (ev.key === 'ArrowDown') { ev.preventDefault(); PAL.sel = (PAL.sel + 1) % Math.max(1, PAL.items.length); updatePal(); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); PAL.sel = (PAL.sel - 1 + PAL.items.length) % Math.max(1, PAL.items.length); updatePal(); }
    else if (ev.key === 'Enter') { ev.preventDefault(); runPal(PAL.sel); }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); closePalette(); }
    return;
  }
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
  const modalOpen = !$('#modal').classList.contains('hidden');
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); openPalette(); return; }
  if (ev.key === 'Escape' && modalOpen && S.profile.name && !$('.raid')) { closeModal(); return; }
  if (ev.key === 'Enter') {
    if (ev.target.id === 'obName') $('[data-act="register"]').click();
    if (ev.target.id === 'chatIn') ask(ev.target.value);
    return;
  }
  if (!typing && !modalOpen && S.profile.name && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
    if (ev.key === '/') { ev.preventDefault(); openPalette(); }
    else if (/^[1-5]$/.test(ev.key)) goTab(TABS[+ev.key - 1].id);
  }
});
$('#modal').addEventListener('mousedown', ev => { if (ev.target.id === 'modal' && S.profile.name && !$('.raid')) closeModal(); });
$('#palette').addEventListener('mousedown', ev => { if (ev.target.id === 'palette') closePalette(); });
$('#importFile').addEventListener('change', ev => { const f = ev.target.files[0]; if (f) importData(f); ev.target.value = ''; });

/* =====================================================================
   BOOT
   ===================================================================== */
let GUEST = false, authBusy = false;
const parseJ = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const stamp = r => (r && r.v === 2 ? r.savedAt || 1 : 0);

function showAuth() {
  const a = $('#auth'); a.classList.remove('hidden'); document.body.classList.add('locked');
  a.innerHTML = `<div class="auth-box">
    <div class="auth-brand"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 43 14v20L24 45 5 34V14z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 12l9 5v10l-9 9-9-9V17z" fill="currentColor" opacity=".25"/><path d="M17 24h14M24 17v14" stroke="currentColor" stroke-width="2"/></svg>
      <div><div class="eyebrow">SYSTEM ACCESS</div><h2>HUNTER<span>SYSTEM</span></h2></div></div>
    <div class="auth-tabs"><button data-act="authmode" data-v="in" id="auTabIn">SIGN IN</button><button data-act="authmode" data-v="up" id="auTabUp">REGISTER</button></div>
    <form id="auForm" novalidate>
      <label>Email<input id="auEmail" type="email" autocomplete="email" placeholder="player@system.net" required></label>
      <label>Password<input id="auPass" type="password" autocomplete="current-password" placeholder="Minimum 6 characters" required></label>
      <div class="auth-msg" id="auMsg" role="alert"></div>
      <button class="btn go" id="auGo" type="submit">Authenticate</button>
    </form>
    <div class="auth-alt"><button class="link" data-act="forgot">Forgot password?</button><button class="link" data-act="guest">Continue as guest (this device only)</button></div>
    <p class="dim small">Your progress is saved to your account and syncs across devices.</p></div>`;
  authMode('in'); setTimeout(() => $('#auEmail').focus(), 60);
  $('#auForm').addEventListener('submit', async ev => {
    ev.preventDefault(); if (authBusy) return;
    const email = $('#auEmail').value.trim(), pw = $('#auPass').value, up = $('#auForm').dataset.mode === 'up';
    if (!/^\S+@\S+\.\S+$/.test(email)) return authMsg('Enter a valid email address.', true);
    if (pw.length < 6) return authMsg('Password must be at least 6 characters.', true);
    authBusy = true; $('#auGo').disabled = true; authMsg(up ? 'Creating account…' : 'Verifying credentials…');
    try {
      if (up) {
        const r = await Cloud.signUp(email, pw);
        if (r.confirm) { authMsg('Account created. Check your email to confirm, then sign in.'); authMode('in'); authBusy = false; $('#auGo').disabled = false; return; }
      } else await Cloud.signIn(email, pw);
      hideAuth(); SFX.play('ok'); await enterApp();
    } catch (e) {
      authMsg(/invalid login/i.test(e.message) ? 'Wrong email or password.' : e.message, true); SFX.play('warn');
    }
    authBusy = false; $('#auGo').disabled = false;
  });
}
function hideAuth() { const a = $('#auth'); a.classList.add('hidden'); a.innerHTML = ''; document.body.classList.remove('locked'); }
function authMode(m) {
  const f = $('#auForm'); if (!f) return; f.dataset.mode = m;
  $('#auTabIn').classList.toggle('active', m === 'in'); $('#auTabUp').classList.toggle('active', m === 'up');
  $('#auGo').textContent = m === 'up' ? 'Create account' : 'Authenticate';
  $('#auPass').autocomplete = m === 'up' ? 'new-password' : 'current-password';
  authMsg('');
}
function authMsg(t, bad) { const m = $('#auMsg'); if (m) { m.textContent = t; m.classList.toggle('bad', !!bad); } }

/* Load the right save for the signed-in account: newest of cloud / this-device copy / pre-account save. */
async function loadAccount() {
  KEY = BASE_KEY + ':' + Cloud.user.id;
  let remote = null, offline = false;
  try { remote = await Cloud.pull(); } catch { offline = true; }
  if (!Cloud.user) { KEY = BASE_KEY; throw new Error('session expired'); }
  const local = parseJ(KEY);
  let legacy = null;
  if (!remote && !local) { const l = parseJ(BASE_KEY); if (l && l.v === 2 && l.profile && l.profile.name) legacy = l; }
  const best = [remote, local, legacy].filter(Boolean).sort((a, b) => stamp(b) - stamp(a))[0];
  if (best) merge(best); else S = fresh();
  if (best && best !== remote && !offline) { save(); await Cloud.flush(); } else if (best) localStorage.setItem(KEY, JSON.stringify(S));
  if (offline) toast('Offline: using the copy saved on this device.');
}
async function enterApp() {
  if (Cloud.user) await loadAccount(); else { KEY = BASE_KEY; load(); }
  SFX.set(S.sound !== false); lastDay = today(); applyUI(); renderNav(); renderAccountBtn();
  if (!S.profile.name) { if (S.introSeen) onboard(); else intro(); return; }
  const missed = rollDay();
  render(true);
  if (missed) showPenalty(missed);
}
function renderAccountBtn() {
  const b = $('#btnAccount'); if (!b) return;
  b.innerHTML = ic('user'); b.title = Cloud.user ? `Account: ${Cloud.user.email}` : 'Sign in to sync';
  b.dataset.act = Cloud.user ? 'tab' : 'logout'; b.dataset.tab = 'hunter';
  if (!Cloud.user) b.dataset.act = 'logout';
  paintSync();
}
function paintSync() {
  const d = $('#syncDot'); if (!d) return;
  const s = Cloud.user ? Cloud.status : 'local';
  d.className = 'sync ' + s;
  d.title = ({ local: 'Guest: saved on this device only', idle: 'Cloud save ready', synced: 'Saved to cloud', syncing: 'Saving…', pending: 'Saving…', error: 'Sync error, will retry', offline: 'Offline, will sync later' })[s] || '';
  d.querySelector('span').textContent = ({ local: 'GUEST', idle: 'CLOUD', synced: 'SYNCED', syncing: 'SAVING', pending: 'SAVING', error: 'RETRY', offline: 'OFFLINE' })[s] || '';
}
Cloud.onStatus(() => { paintSync(); if (tab === 'hunter' && S.profile.name) { const x = $('#acStatus'); if (x) x.textContent = $('#syncDot span').textContent; } });
addEventListener('online', () => Cloud.flush());
addEventListener('pagehide', () => { if (Cloud.user) Cloud.flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && Cloud.user) Cloud.flush(); });

async function start() {
  renderNav(); FX.setAccent();
  if (Cloud.restore()) { try { await enterApp(); return; } catch { /* session invalid */ } }
  const g = parseJ(BASE_KEY);
  showAuth();
  if (g && g.profile && g.profile.name) authMsg('Guest save found on this device. Sign in to keep it in the cloud.');
}
FX.init();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
start();
})();
