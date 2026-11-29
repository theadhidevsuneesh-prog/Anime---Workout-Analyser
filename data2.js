/* v2 data: arm split, extra exercises, form tips, titles, achievements, shadows */
(function () {
  // split the old "arms" group
  EXERCISES.forEach(e => { if (e.muscle === 'arms') e.muscle = /curl/i.test(e.name) ? 'biceps' : 'triceps'; });

  const extra = [
    ['Close-Grip Push-ups', 'triceps', 'bodyweight', 1, 3, 10, 'reps', 'Hands shoulder-width or narrower, elbows brushing your ribs as you lower. Press up hard through the triceps.'],
    ['Band Triceps Pushdown', 'triceps', 'bands', 1, 3, 15, 'reps', 'Anchor a band overhead, pin your elbows at your sides, and push the handles down until your arms lock out.'],
    ['Skull Crushers', 'triceps', 'barbell', 2, 3, 10, 'reps', 'Lie on a bench with the bar over your chest. Bend only at the elbows to lower toward your forehead, then extend.'],
    ['Close-Grip Bench Press', 'triceps', 'barbell', 2, 4, 8, 'reps', 'Hands about shoulder-width on the bar. Lower to the lower chest with elbows tucked, then press up.'],
    ['Concentration Curl', 'biceps', 'dumbbell', 1, 3, 12, 'reps', 'Seated, with your elbow braced on your inner thigh. Curl slowly, squeeze at the top, and lower fully.'],
    ['Barbell Curl', 'biceps', 'barbell', 1, 3, 10, 'reps', 'Shoulder-width underhand grip, elbows pinned. Curl the bar to your chest without swinging.'],
    ['Arnold Press', 'shoulders', 'dumbbell', 2, 3, 10, 'reps', 'Start with palms facing you at chest height, rotate them outward as you press overhead, then reverse on the way down.'],
    ['Front Raises', 'shoulders', 'dumbbell', 1, 3, 12, 'reps', 'Lift light dumbbells straight in front to shoulder height, then lower slowly with no momentum.'],
    ['Hip Thrust', 'legs', 'barbell', 2, 4, 10, 'reps', 'Upper back on a bench, bar over your hips. Drive up until your body is flat, squeeze the glutes, and lower with control.'],
    ['Step-ups', 'legs', 'bodyweight', 1, 3, 12, 'reps', 'Step onto a sturdy bench or stair and drive through that heel until you stand tall. Alternate legs.'],
    ['Side Plank', 'core', 'bodyweight', 1, 3, 30, 'sec', 'On one forearm with the body in a straight line from head to feet. Hold, then switch sides.'],
    ['Dead Bug', 'core', 'bodyweight', 1, 3, 12, 'reps', 'On your back, arms up and knees at 90 degrees. Lower the opposite arm and leg while your lower back stays glued to the floor.'],
    ['Tuck Jumps', 'cardio', 'bodyweight', 2, 3, 10, 'reps', 'Jump explosively and pull both knees toward your chest. Land softly and reset before the next jump.'],
    ['Stair Climb', 'cardio', 'bodyweight', 1, 4, 60, 'sec', 'Climb steps at a brisk pace, driving through your heels. Walk down to recover.'],
    ['Reverse Snow Angels', 'back', 'bodyweight', 1, 3, 12, 'reps', 'Lie face down with arms by your hips. Lift your chest slightly and sweep the arms in a wide arc overhead and back, squeezing the shoulder blades.'],
    ['Prone Y Raises', 'back', 'bodyweight', 1, 3, 12, 'reps', 'Face down, arms forming a Y overhead with thumbs up. Lift the arms off the floor, pause, and lower slowly. Great for the upper back.'],
    ['Isometric Towel Curl', 'biceps', 'bodyweight', 1, 3, 20, 'sec', 'Loop a towel under one foot, hold both ends, and curl up while resisting with the leg. Hold the squeeze, then switch sides.'],
    ['Plank Shoulder Taps', 'shoulders', 'bodyweight', 1, 3, 20, 'reps', 'In a high plank, tap each shoulder with the opposite hand while keeping the hips from rocking. Wider feet make it easier.'],
  ];
  extra.forEach(r => EXERCISES.push({ id: EXERCISES.length, name: r[0], muscle: r[1], gear: r[2], tier: r[3], sets: r[4], reps: r[5], unit: r[6], how: r[7] }));

  const TIPS = {
    chest: 'Keep your shoulder blades pinned back and your elbows about 45 degrees from the torso. Flaring them to 90 degrees strains the shoulder joint.',
    back: 'Lead with the elbows, not the hands. Keep the spine neutral: no rounding, no swinging to cheat reps.',
    legs: 'Knees track over the toes, heels stay planted, and the spine stays neutral. Never let the knees cave inward.',
    shoulders: 'Brace the core and do not arch the lower back. Stop the set if you feel a pinch at the front of the shoulder.',
    biceps: 'Pin the elbows at your sides and do not swing the torso to lift. Control the lowering phase.',
    triceps: 'Keep the elbows tucked and stable. Lock out each rep without snapping the joint.',
    core: 'Breathe steadily and keep the lower back neutral. End the set when form breaks, not when you get bored.',
    cardio: 'Land softly, stay tall, and build volume gradually. Sharp joint pain means stop.',
  };
  const TIP_OVERRIDE = {
    'Deadlift': 'Bar over mid-foot, flat back, lats tight. Never round the lower back under load. Drop the weight if form slips.',
    'Barbell Back Squat': 'Brace hard before each rep, keep the chest up, and use safety arms or a spotter. Depth only as deep as you can keep the back flat.',
    'Barbell Bench Press': 'Feet planted, shoulder blades pinched, and always use a spotter or safeties for heavy sets.',
    'Pull-ups': 'Start each rep from a full hang with shoulders engaged. Do not kip or jerk yourself up.',
    'Plank': 'Squeeze glutes and abs so the hips neither sag nor pike. Stop when the lower back starts to dip.',
    'Burpees': 'Land softly, keep the core tight in the plank, and slow down rather than letting the back sag.',
    'Easy Run': 'Keep a conversational pace. Increase weekly distance by no more than about 10 percent to protect shins and knees.',
    'Pistol Squats': 'Hold a support until balance and ankle mobility are solid. Lower slowly to protect the knee.',
    'Handstand Hold (wall)': 'Keep the ribs down and arms locked. Come down immediately if the wrists or shoulders complain.',
    'Kettlebell Swings': 'It is a hip hinge, not a squat or a front raise. Keep the back flat and snap the hips.',
  };
  EXERCISES.forEach(e => {
    e.rest = e.unit === 'km' ? 0 : e.muscle === 'cardio' ? 45 : 30 + e.tier * 30;
    e.tip = TIP_OVERRIDE[e.name] || TIPS[e.muscle];
  });
})();

const TITLES = [
  { id: 'awakened', name: 'The Re-Awakened', desc: 'Default title' },
  { id: 'wolf', name: 'The Lone Wolf', desc: 'Reach level 10' },
  { id: 'earlybird', name: 'Dawn Walker', desc: 'Clear a daily quest before 8 AM' },
  { id: 'unbroken', name: 'The Unbroken', desc: 'Reach a 7-day streak' },
  { id: 'gatecrusher', name: 'Gate Crusher', desc: 'Clear 5 custom dungeons' },
  { id: 'ironwill', name: 'Iron Will', desc: 'Reach a 30-day streak' },
  { id: 'elite', name: 'Elite Hunter', desc: 'Reach B-rank' },
  { id: 'monarch', name: 'Shadow Monarch', desc: 'Reach S-rank' },
];

const ACHIEVEMENTS = [
  { id: 'first', name: 'First Blood', desc: 'Clear your first daily quest', test: s => s.done >= 1 },
  { id: 'q10', name: 'Routine Forged', desc: 'Clear 10 daily quests', test: s => s.done >= 10 },
  { id: 'q50', name: 'No Days Off', desc: 'Clear 50 daily quests', test: s => s.done >= 50 },
  { id: 'q100', name: 'Centurion', desc: 'Clear 100 daily quests', test: s => s.done >= 100 },
  { id: 's3', name: 'Warming Up', desc: '3-day streak', test: s => s.best >= 3 },
  { id: 's7', name: 'The Unbroken', desc: '7-day streak', test: s => s.best >= 7, title: 'unbroken' },
  { id: 's14', name: 'Fortnight', desc: '14-day streak', test: s => s.best >= 14 },
  { id: 's30', name: 'Iron Will', desc: '30-day streak', test: s => s.best >= 30, title: 'ironwill' },
  { id: 'l5', name: 'Rising', desc: 'Reach level 5', test: s => s.level >= 5 },
  { id: 'l10', name: 'Lone Wolf', desc: 'Reach level 10 (D-rank)', test: s => s.level >= 10, title: 'wolf' },
  { id: 'l20', name: 'Gate Raider', desc: 'Reach level 20 (C-rank)', test: s => s.level >= 20 },
  { id: 'l35', name: 'Elite', desc: 'Reach level 35 (B-rank)', test: s => s.level >= 35, title: 'elite' },
  { id: 'l75', name: 'Monarch', desc: 'Reach level 75 (S-rank)', test: s => s.level >= 75, title: 'monarch' },
  { id: 'raid1', name: 'Raid Leader', desc: 'Finish a guided raid', test: s => s.sessions >= 1 },
  { id: 'raid10', name: 'Veteran Raider', desc: 'Finish 10 guided raids', test: s => s.sessions >= 10 },
  { id: 'dg5', name: 'Gate Crusher', desc: 'Clear 5 custom dungeons', test: s => s.dungeons >= 5, title: 'gatecrusher' },
  { id: 'pr1', name: 'Record Breaker', desc: 'Log a personal record', test: s => Object.keys(s.prs).length >= 1 },
  { id: 'pr10', name: 'Hall of Records', desc: 'Log 10 personal records', test: s => Object.keys(s.prs).length >= 10 },
  { id: 'early', name: 'Dawn Walker', desc: 'Clear a quest before 8 AM', test: s => !!s.flags.early, title: 'earlybird' },
  { id: 'pen', name: 'Survivor', desc: 'Clear a penalty objective', test: s => !!s.flags.penaltyCleared },
  { id: 'arise', name: 'Arise', desc: 'Extract your first shadow', test: s => s.shadows.length >= 1 },
];

const SHADOWS = [
  { id: 'igris', name: 'Igris', role: 'Shadow Knight', at: 10, bonus: 2 },
  { id: 'iron', name: 'Iron', role: 'Iron Guard', at: 25, bonus: 2 },
  { id: 'tank', name: 'Tank', role: 'Bear Vanguard', at: 50, bonus: 3 },
  { id: 'tusk', name: 'Tusk', role: 'Orc Shaman', at: 75, bonus: 3 },
  { id: 'beru', name: 'Beru', role: 'Ant King', at: 100, bonus: 5 },
  { id: 'bellion', name: 'Bellion', role: 'Grand Marshal', at: 200, bonus: 7 },
];
