import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


def _resolve_db_url(url: str) -> str:
    """Normalise postgres:// URLs and make relative SQLite paths relative to this folder."""
    if url.startswith("postgres://"):  # Render/Heroku style URLs
        return "postgresql://" + url[len("postgres://"):]
    prefix = "sqlite:///./"
    if url.startswith(prefix):
        return f"sqlite:///{BASE_DIR / url[len(prefix):]}"
    return url


def _bool(name: str, default: bool) -> bool:
    return os.getenv(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


DATABASE_URL = _resolve_db_url(os.getenv("DATABASE_URL", "sqlite:///./drinks.db"))
BARTENDER_USERNAME = os.getenv("BARTENDER_USERNAME", "bartender")
BARTENDER_PASSWORD_HASH = os.getenv("BARTENDER_PASSWORD_HASH", "")
ALLOWED_ORIGINS = [
    o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()
]
TOKEN_TTL_MINUTES = int(os.getenv("TOKEN_TTL_MINUTES", "60"))
ENABLE_DOCS = _bool("ENABLE_DOCS", True)

# Requests larger than this are rejected before they are read (orders are tiny).
MAX_BODY_BYTES = 16 * 1024
# A bartender can be logged in on at most this many devices at once.
MAX_ACTIVE_SESSIONS = 10


def check() -> None:
    """Fail fast at startup if the configuration is unsafe."""
    if not BARTENDER_PASSWORD_HASH.startswith("$2"):
        raise RuntimeError(
            "BARTENDER_PASSWORD_HASH is missing or not a bcrypt hash. Run: .venv/bin/python set_password.py"
        )
    if "*" in ALLOWED_ORIGINS:
        raise RuntimeError("ALLOWED_ORIGINS must list exact website addresses, not '*'.")
    if not 1 <= TOKEN_TTL_MINUTES <= 24 * 60:
        raise RuntimeError("TOKEN_TTL_MINUTES must be between 1 and 1440.")
