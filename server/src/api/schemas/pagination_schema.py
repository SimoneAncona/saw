from .base_schemas import CamelModel


class PaginationResponse[T](CamelModel):
    data: list[T]
    total: int
    page: int
    size: int
    pages: int
