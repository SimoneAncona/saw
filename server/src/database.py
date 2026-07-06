import os
import sys
from typing import AsyncGenerator, Callable, Sequence, Type, TypedDict

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.sql.selectable import Select

from .entities import User

ADMIN_EMAIL = "admin@local.com"
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "defaultpwd")

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")
if SQLALCHEMY_DATABASE_URL is None:
    print("Cannot find DATABASE_URL", file=sys.stderr)
    exit(1)

engine = create_async_engine(SQLALCHEMY_DATABASE_URL)
AsyncSessionLocal = async_sessionmaker(autocommit=False, autoflush=False, bind=engine)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as db:
        try:
            yield db
        finally:
            await db.close()


async def seed_data():
    print("Seeding data")
    async with AsyncSessionLocal() as db:
        admin = (
            await db.execute(select(User).where(User.email == ADMIN_EMAIL))
        ).scalar_one_or_none()
        if not admin:
            db.add(User(name="Admin", email=ADMIN_EMAIL, password=ADMIN_PASSWORD))
            await db.commit()


class PaginatedQueryResult[T](TypedDict):
    data: Sequence[T]
    total: int
    page: int
    size: int
    pages: int


async def paginate_query[T](
    session: AsyncSession,
    model: Type[T],
    page: int = 1,
    size: int = 10,
    query: Callable[[Select[tuple[T]]], Select[tuple[T]]] | None = None,
) -> PaginatedQueryResult:
    """
    Applies standard offset/limit pagination to a query and returns total count metadata.
    """
    if page < 1:
        page = 1
    if size < 1:
        size = 10

    offset = (page - 1) * size

    items_stmt = select(model)
    if query:
        items_stmt = query(items_stmt)

    count_stmt = select(func.count()).select_from(items_stmt.subquery())
    total_result = await session.execute(count_stmt)
    total = total_result.scalar() or 0

    items_stmt = items_stmt.offset(offset).limit(size)
    items_result = await session.execute(items_stmt)
    items = items_result.scalars().all()

    pages = (total + size - 1) // size

    return {"data": items, "total": total, "page": page, "size": size, "pages": pages}
