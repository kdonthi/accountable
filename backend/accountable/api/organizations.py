from typing import Literal

from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from ..repo import organizations as repo
from ..repo.common import Page
from ..schemas import OrganizationIn, OrganizationPatch
from .deps import page_params, transaction

router = APIRouter(tags=["organizations"])


@router.get("/organizations")
def list_organizations(page: Page = Depends(page_params), conn: Connection = Depends(transaction)):
    return repo.list_organizations(conn, page)


@router.get("/industries")
def list_industries(conn: Connection = Depends(transaction)):
    return repo.industries(conn)


@router.post("/organizations", status_code=201)
def create_organization(body: OrganizationIn, conn: Connection = Depends(transaction)):
    new_id = repo.create_organization(conn, body.model_dump())
    return repo.get_organization(conn, new_id)


@router.get("/organizations/{organization_id}")
def get_organization(organization_id: int, conn: Connection = Depends(transaction)):
    return repo.get_organization(conn, organization_id)


@router.patch("/organizations/{organization_id}")
def update_organization(organization_id: int, body: OrganizationPatch, conn: Connection = Depends(transaction)):
    repo.update_organization(conn, organization_id, body.model_dump(exclude_unset=True))
    return repo.get_organization(conn, organization_id)


@router.delete("/organizations/{organization_id}", status_code=204)
def delete_organization(
    organization_id: int,
    open_deals: Literal["lost", "keep"] | None = None,
    conn: Connection = Depends(transaction),
):
    repo.ghost_organization(conn, organization_id, open_deals)
