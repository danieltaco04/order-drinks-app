"""Bartender authentication.

- The password is only ever stored as a bcrypt hash (in .env).
- A login creates a random 256-bit token. The client keeps the token; the database keeps
  only its SHA-256 hash, so a leaked database can't be used to log in.
- Tokens expire after TOKEN_TTL_MINUTES and are deleted on logout or password change.
"""

import hashlib
import secrets
import time

import bcrypt
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

import config
import models
from database import get_db

# Used when the username is wrong, so a failed login always costs one bcrypt check
# and response times don't reveal whether the username exists.
_DUMMY_HASH = bcrypt.hashpw(b"dummy-password", bcrypt.gensalt()).decode()


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def verify_credentials(username: str, password: str) -> bool:
    password_bytes = password.encode()
    if len(password_bytes) > 72:  # bcrypt's limit; longer input raises an error
        return False
    username_ok = secrets.compare_digest(username.encode(), config.BARTENDER_USERNAME.encode())
    stored = config.BARTENDER_PASSWORD_HASH if username_ok else _DUMMY_HASH
    password_ok = bcrypt.checkpw(password_bytes, stored.encode())
    return username_ok and password_ok


def create_session(db: Session) -> str:
    now = time.time()
    db.execute(delete(models.AuthToken).where(models.AuthToken.expires_at < now))

    # Cap concurrent logins: drop the oldest ones beyond the limit.
    keep = config.MAX_ACTIVE_SESSIONS - 1
    oldest = db.scalars(
        select(models.AuthToken.token_hash).order_by(models.AuthToken.created_at.desc()).offset(keep)
    ).all()
    if oldest:
        db.execute(delete(models.AuthToken).where(models.AuthToken.token_hash.in_(oldest)))

    token = secrets.token_urlsafe(32)
    db.add(
        models.AuthToken(
            token_hash=hash_token(token),
            created_at=now,
            expires_at=now + config.TOKEN_TTL_MINUTES * 60,
        )
    )
    db.commit()
    return token


def delete_session(db: Session, token: str) -> None:
    db.execute(delete(models.AuthToken).where(models.AuthToken.token_hash == hash_token(token)))
    db.commit()


def delete_all_sessions(db: Session) -> None:
    db.execute(delete(models.AuthToken))
    db.commit()


def require_bartender(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> str:
    """Route dependency: returns the token if it is valid, else raises 401."""
    scheme, _, token = (authorization or "").partition(" ")
    if scheme.lower() != "bearer" or not token or len(token) > 100:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not logged in")

    session = db.get(models.AuthToken, hash_token(token))
    if not session or session.expires_at < time.time():
        if session:
            delete_session(db, token)
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Session expired, please log in again")
    return token
