from typing import Literal

from .base_schemas import CamelModel


class ChatMessage(CamelModel):
    role: Literal["user", "assistant"]
    content: str


class Ask(CamelModel):
    q: str
    chat: list[ChatMessage]
