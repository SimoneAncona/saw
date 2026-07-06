from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.selectable import Select

from ..database import get_db, paginate_query
from ..entities import Phase, Task, TaskStatus, User, UserSubscription
from ..services.auth_service import RequireAuth
from ..services.push_service import send_push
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

    for e in payload.assignees:
        subs = await db.scalars(
            select(UserSubscription).where(UserSubscription.user_id == e)
        )
        for s in subs:
            send_push(
                s.subscription,
                "You have a new task",
                f"You've been assigned to the task '{task.title}'",
            )

    return task


@router.get("/", response_model=PaginationResponse[TaskResponse])
async def get_tasks(
    _: RequireAuth,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    phase_id: int | None = None,
    project_id: int | None = None,
    assigned_to: int | None = None,
    statuses: list[TaskStatus] | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    def query_stmt(q: Select[tuple[Task]]):
        q = q.order_by(Task.end)
        if phase_id:
            q = q.where(Task.phase_id == phase_id)
        if project_id:
            q = q.where(Task.phase.has(Phase.project_id == project_id))
        if assigned_to:
            q = q.where(Task.assignees.any(User.id == assigned_to))
        if statuses:
            q = q.where(Task.status.in_(statuses))
        return q

    return await paginate_query(db, Task, page, size, query_stmt)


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

    old_assignees = {x.id for x in task.assignees}
    task.assignees = []
    for e in payload.assignees:
        assignee = await db.get(User, e)
        if assignee is None:
            raise HTTPException(status_code=404, detail="User not found")
        task.assignees.append(assignee)

    await db.commit()
    await db.refresh(task)
    for e in payload.assignees:
        if e not in old_assignees:
            subs = await db.scalars(
                select(UserSubscription).where(UserSubscription.user_id == e)
            )
            for s in subs:
                send_push(
                    s.subscription,
                    "You have a new task",
                    f"You've been assigned to the task '{task.title}'",
                )
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(task_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)):
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    await db.delete(task)
    await db.commit()
