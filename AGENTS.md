# Travelverse agent guide

Travelverse is a Node/Express travel site for South India. Live: https://travelverse-five.vercel.app

Users sign up or log in, open one of five state pages, then a destination page with a write-up, transport notes, and current weather.

## Stack and folders

- Node.js, Express, EJS, Axios (WeatherAPI), Firebase Admin / Firestore, `password-hash`
- `signup.js` — app, routes, weather cache, Firebase or temporary accounts
- `api/index.js` — Vercel entry; re-exports `signup.js`
- `views/` — login, signup, post-login states page, 30 destination templates
- `andhra.ejs`, `karnataka.ejs`, `kerala.ejs`, `tamilnadu.ejs`, `telangana.ejs` — state pages
- `public/` — `responsive.css`, weather icons in `public/day/`, `public/images/`
- `vercel.json` — send every path to the Express app
- `.env.example` — env var names only
- `scripts/check-pages.js` — hits all 38 pages and `/responsive.css`

38 GET pages: `/` (home), `/signup`, `/login`, 5 state pages, 30 destinations. `/` responds 302 to `/login`. GET `/states` is 404; the states view is rendered by POST `/states` after login.

## Install and run

Verified on this repo:

```bash
npm install
# Needs FIREBASE_SERVICE_ACCOUNT or key1.json, otherwise this exits:
node signup.js
# Same server, loading vars from a local .env:
node --env-file=.env signup.js
```

The server listens on http://localhost:3002. Open http://localhost:3002/login. `package.json` has no npm scripts.

Env vars:

- Local start needs Firebase. Set `FIREBASE_SERVICE_ACCOUNT` (JSON string) or put gitignored `key1.json` in the repo root. Without either, `node signup.js` exits with `ENOENT` for `key1.json`.
- `WEATHER_API_KEY` is optional locally. If it is unset, destination pages still return 200 and show `Weather unavailable`. The server logs `weather unavailable for <place> - WEATHER_API_KEY is not set`.
- Copy `.env.example` to `.env` to load vars from a file. Never commit `.env` or key JSON.
- On Vercel, `FIREBASE_SERVICE_ACCOUNT` is currently unset, so Firebase login/signup is off and accounts use temporary storage. Weather on the live site currently renders, so production has a WeatherAPI key.

## Verify before saying done

Start the local server, then run every check and paste the full output. Do not claim done without that output.

```bash
node scripts/check-pages.js
node scripts/check-pages.js https://travelverse-five.vercel.app
```

The script requests all 38 pages, follows `/` to `/login`, checks that each HTML page links `/responsive.css`, checks that `/responsive.css` returns 200 as CSS, and checks that each destination shows a temperature or `Weather unavailable`.

Also confirm:

1. All 38 pages return 200 after the home redirect (`/` itself is 302 to `/login`).
2. `/responsive.css` loads.
3. Weather renders when `WEATHER_API_KEY` is set, or degrades to `Weather unavailable` without a key.
4. Browser console has no uncaught JS errors on `/login`, one state page, and one destination page. Paste the console output. Current pages may log Chrome info messages: a login autocomplete hint, and mixed-content info on live `/andhra` for an `http://` image.

If you changed a page, re-check that page in the browser at desktop and a narrow mobile width.

## Deploy

Production deploys are a manual Vercel CLI production deploy from a local checkout. A push to `master` does not deploy. This repo has no GitHub Actions workflows and no GitHub deployment records.

Live and `master` must stay in sync:

1. Before deploying, confirm `master` already contains everything that is live.
2. Deploy that `master` checkout to Vercel production.
3. After deploying, re-run `node scripts/check-pages.js https://travelverse-five.vercel.app` and re-check the live pages. Paste the output.

Do not deploy unless asked.

## Rules

- Keep diffs small and limited to the requested change.
- Never edit checks, fixtures, or this guide just to make a run pass.
- Never commit secrets, `.env`, `key1.json`, or other key JSON.
- Do not add dependencies without asking.
- Do not change destination images unless the task is specifically about images.
