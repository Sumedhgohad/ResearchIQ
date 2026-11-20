import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getCurrentUser } from '../api/auth';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('researchiq_token'));
  const [isLoading, setIsLoading] = useState(true);
  const [isBackendOnline, setIsBackendOnline] = useState(null);

  // Check health and restore session
  useEffect(() => {
    async function initializeAuth() {
      // Quick backend ping
      try {
        await apiClient.get('/health', { timeout: 3000 });
        setIsBackendOnline(true);
      } catch (err) {
        setIsBackendOnline(false);
      }

      const storedToken = localStorage.getItem('researchiq_token');
      if (storedToken) {
        try {
          const userData = await getCurrentUser();
          setUser(userData);
          setToken(storedToken);
        } catch (err) {
          // Token expired or invalid
          console.warn('Session verification failed:', err.message);
          // If stored as demo user, keep demo session
          const demoUser = localStorage.getItem('researchiq_demo_user');
          if (demoUser) {
            setUser(JSON.parse(demoUser));
          } else {
            localStorage.removeItem('researchiq_token');
            setToken(null);
            setUser(null);
          }
        }
      }
      setIsLoading(false);
    }

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const data = await loginUser(email, password);
      localStorage.setItem('researchiq_token', data.access_token);
      localStorage.removeItem('researchiq_demo_user');
      setToken(data.access_token);

      const profile = await getCurrentUser();
      setUser(profile);
      setIsBackendOnline(true);
      return { success: true, user: profile };
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email, password) => {
    setIsLoading(true);
    try {
      await registerUser(email, password);
      // Auto login after registration
      const loginResult = await login(email, password);
      return loginResult;
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Demo login convenience for evaluation/presentation when FastAPI is not active
  const loginDemo = () => {
    const demo = {
      id: 999,
      email: 'researcher@university.edu',
      created_at: new Date().toISOString(),
      is_demo: true,
    };
    localStorage.setItem('researchiq_token', 'demo-jwt-token-presentation-mode');
    localStorage.setItem('researchiq_demo_user', JSON.stringify(demo));
    setToken('demo-jwt-token-presentation-mode');
    setUser(demo);
    return demo;
  };

  const logout = () => {
    localStorage.removeItem('researchiq_token');
    localStorage.removeItem('researchiq_demo_user');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isLoading,
    isBackendOnline,
    login,
    register,
    loginDemo,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
