from typing import Literal

from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from ..repo.previews import delete_preview
from .deps import transaction

router = APIRouter(tags=["delete preview"])


@router.get("/delete-preview/{kind}/{record_id}")
def get_delete_preview(
    kind: Literal["organization", "contact", "deal", "activity"], record_id: int, conn: Connection = Depends(transaction)
):
    return delete_preview(conn, kind, record_id)
