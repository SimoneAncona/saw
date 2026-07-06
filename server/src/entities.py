import datetime
import uuid
from enum import IntEnum

from passlib.context import CryptContext
from sqlalchemy import Column, ForeignKey, String, Table, UniqueConstraint
from sqlalchemy import Enum as SqlEnum
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class Base(DeclarativeBase):
    created_at: Mapped[datetime.datetime] = mapped_column(
        default=datetime.datetime.now(datetime.timezone.utc)
    )
    updated_at: Mapped[datetime.datetime | None]


user_task_association = Table(
    "user_tasks",
    Base.metadata,
    Column("user_id", ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
    Column("task_id", ForeignKey("tasks.id", ondelete="CASCADE"), primary_key=True),
)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    email: Mapped[str] = mapped_column(String(100), unique=True)
    _password: Mapped[str] = mapped_column("password")
    tasks: Mapped[list["Task"]] = relationship(
        "Task", secondary=user_task_association, back_populates="assignees"
    )

    @property
    def password(self):
        return None

    @password.setter
    def password(self, plain_text: str):
        print(
            f"TYPE: {type(plain_text)}, VALUE: {repr(plain_text)}, BYTES: {len(plain_text.encode('utf-8'))}"
        )
        self._password = pwd_context.hash(plain_text)

    def verify_password(self, plain_text: str) -> bool:
        return pwd_context.verify(plain_text, self._password)


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    color: Mapped[str]
    description: Mapped[str | None]


class Phase(Base):
    __tablename__ = "phases"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    color: Mapped[str]
    description: Mapped[str | None]
    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE")
    )
    project: Mapped[Project] = relationship("Project")
    start: Mapped[datetime.datetime]
    end: Mapped[datetime.datetime]

    __table_args__ = (
        UniqueConstraint("name", "project_id", name="uq_phase_name_project"),
    )


class TaskStatus(IntEnum):
    TODO = 0
    IN_PROGRESS = 1
    DONE = 2
    SUSPENDED = 3


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None]
    phase_id: Mapped[int] = mapped_column(ForeignKey("phases.id", ondelete="CASCADE"))
    phase: Mapped["Phase"] = relationship("Phase")
    start: Mapped[datetime.datetime]
    end: Mapped[datetime.datetime]
    assignees: Mapped[list["User"]] = relationship(
        "User", secondary=user_task_association, back_populates="tasks", lazy="selectin"
    )
    status: Mapped[TaskStatus] = mapped_column(
        SqlEnum(TaskStatus), default=TaskStatus.TODO
    )


class Document(Base):
    __tablename__ = "documents"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True)
    filename: Mapped[str]
    project_id: Mapped[int | None] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE")
    )
    project: Mapped[Project | None] = relationship("Project", lazy="selectin")
    size: Mapped[int]


class UserSubscription(Base):
    __tablename__ = "users_subscriptions"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    subscription: Mapped[str]
