from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from .. import dashboard
from ..errors import FieldErrors
from .deps import transaction

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard")
def get_dashboard(months: int = 12, conn: Connection = Depends(transaction)):
    if months not in dashboard.PERIODS:
        raise FieldErrors({"months": "Choose 3, 6 or 12 months."})
    return dashboard.figures(conn, months)
