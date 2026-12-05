"""
RAG Pipeline for GraphMind (Stage 1)
------------------------------------
1. Extract text from PDF (using PyPDF) or TXT files
2. Split text into overlapping chunks
3. Generate vector embeddings with Sentence Transformers
4. Store and search vectors using FAISS (with SQLite chunk IDs)
5. Generate grounded answers using Google Gemini API
"""

import os
from pathlib import Path
import numpy as np
import faiss
from pypdf import PdfReader
from sentence_transformers import SentenceTransformer
import google.generativeai as genai

from database import STORAGE_DIR, get_chunks_by_ids

FAISS_INDEX_PATH = STORAGE_DIR / "faiss.index"
EMBEDDING_MODEL_NAME = os.getenv(
    "EMBEDDING_MODEL", "paraphrase-multilingual-MiniLM-L12-v2"
)
GEMINI_MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

# Lazy-loaded global instances so startup stays fast and models load once
_embedding_model = None
_faiss_index = None


def get_embedding_model() -> SentenceTransformer:
    """Load and cache the Sentence Transformer model."""
    global _embedding_model
    if _embedding_model is None:
        _embedding_model = SentenceTransformer(EMBEDDING_MODEL_NAME)
    return _embedding_model


def get_faiss_index() -> faiss.IndexIDMap:
    """Load existing FAISS index from disk or create a new IndexIDMap."""
    global _faiss_index
    if _faiss_index is not None:
        return _faiss_index

    if FAISS_INDEX_PATH.exists():
        _faiss_index = faiss.read_index(str(FAISS_INDEX_PATH))
    else:
        dim = get_embedding_model().get_sentence_embedding_dimension()
        base_index = faiss.IndexFlatIP(dim)
        _faiss_index = faiss.IndexIDMap(base_index)

    return _faiss_index


def save_faiss_index():
    """Persist the FAISS index to disk."""
    if _faiss_index is not None:
        faiss.write_index(_faiss_index, str(FAISS_INDEX_PATH))


def extract_text_from_file(file_path: Path) -> str:
    """Extract raw text from a PDF (PyPDF) or TXT file."""
    suffix = file_path.suffix.lower()

    if suffix == ".pdf":
        reader = PdfReader(str(file_path))
        pages = []
        for page in reader.pages:
            page_text = page.extract_text() or ""
            if page_text.strip():
                pages.append(page_text.strip())
        return "\n\n".join(pages)

    if suffix == ".txt":
        return file_path.read_text(encoding="utf-8", errors="ignore")

    raise ValueError(f"Unsupported file type: {suffix}")


def chunk_text(text: str, chunk_size: int = 600, overlap: int = 100) -> list[str]:
    """Split text into overlapping character chunks at word boundaries."""
    cleaned = " ".join(text.split())
    if not cleaned:
        return []

    chunks = []
    start = 0
    text_length = len(cleaned)

    while start < text_length:
        end = min(start + chunk_size, text_length)

        # Try not to cut in the middle of a word
        if end < text_length:
            last_space = cleaned.rfind(" ", start, end)
            if last_space > start + chunk_size // 2:
                end = last_space

        piece = cleaned[start:end].strip()
        if piece:
            chunks.append(piece)

        if end >= text_length:
            break

        start = max(end - overlap, start + 1)

    return chunks


def add_chunks_to_faiss(inserted_chunks: list[tuple[int, str]]):
    """Encode chunks into normalized embeddings and add them to FAISS."""
    if not inserted_chunks:
        return

    chunk_ids = np.array([cid for cid, _ in inserted_chunks], dtype=np.int64)
    texts = [text for _, text in inserted_chunks]

    model = get_embedding_model()
    embeddings = model.encode(texts, normalize_embeddings=True)
    embeddings = np.asarray(embeddings, dtype=np.float32)

    index = get_faiss_index()
    index.add_with_ids(embeddings, chunk_ids)
    save_faiss_index()


def remove_chunks_from_faiss(chunk_ids: list[int]):
    """Remove deleted document chunk vectors from FAISS."""
    if not chunk_ids:
        return

    index = get_faiss_index()
    if index.ntotal == 0:
        return

    ids_array = np.array(chunk_ids, dtype=np.int64)
    index.remove_ids(ids_array)
    save_faiss_index()


def search_similar_chunks(query: str, top_k: int = 4) -> list[dict]:
    """Find top-k most relevant document chunks for a user question."""
    index = get_faiss_index()
    if index.ntotal == 0:
        return []

    model = get_embedding_model()
    query_vector = model.encode([query], normalize_embeddings=True)
    query_vector = np.asarray(query_vector, dtype=np.float32)

    k = min(top_k, index.ntotal)
    scores, ids = index.search(query_vector, k)

    valid_pairs = [
        (int(cid), float(score))
        for cid, score in zip(ids[0], scores[0])
        if cid != -1
    ]
    if not valid_pairs:
        return []

    chunk_map = get_chunks_by_ids([cid for cid, _ in valid_pairs])
    results = []
    for cid, score in valid_pairs:
        chunk = chunk_map.get(cid)
        if chunk:
            results.append(
                {
                    "chunk_id": cid,
                    "document": chunk["document_name"],
                    "content": chunk["content"],
                    "score": round(score, 4),
                }
            )
    return results


def is_gemini_configured() -> bool:
    """Check whether a non-placeholder Gemini API key is set."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    return bool(api_key and api_key != "your_gemini_api_key_here")


def generate_answer_with_gemini(
    question: str,
    retrieved_chunks: list[dict],
    graph_context: dict | None = None,
    language: str = "English",
) -> str:
    """
    Combine FAISS document chunks + NetworkX graph context and generate
    an answer in the user's selected language (English or Hindi) using Gemini.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not is_gemini_configured():
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Add it to backend/.env to enable Gemini responses."
        )

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel(GEMINI_MODEL_NAME)

    context_blocks = []
    for idx, item in enumerate(retrieved_chunks, start=1):
        context_blocks.append(
            f"[Source {idx}: {item['document']}]\n{item['content']}"
        )
    vector_context_text = "\n\n".join(context_blocks) if context_blocks else "None"

    graph_lines = []
    if graph_context:
        for ent in graph_context.get("connectedEntities", []):
            graph_lines.append(f"- Entity: {ent['name']} ({ent['category']})")
        for triple in graph_context.get("triples", []):
            graph_lines.append(
                f"- Relationship: {triple['source']} --[{triple['relationship']}]--> {triple['target']}"
            )
    graph_context_text = "\n".join(graph_lines) if graph_lines else "None"

    target_language = (
        "Hindi (written in Devanagari script)"
        if language.lower() == "hindi"
        else "English"
    )

    prompt = (
        "You are GraphMind, a multilingual GraphRAG document assistant.\n"
        "Answer the user's question using the Knowledge Graph Context and Retrieved Document Context below.\n"
        f"IMPORTANT: Write your entire final answer in {target_language}, even if the source documents are in another language.\n"
        "If the provided context does not contain enough information, clearly state that in the requested language.\n"
        "Keep the answer clear, accurate, and grounded in the context.\n\n"
        f"Knowledge Graph Context:\n{graph_context_text}\n\n"
        f"Retrieved Document Context:\n{vector_context_text}\n\n"
        f"Question: {question}\n\n"
        f"Answer in {target_language}:"
    )

    response = model.generate_content(prompt)
    answer_text = (response.text or "").strip()
    if not answer_text:
        raise RuntimeError("Gemini returned an empty response.")
    return answer_text

