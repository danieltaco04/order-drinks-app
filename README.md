<div align="center">

# 🍹 Drink Ordering

**Order drinks from your table. Bartenders see the orders live.**

A small full-stack app for parties and events, with a website, a native phone app and a shared API.

![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo_SDK_58-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite_/_Postgres-003B57?logo=sqlite&logoColor=white)

</div>

---

## Contents

- [Features](#features)
- [How it fits together](#how-it-fits-together)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Running it](#running-it)
- [Changing the menu](#changing-the-menu)
- [Configuration](#configuration)
- [Security](#security)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Features

**Guests**
- Browse the menu and filter it by cocktails or shots
- Choose an alcohol-free version or a variant, then pick a quantity
- Review the basket, add a comment and send the order
- See an order confirmation, with one tap to order the same again
- Use the app in English, Spanish or German

**Bartenders**
- Log in to a live order board that refreshes every 10 seconds
- Filter orders by open, done or all, and mark orders done with one tap

**Both apps**
- The website and the phone app share the same menu and text, so a change applies to both

## How it fits together

```mermaid
flowchart LR
    W["🌐 Website<br/>frontend/ (React + Vite)"] -->|HTTP / JSON| API
    M["📱 Phone app<br/>mobile/ (Expo)"] -->|HTTP / JSON| API
    S[("shared/<br/>menu + translations")] -.-> W
    S -.-> M
    API["⚙️ API<br/>backend/ (FastAPI)"] --> DB[("SQLite file<br/>or Postgres")]
```

## Project structure

```
.
├── backend/     FastAPI API: orders, bartender login, rate limits    → :8000
├── frontend/    React + Vite + Tailwind website                      → :5173
├── mobile/      React Native + Expo phone app                        → Expo Go
├── shared/      drink menu (drinks.ts) and all text (translations.ts)
└── dev.sh       starts everything for development
```

Each folder has its own README with more detail: [backend](backend/README.md) · [frontend](frontend/README.md) · [mobile](mobile/README.md)

## Getting started

**You need:**
- Python 3.11 or newer
- Node.js 18 or newer
- The [Expo Go](https://expo.dev/go) app on your phone, if you want to try the phone app

Then run:

```bash
./dev.sh
```

The first time, it installs all dependencies and asks you to choose a **bartender password**. The script hashes the password with bcrypt and saves only the hash, in `backend/.env`.

To change the password later, which also logs out every bartender device:

```bash
cd backend && .venv/bin/python set_password.py
```

## Running it

| Command | Starts | Open |
| --- | --- | --- |
| `./dev.sh` | API and website | http://localhost:5173 |
| `./dev.sh --lan` | API and website, reachable on your Wi-Fi | The `http://192.168.x.x:5173` address it prints, on your phone |
| `./dev.sh --mobile` | API and phone app | Scan the QR code (iPhone: Camera app, Android: Expo Go) |

- For `--lan` and `--mobile`, your phone must be on the **same Wi-Fi** as your computer. If macOS asks whether to accept incoming connections, click **Allow**.
- Press `Ctrl+C` to stop everything.

| Where | Address |
| --- | --- |
| Bartender board | `/bartender` on the website, or **Staff** in the phone app |
| API docs | http://localhost:8000/docs |

## Changing the menu

1. Add or edit a drink in [`shared/drinks.ts`](shared/drinks.ts): give it a name, a category, an emoji, two background colours, and optionally a virgin option or variants.
2. Add its description and ingredients in [`shared/translations.ts`](shared/translations.ts), for each language.

The website and the phone app both update.

## Configuration

| File | Variable | Default | What it does |
| --- | --- | --- | --- |
| `backend/.env` | `DATABASE_URL` | `sqlite:///./drinks.db` | Where data is stored: a SQLite file or a `postgresql://…` URL |
| | `BARTENDER_USERNAME` | `bartender` | Staff login name |
| | `BARTENDER_PASSWORD_HASH` | (required) | bcrypt hash of the staff password |
| | `ALLOWED_ORIGINS` | `http://localhost:5173` | Website addresses allowed to call the API |
| | `TOKEN_TTL_MINUTES` | `60` | How long a staff login lasts (1–1440) |
| | `ENABLE_DOCS` | `true` | Interactive API docs at `/docs`; set to `false` in production |
| `frontend/.env` | `VITE_API_BASE` | `http://localhost:8000` | API address used by the website |
| `mobile/.env` | `EXPO_PUBLIC_API_BASE` | the computer running Expo, port 8000 | API address used by the phone app |

## Security

| Area | What's in place |
| --- | --- |
| **Secrets** | `.env` files, the database, dependency folders and AI assistant files (`.claude/`, `AGENTS.md`, `CLAUDE.md`) are git-ignored. Only `.env.example` templates are committed. `set_password.py` makes `backend/.env` readable by you only. |
| **Password** | Stored only as a bcrypt hash (12 rounds). Wrong usernames cost the same bcrypt check, so response times don't reveal which usernames exist. Passwords over 72 bytes are rejected cleanly. |
| **Login tokens** | Random 256-bit tokens. The database stores only a SHA-256 hash of each one, so a leaked database can't be used to log in. Tokens expire (60 minutes by default), are deleted on logout or password change, and at most 10 devices can be logged in at once. |
| **Brute force and spam** | Logins are limited to 5 a minute and 20 an hour per address. Orders are limited to 5 a minute. Failed logins are logged. |
| **Input** | Strict checks on every request: unknown fields, wrong types and out-of-range values are rejected. Hidden control and text-direction characters are stripped. Requests over 16 KB are refused. |
| **Browser** | `ALLOWED_ORIGINS` lets only your website call the API, and the backend refuses to start if it's set to `*`. API responses are never cached and carry `nosniff`, a strict Content-Security-Policy, and HSTS when served over HTTPS. The deployed website gets its own CSP, HSTS and anti-framing headers (`frontend/vercel.json`). |
| **Database** | Queries are parameterised by SQLAlchemy. Error messages never reveal internals. |
| **Devices** | The phone app keeps its token in the phone's secure storage (Keychain or Keystore). |
| **Dependencies** | Python packages are pinned to exact versions. Dependabot (`.github/dependabot.yml`) opens weekly pull requests for security updates. |

**Before going live:**
- Set a strong password with `set_password.py`.
- Set `ENABLE_DOCS=false` and `ALLOWED_ORIGINS` to your exact website URL.
- Serve everything over HTTPS.
- Turn on GitHub's **secret scanning** and **push protection**.

## Deployment

| Part | Platform (example) | Settings |
| --- | --- | --- |
| Website | Vercel | Root folder `frontend`. Set `VITE_API_BASE` to the API's URL. Deploy the whole repo, because the build uses `shared/`. |
| API | Render, Railway or Fly.io | Root folder `backend`. Build command: `pip install -r requirements.txt`. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips="*"`. |
| Database | Neon, Supabase or Render Postgres | Set `DATABASE_URL` to the database's `postgresql://…` URL. Hosted platforms often delete SQLite files when they redeploy. |
| Phone app | EAS Build | Set `EXPO_PUBLIC_API_BASE` to the API's URL. See the [EAS Build docs](https://docs.expo.dev/build/introduction/). |

On the API host, also set `BARTENDER_PASSWORD_HASH` (copy it from your local `backend/.env`), set `ALLOWED_ORIGINS` to your website's URL, and set `ENABLE_DOCS=false`. The two `--proxy-headers` flags make rate limits apply to each visitor's own address; without them, everyone shares one limit.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `BARTENDER_PASSWORD_HASH is missing or not a bcrypt hash` | Run `cd backend && .venv/bin/python set_password.py`. |
| A port is already in use (5173, 8000 or 8081) | Close the old terminal or stop the process that's using it. |
| The phone can't connect | Use the same Wi-Fi as your computer, not mobile data, and allow incoming connections on the Mac. Guest networks often block this, so try your phone's hotspot. |
| Orders fail with "Something went wrong" | Make sure the API is running, and that the website's address is in `ALLOWED_ORIGINS`. |
| You want to clear all orders | Stop the servers and delete `backend/drinks.db`. |
