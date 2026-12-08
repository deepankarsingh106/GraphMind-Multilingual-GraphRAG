"""
GraphMind FastAPI Backend (Stage 1)
-----------------------------------
Provides REST endpoints for:
- Health & status check
- Dashboard statistics from SQLite
- PDF / TXT upload, PyPDF extraction, chunking, and FAISS indexing
- Document listing and deletion
- RAG Question-Answering with Gemini + SQLite chat history
"""

import os
import uuid
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Load environment variables from backend/.env (or project root .env)
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")
load_dotenv(BASE_DIR.parent / ".env")

from database import (  # noqa: E402
    clear_chat_messages,
    delete_document_record,
    get_chunk_ids_for_document,
    get_dashboard_stats,
    get_document,
    init_db,
    insert_chat_message,
    insert_chunks,
    insert_document,
    list_chat_messages,
    list_documents,
    update_document_status,
)
from rag_pipeline import (  # noqa: E402
    EMBEDDING_MODEL_NAME,
    add_chunks_to_faiss,
    chunk_text,
    extract_text_from_file,
    generate_answer_with_gemini,
    get_embedding_model,
    get_faiss_index,
    is_gemini_configured,
    remove_chunks_from_faiss,
    search_combined_chunks,
)
from graph_builder import (  # noqa: E402
    delete_document_from_graph,
    extract_and_store_document_graph,
    find_relevant_graph_context,
    get_knowledge_graph,
)

UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ALLOWED_EXTENSIONS = {".pdf", ".txt"}

app = FastAPI(title="GraphMind API", version="1.0.0")

# Allow local Vite frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class QueryRequest(BaseModel):
    question: str
    language: str = "English"


def format_file_size(size_bytes: int) -> str:
    size_kb = size_bytes / 1024
    if size_kb >= 1024:
        return f"{size_kb / 1024:.2f} MB"
    return f"{max(1, round(size_kb))} KB"


@app.on_event("startup")
def startup_event():
    init_db()
    get_faiss_index()


@app.get("/api/health")
def health_check():
    index = get_faiss_index()
    return {
        "status": "ok",
        "gemini_configured": is_gemini_configured(),
        "indexed_vectors": int(index.ntotal),
        "embedding_model": EMBEDDING_MODEL_NAME,
    }


@app.get("/api/dashboard/stats")
def dashboard_stats():
    return get_dashboard_stats()


@app.get("/api/documents")
def get_documents():
    return {"documents": list_documents()}


@app.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...)):
    original_name = Path(file.filename or "untitled").name
    ext = Path(original_name).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Only PDF and TXT files are allowed.",
        )

    doc_id = f"doc-{uuid.uuid4().hex[:10]}"
    saved_path = UPLOAD_DIR / f"{doc_id}_{original_name}"

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    saved_path.write_bytes(file_bytes)

    now = datetime.now(timezone.utc)
    doc_record = {
        "id": doc_id,
        "name": original_name,
        "size": format_file_size(len(file_bytes)),
        "upload_date": now.strftime("%Y-%m-%d"),
        "status": "Processing",
        "file_path": str(saved_path),
        "chunks_count": 0,
        "created_at": now.isoformat(),
    }
    insert_document(doc_record)

    try:
        raw_text = extract_text_from_file(saved_path)
        chunks = chunk_text(raw_text)
        if not chunks:
            raise ValueError("No readable text could be extracted from this file.")

        inserted_chunks = insert_chunks(doc_id, original_name, chunks)
        add_chunks_to_faiss(inserted_chunks)
        graph_result = extract_and_store_document_graph(doc_id, original_name, raw_text)
        update_document_status(doc_id, "Indexed", len(inserted_chunks))

        return {
            "id": doc_id,
            "name": original_name,
            "size": doc_record["size"],
            "uploadDate": doc_record["upload_date"],
            "status": "Indexed",
            "chunksCount": len(inserted_chunks),
            "entitiesExtracted": graph_result["entities_extracted"],
            "relationshipsExtracted": graph_result["relationships_extracted"],
        }
    except Exception as exc:
        delete_document_record(doc_id)
        if saved_path.exists():
            saved_path.unlink()
        raise HTTPException(status_code=400, detail=f"Failed to index file: {exc}") from exc


@app.delete("/api/documents/{doc_id}")
def remove_document(doc_id: str):
    doc = get_document(doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    chunk_ids = get_chunk_ids_for_document(doc_id)
    remove_chunks_from_faiss(chunk_ids)
    delete_document_from_graph(doc_id, doc["name"])
    delete_document_record(doc_id)

    file_path = Path(doc["file_path"])
    if file_path.exists():
        file_path.unlink()

    return {"deleted": True, "id": doc_id}


@app.get("/api/graph")
def read_knowledge_graph():
    return get_knowledge_graph()


@app.post("/api/graph/rebuild")
def rebuild_knowledge_graph():
    docs = list_documents()
    for doc_meta in docs:
        full_doc = get_document(doc_meta["id"])
        if not full_doc:
            continue
        file_path = Path(full_doc["file_path"])
        if file_path.exists():
            raw_text = extract_text_from_file(file_path)
            extract_and_store_document_graph(full_doc["id"], full_doc["name"], raw_text)
    return get_knowledge_graph()


@app.get("/api/assistant/history")
def get_chat_history():
    return {"messages": list_chat_messages()}


@app.delete("/api/assistant/history")
def delete_chat_history():
    clear_chat_messages()
    return {"cleared": True}


@app.post("/api/assistant/query")
def ask_assistant(payload: QueryRequest):
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    language = payload.language if payload.language in ("English", "Hindi") else "English"
    embedding_model = get_embedding_model()

    # Step 1: Identify entities & explore NetworkX knowledge graph relationships
    graph_context = find_relevant_graph_context(
        question, embedding_model=embedding_model
    )

    # Step 2: Combine graph-discovered entities with multilingual FAISS vector search
    retrieved = search_combined_chunks(
        question, graph_context=graph_context, top_k=4
    )

    if not retrieved and not graph_context.get("triples"):
        answer_text = (
            "अभी कोई अनुक्रमित दस्तावेज़ उपलब्ध नहीं है। कृपया पहले एक PDF या TXT दस्तावेज़ अपलोड करें।"
            if language == "Hindi"
            else "No indexed document content is available yet. Please upload a PDF or TXT document first."
        )
        sources = []
    else:
        try:
            answer_text = generate_answer_with_gemini(
                question,
                retrieved,
                graph_context=graph_context,
                language=language,
            )
        except Exception as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc

        sources = [
            {
                "document": item["document"],
                "snippet": item["content"][:220] + ("..." if len(item["content"]) > 220 else ""),
                "score": item["score"],
            }
            for item in retrieved
        ]

    user_now = datetime.now(timezone.utc)
    display_time = datetime.now().strftime("%I:%M %p").lstrip("0")

    user_message = {
        "id": f"user-{uuid.uuid4().hex[:10]}",
        "role": "user",
        "text": question,
        "language": language,
        "sources": [],
        "graphContext": None,
        "timestamp": display_time,
        "created_at": user_now.isoformat(),
    }
    insert_chat_message(user_message)

    assistant_now = datetime.now(timezone.utc)
    assistant_message = {
        "id": f"ai-{uuid.uuid4().hex[:10]}",
        "role": "assistant",
        "text": answer_text,
        "language": language,
        "sources": sources,
        "graphContext": graph_context,
        "timestamp": datetime.now().strftime("%I:%M %p").lstrip("0"),
        "created_at": assistant_now.isoformat(),
    }
    insert_chat_message(assistant_message)

    return {
        "userMessage": {
            "id": user_message["id"],
            "role": user_message["role"],
            "text": user_message["text"],
            "language": user_message["language"],
            "sources": [],
            "graphContext": None,
            "timestamp": user_message["timestamp"],
        },
        "assistantMessage": {
            "id": assistant_message["id"],
            "role": assistant_message["role"],
            "text": assistant_message["text"],
            "language": assistant_message["language"],
            "sources": assistant_message["sources"],
            "graphContext": assistant_message["graphContext"],
            "timestamp": assistant_message["timestamp"],
        },
    }
