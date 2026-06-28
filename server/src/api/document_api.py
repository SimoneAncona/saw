import uuid

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    Response,
    UploadFile,
    status,
)
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db, paginate_query
from ..entities import Document
from ..services.auth_service import RequireAuth
from ..services.file_service import delete_file_if_exists, read_file, write_file
from .schemas.document_schemas import DocumentResponse
from .schemas.pagination_schema import PaginationResponse

router = APIRouter(prefix="/document", tags=["Documents"])


@router.post("/", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    _: RequireAuth,
    file: UploadFile = File(),
    project_id: int | None = Form(default=None),
    db: AsyncSession = Depends(get_db),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    if not file.filename or not file.size:
        raise HTTPException(status_code=400, detail="No file uploaded")
    document = Document(
        id=uuid.uuid4(), filename=file.filename, size=file.size, project_id=project_id
    )

    background_tasks.add_task(write_file, str(document.id), file.file)

    db.add(document)
    await db.commit()
    await db.refresh(document)
    return document


@router.get("/", response_model=PaginationResponse[DocumentResponse])
async def get_documents(
    _: RequireAuth,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    return await paginate_query(db, Document, page, size)


@router.get(
    "/{document_id}",
    responses={
        200: {
            "content": {"application/octet-stream": {}},
        }
    },
    response_class=Response,
)
async def get_document(
    _: RequireAuth, document_id: str, db: AsyncSession = Depends(get_db)
):
    document = await db.get(Document, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    content = read_file(document_id)

    return Response(
        content=content,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": f"attachment; filename={document.filename}",
            "Content-Length": str(len(content)),
        },
    )


@router.put("/{document_id}", response_model=DocumentResponse)
async def replace_document(
    document_id: str,
    _: RequireAuth,
    file: UploadFile = File(),
    project_id: int | None = Form(default=None),
    db: AsyncSession = Depends(get_db),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    if not file.filename or not file.size:
        raise HTTPException(status_code=400, detail="No file uploaded")
    document = await db.get(Document, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    document.filename = file.filename
    document.size = file.size
    document.project_id = project_id

    background_tasks.add_task(write_file, str(document.id), file.file)

    db.add(document)
    await db.commit()
    await db.refresh(document)
    return document


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: str,
    _: RequireAuth,
    db: AsyncSession = Depends(get_db),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    document = await db.get(Document, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    background_tasks.add_task(delete_file_if_exists, str(document.id))

    await db.delete(document)
    await db.commit()
