from typing import Literal

from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from ..repo import contacts as repo
from ..repo.common import Page
from ..schemas import ContactIn, ContactPatch
from .deps import page_params, transaction

router = APIRouter(tags=["contacts"])


@router.get("/contacts")
def list_contacts(
    status: Literal["lead", "qualified", "customer"] | None = None,
    page: Page = Depends(page_params),
    conn: Connection = Depends(transaction),
):
    return repo.list_contacts(conn, page, status)


@router.post("/contacts", status_code=201)
def create_contact(body: ContactIn, conn: Connection = Depends(transaction)):
    new_id = repo.create_contact(conn, body.model_dump())
    return repo.get_contact(conn, new_id)


@router.get("/contacts/{contact_id}")
def get_contact(contact_id: int, conn: Connection = Depends(transaction)):
    return repo.get_contact(conn, contact_id)


@router.get("/contacts/{contact_id}/open-deals-with/{organization_id}")
def open_deals_with(contact_id: int, organization_id: int, conn: Connection = Depends(transaction)):
    """The open deals that would be left behind if this contact changed organization (CON-3)."""
    return [dict(d) for d in repo.open_deals_left_behind(conn, contact_id, organization_id)]


@router.patch("/contacts/{contact_id}")
def update_contact(contact_id: int, body: ContactPatch, conn: Connection = Depends(transaction)):
    data = body.model_dump(exclude_unset=True)
    move = data.pop("move_open_deals", None)
    repo.update_contact(conn, contact_id, data, move)
    return repo.get_contact(conn, contact_id)


@router.delete("/contacts/{contact_id}", status_code=204)
def delete_contact(contact_id: int, conn: Connection = Depends(transaction)):
    repo.delete_contact(conn, contact_id)
