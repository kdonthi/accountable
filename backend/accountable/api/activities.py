from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from ..repo import activities as repo
from ..schemas import ActivityIn, ActivityPatch
from .deps import transaction

router = APIRouter(tags=["activities"])


@router.post("/activities", status_code=201)
def create_activity(body: ActivityIn, conn: Connection = Depends(transaction)):
    new_id = repo.create_activity(conn, body.model_dump(exclude_unset=True))
    return repo.activity_json(repo.find(conn, new_id))


@router.patch("/activities/{activity_id}")
def update_activity(activity_id: int, body: ActivityPatch, conn: Connection = Depends(transaction)):
    repo.update_activity(conn, activity_id, body.model_dump(exclude_unset=True))
    return repo.activity_json(repo.find(conn, activity_id))


@router.delete("/activities/{activity_id}", status_code=204)
def delete_activity(activity_id: int, conn: Connection = Depends(transaction)):
    repo.delete_activity(conn, activity_id)
