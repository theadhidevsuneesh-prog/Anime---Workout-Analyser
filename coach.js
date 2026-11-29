/* "Architect" coach: a rule-based assistant (not an AI model). Answers come from the exercise database and your stats. */
const Coach = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const compact = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const STOP = new Set(['form', 'workout', 'exercise', 'train', 'with', 'that', 'what', 'much', 'many', 'good', 'have', 'need', 'want', 'plan', 'week', 'tell', 'about', 'proper', 'correct', 'perform', 'technique', 'tips', 'does', 'should', 'would', 'could', 'make', 'harder', 'easier', 'variation', 'mistake', 'mistakes', 'doing']);
  const MUS = [
    ['chest', /chest|pec/], ['back', /\bback\b|\blats?\b/], ['shoulders', /shoulder|delt/], ['biceps', /bicep/], ['triceps', /tricep/],
    ['legs', /\blegs?\b|quad|glute|hamstring|calf|calves/], ['core', /\bcore\b|\babs?\b|six pack|stomach|belly/],
    ['cardio', /cardio|\brun(ning)?\b|endurance|stamina|conditioning|fat loss|lose weight/],
  ];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

  function findExact(text, ex) {
    const t = compact(text);
    let best = null;
    for (const e of ex) { const n = compact(e.name); if (t.includes(n) && (!best || n.length > compact(best.name).length)) best = e; }
    return best;
  }
  function findFuzzy(text, ex) {
    const toks = text.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !STOP.has(w));
    let best = null, score = 0;
    for (const e of ex) {
      const n = compact(e.name);
      for (const w of toks) { const base = w.replace(/s$/, ''); if (n.includes(base) && base.length > score) { score = base.length; best = e; } }
    }
    return best;
  }

  function formCard(e, c) {
    const same = c.ex.filter(x => x.muscle === e.muscle && x.id !== e.id && c.gearOk(x));
    const easier = same.find(x => x.tier < e.tier), harder = same.find(x => x.tier > e.tier);
    return `<b>${esc(e.name)}</b> <span class="dim">· ${esc(c.muscles[e.muscle])} · ${esc(c.gearName[e.gear])}</span><br>
      Target: ${esc(c.fmtPlan(e))}${e.rest ? ` · rest ${e.rest}s` : ''}<br><br>
      <b>[EXECUTION ORDER]</b><br>${esc(e.how)}<br><br>
      <b class="cau">${ic('alert')} POSTURE MODIFIERS</b><br>${esc(e.tip)}
      ${easier ? `<br><br>Too hard? Try <b>${esc(easier.name)}</b>.` : ''}${harder ? `<br>Too easy? Progress to <b>${esc(harder.name)}</b>.` : ''}
      <div class="chat-btns"><button class="btn small" data-act="addex" data-id="${e.id}">+ Add to quest</button>
      <button class="btn small ghost" data-act="dbopen" data-id="${e.id}">Open in database</button></div>`;
  }

  function muscleCard(m, c) {
    const mt = c.tierMax();
    let pool = c.ex.filter(e => e.muscle === m && e.tier <= mt && c.gearOk(e));
    if (!pool.length) pool = c.ex.filter(e => e.muscle === m && c.gearOk(e));
    const pick = shuffle(pool).slice(0, 5);
    if (!pick.length) return `I can't find ${esc(c.muscles[m])} exercises for your current gear. Add equipment in the Hunter tab.`;
    return `Here is a <b>${esc(c.muscles[m])}</b> gate matched to your rank:<ul>${pick.map(e => `<li>${esc(e.name)} — ${esc(c.fmtPlan(e))}</li>`).join('')}</ul>
      Rest ${pick[0].rest || 60}s between sets. Warm up first, and stop a set when form breaks.
      ${pick.length < 3 ? '<br><span class="dim">Only a few options match your gear. Add equipment in the Hunter tab to unlock more.</span>' : ''}
      <div class="chat-btns"><button class="btn small" data-act="addmany" data-ids="${pick.map(e => e.id).join(',')}">+ Add all as bonus</button></div>`;
  }

  function reply(text, c) {
    const t = text.toLowerCase().trim();
    if (!t) return 'Input a query, Hunter.';
    if (/^(hi|hello|hey|yo|sup)\b/.test(t)) return `Greetings, ${esc(c.S.profile.name || 'Hunter')}. Ask me about form, a muscle group, a weekly split, recovery, or how the System works.`;

    const exact = findExact(t, c.ex);
    if (exact) return formCard(exact, c);

    const wantsPlan = /split|schedule|weekly|week plan|routine|program|plan/.test(t);
    const wantsWork = /workout|exercises?|train|recommend|what should|give me|suggest/.test(t);
    const mus = MUS.find(([, re]) => re.test(t));

    if (wantsPlan && !mus) {
      if (c.S.level < 10) {
        return `<b>Beginner plan (3 days/week)</b><ul><li>Mon — Full body gate</li><li>Tue — Rest or easy walk</li><li>Wed — Full body gate</li><li>Thu — Rest</li><li>Fri — Full body gate + cardio</li><li>Sat/Sun — Rest, walk, mobility</li></ul>Use the Architect's <b>Full Body</b> split. Add 5 reps per session once all sets feel easy.`;
      }
      return `<b>5-day split</b><ul><li>Mon — Chest + Triceps</li><li>Tue — Back + Biceps</li><li>Wed — Legs</li><li>Thu — Rest or cardio</li><li>Fri — Shoulders + Core</li><li>Sat — Full body or long run</li><li>Sun — Rest</li></ul>Use your one weekly rest-day pass on whichever day you need most.`;
    }
    if ((wantsWork || wantsPlan) && mus) return muscleCard(mus[0], c);
    if (/full body|whole body/.test(t)) return `Use the <b>Architect</b> on the Quests tab and pick <b>Full Body</b> to summon a balanced gate. It scales to your rank and gear.`;

    if (/form|how (do|to|should)|technique|proper|correct|mistake|easier|harder|variation|tip/.test(t)) {
      const f = findFuzzy(t, c.ex);
      if (f) return formCard(f, c);
    }
    if (mus) return muscleCard(mus[0], c);

    if (/sore|pain|hurt|injur|sprain|strain|dizzy|chest pain|numb/.test(t)) {
      return `<b>Safety first.</b> Muscle soreness 24–72h after training is normal; rest it, walk, and sleep well. <b>Sharp, pinching, joint or radiating pain, dizziness, or chest pain means stop</b> and get it checked by a medical professional. I'm a built-in coach, not a doctor.`;
    }
    if (/protein|diet|eat|food|calor|nutrition|bulk|\bcut\b|lose weight|fat loss|weight loss/.test(t)) {
      const m = Number(c.S.profile.mass) || 70, lo = Math.round(m * 1.6), hi = Math.round(m * 2.2);
      return `General guidance for active adults: about <b>${lo}–${hi} g protein/day</b> at ${m} kg, mostly whole foods, plenty of water, and enough sleep (7–9h). To lose fat, a modest calorie deficit works; to gain muscle, a small surplus. This isn't medical advice. A dietitian can tailor it, especially with health conditions.`;
    }
    if (/rest|recover|tired|fatigue|overtrain|sleep|exhaust/.test(t)) {
      const f = Math.round(c.S.fatigue);
      return f >= 70
        ? `Your fatigue is <b>${f}%</b>, which is high. Today's quest will be eased. Consider using your <b>rest-day pass</b>, sleep 8h, hydrate, and walk lightly.`
        : `Your fatigue is <b>${f}%</b>. That's manageable. Fatigue falls 30 points per day, so consistent training with sleep keeps it healthy. Take a rest day if it climbs past 70%.`;
    }
    if (/xp|level|rank|stat|penalty|hp\b|mp\b|shadow|streak|how.*work|system/.test(t)) {
      return `<b>How the System works</b><ul>
        <li>Clear every objective, then claim: 100 XP + rank bonus + streak bonus (+25 per bonus objective).</li>
        <li>Missing a day costs 30 XP, 25 HP, your streak, and adds a penalty objective.</li>
        <li>Fatigue builds as you train (−30/day). Above 60% your quest is eased.</li>
        <li>Ranks: E 1–9, D 10–19, C 20–34, B 35–49, A 50–74, S 75+.</li>
        <li>Shadows are extracted at 10, 25, 50, 75, 100 and 200 cleared quests and give permanent XP bonuses.</li></ul>`;
    }
    if (/motivat|lazy|quit|give up|can't|cant|discipline|bored/.test(t)) {
      return `The System doesn't ask you to feel ready, only to start. Do the <b>first set</b> and let momentum do the rest. A 10-minute session still keeps your streak alive. You have ${c.S.streak} day(s) on the board; don't let them go to waste.`;
    }
    return `I didn't catch that. Try: "form for push-ups", "chest workout", "weekly split", "protein needs", "am I overtraining", or "how does XP work". I answer from the exercise database and your stats. I'm a rule-based coach, not an AI model.`;
  }

  return { reply };
})();
