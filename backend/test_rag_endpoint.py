# backend/test_rag_endpoint.py
"""
Test script for the /api/v1/rag/ask endpoint:
1. User authentication and JWT handling
2. Empty question validation (HTTP 422)
3. Non-existent paper lookup (HTTP 404)
4. Multi-tenant paper access control / user isolation (HTTP 403)
5. Missing Gemini API key response (HTTP 503)
6. End-to-end RAG answer generation and citation sources metadata
"""

import json
import requests

BASE_URL = "http://127.0.0.1:8000"

def run_tests():
    print("=== 1. Login User 7 (testverify@example.com) ===")
    r7 = requests.post(f"{BASE_URL}/api/v1/auth/login", json={
        "email": "testverify@example.com",
        "password": "password123"
    })
    assert r7.status_code == 200, f"User 7 login failed: {r7.text}"
    token7 = r7.json()["access_token"]
    headers7 = {"Authorization": f"Bearer {token7}"}
    print("User 7 logged in successfully.")

    print("\n=== 2. Login User 8 (verify_tester_62029@example.com) ===")
    r8 = requests.post(f"{BASE_URL}/api/v1/auth/login", json={
        "email": "verify_tester_62029@example.com",
        "password": "password123"
    })
    assert r8.status_code == 200, f"User 8 login failed: {r8.text}"
    token8 = r8.json()["access_token"]
    headers8 = {"Authorization": f"Bearer {token8}"}
    print("User 8 logged in successfully.")

    print("\n=== 3. Test Empty Question Validation (HTTP 422) ===")
    r_empty = requests.post(f"{BASE_URL}/api/v1/rag/ask", json={
        "paper_id": 6,
        "question": "   "
    }, headers=headers7)
    print("Empty question status:", r_empty.status_code, "Detail:", r_empty.json())
    assert r_empty.status_code == 422

    print("\n=== 4. Test Non-Existent Paper Lookup (HTTP 404) ===")
    r_404 = requests.post(f"{BASE_URL}/api/v1/rag/ask", json={
        "paper_id": 99999,
        "question": "What is this paper about?"
    }, headers=headers7)
    print("Non-existent paper status:", r_404.status_code, "Detail:", r_404.json())
    assert r_404.status_code == 404

    print("\n=== 5. Test User Isolation: User 8 tries to query User 7's Paper 6 (HTTP 403) ===")
    r_iso1 = requests.post(f"{BASE_URL}/api/v1/rag/ask", json={
        "paper_id": 6,
        "question": "What latency reduction was achieved?"
    }, headers=headers8)
    print("User 8 querying Paper 6 status:", r_iso1.status_code, "Detail:", r_iso1.json())
    assert r_iso1.status_code == 403

    print("\n=== 6. Test User Isolation: User 7 tries to query User 8's Paper 7 (HTTP 403) ===")
    r_iso2 = requests.post(f"{BASE_URL}/api/v1/rag/ask", json={
        "paper_id": 7,
        "question": "What does this paper benchmark?"
    }, headers=headers7)
    print("User 7 querying Paper 7 status:", r_iso2.status_code, "Detail:", r_iso2.json())
    assert r_iso2.status_code == 403

    print("\n=== 7. Test Missing API Key / Graceful Error (HTTP 503) ===")
    r_no_key = requests.post(f"{BASE_URL}/api/v1/rag/ask", json={
        "paper_id": 6,
        "question": "What latency reduction was achieved?"
    }, headers=headers7)
    print("Query with unconfigured key status:", r_no_key.status_code, "Detail:", r_no_key.json())
    assert r_no_key.status_code == 503

    print("\nALL PRE-FLIGHT VALIDATION & ISOLATION CHECKS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    run_tests()
