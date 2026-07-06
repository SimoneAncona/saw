from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import ADMIN_EMAIL, get_db, paginate_query
from ..entities import User
from ..services.auth_service import RequireAuth
from .schemas.pagination_schema import PaginationResponse
from .schemas.user_schemas import UserCreate, UserResponse, UserUpdate

router = APIRouter(prefix="/user", tags=["Users"])


@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    payload: UserCreate, _: RequireAuth, db: AsyncSession = Depends(get_db)
):
    user = User(**payload.model_dump())

    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


@router.get("/", response_model=PaginationResponse[UserResponse])
async def get_users(
    _: RequireAuth,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    return await paginate_query(db, User, page, size)


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    payload: UserUpdate,
    _: RequireAuth,
    db: AsyncSession = Depends(get_db),
):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.email == ADMIN_EMAIL:
        raise HTTPException(status_code=403, detail="Cannot update admin")

    update_data = payload.model_dump(exclude_unset=True, exclude_none=True)

    for key, value in update_data.items():
        setattr(user, key, value)

    await db.commit()
    await db.refresh(user)
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(user_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.email == ADMIN_EMAIL:
        raise HTTPException(status_code=403, detail="Cannot delete admin")

    await db.delete(user)
    await db.commit()
