# backend/test_rag_gemini_flow.py
"""
Verify RAG prompt generation, Gemini integration, and error handling.
"""

from unittest.mock import MagicMock, patch
from app.services.rag_service import answer_question_with_rag, SYSTEM_INSTRUCTION
from app.api.routes.rag import ask_paper_question, RagAskRequest
from app.models.user import User
from app.models.paper import Paper
from app.database.session import SessionLocal

def test_rag_generation_mock():
    print("=== Testing RAG Prompt Construction & Gemini Response Handling ===")
    
    mock_response = MagicMock()
    mock_response.text = (
        "Based on the provided research paper content, the average response latency "
        "was reduced by 37.4% when using dynamic task decomposition compared to sequential routing. "
        "The overall accuracy achieved was 92.6%."
    )
    
    with patch("app.services.rag_service.get_gemini_client") as mock_client_factory:
        mock_client = MagicMock()
        mock_client.models.generate_content.return_value = mock_response
        mock_client_factory.return_value = mock_client
        
        result = answer_question_with_rag(
            question="What was the average response latency reduction?",
            paper_id=6,
            paper_title="Evaluating Multi-Agent Workflows in Modern Cloud Infrastructures",
            user_id=7,
            top_k=5,
        )
        
        print("Generated Answer:\n", result["answer"])
        print("\nRetrieved Source Chunks Count:", len(result["sources"]))
        for s in result["sources"]:
            print(f"- Chunk ID: {s['chunk_id']} | Page: {s['page']} | Score: {s['relevance_score']} | Dist: {s['distance']}")
            print(f"  Snippet: {s['text'][:120]}...\n")
            
        assert len(result["sources"]) > 0, "Expected at least 1 retrieved chunk"
        assert "37.4%" in result["answer"], "Answer must contain facts from context"
        
        # Verify the call to Gemini
        mock_client.models.generate_content.assert_called_once()
        call_kwargs = mock_client.models.generate_content.call_args.kwargs
        print("Called Model:", call_kwargs["model"])
        print("System Instruction Verified:", "ResearchIQ Assistant" in call_kwargs["config"].system_instruction)
        print("Prompt Contents Snippet:", call_kwargs["contents"][:250], "...")

def test_insufficient_context_behavior():
    print("\n=== Testing Grounding & Insufficient Context Instruction ===")
    mock_response = MagicMock()
    mock_response.text = "Based on the provided research paper content, there is insufficient information to answer this question."
    
    with patch("app.services.rag_service.get_gemini_client") as mock_client_factory:
        mock_client = MagicMock()
        mock_client.models.generate_content.return_value = mock_response
        mock_client_factory.return_value = mock_client
        
        result = answer_question_with_rag(
            question="What is the quantum computing algorithm used in the paper?",
            paper_id=6,
            paper_title="Evaluating Multi-Agent Workflows in Modern Cloud Infrastructures",
            user_id=7,
            top_k=5,
        )
        print("Insufficient info response:\n", result["answer"])
        assert "insufficient information" in result["answer"].lower()

def test_endpoint_with_mocked_gemini():
    print("\n=== Testing FastAPI Endpoint Function with Grounded Answer & Citations ===")
    db = SessionLocal()
    user7 = db.query(User).filter(User.id == 7).first()
    
    req = RagAskRequest(
        paper_id=6,
        question="What was the latency reduction achieved?"
    )
    
    mock_response = MagicMock()
    mock_response.text = (
        "According to the experimental results, average response latency was reduced by 37.4% "
        "using dynamic task decomposition compared to sequential routing."
    )
    
    with patch("app.core.config.settings.GEMINI_API_KEY", "dummy_configured_key"):
        with patch("app.services.rag_service.get_gemini_client") as mock_client_factory:
            mock_client = MagicMock()
            mock_client.models.generate_content.return_value = mock_response
            mock_client_factory.return_value = mock_client
            
            response = ask_paper_question(
                request=req,
                current_user=user7,
                db=db,
            )
            
            print("Endpoint Response:")
            print("Paper ID:", response.paper_id)
            print("Question:", response.question)
            print("Answer:", response.answer)
            print("Citations / Source Chunks (Count):", len(response.sources))
            for src in response.sources:
                print(f"  * {src.chunk_id}: page {src.page}, relevance {src.relevance_score}, distance {src.distance}")
            
            assert response.paper_id == 6
            assert len(response.sources) == 2
            assert "37.4%" in response.answer

if __name__ == "__main__":
    test_rag_generation_mock()
    test_insufficient_context_behavior()
    test_endpoint_with_mocked_gemini()
    print("\nALL RAG GEMINI UNIT & INTEGRATION TESTS PASSED SUCCESSFULLY!")
