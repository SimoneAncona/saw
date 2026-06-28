from pydantic import EmailStr, Field

from .base_schemas import BaseResponseModel, CamelModel


class UserBase(CamelModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)


class UserUpdate(UserBase):
    password: str | None = Field(None, min_length=6)


class UserResponse(UserBase, BaseResponseModel[int]):
    pass
