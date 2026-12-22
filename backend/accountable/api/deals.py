from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from ..repo import deals as repo
from ..repo.common import Page
from ..schemas import DealIn, DealPatch, MoveIn, Stage
from .deps import page_params, transaction

router = APIRouter(tags=["deals"])


@router.get("/deals")
def list_deals(stage: Stage | None = None, page: Page = Depends(page_params), conn: Connection = Depends(transaction)):
    return repo.list_deals(conn, page, stage)


@router.post("/deals", status_code=201)
def create_deal(body: DealIn, conn: Connection = Depends(transaction)):
    new_id = repo.create_deal(conn, body.model_dump())
    return repo.get_deal(conn, new_id)


@router.get("/deals/{deal_id}")
def get_deal(deal_id: int, conn: Connection = Depends(transaction)):
    return repo.get_deal(conn, deal_id)


@router.patch("/deals/{deal_id}")
def update_deal(deal_id: int, body: DealPatch, conn: Connection = Depends(transaction)):
    repo.update_deal(conn, deal_id, body.model_dump(exclude_unset=True))
    return repo.get_deal(conn, deal_id)


@router.post("/deals/{deal_id}/move")
def move_deal(deal_id: int, body: MoveIn, conn: Connection = Depends(transaction)):
    repo.move_deal(conn, deal_id, body.stage, body.before_id, body.after_id)
    return repo.get_deal(conn, deal_id)


@router.delete("/deals/{deal_id}", status_code=204)
def delete_deal(deal_id: int, conn: Connection = Depends(transaction)):
    repo.delete_deal(conn, deal_id)
