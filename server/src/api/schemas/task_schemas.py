from datetime import datetime

from pydantic import Field

from ...entities import TaskStatus
from .base_schemas import BaseResponseModel, CamelModel
from .user_schemas import UserResponse


class TaskBase(CamelModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str | None
    phase_id: int
    start: datetime
    end: datetime
    status: TaskStatus


class TaskCreate(TaskBase):
    assignees: list[int]


class TaskUpdate(TaskBase):
    assignees: list[int]


class TaskResponse(TaskBase, BaseResponseModel[int]):
    assignees: list[UserResponse]
