import os
import shutil
from typing import IO

ROOT_DIR = os.getenv("ROOT_DIR", "")


def mkdir(path: str):
    os.mkdir(path)


def write_file(path: str, content: IO[bytes]):
    path = f"{ROOT_DIR}/{path}"
    with open(path, "wb") as f:
        shutil.copyfileobj(content, f)


def read_file(path: str):
    path = f"{ROOT_DIR}/{path}"
    with open(path, "rb") as f:
        return f.read()


def delete_file_if_exists(path: str):
    path = f"{ROOT_DIR}/{path}"
    if os.path.exists(path):
        os.remove(path)
