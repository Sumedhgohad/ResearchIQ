# backend/app/services/search_service.py
"""
Semantic search service for ResearchIQ.

Encodes a query string using the same SentenceTransformer model used during
PDF ingestion, queries the persistent ChromaDB 'papers' collection, and
returns the top-k most relevant chunks filtered to the requesting user.

User isolation is enforced at two levels:
  1. ChromaDB where-filter on user_id (primary — avoids cross-user leakage)
  2. Python-side filter on paper_id when the caller specifies one (secondary —
     works around ChromaDB 1.5.x's rejection of list-style $and operators)
"""

import logging
from typing import Optional

from app.services.paper_service import get_embedding_model, get_papers_collection

logger = logging.getLogger(__name__)


def semantic_search(
    query: str,
    user_id: int,
    paper_id: Optional[int] = None,
    top_k: int = 5,
) -> list[dict]:
    """
    Perform a semantic similarity search over the user's indexed PDF chunks.

    Args:
        query:    Natural-language search string (pre-validated, non-empty).
        user_id:  ID of the authenticated user; used for strict result isolation.
        paper_id: Optional paper ID to restrict results to a single document.
        top_k:    Maximum number of results to return (1–20).

    Returns:
        List of dicts, each with keys:
          chunk_id, text, paper_id, user_id, chunk_index, page,
          distance (cosine, 0=identical), relevance_score (1 − dist/2).
        Returns [] if the collection is empty or no matching chunks exist.
    """
    collection = get_papers_collection()
    total_docs = collection.count()
    if total_docs == 0:
        logger.info("ChromaDB collection is empty — returning no results.")
        return []

    # When filtering by paper_id as well, fetch more candidates so we still
    # have top_k items after the Python-side paper_id filter.
    fetch_n = min(top_k * 4 if paper_id is not None else top_k, total_docs)

    # Encode the query using the shared embedding model
    model = get_embedding_model()
    query_embedding = (
        model.encode([query], convert_to_numpy=True, show_progress_bar=False)
        .tolist()[0]
    )

    # Single-field where-filter — works in ChromaDB 1.5.x
    # (list-style $and operator is rejected; paper_id filtering done in Python)
    try:
        raw = collection.query(
            query_embeddings=[query_embedding],
            n_results=fetch_n,
            where={"user_id": int(user_id)},
            include=["documents", "metadatas", "distances"],
        )
    except Exception as exc:
        logger.error("ChromaDB query failed: %s", exc)
        return []

    ids = raw["ids"][0]
    docs = raw["documents"][0]
    metas = raw["metadatas"][0]
    dists = raw["distances"][0]

    results: list[dict] = []
    for chunk_id, doc, meta, dist in zip(ids, docs, metas, dists):
        # Python-side paper_id isolation (avoids $and syntax issues)
        if paper_id is not None and meta.get("paper_id") != int(paper_id):
            continue

        results.append(
            {
                "chunk_id": chunk_id,
                "text": doc,
                "paper_id": meta.get("paper_id"),
                "user_id": meta.get("user_id"),
                "chunk_index": meta.get("chunk_index"),
                "page": meta.get("page"),
                "distance": round(float(dist), 6),
                # Cosine space: 0 = identical, 2 = opposite → rescale to [0, 1]
                "relevance_score": round(1.0 - float(dist) / 2.0, 6),
            }
        )

        if len(results) >= top_k:
            break

    logger.info(
        "semantic_search: query=%r user_id=%s paper_id=%s → %d results",
        query[:60],
        user_id,
        paper_id,
        len(results),
    )
    return results
