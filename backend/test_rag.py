import os
import pymupdf
from app.services.paper_service import (
    extract_text_from_pdf,
    chunk_text,
    process_paper_pdf,
    get_papers_collection,
    delete_paper_chunks,
)

def run_tests():
    print("=== 1. Testing Text-based PDF Generation ===")
    doc = pymupdf.open()
    p1 = doc.new_page()
    p1.insert_text((50, 72), (
        "ResearchIQ: Centralized Research Paper Knowledge System\n"
        "Authors: Dr. Alice Smith, Dr. Bob Jones\n\n"
        "Abstract:\n"
        "In cloud-native computing, managing distributed microservices requires scalable telemetry "
        "and automated retrieval systems. This paper explores Retrieval-Augmented Generation (RAG) pipelines "
        "that ingest scientific manuscripts, extract dense vector representations using Sentence Transformers, "
        "and store embeddings in ChromaDB for semantic search.\n\n"
        "1. Introduction\n"
        "Modern academic literature expands exponentially. Researchers require automated tools that parse "
        "complex document formats, partition text into semantically cohesive passages, and map tokens into "
        "high-dimensional vector spaces. Our empirical benchmarks show that overlapping window chunking preserves "
        "cross-boundary semantic context without computational overhead.\n\n"
        "2. Architecture\n"
        "The architecture comprises FastAPI backend services, PyMuPDF parsing engines, and local embedding models. "
        "By utilizing all-MiniLM-L6-v2, the system generates 384-dimensional dense vectors stored in a persistent ChromaDB instance."
    ))

    p2 = doc.new_page()
    p2.insert_text((50, 72), (
        "3. Vector Storage and Retrieval\n"
        "ChromaDB provides fast HNSW indexing and metadata filtering. Each passage chunk retains paper_id, "
        "user_id, and chunk_index metadata to enforce tenant isolation and accurate document attribution.\n\n"
        "4. Conclusion\n"
        "The proposed RAG stage establishes reliable document ingestion and persistent vector indexing. "
        "Future phases will integrate large language model synthesis and contextual question answering."
    ))

    pdf_bytes = doc.tobytes()
    doc.close()
    print(f"Generated test PDF: {len(pdf_bytes)} bytes, 2 pages.")

    print("\n=== 2. Testing PyMuPDF Text Extraction ===")
    pages = extract_text_from_pdf(pdf_bytes)
    print(f"Extracted pages count: {len(pages)}")
    for p in pages:
        snippet = p["text"][:60].replace("\n", " ")
        print(f"Page {p['page']}: {len(p['text'])} chars. Snippet: {snippet}...")
    assert len(pages) == 2, f"Expected 2 pages, got {len(pages)}"

    print("\n=== 3. Testing Text Chunking with Overlap ===")
    chunks = chunk_text(pages, chunk_size=300, chunk_overlap=80)
    print(f"Total chunks created: {len(chunks)}")
    for c in chunks:
        snippet = c["text"][:50].replace("\n", " ")
        print(f"Chunk index {c['chunk_index']} (Page {c['page']}, len {len(c['text'])}): {snippet}...")
    assert len(chunks) >= 3, f"Expected at least 3 chunks, got {len(chunks)}"

    print("\n=== 4. Testing End-to-End process_paper_pdf (Embeddings + ChromaDB) ===")
    TEST_PAPER_ID = 501
    TEST_USER_ID = 42

    res = process_paper_pdf(pdf_bytes, paper_id=TEST_PAPER_ID, user_id=TEST_USER_ID)
    print("Processing result:", res)
    assert res["status"] == "indexed"
    assert res["chunks_count"] > 0

    print("\n=== 5. Verifying ChromaDB Persistence and Metadata ===")
    col = get_papers_collection()
    stored = col.get(where={"paper_id": TEST_PAPER_ID}, include=["documents", "metadatas", "embeddings"])
    stored_count = len(stored["ids"])
    print(f"Stored chunks count in ChromaDB: {stored_count}")
    assert stored_count == res["chunks_count"], f"Expected {res['chunks_count']} chunks, found {stored_count}"

    for i in range(stored_count):
        meta = stored["metadatas"][i]
        chunk_id = stored["ids"][i]
        emb = stored["embeddings"][i]
        print(f"Chunk ID: {chunk_id} -> metadata: {meta}, embedding dim: {len(emb)}")
        assert meta["paper_id"] == TEST_PAPER_ID, "paper_id mismatch"
        assert meta["user_id"] == TEST_USER_ID, "user_id mismatch"
        assert "chunk_index" in meta, "missing chunk_index"
        assert "page" in meta, "missing page"
        assert len(emb) == 384, f"Expected 384 dimensions, got {len(emb)}"

    print("All metadata and embedding assertions PASSED!")

    print("\n=== 6. Testing Graceful Handling of Empty/Scanned PDF ===")
    blank_doc = pymupdf.open()
    blank_doc.new_page()
    blank_bytes = blank_doc.tobytes()
    blank_doc.close()
    blank_res = process_paper_pdf(blank_bytes, paper_id=502, user_id=TEST_USER_ID)
    print("Blank PDF result:", blank_res)
    assert blank_res["status"] == "no_text_extracted"
    assert blank_res["chunks_count"] == 0
    print("Graceful blank PDF handling PASSED!")

    print("\n=== 7. Testing Graceful Handling of Corrupted Bytes ===")
    corrupt_res = process_paper_pdf(b"not a pdf at all", paper_id=503, user_id=TEST_USER_ID)
    print("Corrupt bytes result:", corrupt_res)
    assert corrupt_res["status"] == "no_text_extracted"
    assert corrupt_res["chunks_count"] == 0
    print("Graceful corrupt PDF handling PASSED!")

    print("\n=== 8. Testing ChromaDB Chunk Deletion ===")
    deleted_count = delete_paper_chunks(TEST_PAPER_ID)
    print(f"Deleted {deleted_count} chunks for paper {TEST_PAPER_ID}")
    remaining = col.get(where={"paper_id": TEST_PAPER_ID})
    assert len(remaining["ids"]) == 0, "Chunks were not deleted"
    print("ChromaDB deletion PASSED!")

    print("\nALL STAGE 1 RAG TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    run_tests()
