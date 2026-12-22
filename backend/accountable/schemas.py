"""Request bodies, with the field rules from spec Part 2 §2 (DATA-5)."""

import re
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

Stage = Literal["new", "qualified", "proposal", "negotiation", "won", "lost"]
Status = Literal["lead", "qualified", "customer"]
ActivityType = Literal["note", "call", "email"]

EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class Body(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


def _required(value: str | None, what: str) -> str | None:
    if value is None:
        return value
    if not value:
        raise ValueError(f"{what} is required.")
    return value


class OrganizationIn(Body):
    name: str = Field(max_length=200)
    website: str = Field(default="", max_length=500)
    industry: str = Field(default="", max_length=100)
    notes: str = ""

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        return _required(v, "Name")

    @field_validator("website")
    @classmethod
    def _website(cls, v):
        if v and not re.match(r"^https?://", v):
            v = "https://" + v
        if v and not re.match(r"^https?://[^\s/]+\.[^\s]+$", v):
            raise ValueError("Enter a web address such as example.com.")
        return v


class OrganizationPatch(OrganizationIn):
    name: str | None = Field(default=None, max_length=200)
    website: str | None = None
    industry: str | None = None
    notes: str | None = None


class ContactIn(Body):
    first_name: str = Field(max_length=100)
    last_name: str = Field(default="", max_length=100)
    email: str = Field(default="", max_length=200)
    phone: str = Field(default="", max_length=50)
    job_title: str = Field(default="", max_length=100)
    organization_id: int
    status: Status = "lead"

    @field_validator("first_name")
    @classmethod
    def _first(cls, v):
        return _required(v, "First name")

    @field_validator("email")
    @classmethod
    def _email(cls, v):
        if v and not EMAIL.match(v):
            raise ValueError("Enter an email address such as jane@example.com.")
        return v


class ContactPatch(ContactIn):
    first_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = None
    email: str | None = None
    phone: str | None = None
    job_title: str | None = None
    organization_id: int | None = None
    status: Status | None = None
    move_open_deals: bool | None = None


class DealIn(Body):
    name: str = Field(max_length=200)
    organization_id: int
    contact_id: int
    stage: Stage = "new"
    value_cents: int = Field(ge=0)
    probability: int | None = Field(default=None, ge=0, le=100)
    close_date: date

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        return _required(v, "Name")


class DealPatch(DealIn):
    name: str | None = Field(default=None, max_length=200)
    organization_id: int | None = None
    contact_id: int | None = None
    stage: Stage | None = None
    value_cents: int | None = Field(default=None, ge=0)
    close_date: date | None = None


class MoveIn(Body):
    stage: Stage
    before_id: int | None = None
    after_id: int | None = None


class ActivityIn(Body):
    type: ActivityType
    contact_id: int | None = None
    deal_id: int | None = None
    description: str
    occurred_at: datetime | None = None
    follow_up_date: date | None = None

    @field_validator("description")
    @classmethod
    def _description(cls, v):
        return _required(v, "Description")


class ActivityPatch(Body):
    type: ActivityType | None = None
    description: str | None = None
    occurred_at: datetime | None = None
    follow_up_date: date | None = None
    follow_up_done: bool | None = None

    @field_validator("description")
    @classmethod
    def _description(cls, v):
        return v if v is None else _required(v, "Description")
