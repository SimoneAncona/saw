from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.selectable import Select

from ..database import get_db, paginate_query
from ..entities import Phase
from ..services.auth_service import RequireAuth
from .schemas.pagination_schema import PaginationResponse
from .schemas.phase_schemas import PhaseCreate, PhaseResponse, PhaseUpdate

router = APIRouter(prefix="/phase", tags=["Phases"])


@router.post("/", response_model=PhaseResponse, status_code=status.HTTP_201_CREATED)
async def create_phase(
    payload: PhaseCreate, _: RequireAuth, db: AsyncSession = Depends(get_db)
):
    phase = Phase(**payload.model_dump())

    db.add(phase)
    await db.commit()
    await db.refresh(phase)
    return phase


@router.get("/", response_model=PaginationResponse[PhaseResponse])
async def get_phases(
    _: RequireAuth,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    project_id: int | None = None,
    db: AsyncSession = Depends(get_db),
):
    def query_stmt(q: Select[tuple[Phase]]):
        q = q.order_by(Phase.end)
        if project_id:
            q = q.where(Phase.project_id == project_id)
        return q

    return await paginate_query(db, Phase, page, size, query_stmt)


@router.get("/{phase_id}", response_model=PhaseResponse)
async def get_phase(phase_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)):
    phase = await db.get(Phase, phase_id)
    if not phase:
        raise HTTPException(status_code=404, detail="Phase not found")
    return phase


@router.put("/{phase_id}", response_model=PhaseResponse)
async def update_phase(
    phase_id: int,
    payload: PhaseUpdate,
    _: RequireAuth,
    db: AsyncSession = Depends(get_db),
):
    phase = await db.get(Phase, phase_id)
    if not phase:
        raise HTTPException(status_code=404, detail="Phase not found")

    update_data = payload.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(phase, key, value)

    await db.commit()
    await db.refresh(phase)
    return phase


@router.delete("/{phase_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_phase(
    phase_id: int, _: RequireAuth, db: AsyncSession = Depends(get_db)
):
    phase = await db.get(Phase, phase_id)
    if not phase:
        raise HTTPException(status_code=404, detail="Phase not found")

    await db.delete(phase)
    await db.commit()
