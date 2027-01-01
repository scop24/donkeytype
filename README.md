# donkeytype

A Monkeytype-style typing trainer for practising code in **C++, Java and
Python**, with user accounts, saved history, personal bests and a
LeetCode-style daily streak.

Pick a language and a difficulty level (Beginner, Intermediate or Hard) and
the app assigns you a snippet to type over. Correct characters turn green,
mistakes turn red and must be fixed with Backspace, brackets auto-close
like an editor (typing `(` fills in the matching `)`, same for `{}` and
`[]`), Enter auto-fills the next line's indentation, and the timer starts
on your first keypress. The cursor is a normal blinking line caret.

## Features

- **150 built-in snippets** — 50 per language (20 Beginner, 15 Intermediate,
  15 Hard), mixing DSA problems with everyday code like file reading, word
  frequency, sorting with lambdas and design patterns.
- Beginner and Intermediate snippets omit `#include` / `import` lines so the
  focus stays on the logic; Hard snippets include them.
- Snippets are **assigned by difficulty**, not picked from a list. The
  "Next snippet" button deals another one and never repeats back-to-back.
- **Results after every run**: WPM (correct characters / 5 / minutes),
  accuracy (correct keystrokes / all keystrokes, so fixed mistakes still
  count), time, personal best for that snippet, and your most-missed
  characters.
- **Accounts**: register and log in with username/email and password.
  Passwords are hashed with scrypt and sessions use a signed, httpOnly
  cookie.
- **Profile page**: current and longest day streak, an activity calendar,
  total completions, best/average WPM and accuracy, per-language stats and
  recent history.
- Works as a guest by double-clicking `public/index.html`; logging in and saving
  results need the backend running.

## Tech stack

- Frontend: plain HTML, CSS and JavaScript. No framework, no build step.
- Backend: Node.js + Express.
- Database: SQLite through the libSQL client (`@libsql/client`). Locally it
  is a plain database file; on Vercel it talks to Turso, the hosted
  SQLite-compatible service, so accounts and streaks persist.
- Auth: scrypt password hashing and HMAC-signed session tokens, both from
  Node's built-in `crypto` module.

## Running locally

You need Node.js 22.5 or newer.

```bash
npm install
cp .env.example .env   # then edit JWT_SECRET in .env
npm start
```

Open http://localhost:3000, register an account, and start typing.

Run the end-to-end smoke test (starts the server on a random port with a
throwaway database and exercises register, login, saving results, profile
and streak over HTTP):

```bash
npm test
```

## Project structure

```
code-typing-trainer/
├── public/             # static frontend (served by Express locally, by
│   ├── index.html      # Vercel's CDN in production)
│   ├── css/styles.css  # dark theme, monospace, cursor and calendar styles
│   └── js/
│       ├── snippets.js # the 150 built-in snippets with difficulty metadata
│       ├── app.js      # typing engine, timer and results calculation
│       └── account.js  # login/register, saving results, profile rendering
├── api/
│   └── index.js        # Vercel serverless entry point (the Express app)
├── server/
│   ├── server.js       # Express app: static frontend + JSON API
│   ├── db.js           # libSQL/SQLite schema, queries, streak calculation
│   └── auth.js         # password hashing and signed session tokens
├── scripts/
│   └── smoke-test.js   # end-to-end API test (npm test)
├── data/               # SQLite database lives here at runtime (gitignored)
├── package.json
└── .env.example
```

## API

| Method | Route              | Auth | Description                                  |
| ------ | ------------------ | ---- | -------------------------------------------- |
| GET    | `/api/health`      | No   | Health check                                 |
| POST   | `/api/auth/register` | No | Create account, sets session cookie        |
| POST   | `/api/auth/login`  | No   | Log in with email or username                |
| POST   | `/api/auth/logout` | No   | Clear the session cookie                     |
| GET    | `/api/me`          | Yes  | Current user                                 |
| POST   | `/api/results`     | Yes  | Save a finished run, returns personal best   |
| GET    | `/api/profile?today=YYYY-MM-DD` | Yes | Summary, streaks, activity, history |

Streaks are computed from the user's own local date, which the browser sends
with each result, so the streak follows the user's midnight rather than the
server's timezone.

## Database

Two tables in SQLite:

- `users` — id, username, email, password hash, created date.
- `results` — one row per finished snippet: user, snippet, language,
  difficulty, time, WPM, accuracy, keystroke counts, missed characters and
  the user's local date.

## Deployment

### Vercel (free) + Turso (free)

Vercel runs the Express app as a serverless function and serves `public/`
as static files. Serverless functions have no persistent disk, so the
database lives on Turso (hosted SQLite, free tier is plenty for this app):

1. Create a free database at [turso.tech](https://turso.tech) and copy its
   URL (`libsql://...`) and an auth token.
2. Import this GitHub repository into [Vercel](https://vercel.com).
3. In the Vercel project's environment variables, set:
   - `JWT_SECRET` — a long random string
   - `TURSO_DATABASE_URL` — the `libsql://...` URL from Turso
   - `TURSO_AUTH_TOKEN` — the Turso auth token
4. Deploy. Every push to `main` redeploys automatically.

### A single Node process anywhere else

Locally, on a VPS, or in Docker the same code runs as one long-lived
process serving both the frontend and the API, with the database in a
local SQLite file.

### Render

A `render.yaml` blueprint is included. In the Render dashboard choose
**New → Blueprint**, connect this GitHub repository, and Render creates the
web service with a persistent disk for the SQLite database and a generated
`JWT_SECRET`. Note that persistent disks need a paid instance; on the free
tier the database resets whenever the service restarts.

### Docker

```bash
docker build -t code-typing-trainer .
docker run -p 3000:3000 \
  -e JWT_SECRET=replace-with-a-long-random-string \
  -v trainer-data:/data \
  code-typing-trainer
```

### Anywhere else

- Set `JWT_SECRET` to a long random string and `NODE_ENV=production`
  (the server refuses to start in production without a secret, and cookies
  become `Secure`).
- SQLite needs a persistent disk. On hosts with ephemeral filesystems,
  point `DATABASE_PATH` at a mounted volume, or swap `server/db.js` for a
  hosted database.

## License

MIT
