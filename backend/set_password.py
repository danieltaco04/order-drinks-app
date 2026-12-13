"""Set or change the bartender password.

    .venv/bin/python set_password.py

Hashes the password with bcrypt, saves the hash in .env (creating it from .env.example
if needed) and logs out every existing bartender session. The password itself is never
stored or printed.
"""

import getpass
import re
import shutil
import sys
from pathlib import Path

import bcrypt

HERE = Path(__file__).resolve().parent
ENV = HERE / ".env"
BCRYPT_ROUNDS = 12  # ~0.25s per check: slow for attackers, fine for a login


def main() -> None:
    if not ENV.exists():
        shutil.copy(HERE / ".env.example", ENV)
        print("Created .env from .env.example")

    password = getpass.getpass("New bartender password: ")
    if getpass.getpass("Repeat password: ") != password:
        sys.exit("Passwords don't match. Nothing changed.")
    if len(password.encode()) > 72:
        sys.exit("Password is too long (max 72 bytes). Nothing changed.")
    if len(password) < 8:
        answer = input("That's shorter than 8 characters. Fine for local testing, weak if deployed. Use it? [y/N] ")
        if answer.strip().lower() != "y":
            sys.exit("Nothing changed.")

    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=BCRYPT_ROUNDS)).decode()
    line = f"BARTENDER_PASSWORD_HASH='{hashed}'"
    text = ENV.read_text()
    if re.search(r"^BARTENDER_PASSWORD_HASH=.*$", text, flags=re.M):
        text = re.sub(r"^BARTENDER_PASSWORD_HASH=.*$", lambda _: line, text, flags=re.M)
    else:
        text = text.rstrip("\n") + "\n" + line + "\n"
    ENV.write_text(text)
    ENV.chmod(0o600)  # readable by you only

    # Log out everyone who logged in with the old password.
    sys.path.insert(0, str(HERE))
    import auth
    import models
    from database import SessionLocal, engine

    models.Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        auth.delete_all_sessions(db)

    print("Password updated and all bartender sessions logged out. Restart the backend to use it.")


if __name__ == "__main__":
    main()
