import apiClient from './client';

export async function loginUser(email, password) {
  const response = await apiClient.post('/api/v1/auth/login', {
    email,
    password,
  });
  return response.data; // { access_token: string, token_type: "bearer" }
}

export async function registerUser(email, password) {
  const response = await apiClient.post('/api/v1/auth/register', {
    email,
    password,
  });
  return response.data; // { id: number, email: string, created_at: string }
}

export async function getCurrentUser() {
  const response = await apiClient.get('/api/v1/auth/me');
  return response.data; // { id: number, email: string, created_at: string }
}
