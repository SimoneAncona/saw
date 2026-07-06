import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from ..services.ai_service import ask_stream
from ..services.auth_service import RequireAuth
from .schemas.assistant_schemas import Ask

router = APIRouter(prefix="/assistant", tags=["AI"])


def _sse(event: str, data: dict) -> str:
    """Format one Server-Sent Events message."""
    return f'{{"event":"{event}","data":{json.dumps(data)}}}\t'


async def _event_stream(
    q: str,
    chat_history: list[dict],
):
    try:
        async for event_type, payload in ask_stream(
            q,
            chat=chat_history,
        ):
            if event_type == "search_term":
                yield _sse("search_term", {"searchTerm": payload})
            elif event_type == "sources":
                yield _sse(
                    "sources",
                    {
                        "sources": [
                            {"docId": s["doc_id"], "score": s["score"]}  # type: ignore
                            for s in payload
                        ]
                    },
                )
            elif event_type == "model":
                yield _sse("model", {"modelUsed": payload})
            elif event_type == "token":
                yield _sse("token", {"content": payload})
        yield _sse("done", {})
    except Exception as e:
        yield _sse("error", {"message": str(e)})


@router.post("/ask")
async def ask_documents_stream(
    body: Ask,
    _: RequireAuth,
):
    """Streams Server-Sent Events as the answer is generated.

    Event sequence:
      search_term  -> {"searchTerm": str}          (once, near the start)
      sources      -> {"sources": [{"docId", "score"}, ...]}  (once)
      model        -> {"modelUsed": str}           (once, when answer starts)
      token        -> {"content": str}             (repeated, the answer text)
      done         -> {}                           (once, terminal)
      error        -> {"message": str}             (only on failure, terminal)
    """
    chat_history = [{"role": m.role, "content": m.content} for m in body.chat]

    return StreamingResponse(
        _event_stream(body.q, chat_history),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )
