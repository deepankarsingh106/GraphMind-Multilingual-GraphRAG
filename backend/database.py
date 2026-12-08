"""
SQLite Database Helper for GraphMind (Stage 1)
----------------------------------------------
Stores:
1. documents     - Uploaded file metadata (name, size, date, status, path)
2. chunks        - Extracted text chunks linked to each document (IDs match FAISS)
3. chat_messages - Conversation history and cited source references
"""

import hashlib
import json
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
STORAGE_DIR = BASE_DIR / "storage"
STORAGE_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = STORAGE_DIR / "graphmind.db"


def get_connection():
    """Return a SQLite connection with dictionary-like row access."""
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    """Create database tables if they do not exist yet."""
    conn = get_connection()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS documents (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                size TEXT NOT NULL,
                upload_date TEXT NOT NULL,
                status TEXT NOT NULL,
                file_path TEXT NOT NULL,
                chunks_count INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS chunks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                document_id TEXT NOT NULL,
                document_name TEXT NOT NULL,
                chunk_index INTEGER NOT NULL,
                content TEXT NOT NULL,
                FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS chat_messages (
                id TEXT PRIMARY KEY,
                role TEXT NOT NULL,
                text TEXT NOT NULL,
                language TEXT NOT NULL DEFAULT 'English',
                sources_json TEXT NOT NULL DEFAULT '[]',
                graph_context_json TEXT NOT NULL DEFAULT '{}',
                timestamp TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS entities (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                description TEXT NOT NULL,
                source_documents_json TEXT NOT NULL DEFAULT '[]',
                document_ids_json TEXT NOT NULL DEFAULT '[]'
            );

            CREATE TABLE IF NOT EXISTS relationships (
                id TEXT PRIMARY KEY,
                source_id TEXT NOT NULL,
                target_id TEXT NOT NULL,
                label TEXT NOT NULL,
                document_id TEXT NOT NULL,
                source_document TEXT NOT NULL,
                FOREIGN KEY (source_id) REFERENCES entities(id) ON DELETE CASCADE,
                FOREIGN KEY (target_id) REFERENCES entities(id) ON DELETE CASCADE,
                FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
            );
            """
        )
        conn.commit()

        # Safe migration for existing Stage 1/2 databases
        cols = [
            row["name"]
            for row in conn.execute("PRAGMA table_info(chat_messages)").fetchall()
        ]
        if "graph_context_json" not in cols:
            conn.execute(
                "ALTER TABLE chat_messages ADD COLUMN graph_context_json TEXT NOT NULL DEFAULT '{}'"
            )
            conn.commit()
    finally:
        conn.close()


def insert_document(doc: dict):
    """Save a newly uploaded document record."""
    conn = get_connection()
    try:
        conn.execute(
            """
            INSERT INTO documents (id, name, size, upload_date, status, file_path, chunks_count, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                doc["id"],
                doc["name"],
                doc["size"],
                doc["upload_date"],
                doc["status"],
                doc["file_path"],
                doc["chunks_count"],
                doc["created_at"],
            ),
        )
        conn.commit()
    finally:
        conn.close()


def update_document_status(doc_id: str, status: str, chunks_count: int):
    """Update processing status and chunk count once indexing finishes."""
    conn = get_connection()
    try:
        conn.execute(
            "UPDATE documents SET status = ?, chunks_count = ? WHERE id = ?",
            (status, chunks_count, doc_id),
        )
        conn.commit()
    finally:
        conn.close()


def list_documents():
    """Return all uploaded documents ordered newest first."""
    conn = get_connection()
    try:
        rows = conn.execute(
            """
            SELECT id, name, size, upload_date, status, chunks_count
            FROM documents
            ORDER BY created_at DESC
            """
        ).fetchall()
        return [
            {
                "id": row["id"],
                "name": row["name"],
                "size": row["size"],
                "uploadDate": row["upload_date"],
                "status": row["status"],
                "chunksCount": row["chunks_count"],
            }
            for row in rows
        ]
    finally:
        conn.close()


def get_document(doc_id: str):
    """Fetch a single document row by ID."""
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT * FROM documents WHERE id = ?", (doc_id,)
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def insert_chunks(document_id: str, document_name: str, chunk_texts: list[str]):
    """Insert document chunks and return list of (chunk_id, text) tuples."""
    conn = get_connection()
    inserted = []
    try:
        cursor = conn.cursor()
        for idx, content in enumerate(chunk_texts):
            cursor.execute(
                """
                INSERT INTO chunks (document_id, document_name, chunk_index, content)
                VALUES (?, ?, ?, ?)
                """,
                (document_id, document_name, idx, content),
            )
            inserted.append((cursor.lastrowid, content))
        conn.commit()
        return inserted
    finally:
        conn.close()


def get_chunk_ids_for_document(document_id: str) -> list[int]:
    """Return all FAISS/SQLite chunk IDs belonging to a document."""
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id FROM chunks WHERE document_id = ?", (document_id,)
        ).fetchall()
        return [row["id"] for row in rows]
    finally:
        conn.close()


def get_chunks_by_ids(chunk_ids: list[int]) -> dict[int, dict]:
    """Fetch chunk records for a list of chunk IDs."""
    if not chunk_ids:
        return {}
    conn = get_connection()
    try:
        placeholders = ",".join("?" for _ in chunk_ids)
        rows = conn.execute(
            f"SELECT id, document_id, document_name, chunk_index, content FROM chunks WHERE id IN ({placeholders})",
            chunk_ids,
        ).fetchall()
        return {row["id"]: dict(row) for row in rows}
    finally:
        conn.close()


def delete_document_record(doc_id: str):
    """Delete a document (cascades to its chunks)."""
    conn = get_connection()
    try:
        conn.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
        conn.commit()
    finally:
        conn.close()


def insert_chat_message(msg: dict):
    """Persist a user or assistant message in SQLite."""
    conn = get_connection()
    try:
        conn.execute(
            """
            INSERT INTO chat_messages (id, role, text, language, sources_json, graph_context_json, timestamp, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                msg["id"],
                msg["role"],
                msg["text"],
                msg.get("language", "English"),
                json.dumps(msg.get("sources", [])),
                json.dumps(msg.get("graphContext") or {}),
                msg["timestamp"],
                msg["created_at"],
            ),
        )
        conn.commit()
    finally:
        conn.close()


def list_chat_messages():
    """Return full conversation history ordered chronologically."""
    conn = get_connection()
    try:
        rows = conn.execute(
            """
            SELECT id, role, text, language, sources_json, graph_context_json, timestamp
            FROM chat_messages
            ORDER BY created_at ASC
            """
        ).fetchall()
        messages = []
        for row in rows:
            graph_ctx = json.loads(row["graph_context_json"] or "{}")
            messages.append(
                {
                    "id": row["id"],
                    "role": row["role"],
                    "text": row["text"],
                    "language": row["language"],
                    "sources": json.loads(row["sources_json"] or "[]"),
                    "graphContext": graph_ctx if graph_ctx else None,
                    "timestamp": row["timestamp"],
                }
            )
        return messages
    finally:
        conn.close()


def clear_chat_messages():
    """Delete all stored chat history."""
    conn = get_connection()
    try:
        conn.execute("DELETE FROM chat_messages")
        conn.commit()
    finally:
        conn.close()


def get_dashboard_stats():
    """Compute real Stage 1 statistics directly from SQLite."""
    conn = get_connection()
    try:
        total_documents = conn.execute(
            "SELECT COUNT(*) AS count FROM documents"
        ).fetchone()["count"]
        total_chunks = conn.execute(
            "SELECT COUNT(*) AS count FROM chunks"
        ).fetchone()["count"]
        questions_asked = conn.execute(
            "SELECT COUNT(*) AS count FROM chat_messages WHERE role = 'user'"
        ).fetchone()["count"]

        recent_question_rows = conn.execute(
            """
            SELECT id, text, language, timestamp
            FROM chat_messages
            WHERE role = 'user'
            ORDER BY created_at DESC
            LIMIT 5
            """
        ).fetchall()

        recent_questions = [
            {
                "id": row["id"],
                "question": row["text"],
                "language": row["language"],
                "timestamp": row["timestamp"],
            }
            for row in recent_question_rows
        ]

        total_entities = conn.execute(
            "SELECT COUNT(*) AS count FROM entities"
        ).fetchone()["count"]
        total_relationships = conn.execute(
            "SELECT COUNT(*) AS count FROM relationships"
        ).fetchone()["count"]

        return {
            "total_documents": total_documents,
            "total_chunks": total_chunks,
            "total_entities": total_entities,
            "total_relationships": total_relationships,
            "questions_asked": questions_asked,
            "recent_questions": recent_questions,
        }
    finally:
        conn.close()


def _make_entity_id(name: str) -> str:
    normalized = " ".join(name.strip().lower().split())
    ascii_slug = "".join(ch if ch.isascii() and ch.isalnum() else "_" for ch in normalized)
    slug = "_".join(part for part in ascii_slug.split("_") if part)
    short_hash = hashlib.sha1(normalized.encode("utf-8")).hexdigest()[:8]
    if slug:
        return f"ent_{slug[:48]}_{short_hash}"
    return f"ent_{short_hash}"


def save_document_graph_data(
    document_id: str,
    document_name: str,
    entities: list[dict],
    relationships: list[dict],
):
    """Store extracted entities and relationships in SQLite, merging shared entities across docs."""
    conn = get_connection()
    try:
        name_to_id = {}

        for ent in entities:
            name = (ent.get("name") or "").strip()
            if not name:
                continue

            ent_id = _make_entity_id(name)
            name_to_id[name.lower()] = ent_id

            category = (ent.get("category") or "Concept").strip()
            description = (ent.get("description") or "").strip()

            existing = conn.execute(
                "SELECT * FROM entities WHERE id = ?", (ent_id,)
            ).fetchone()

            if existing:
                doc_names = json.loads(existing["source_documents_json"] or "[]")
                doc_ids = json.loads(existing["document_ids_json"] or "[]")
                if document_name not in doc_names:
                    doc_names.append(document_name)
                if document_id not in doc_ids:
                    doc_ids.append(document_id)

                merged_desc = existing["description"]
                if description and len(description) > len(merged_desc):
                    merged_desc = description

                conn.execute(
                    """
                    UPDATE entities
                    SET description = ?, source_documents_json = ?, document_ids_json = ?
                    WHERE id = ?
                    """,
                    (
                        merged_desc,
                        json.dumps(doc_names),
                        json.dumps(doc_ids),
                        ent_id,
                    ),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO entities (id, name, category, description, source_documents_json, document_ids_json)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (
                        ent_id,
                        name,
                        category,
                        description or f"Entity extracted from {document_name}.",
                        json.dumps([document_name]),
                        json.dumps([document_id]),
                    ),
                )

        seen_edges = set()
        for idx, rel in enumerate(relationships):
            src_name = (rel.get("source") or "").strip().lower()
            tgt_name = (rel.get("target") or "").strip().lower()
            label = (rel.get("label") or "related_to").strip()

            src_id = name_to_id.get(src_name)
            tgt_id = name_to_id.get(tgt_name)
            if not src_id or not tgt_id or src_id == tgt_id:
                continue

            edge_key = (src_id, tgt_id, label)
            if edge_key in seen_edges:
                continue
            seen_edges.add(edge_key)

            rel_id = f"rel_{document_id}_{idx}_{abs(hash(edge_key)) % 100000}"
            conn.execute(
                """
                INSERT OR IGNORE INTO relationships (id, source_id, target_id, label, document_id, source_document)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (rel_id, src_id, tgt_id, label, document_id, document_name),
            )

        conn.commit()
    finally:
        conn.close()


def remove_graph_data_for_document(document_id: str, document_name: str):
    """Remove relationships for a deleted document and prune orphan entities."""
    conn = get_connection()
    try:
        conn.execute("DELETE FROM relationships WHERE document_id = ?", (document_id,))

        rows = conn.execute("SELECT * FROM entities").fetchall()
        for row in rows:
            doc_ids = json.loads(row["document_ids_json"] or "[]")
            doc_names = json.loads(row["source_documents_json"] or "[]")

            if document_id in doc_ids:
                doc_ids = [did for did in doc_ids if did != document_id]
                doc_names = [dname for dname in doc_names if dname != document_name]

                if not doc_ids:
                    conn.execute("DELETE FROM entities WHERE id = ?", (row["id"],))
                else:
                    conn.execute(
                        """
                        UPDATE entities
                        SET source_documents_json = ?, document_ids_json = ?
                        WHERE id = ?
                        """,
                        (json.dumps(doc_names), json.dumps(doc_ids), row["id"]),
                    )

        conn.commit()
    finally:
        conn.close()


def list_entities() -> list[dict]:
    """Return all stored knowledge graph entities."""
    conn = get_connection()
    try:
        rows = conn.execute("SELECT * FROM entities ORDER BY name ASC").fetchall()
        return [
            {
                "id": row["id"],
                "name": row["name"],
                "category": row["category"],
                "description": row["description"],
                "sourceDocuments": json.loads(row["source_documents_json"] or "[]"),
            }
            for row in rows
        ]
    finally:
        conn.close()


def list_relationships() -> list[dict]:
    """Return all stored knowledge graph relationships."""
    conn = get_connection()
    try:
        rows = conn.execute("SELECT * FROM relationships").fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()

