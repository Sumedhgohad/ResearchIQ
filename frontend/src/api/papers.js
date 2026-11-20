import apiClient from './client';

export async function fetchUserPapers() {
  const response = await apiClient.get('/api/v1/papers/');
  return response.data;
}

export async function fetchPaperById(paperId) {
  const response = await apiClient.get(`/api/v1/papers/${paperId}`);
  return response.data;
}

export async function uploadPaper({ title, authors, abstract, publicationYear, file }) {
  const formData = new FormData();
  formData.append('title', title);
  if (authors) formData.append('authors', authors);
  if (abstract) formData.append('abstract', abstract);
  if (publicationYear) formData.append('publication_year', publicationYear);
  formData.append('file', file);

  const response = await apiClient.post('/api/v1/papers/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function deletePaper(paperId) {
  const response = await apiClient.delete(`/api/v1/papers/${paperId}`);
  return response.data;
}
