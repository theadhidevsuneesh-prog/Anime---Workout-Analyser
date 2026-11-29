# Anime - Workout Analyser

> **"Arise."** A Solo Leveling style fitness tracker where your daily workout is a System quest, your body is the character sheet, and skipping a day has consequences.

**Live app:** https://hunter-system-sepia.vercel.app

## Features

| Area | What it does |
| --- | --- |
| **Daily Quests** | A new quest every day, scaled to your level, rank (E to S) and difficulty. Track each objective with sliders, +/- buttons or a guided raid with set and rest timers. |
| **System rules** | XP, levels, stat points, HP / MP / fatigue, streaks, penalties for missed days, a weekly rest-day pass, shadow army bonuses, titles and achievements. |
| **Dungeon Architect** | Generate custom workouts by muscle group or full body, matched to your rank and the gear you own. Bind it as the day's quest or add it as bonus objectives. |
| **Exercise Database** | 75+ exercises with step-by-step form, posture tips and animated stick-figure diagrams. Search, filter by muscle or gear, favourite, and log personal records. |
| **AI Architect** | A coach that answers any question (training, nutrition, recovery, how the System works). Knows your level, stats, gear and today's quest. Falls back to a built-in rule-based coach for guests or when offline. |
| **Accounts and cloud saves** | Email sign-up / sign-in with Supabase. Progress syncs across devices. Guest mode keeps everything on the device. Export and import save files. |
| **Archives** | XP progression chart, 12-week consistency map, body-mass log and quest history. |
| **Futuristic UI** | Translucent glass windows, perspective grid, particle network, animated rings and bars, level-up effects, synthesized sound, four accent colours, command palette (`Ctrl+K`), keyboard shortcuts (`1`-`5`) and a mobile bottom bar. Respects reduced-motion settings. |

## How the System works

- **Ranks:** E (levels 1-9), D (10-19), C (20-34), B (35-49), A (50-74), S (75+).
- **XP:** clearing a quest earns 100 XP plus rank, streak and bonus-objective bonuses. XP to next level is `round(100 x level^1.2)`.
- **Penalties:** missing a day costs 30 XP, 25 HP and your streak, and adds a burpee penalty objective.
- **Fatigue:** builds as you train and falls 30 points a day. Above 60% your quests are eased.
- **Shadows:** unlocked at 10, 25, 50, 75, 100 and 200 cleared quests, each giving a permanent XP bonus.

## Tech

- Vanilla HTML, CSS and JavaScript. No build step, no framework.
- **Supabase** for auth and a per-user `saves` table protected by row-level security.
- **Vercel** hosting plus one Vercel Function (`api/chat.js`) that calls Claude through Vercel AI Gateway. It requires a signed-in user and is rate limited.
- PWA: web manifest and a network-first service worker.

```
index.html      page shell
styles.css      glass / HUD theme
app.js          state, quests, views, auth flow, command palette
cloud.js        Supabase auth + save sync (REST)
coach.js        built-in rule-based coach (guest / fallback)
api/chat.js     AI Architect function
data.js data2.js  exercise database, titles, achievements, shadows
diagrams.js icons.js fx.js audio.js  diagrams, icon set, visual and sound effects
```

## Run locally

```
python -m http.server 5173
```

Open http://localhost:5173. Guest mode works fully. Sign-in uses the hosted Supabase project, and the AI Architect only works on a deployment that has `/api/chat` (otherwise it falls back to the built-in coach).

## Deploy your own

1. Create a Supabase project and run this SQL:

   ```sql
   create table public.saves (
     user_id uuid primary key references auth.users(id) on delete cascade,
     data jsonb not null,
     updated_at timestamptz not null default now()
   );
   alter table public.saves enable row level security;
   create policy "own select" on public.saves for select to authenticated using (auth.uid() = user_id);
   create policy "own insert" on public.saves for insert to authenticated with check (auth.uid() = user_id);
   create policy "own update" on public.saves for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
   create policy "own delete" on public.saves for delete to authenticated using (auth.uid() = user_id);
   ```

2. Put your project URL and publishable key in `cloud.js` and `api/chat.js`.
3. In Supabase, set **Authentication > URL Configuration > Site URL** to your deployed URL.
4. Deploy with `npx vercel deploy --prod` and enable AI Gateway for the project.

The Supabase publishable key is safe to ship in client code; row-level security restricts each user to their own save. No secrets are stored in this repository.

## Disclaimer

General fitness guidance only, not medical advice. Train within your limits and see a professional for pain, injury or health conditions. Not affiliated with the creators of Solo Leveling.
