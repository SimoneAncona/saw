from contextlib import asynccontextmanager

import uvicorn
from fastapi import APIRouter, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from psycopg.errors import ForeignKeyViolation, UniqueViolation
from sqlalchemy.exc import IntegrityError

from src.api import (
    assistant_api,
    auth_api,
    document_api,
    phase_api,
    project_api,
    push_api,
    task_api,
    user_api,
)
from src.database import seed_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Seeding data...")
    try:
        await seed_data()
    except Exception as e:
        print(f"Cannot seed: {e}")

    yield


app = FastAPI(
    title="SAW API",
    swagger_ui_parameters={"persistAuthorization": True},
    lifespan=lifespan,
)


@app.exception_handler(IntegrityError)
async def integrity_error_handler(_: Request, exc: IntegrityError):
    if isinstance(exc.orig, ForeignKeyViolation):
        return JSONResponse(
            status_code=404, content={"detail": "Related resource not found"}
        )
    elif isinstance(exc.orig, UniqueViolation):
        return JSONResponse(status_code=409, content={"detail": "Duplicate entity"})
    raise exc


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://localhost:5173",
        "http://localhost:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api = APIRouter(prefix="/api")

api.include_router(user_api.router)
api.include_router(project_api.router)
api.include_router(phase_api.router)
api.include_router(task_api.router)
api.include_router(document_api.router)
api.include_router(auth_api.router)
api.include_router(assistant_api.router)
api.include_router(push_api.router)

app.include_router(api)


if __name__ == "__main__":
    uvicorn.run("main:app", port=3000)
