# Travelverse agent notes

Travelverse is a South India travel site: sign up or log in, pick one of five states, then open a destination for a write-up, transport notes, and current weather. Live: https://travelverse-five.vercel.app

There are 38 page routes: `/` (home), `/signup`, `/login`, five state pages (`/andhra`, `/karnataka`, `/kerala`, `/tamilnadu`, `/telangana`), and 30 destination pages. `/` responds 302 to `/login`. The states picker at `/states` is POST-only after login.

## Stack and folders

Node.js, Express, EJS, Axios (WeatherAPI), Firebase Admin (Firestore), `password-hash`. No `npm` scripts in `package.json`.

- `signup.js` — Express app, routes, weather, auth. Listens on port 3002 unless `VERCEL` is set.
- `api/index.js` — Vercel entry; re-exports `signup.js`.
- `views/` — login, signup, destination templates. State templates sit at the repo root (`andhra.ejs`, `karnataka.ejs`, `kerala.ejs`, `tamilnadu.ejs`, `telangana.ejs`).
- `public/` — `responsive.css`, weather icons, local images.
- `vercel.json` — send every path to `/api/index`.
- `.env.example` — names the env vars. Copy to `.env`; never commit `.env`.

## Install and run

Verified commands:

```bash
npm install
node signup.js
```

Open http://localhost:3002/login. `npx nodemon signup.js` also starts the same server. `node --env-file=.env signup.js` loads `.env`.

Env vars:

- Local boot needs Firebase: `key1.json` in the repo root, or `FIREBASE_SERVICE_ACCOUNT` set to the service-account JSON. Without either, `node signup.js` exits with `ENOENT` for `key1.json`.
- `WEATHER_API_KEY` is optional locally. If it is missing, destination pages still return 200 and show `Weather unavailable`.
- On Vercel, unset `FIREBASE_SERVICE_ACCOUNT` turns Firebase off and signups use temporary storage. Production weather needs `WEATHER_API_KEY` in the Vercel project env.

If `FIREBASE_SERVICE_ACCOUNT` is stored in `.env`, put the JSON on one line with no extra escaping. A double-quoted escaped value failed `JSON.parse` here.

## Verify before saying done

Do not claim done without pasting this output.

1. Start the app locally.
2. Run `node scripts/check-pages.js` and paste the full output. Repeat against the URL you changed, for example `node scripts/check-pages.js https://travelverse-five.vercel.app`.
3. Confirm the script reports 38 pages, `/responsive.css` 200, and weather as either a °C reading or `Weather unavailable`.
4. Open `/login`, `/signup`, one state page, and one destination page in a browser. Paste console output. `/favicon.ico` currently returns 404; any other console error is a failure.
5. Hit the same routes on the live site after a production deploy.

`/` is allowed to be 302 to `/login`. Every other page route must be 200.

## Deploy

Production deploys go to Vercel with the Vercel CLI from a local checkout. A push to `master` does not deploy. This repo has no GitHub Actions workflows and no GitHub Deployments.

Live and `master` must stay in sync. Before deploying, confirm `master` already contains everything that is live. After deploying, re-check the live site with the verify steps above.

## Rules

- Keep diffs small and limited to the task.
- Never edit checks, assertions, or this verify script just to make them pass.
- Never commit `.env`, `key1.json`, or any other key JSON. `key1.json` was already removed from git history once.
- Do not add dependencies without asking.
- Do not change destination images unless the task asks for that.
