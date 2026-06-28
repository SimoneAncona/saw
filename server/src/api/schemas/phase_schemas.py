from datetime import datetime

from pydantic import Field

from .base_schemas import BaseResponseModel, CamelModel
from .common import HexColor


class PhaseBase(CamelModel):
    name: str = Field(..., min_length=1, max_length=100)
    color: HexColor
    description: str | None
    project_id: int
    start: datetime
    end: datetime


class PhaseCreate(PhaseBase):
    pass


class PhaseUpdate(PhaseBase):
    pass


class PhaseResponse(PhaseBase, BaseResponseModel[int]):
    pass
