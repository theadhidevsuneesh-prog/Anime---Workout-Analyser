/* Exercise database for the Hunter System.
   Row: [name, muscle, gear, tier(1-3), sets, reps (or seconds / km), unit, how-to] */
const GEAR = {
  bodyweight: 'Bodyweight',
  bar: 'Pull-up / dip bar',
  dumbbell: 'Dumbbells',
  barbell: 'Barbell',
  kettlebell: 'Kettlebell',
  bands: 'Resistance bands',
  rope: 'Jump rope',
};

const MUSCLES = {
  chest: 'Chest',
  back: 'Back',
  legs: 'Legs',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  core: 'Core',
  cardio: 'Cardio',
};

const EX_RAW = [
  // CHEST
  ['Push-ups', 'chest', 'bodyweight', 1, 3, 12, 'reps', 'Hands just wider than shoulders, body in one straight line. Lower until your chest is a fist above the floor, then press up. Do not let the hips sag.'],
  ['Incline Push-ups', 'chest', 'bodyweight', 1, 3, 12, 'reps', 'Hands on a bench or sturdy table. Same form as a push-up. An easier angle, ideal for building up to full push-ups.'],
  ['Wide Push-ups', 'chest', 'bodyweight', 1, 3, 10, 'reps', 'Hands well outside shoulder width. Lower slowly to stretch the chest, then drive up.'],
  ['Diamond Push-ups', 'chest', 'bodyweight', 2, 3, 10, 'reps', 'Thumbs and index fingers form a diamond under your chest. Elbows brush your ribs. Heavy on triceps.'],
  ['Decline Push-ups', 'chest', 'bodyweight', 2, 3, 10, 'reps', 'Feet elevated on a chair or bench. Keep your core tight and press through the upper chest and shoulders.'],
  ['Archer Push-ups', 'chest', 'bodyweight', 3, 3, 6, 'reps', 'Very wide hands. Lower toward one hand while the other arm stays straight, then alternate sides.'],
  ['Clap Push-ups', 'chest', 'bodyweight', 3, 3, 8, 'reps', 'Explode off the floor hard enough to clap, then land softly with bent elbows.'],
  ['Dips', 'chest', 'bar', 2, 3, 10, 'reps', 'On parallel bars, lean slightly forward and lower until elbows hit 90 degrees. Press back up without shrugging.'],
  ['Dumbbell Bench Press', 'chest', 'dumbbell', 2, 4, 10, 'reps', 'Lie on a bench, dumbbells over your chest. Lower to chest level with control, then press up and slightly in.'],
  ['Dumbbell Flyes', 'chest', 'dumbbell', 2, 3, 12, 'reps', 'Arms slightly bent, open wide like a hug until you feel the chest stretch, then squeeze back together.'],
  ['Barbell Bench Press', 'chest', 'barbell', 2, 4, 8, 'reps', 'Feet planted, shoulder blades pinched. Lower the bar to mid chest, press straight up. Use a spotter for heavy sets.'],
  // BACK
  ['Pull-ups', 'back', 'bar', 2, 3, 6, 'reps', 'Overhand grip just outside shoulders. Pull your chest toward the bar, lead with the elbows, lower fully under control.'],
  ['Chin-ups', 'back', 'bar', 2, 3, 6, 'reps', 'Underhand shoulder-width grip. Pull until your chin clears the bar. Works the back and biceps together.'],
  ['Inverted Rows', 'back', 'bar', 1, 3, 10, 'reps', 'Hang under a low bar or sturdy table, body straight. Pull your chest to the bar and squeeze the shoulder blades.'],
  ['Superman Hold', 'back', 'bodyweight', 1, 3, 20, 'sec', 'Lie face down. Lift arms, chest and legs together and hold, squeezing the glutes and lower back.'],
  ['Dumbbell Rows', 'back', 'dumbbell', 1, 3, 12, 'reps', 'One hand and knee on a bench. Row the dumbbell to your hip, keep your back flat, and pause at the top.'],
  ['Barbell Rows', 'back', 'barbell', 2, 4, 8, 'reps', 'Hinge to about 45 degrees with a flat back. Row the bar to your lower ribs and lower slowly.'],
  ['Band Pull-Aparts', 'back', 'bands', 1, 3, 15, 'reps', 'Hold a band at chest height with straight arms. Pull it apart until it touches the chest. Great for posture.'],
  ['Deadlift', 'back', 'barbell', 3, 4, 5, 'reps', 'Bar over mid-foot, flat back, chest up. Push the floor away and stand tall, then hinge back down with control.'],
  // LEGS
  ['Bodyweight Squats', 'legs', 'bodyweight', 1, 3, 20, 'reps', 'Feet shoulder-width, chest up. Sit back and down until thighs are parallel, then drive up through the heels.'],
  ['Lunges', 'legs', 'bodyweight', 1, 3, 12, 'reps', 'Step forward, drop the back knee toward the floor, front shin vertical. Push back to standing and alternate legs.'],
  ['Glute Bridges', 'legs', 'bodyweight', 1, 3, 15, 'reps', 'On your back, knees bent. Drive the hips up and squeeze the glutes hard at the top for a second.'],
  ['Wall Sit', 'legs', 'bodyweight', 1, 3, 45, 'sec', 'Back flat on a wall, thighs parallel to the floor. Hold. Your legs will burn.'],
  ['Calf Raises', 'legs', 'bodyweight', 1, 3, 20, 'reps', 'Rise onto the balls of your feet, pause at the top, and lower slowly. Use a step for extra range.'],
  ['Jump Squats', 'legs', 'bodyweight', 2, 3, 12, 'reps', 'Squat down, then explode upward. Land softly and go straight into the next rep.'],
  ['Bulgarian Split Squats', 'legs', 'bodyweight', 2, 3, 10, 'reps', 'Rear foot on a bench. Lower straight down on the front leg, keep your torso tall, and push up. Do all reps per side.'],
  ['Pistol Squats', 'legs', 'bodyweight', 3, 3, 5, 'reps', 'Single-leg squat with the other leg extended. Hold a support at first if needed. Brutal on balance and strength.'],
  ['Goblet Squat', 'legs', 'dumbbell', 1, 3, 12, 'reps', 'Hold a dumbbell at your chest and squat deep, elbows inside the knees. Keeps the torso upright.'],
  ['Romanian Deadlift', 'legs', 'dumbbell', 2, 3, 10, 'reps', 'Soft knees, push hips back with a flat spine until you feel the hamstrings stretch, then drive the hips forward.'],
  ['Barbell Back Squat', 'legs', 'barbell', 2, 4, 8, 'reps', 'Bar across the upper back, brace your core, squat to parallel or below and stand. Use safeties or a spotter.'],
  ['Kettlebell Swings', 'legs', 'kettlebell', 2, 4, 15, 'reps', 'Hinge, hike the bell back, then snap the hips forward to float it to chest height. Power comes from the hips, not the arms.'],
  // SHOULDERS
  ['Pike Push-ups', 'shoulders', 'bodyweight', 2, 3, 10, 'reps', 'Hips high in an inverted V. Lower the top of your head toward the floor and press back up.'],
  ['Handstand Hold (wall)', 'shoulders', 'bodyweight', 3, 3, 20, 'sec', 'Kick up against a wall, arms locked, body tight. Build up slowly and keep the core braced.'],
  ['Dumbbell Shoulder Press', 'shoulders', 'dumbbell', 1, 3, 10, 'reps', 'Dumbbells at shoulder height. Press overhead without arching your back and lower under control.'],
  ['Lateral Raises', 'shoulders', 'dumbbell', 1, 3, 15, 'reps', 'Lift light dumbbells out to the sides to shoulder height, lead with the elbows, and lower slowly.'],
  ['Overhead Press', 'shoulders', 'barbell', 2, 4, 8, 'reps', 'Bar at collarbone, squeeze the glutes, press straight overhead and move your head through at the top.'],
  ['Band Face Pulls', 'shoulders', 'bands', 1, 3, 15, 'reps', 'Anchor the band at face height. Pull to your forehead with elbows high. Fixes rounded shoulders.'],
  // ARMS
  ['Bench Dips', 'arms', 'bodyweight', 1, 3, 12, 'reps', 'Hands on a bench behind you, legs out. Lower until elbows are 90 degrees, then press up. Triceps burner.'],
  ['Dumbbell Curls', 'arms', 'dumbbell', 1, 3, 12, 'reps', 'Elbows pinned to your sides. Curl up, squeeze, and lower slowly. No swinging.'],
  ['Hammer Curls', 'arms', 'dumbbell', 1, 3, 12, 'reps', 'Palms face each other. Curl up and down. Hits the forearms and brachialis.'],
  ['Overhead Triceps Extension', 'arms', 'dumbbell', 1, 3, 12, 'reps', 'Hold one dumbbell overhead with both hands, lower behind your head, and extend. Elbows stay close.'],
  ['Band Curls', 'arms', 'bands', 1, 3, 15, 'reps', 'Stand on the band and curl the handles up. Constant tension all the way through.'],
  // CORE
  ['Sit-ups', 'core', 'bodyweight', 1, 3, 20, 'reps', 'Knees bent, arms crossed. Curl all the way up and lower under control. Avoid yanking on your neck.'],
  ['Plank', 'core', 'bodyweight', 1, 3, 45, 'sec', 'Forearms down, body in one straight line. Squeeze glutes and abs and breathe. Do not let the hips drop.'],
  ['Bicycle Crunches', 'core', 'bodyweight', 1, 3, 20, 'reps', 'Opposite elbow to opposite knee, slow and controlled. Shoulders stay off the floor.'],
  ['Russian Twists', 'core', 'bodyweight', 1, 3, 20, 'reps', 'Lean back with feet raised, and rotate your torso side to side. Hold a weight to progress.'],
  ['Mountain Climbers', 'core', 'bodyweight', 1, 3, 40, 'sec', 'In a high plank, drive the knees to the chest quickly while keeping the hips level.'],
  ['Leg Raises', 'core', 'bodyweight', 2, 3, 12, 'reps', 'Lie flat, legs straight. Lift to vertical and lower without touching the floor. Lower back stays down.'],
  ['Hollow Body Hold', 'core', 'bodyweight', 2, 3, 30, 'sec', 'Lower back pressed down, arms and legs extended just off the floor. The gymnast staple.'],
  ['Hanging Leg Raises', 'core', 'bar', 3, 3, 10, 'reps', 'Hang from a bar and raise straight legs to the bar without swinging.'],
  // CARDIO
  ['Easy Run', 'cardio', 'bodyweight', 1, 1, 3, 'km', 'Conversational pace. You should be able to speak in short sentences. Build a base before chasing speed.'],
  ['Jumping Jacks', 'cardio', 'bodyweight', 1, 3, 40, 'reps', 'Classic full-body warm-up that raises your heart rate fast. Land lightly.'],
  ['High Knees', 'cardio', 'bodyweight', 1, 3, 40, 'sec', 'Run in place and drive the knees above hip height. Pump the arms.'],
  ['Shadow Boxing', 'cardio', 'bodyweight', 1, 3, 60, 'sec', 'Light on your feet, throw combos, stay moving. Fun and a surprisingly good cardio burn.'],
  ['Burpees', 'cardio', 'bodyweight', 2, 3, 10, 'reps', 'Drop to a push-up, jump the feet in, then explode upward with a jump. The full-body gate boss.'],
  ['Sprint Intervals', 'cardio', 'bodyweight', 2, 6, 20, 'sec', 'All-out sprint for the work time, then walk back and rest equally. Aim for high quality on every rep.'],
  ['Jump Rope', 'cardio', 'rope', 1, 4, 60, 'sec', 'Small hops on the balls of your feet, wrists doing the turning. Great for agility and endurance.'],
];

const EXERCISES = EX_RAW.map((r, i) => ({
  id: i, name: r[0], muscle: r[1], gear: r[2], tier: r[3],
  sets: r[4], reps: r[5], unit: r[6], how: r[7],
}));
