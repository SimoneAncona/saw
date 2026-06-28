from .base_schemas import CamelModel


class LoginRequest(CamelModel):
    email: str
    password: str
