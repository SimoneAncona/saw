from pydantic import Field

from .base_schemas import BaseResponseModel, CamelModel
from .common import Color


class ProjectBase(CamelModel):
    name: str = Field(..., min_length=1, max_length=100)
    color: Color
    description: str | None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    pass


class ProjectResponse(ProjectBase, BaseResponseModel[int]):
    pass
