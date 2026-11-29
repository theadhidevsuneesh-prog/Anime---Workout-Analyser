/* Visual effects: particle network background, level-up burst, number count-up. */
const FX = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let enabled = !reduce, cvs, ctx, W = 0, H = 0, dots = [], sparks = [], raf = 0, rgb = '86,190,255';
  const last = {};

  const mk = () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18 - 0.04, r: Math.random() * 1.3 + 0.4, a: Math.random() * 0.5 + 0.2 });
  function size() {
    if (!cvs) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cvs.width = W * d; cvs.height = H * d; cvs.style.width = W + 'px'; cvs.style.height = H + 'px';
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.max(24, Math.min(70, Math.round((W * H) / 26000)));
    while (dots.length < n) dots.push(mk());
    dots.length = n;
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const p of dots) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; else if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; else if (p.y > H) p.y = 0;
      ctx.fillStyle = `rgba(${rgb},${p.a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    ctx.lineWidth = 0.6;
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i], b = dots[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
        if (d < 11000) { ctx.strokeStyle = `rgba(${rgb},${0.13 * (1 - d / 11000)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }
    if (sparks.length) {
      ctx.globalCompositeOperation = 'lighter';
      sparks = sparks.filter(s => s.life > 0);
      for (const s of sparks) {
        s.x += s.vx; s.y += s.vy; s.vy += 0.04; s.vx *= 0.985; s.life -= 1;
        ctx.fillStyle = `rgba(${s.c},${Math.max(0, s.life / s.max)})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    raf = requestAnimationFrame(frame);
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const start = () => { if (enabled && !raf && cvs && !document.hidden) raf = requestAnimationFrame(frame); };

  return {
    init() {
      cvs = document.getElementById('fx'); if (!cvs) return;
      ctx = cvs.getContext('2d'); size();
      addEventListener('resize', size);
      document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
      start();
    },
    setAccent() { rgb = getComputedStyle(document.documentElement).getPropertyValue('--a-rgb').trim() || rgb; },
    enable(on) { enabled = !!on && !reduce; if (!enabled) { stop(); if (ctx) ctx.clearRect(0, 0, W, H); } else start(); },
    get on() { return enabled; },
    burst(x = W / 2, y = H / 2, n = 120) {
      if (!enabled || !ctx) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = Math.random() * 6 + 1.5, life = 50 + Math.random() * 50;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, r: Math.random() * 1.8 + 0.6, life, max: life, c: Math.random() < 0.25 ? '255,209,102' : rgb });
      }
      start();
    },
    levelUp(label, color) {
      const el = document.createElement('div');
      el.className = 'levelfx'; el.style.setProperty('--lc', color || 'var(--a)');
      el.innerHTML = `<div class="lf-line"></div><div class="lf-txt">${label}</div><div class="lf-line"></div>`;
      document.body.appendChild(el);
      this.burst(W / 2, H / 2, 160);
      setTimeout(() => el.remove(), 2800);
    },
    countUp(root = document) {
      root.querySelectorAll('[data-count]').forEach(el => {
        const to = +el.dataset.count, k = el.dataset.k || '', from = k && k in last ? last[k] : 0;
        if (k) last[k] = to;
        if (!enabled || from === to) { el.textContent = to; return; }
        const t0 = performance.now(), dur = 750;
        const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
    },
  };
})();
