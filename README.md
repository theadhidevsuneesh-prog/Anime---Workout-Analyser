# Anime - Workout Analyser

A Solo Leveling style fitness tracker. Daily workouts are System quests, with a dungeon generator, exercise database with animated diagrams, AI coach (the Architect), cloud accounts and progress archives.

- **Stack:** vanilla HTML/CSS/JS (no build step), Supabase auth + per-user cloud saves, a Vercel Function (`api/chat.js`) that calls Claude through Vercel AI Gateway.
- **Live:** https://hunter-system-sepia.vercel.app

## Run locally

```
python -m http.server 5173
```

Open http://localhost:5173. Guest mode works fully offline; sign-in uses Supabase and the AI Architect needs the deployed `/api/chat` function.

## Deploy

```
npx vercel deploy --prod
```

The Supabase URL and publishable key in `cloud.js` are safe to expose; row-level security limits each user to their own save. No secrets are stored in this repo.

General fitness guidance only, not medical advice.
