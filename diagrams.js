/* Animated stick-figure movement diagrams (inline SVG + SMIL, no JS animation). */
const Diagram = (() => {
  const an = (attr, a, b) =>
    `<animate attributeName="${attr}" values="${a};${b};${a}" keyTimes="0;.5;1" dur="2.4s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
  const v0 = v => (Array.isArray(v) ? v[0] : v);
  const anims = o => Object.entries(o).filter(([, v]) => Array.isArray(v)).map(([k, v]) => an(k, v[0], v[1])).join('');
  const L = (x1, y1, x2, y2, cls = '') =>
    `<line class="${cls}" x1="${v0(x1)}" y1="${v0(y1)}" x2="${v0(x2)}" y2="${v0(y2)}">${anims({ x1, y1, x2, y2 })}</line>`;
  const C = (cx, cy, r = 9, cls = '') =>
    `<circle class="${cls}" cx="${v0(cx)}" cy="${v0(cy)}" r="${r}">${anims({ cx, cy })}</circle>`;
  const G = '<line class="g" x1="14" y1="116" x2="186" y2="116"/>';
  const standing = (headY = 27) => L(100, 40, 100, 80) + L(100, 80, 90, 116) + L(100, 80, 110, 116) + C(100, headY);

  const P = {
    push: () => G + L(30, 108, 140, [62, 96]) + L(140, [62, 96], 150, 112) + C(156, [50, 84]),
    squat: () => G +
      L(100, 108, [100, 125], [84, 86]) +
      L([100, 125], [84, 86], [100, 88], [60, 88]) +
      L([100, 88], [60, 88], [100, 108], [32, 56]) +
      L([100, 108], [32, 56], [128, 136], [32, 56]) +
      C([100, 108], [20, 44]),
    pull: () => {
      const f = d => [64 + d, 36 + d];
      return '<line class="bar" x1="40" y1="12" x2="160" y2="12"/>' +
        L(70, 12, 88, f(0)) + L(130, 12, 112, f(0)) + L(88, f(0), 112, f(0)) +
        L(100, f(0), 100, f(34)) + L(100, f(34), 94, f(62)) + L(100, f(34), 106, f(62)) + C(100, f(-12));
    },
    press: () => standing() +
      L(100, 42, [78, 86], [46, 8]) + L(100, 42, [122, 114], [46, 8]) +
      L([62, 60], [46, 8], [138, 140], [46, 8], 'bar') + C([62, 60], [46, 8], 5, 'w') + C([138, 140], [46, 8], 5, 'w'),
    curl: () => standing() +
      L(100, 42, 94, 72) + L(94, 72, 94, 98) +
      L(100, 42, 106, 72) + L(106, 72, [110, 128], [102, 50]) + C([110, 128], [102, 50], 5, 'w'),
    situp: () => G +
      L(110, 104, 145, 80) + L(145, 80, 168, 104) +
      L(110, 104, [56, 84], [104, 56]) + C([42, 77], [104, 44]),
    plank: () => `<g class="pulse">${G + L(34, 106, 130, 86) + L(130, 86, 150, 108) + C(142, 74)}</g>`,
    run: () => G + L(100, 66, 106, 34) + C(108, 22) +
      L(100, 66, [70, 130], [112, 100]) + L(100, 66, [130, 70], [100, 112]) +
      L(106, 38, [84, 126], [62, 56]) + L(106, 38, [126, 84], [56, 62]),
    jack: () => C(100, 18) + L(100, 28, 100, 72) +
      L(100, 34, [86, 58], [70, 10]) + L(100, 34, [114, 142], [70, 10]) +
      L(100, 72, [94, 68], 116) + L(100, 72, [106, 132], 116),
    raise: () => standing() +
      L(100, 42, [88, 34], [86, 42]) + L(100, 42, [112, 166], [86, 42]) +
      C([88, 34], [86, 42], 5, 'w') + C([112, 166], [86, 42], 5, 'w'),
    row: () => G + L(96, 78, 90, 116) + L(96, 78, 106, 116) + L(96, 78, 142, 56) + C(152, 50) +
      L(142, 56, [142, 124], [104, 70]) + C([142, 124], [104, 70], 5, 'w'),
    hinge: () => G + L(96, 70, 90, 116) + L(96, 70, 102, 116) + L(96, 70, [96, 134], [30, 54]) +
      C([96, 146], [18, 59]) + L([96, 134], [30, 54], [96, 134], [66, 90]) + C([96, 134], [66, 90], 6, 'w'),
    bridge: () => G + L(40, 106, [96, 100], [106, 74]) + L([96, 100], [106, 74], 126, 78) + L(126, 78, 134, 108) + C(28, 106),
  };

  const BY_MUSCLE = { chest: 'push', back: 'row', legs: 'squat', shoulders: 'press', biceps: 'curl', triceps: 'press', core: 'situp', cardio: 'jack' };
  const RULES = [
    [/pike|handstand|press|dips/i, null], // resolved below
    [/pull-ups|chin-ups/i, 'pull'],
    [/push-ups/i, 'push'],
    [/rows|pull-aparts|face pulls/i, 'row'],
    [/superman|bridge|hip thrust/i, 'bridge'],
    [/deadlift|swings/i, 'hinge'],
    [/squat|lunge|step-ups|wall sit|calf/i, 'squat'],
    [/curl|extension|pushdown|skull/i, 'curl'],
    [/raises|flyes/i, 'raise'],
    [/plank|hold|mountain/i, 'plank'],
    [/sit-ups|crunch|twist|dead bug/i, 'situp'],
    [/run|sprint|knees|shadow|stair/i, 'run'],
    [/jack|burpee|jump|rope/i, 'jack'],
  ];
  function patternFor(e) {
    if (/leg raises|hanging/i.test(e.name)) return 'situp';
    if (/dips/i.test(e.name)) return 'push';
    if (/pike|handstand|press/i.test(e.name)) return /bench press/i.test(e.name) ? 'push' : 'press';
    for (const [re, p] of RULES) if (p && re.test(e.name)) return p;
    return BY_MUSCLE[e.muscle] || 'jack';
  }
  function svg(e) {
    const p = patternFor(e);
    return `<svg class="fig" viewBox="0 0 200 130" role="img" aria-label="Animated movement diagram for ${e.name}">${P[p]()}</svg>`;
  }
  function render(e) {
    return `<div class="diagram">${svg(e)}<div class="diagram-cap">${patternFor(e).toUpperCase()} TRAJECTORY MODEL</div></div>`;
  }
  return { svg, render, patternFor };
})();
