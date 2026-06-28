import uuid

from .base_schemas import BaseResponseModel, CamelModel
from .project_schemas import ProjectResponse


class DocumentBase(CamelModel):
    filename: str
    size: int


class DocumentResponse(DocumentBase, BaseResponseModel[uuid.UUID]):
    project: ProjectResponse | None
