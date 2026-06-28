import re
from typing import Annotated

from pydantic import AfterValidator


def validate_hex_color(value: str) -> str:
    if not re.match(r"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", value):
        raise ValueError("Must be a valid hex color (e.g. #FF0000 or #F00)")
    return value.upper()


HexColor = Annotated[str, AfterValidator(validate_hex_color)]
