# Travelverse

A travel site for South India. You sign up or log in, pick one of five states, then open a destination to see a short write-up, how to get there, and the current weather from WeatherAPI.

Live: https://travelverse-five.vercel.app

![Login page](docs/screenshots/login.webp)

## What's in it

- Sign up with email and password, and log in. Passwords are stored hashed, and accounts live in Firestore.
- A states page with Andhra Pradesh, Karnataka, Kerala, Tamil Nadu and Telangana.
- 6 destinations per state, 30 in total:

| State | Destinations |
| --- | --- |
| Andhra Pradesh | Araku, Rajahmundry, Tirupati, Vanjangi, Vijayawada, Visakhapatnam |
| Karnataka | Chikmagalur, Gokarna, Hampi, Kabini, Mysore, Nandi Hills |
| Kerala | Cochin, Kollam, Munnar, Thrissur, Thiruvananthapuram, Wayanad |
| Tamil Nadu | Coimbatore, Kanyakumari, Kodaikanal, Madurai, Ooty, Pondicherry |
| Telangana | Bhadrachalam, Birla Mandir, Charminar, Golconda, Papikondalu, Warangal |

- Each destination page shows the current temperature, condition, humidity and wind speed, plus nearby airport, railway and bus stations, the best time to visit, how long to stay, a rough budget and places to see.

![Ooty page with live weather](docs/screenshots/ooty.webp)

## Run it locally

You need Node.js and two things that aren't in the repo:

- `key1.json`: a Firebase service account key for the Firestore project. Put it in the project root. It's gitignored.
- A WeatherAPI key. On this branch the key is written directly into the WeatherAPI URLs in `signup.js`.

```bash
npm install
node signup.js
```

Then open http://localhost:3002/login. `npx nodemon signup.js` works too if you want auto-restart.

## Tech

Node.js, Express, EJS templates, Axios for the WeatherAPI calls, Firebase Admin for Firestore, and `password-hash` for passwords. Static files are served from `public/`.

## Deploy

The live site is hosted on Vercel. This branch doesn't have the Vercel config yet; it's a normal Node server that listens on port 3002.
