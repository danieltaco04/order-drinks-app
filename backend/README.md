# Backend – Drink Ordering API

The API for the drink ordering app, built with FastAPI. Guests place orders; bartenders log in to list orders and mark them done.

Data is stored in a SQLite file, `drinks.db` in this folder, which is created on first start. Postgres works too; see `DATABASE_URL` below.

To run the backend and frontend together, use `../dev.sh` (see the [main README](../README.md)). To run the backend on its own:

## Setup

You need Python 3.11 or newer.

```bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Set the bartender password. The script hashes it with bcrypt, saves only the hash in `.env`, and logs out all existing bartender sessions:

```bash
python set_password.py
```

## Run

```bash
uvicorn main:app --reload
```

The API runs at http://localhost:8000, and its interactive docs are at http://localhost:8000/docs.

## Configuration (`.env`)

| Variable | Default | What it does |
| --- | --- | --- |
| `DATABASE_URL` | `sqlite:///./drinks.db` | Where data is stored: a SQLite file (path relative to this folder), or a Postgres URL such as `postgresql://user:pass@host:5432/db` (`postgres://` also works) |
| `BARTENDER_USERNAME` | `bartender` | Bartender login name |
| `BARTENDER_PASSWORD_HASH` | (required) | bcrypt hash of the bartender password |
| `ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated list of frontend addresses that may call the API from a browser |
| `TOKEN_TTL_MINUTES` | `60` | How long a bartender login lasts (1–1440 minutes) |
| `ENABLE_DOCS` | `true` | Interactive API docs at `/docs`; set to `false` in production |

Variables already set in your shell override the values in `.env`.

## API

| Method | Path | Login needed | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Health check |
| `POST` | `/orders` | No | Place an order (at most 5 per minute from one address) |
| `POST` | `/login` | No | Bartender login; returns a token (at most 5 tries a minute and 20 an hour) |
| `POST` | `/logout` | Yes | End the login session |
| `GET` | `/orders` | Yes | List all orders, newest first |
| `GET` | `/orders/{id}` | Yes | Get one order |
| `POST` | `/orders/{id}/complete` | Yes | Mark an order as done |

Requests that need a login send the header `Authorization: Bearer <token>`. The database stores only a SHA-256 hash of each token, so logins survive restarts but a leaked database can't be used to log in.

Request limits: logins 5 a minute and 20 an hour, orders 5 a minute (per address), and a maximum request size of 16 KB.

Example order:

```json
{
  "table": "5",
  "name": "Alex",
  "comment": "No ice",
  "items": [{ "drink": "Mojito (Virgin)", "quantity": 2 }]
}
```

Unknown fields are rejected, and hidden control characters are stripped from text. Rules: the table is 1–4 digits, each item's quantity is 1–10, an order has 1–20 items, the name can be up to 50 characters and the comment up to 300.

## Files

```
main.py       routes, CORS, rate limits, security headers
auth.py       password check, hashed login tokens, the check that protects bartender routes
crud.py       database queries for orders
models.py     database tables
schemas.py    request and response validation
database.py   database connection
config.py     settings read from .env, plus startup safety checks
set_password.py  set or change the bartender password
```

To delete all data, stop the server and delete `drinks.db`.
