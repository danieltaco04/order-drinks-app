import logging

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session

import config

config.check()

import auth  # noqa: E402  (config must be validated first)
import crud  # noqa: E402
import models  # noqa: E402
import schemas  # noqa: E402
from database import engine, get_db  # noqa: E402

logger = logging.getLogger("uvicorn.error")

models.Base.metadata.create_all(bind=engine)

docs = {} if config.ENABLE_DOCS else {"docs_url": None, "redoc_url": None, "openapi_url": None}
app = FastAPI(title="Drink Ordering API", **docs)

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)

SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Resource-Policy": "same-site",
    # Orders and tokens are private: never cache API responses.
    "Cache-Control": "no-store",
}


@app.middleware("http")
async def security_middleware(request: Request, call_next):
    length = request.headers.get("content-length")
    if length and (not length.isdigit() or int(length) > config.MAX_BODY_BYTES):
        return JSONResponse(status_code=413, content={"detail": "Request too large"})

    response = await call_next(request)
    for key, value in SECURITY_HEADERS.items():
        response.headers.setdefault(key, value)
    if request.url.scheme == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    if request.url.path not in {"/docs", "/redoc"}:
        response.headers.setdefault("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
    return response


@app.exception_handler(Exception)
async def unhandled_error(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


@app.get("/health")
def health():
    return {"status": "ok"}


# --- Guests ---

@app.post("/orders", response_model=schemas.Order, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def place_order(request: Request, order: schemas.OrderCreate, db: Session = Depends(get_db)):
    return crud.create_order(db, order)


# --- Bartender ---

@app.post("/login", response_model=schemas.LoginResponse)
@limiter.limit("5/minute;20/hour")
def login(request: Request, data: schemas.LoginRequest, db: Session = Depends(get_db)):
    if not auth.verify_credentials(data.username, data.password):
        logger.warning("Failed bartender login from %s", get_remote_address(request))
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid username or password")
    return {"token": auth.create_session(db), "expires_in": config.TOKEN_TTL_MINUTES * 60}


@app.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(token: str = Depends(auth.require_bartender), db: Session = Depends(get_db)):
    auth.delete_session(db, token)


@app.get("/orders", response_model=list[schemas.Order], dependencies=[Depends(auth.require_bartender)])
def list_orders(db: Session = Depends(get_db)):
    return crud.get_orders(db)


@app.get("/orders/{order_id}", response_model=schemas.Order, dependencies=[Depends(auth.require_bartender)])
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = crud.get_order(db, order_id)
    if not order:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    return order


@app.post(
    "/orders/{order_id}/complete",
    response_model=schemas.Order,
    dependencies=[Depends(auth.require_bartender)],
)
def complete_order(order_id: int, db: Session = Depends(get_db)):
    order = crud.complete_order(db, order_id)
    if not order:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    return order
