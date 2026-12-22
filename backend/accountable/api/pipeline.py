from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from ..repo import deals as repo
from .deps import transaction

router = APIRouter(tags=["pipeline"])


@router.get("/pipeline")
def get_pipeline(conn: Connection = Depends(transaction)):
    return repo.pipeline(conn)
