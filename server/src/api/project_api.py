from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db, paginate_query
from ..entities import Project
from ..services.auth_service import RequireAuth
from .schemas.pagination_schema import PaginationResponse
from .schemas.project_schemas import ProjectCreate, ProjectResponse, ProjectUpdate

router = APIRouter(prefix="/project", tags=["Projects"])


@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    payload: ProjectCreate, _: RequireAuth, db: AsyncSession = Depends(get_db)
):
    project = Project(**payload.model_dump())

    db.add(project)
    await db.commit()
    await db.refresh(project)
    return project


@router.get("/", response_model=PaginationResponse[ProjectResponse])
async def get_projects(
    _: RequireAuth,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    return await paginate_query(db, Project, page, size)


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)
):
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: int,
    payload: ProjectUpdate,
    _: RequireAuth,
    db: AsyncSession = Depends(get_db),
):
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    update_data = payload.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(project, key, value)

    await db.commit()
    await db.refresh(project)
    return project


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)
):
    project = await db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    await db.delete(project)
    await db.commit()
