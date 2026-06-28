from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db, paginate_query
from ..entities import Task, User
from ..services.auth_service import RequireAuth
from .schemas.pagination_schema import PaginationResponse
from .schemas.task_schemas import TaskCreate, TaskResponse, TaskUpdate

router = APIRouter(prefix="/task", tags=["Tasks"])


@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    payload: TaskCreate, _: RequireAuth, db: AsyncSession = Depends(get_db)
):
    data = payload.model_dump(exclude={"assignees"})
    task = Task(**data)
    for e in payload.assignees:
        assignee = await db.get(User, e)
        if assignee is None:
            raise HTTPException(status_code=404, detail="User not found")
        task.assignees.append(assignee)

    db.add(task)
    await db.commit()
    await db.refresh(task)
    return task


@router.get("/", response_model=PaginationResponse[TaskResponse])
async def get_tasks(
    _: RequireAuth,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    return await paginate_query(db, Task, page, size)


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(task_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)):
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: int,
    payload: TaskUpdate,
    _: RequireAuth,
    db: AsyncSession = Depends(get_db),
):
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    update_data = payload.model_dump(exclude={"assignees"})
    for key, value in update_data.items():
        setattr(task, key, value)

    task.assignees = []
    for e in payload.assignees:
        assignee = await db.get(User, e)
        if assignee is None:
            raise HTTPException(status_code=404, detail="User not found")
        task.assignees.append(assignee)

    await db.commit()
    await db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(task_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)):
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    await db.delete(task)
    await db.commit()
