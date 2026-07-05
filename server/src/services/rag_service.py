import os
from pathlib import Path
from sys import stderr
from typing import BinaryIO, Literal

import chromadb
import PyPDF2
from docx import Document
from openrouter import OpenRouter


def extract_text(filename: str, file: BinaryIO) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf":
        reader = PyPDF2.PdfReader(file)
        return "\n".join(page.extract_text() for page in reader.pages)
    elif suffix == ".docx":
        doc = Document(file)
        return "\n".join(
            paragraph.text for paragraph in doc.paragraphs if paragraph.text.strip()
        )
    elif suffix == ".txt" or suffix == ".md":
        return file.read().decode()
    raise ValueError("Unsupported format")


def chunk_text(text: str, chunk_size: int = 100, overlap: int = 20) -> list[str]:
    words = text.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk = " ".join(words[i : i + chunk_size])
        chunks.append(chunk)
        i += chunk_size - overlap
    return chunks


CHROMA_HOST = os.getenv("CHROMA_HOST")
if CHROMA_HOST is None:
    print("CHROMA_HOST not set, default localhost", file=stderr)
    CHROMA_HOST = "localhost"

CHROMA_PORT = os.getenv("CHROMA_PORT")
if CHROMA_PORT is None:
    print("CHROMA_PORT not set, default 8000", file=stderr)
    CHROMA_PORT = "8000"

client = chromadb.HttpClient(host=CHROMA_HOST, port=int(CHROMA_PORT))

collection = client.get_or_create_collection(
    "saw_documents", metadata={"hnsw:space": "cosine"}
)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
if OPENROUTER_API_KEY is None:
    print("Fatal error, OPENROUTER_API_KEY not set", file=stderr)
    exit(1)

openrouter_client = OpenRouter(api_key=OPENROUTER_API_KEY)
EMBEDDING_MODEL = "nvidia/llama-nemotron-embed-vl-1b-v2:free"


def get_embeddings(texts: list[str]):
    response = openrouter_client.embeddings.generate(model=EMBEDDING_MODEL, input=texts)
    data = response.data  # type: ignore
    if data and hasattr(data[0], "index"):
        data = sorted(data, key=lambda d: d.index)  # type: ignore
    return [item.embedding for item in data]


def get_single_embedding(text: str):
    return get_embeddings([text])[0]


def index_document(
    doc_id: str, filename: str, chunks: list[str], additional_metadatas={}
):
    embeddings = get_embeddings(chunks)
    collection.add(
        ids=[f"{doc_id}_chunk_{i}" for i in range(len(chunks))],
        embeddings=embeddings,  # type: ignore
        documents=chunks,
        metadatas=[
            {"doc_id": doc_id, "filename": filename, "chunk": i} | additional_metadatas
            for i in range(len(chunks))
        ],
    )


def delete_indexed_document(doc_id: str):
    collection.delete(where={"doc_id": doc_id})


SCORE_THRESHOLD = 0.7


def search(
    query: str,
    n_results: int = 5,
    type: Literal["PDF", "DOCX", "TXT"] | None = None,
    project_id: int | None = None,
    score_threshold: float = SCORE_THRESHOLD,
) -> list[dict]:
    embedding = get_single_embedding(query)
    where: dict | None = None
    conditions = []
    if type is not None:
        conditions.append({"type": {"$eq": type}})
    if project_id is not None:
        conditions.append({"project_id": {"$eq": project_id}})
    if len(conditions) == 1:
        where = conditions[0]
    elif len(conditions) > 1:
        where = {"$and": conditions}

    results = collection.query(
        query_embeddings=embedding,  # type: ignore
        n_results=n_results,
        include=["documents", "metadatas", "distances"],
        where=where,
    )

    best: dict[str, dict] = {}

    for chunk, meta, dist in zip(
        results["documents"][0],  # type: ignore
        results["metadatas"][0],  # type: ignore
        results["distances"][0],  # type: ignore
    ):
        if dist >= score_threshold:
            continue

        doc_id = str(meta["doc_id"])

        if doc_id not in best:
            best[doc_id] = {"chunks": [chunk], "score": dist}
        else:
            best[doc_id]["chunks"].append(chunk)
            if dist < best[doc_id]["score"]:
                best[doc_id]["score"] = dist

    return sorted(
        [
            {"doc_id": doc_id, "score": v["score"], "chunks": v["chunks"]}
            for doc_id, v in best.items()
        ],
        key=lambda x: x["score"],
    )
