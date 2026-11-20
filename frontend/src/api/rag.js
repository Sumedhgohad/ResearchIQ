import apiClient from './client';

/**
 * Ask a question about an indexed paper using the Gemini RAG endpoint.
 *
 * @param {Object} params
 * @param {number|string} params.paperId - The ID of the target research paper.
 * @param {string} params.question - The question to ask about the paper.
 * @returns {Promise<{paper_id: number, question: string, answer: string, sources: Array}>}
 */
export async function askPaperQuestion({ paperId, question }) {
  const response = await apiClient.post('/api/v1/rag/ask', {
    paper_id: Number(paperId),
    question: question.trim(),
  });
  return response.data;
}
