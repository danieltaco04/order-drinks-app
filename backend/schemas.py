import re
from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field, field_validator

# Invisible control characters (keeps normal newlines and tabs out of single-line fields too).
_CONTROL = re.compile(r"[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]")


def clean_text(value: str | None, multiline: bool = False) -> str | None:
    """Strip control/bidi characters and surrounding whitespace; empty becomes None."""
    if value is None:
        return None
    if multiline:
        lines = [_CONTROL.sub("", line).strip() for line in value.splitlines()]
        value = "\n".join(line for line in lines if line)
    else:
        value = " ".join(_CONTROL.sub(" ", value).split())
    return value or None


class OrderItemCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    drink: str = Field(min_length=1, max_length=80)
    quantity: int = Field(ge=1, le=10, strict=True)

    @field_validator("drink")
    @classmethod
    def clean_drink(cls, value: str) -> str:
        cleaned = clean_text(value)
        if not cleaned:
            raise ValueError("Drink name is required")
        return cleaned


class OrderCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    table: str = Field(pattern=r"^\d{1,4}$")
    name: str | None = Field(default=None, max_length=50)
    comment: str | None = Field(default=None, max_length=300)
    items: list[OrderItemCreate] = Field(min_length=1, max_length=20)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str | None) -> str | None:
        return clean_text(value)

    @field_validator("comment")
    @classmethod
    def clean_comment(cls, value: str | None) -> str | None:
        return clean_text(value, multiline=True)


class OrderItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    drink: str
    quantity: int


class Order(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    table: str
    name: str | None
    comment: str | None
    is_completed: bool
    created_at: datetime
    items: list[OrderItem]

    @field_validator("created_at")
    @classmethod
    def assume_utc(cls, value: datetime) -> datetime:
        # SQLite drops timezone info; stored values are UTC.
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str = Field(max_length=100)
    password: str = Field(max_length=200)


class LoginResponse(BaseModel):
    token: str
    expires_in: int
