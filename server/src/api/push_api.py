import json

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.entities import UserSubscription

from ..database import get_db
from ..services.auth_service import RequireAuth
from .schemas.push_schemas import PushSubscriptionRequest

router = APIRouter(prefix="/push", tags=["Push"])


@router.post("/subscribe", status_code=status.HTTP_201_CREATED)
async def subscribe(
    payload: PushSubscriptionRequest,
    current_user_id: RequireAuth,
    db: AsyncSession = Depends(get_db),
):
    subscriptions = (
        (
            await db.execute(
                select(UserSubscription).where(
                    UserSubscription.user_id == current_user_id
                )
            )
        )
        .scalars()
        .all()
    )
    for s in subscriptions:
        s_json = json.loads(s.subscription)
        if s_json["endpoint"] == payload.endpoint:
            return

    db.add(
        UserSubscription(
            user_id=current_user_id, subscription=payload.model_dump_json()
        )
    )
    await db.commit()
