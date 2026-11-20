# backend/app/services/paper_service.py
"""
Service for PDF text extraction, chunking, embedding generation,
and persistent vector indexing via ChromaDB.

Uses:
- PyMuPDF for robust PDF text extraction across pages
- Overlapping character/word chunking for academic manuscripts
- Local SentenceTransformer ('all-MiniLM-L6-v2') for 384-dim dense embeddings
- Persistent ChromaDB collection for vector storage with paper_id, user_id, and chunk_index metadata
"""

import logging
import os
from typing import Any

import pymupdf

from app.core.config import settings

logger = logging.getLogger(__name__)

# Resolve persistent ChromaDB directory relative to backend root
_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_CHROMA_PATH = os.path.abspath(os.path.join(_BACKEND_ROOT, settings.CHROMA_DB_PATH))

# Lazy-loaded singletons for memory and startup efficiency
_embedding_model: Any = None
_chroma_client: Any = None


def get_embedding_model() -> Any:
    """Return the cached SentenceTransformer model instance."""
    global _embedding_model
    if _embedding_model is None:
        from sentence_transformers import SentenceTransformer

        logger.info("Initializing SentenceTransformer model: all-MiniLM-L6-v2")
        _embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
    return _embedding_model


def get_chroma_client() -> Any:
    """Return the cached persistent ChromaDB client."""
    global _chroma_client
    if _chroma_client is None:
        import chromadb

        os.makedirs(_CHROMA_PATH, exist_ok=True)
        logger.info("Initializing ChromaDB PersistentClient at: %s", _CHROMA_PATH)
        _chroma_client = chromadb.PersistentClient(path=_CHROMA_PATH)
    return _chroma_client


def get_papers_collection(collection_name: str = "papers") -> Any:
    """Get or create the target papers vector collection."""
    client = get_chroma_client()
    return client.get_or_create_collection(
        name=collection_name,
        metadata={"hnsw:space": "cosine"},
    )


def extract_text_from_pdf(file_bytes: bytes) -> list[dict[str, Any]]:
    """
    Extract text page-by-page from raw PDF bytes using PyMuPDF.

    Returns a list of dictionaries:
        [{"page": 1, "text": "Page content..."}, ...]

    Handles corrupted or unreadable PDFs gracefully by returning an empty list.
    """
    pages_data: list[dict[str, Any]] = []

    if not file_bytes:
        logger.warning("Empty file bytes provided for PDF extraction.")
        return pages_data

    try:
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        logger.warning("PyMuPDF failed to open PDF stream: %s", exc)
        return pages_data

    try:
        for page_idx in range(len(doc)):
            page = doc[page_idx]
            text = (page.get_text() or "").strip()
            if text:
                pages_data.append({"page": page_idx + 1, "text": text})
    except Exception as exc:
        logger.warning("Error reading pages from PDF document: %s", exc)
    finally:
        doc.close()

    return pages_data


def chunk_text(
    pages_data: list[dict[str, Any]],
    chunk_size: int = 1000,
    chunk_overlap: int = 200,
) -> list[dict[str, Any]]:
    """
    Split extracted page text into overlapping chunks.

    Returns:
        [
            {
                "chunk_index": 0,
                "text": "...",
                "page": 1,
            },
            ...
        ]
    """
    chunks: list[dict[str, Any]] = []
    chunk_idx = 0

    for page_item in pages_data:
        page_num = page_item["page"]
        text = page_item["text"]
        text_len = len(text)
        start = 0

        while start < text_len:
            end = min(start + chunk_size, text_len)
            chunk_slice = text[start:end]

            if end < text_len:
                # Attempt to split at paragraph or sentence boundary
                last_para = chunk_slice.rfind("\n\n")
                last_line = chunk_slice.rfind("\n")
                last_period = chunk_slice.rfind(". ")
                last_space = chunk_slice.rfind(" ")

                break_point = max(last_para, last_line, last_period, last_space)
                if break_point > chunk_overlap:
                    # Include the period in the chunk if chosen
                    if break_point == last_period:
                        break_point += 1
                    chunk_slice = chunk_slice[:break_point]
                    end = start + len(chunk_slice)

            cleaned_chunk = chunk_slice.strip()
            if cleaned_chunk:
                chunks.append(
                    {
                        "chunk_index": chunk_idx,
                        "text": cleaned_chunk,
                        "page": page_num,
                    }
                )
                chunk_idx += 1

            if end >= text_len:
                break

            step = max(1, len(chunk_slice) - chunk_overlap)
            start += step

    return chunks


def process_paper_pdf(
    file_bytes: bytes,
    paper_id: int,
    user_id: int,
) -> dict[str, Any]:
    """
    Extract text, generate chunks and embeddings, and store them in persistent ChromaDB.

    This function never raises unhandled exceptions to avoid breaking
    the main PDF upload transaction or PostgreSQL record creation.
    """
    try:
        pages_data = extract_text_from_pdf(file_bytes)
        if not pages_data:
            logger.info(
                "Paper ID %s: No extractable text found (scanned, empty, or image-only PDF).",
                paper_id,
            )
            return {
                "status": "no_text_extracted",
                "chunks_count": 0,
                "message": "No extractable text found (document may be scanned or empty).",
            }

        chunks = chunk_text(pages_data, chunk_size=1000, chunk_overlap=200)
        if not chunks:
            logger.info("Paper ID %s: Extracted text did not produce valid chunks.", paper_id)
            return {
                "status": "no_text_extracted",
                "chunks_count": 0,
                "message": "Document produced no usable text chunks.",
            }

        # Generate embeddings
        model = get_embedding_model()
        chunk_texts = [c["text"] for c in chunks]
        embeddings = model.encode(chunk_texts, convert_to_numpy=True, show_progress_bar=False)
        embedding_list = embeddings.tolist()

        # Prepare ChromaDB payload
        ids: list[str] = [f"paper_{paper_id}_chunk_{c['chunk_index']}" for c in chunks]
        metadatas: list[dict[str, Any]] = [
            {
                "paper_id": int(paper_id),
                "user_id": int(user_id),
                "chunk_index": int(c["chunk_index"]),
                "page": int(c["page"]),
            }
            for c in chunks
        ]

        # Persist to ChromaDB
        collection = get_papers_collection()
        collection.add(
            ids=ids,
            documents=chunk_texts,
            embeddings=embedding_list,
            metadatas=metadatas,
        )

        logger.info(
            "Paper ID %s: Successfully indexed %s chunks in ChromaDB for user %s.",
            paper_id,
            len(chunks),
            user_id,
        )

        return {
            "status": "indexed",
            "chunks_count": len(chunks),
            "message": f"Successfully indexed {len(chunks)} chunks.",
        }

    except Exception as exc:
        logger.exception("Paper ID %s: Failed during RAG indexing pipeline: %s", paper_id, exc)
        return {
            "status": "indexing_failed",
            "chunks_count": 0,
            "error": str(exc),
        }


def delete_paper_chunks(paper_id: int) -> int:
    """
    Remove all chunks associated with paper_id from ChromaDB.
    Returns the count of chunks deleted, or 0 if none existed / on error.
    """
    try:
        collection = get_papers_collection()
        existing = collection.get(where={"paper_id": int(paper_id)})
        ids_to_delete = existing.get("ids", [])
        if ids_to_delete:
            collection.delete(ids=ids_to_delete)
            logger.info("Deleted %s chunks for paper_id %s from ChromaDB.", len(ids_to_delete), paper_id)
            return len(ids_to_delete)
        return 0
    except Exception as exc:
        logger.warning("Error deleting ChromaDB chunks for paper_id %s: %s", paper_id, exc)
        return 0
