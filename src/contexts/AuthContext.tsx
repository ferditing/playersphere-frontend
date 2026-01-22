import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { API_BASE_URL } from '../config/api';
import { AuthUser, LoginCredentials, SignupData } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  coach: AuthUser | null; // Alias for user
  login: (credentials: LoginCredentials) => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error?: any }>; // Alias for login
  signup: (email: string, password: string, data: any) => Promise<{ error?: any }>;
  logout: () => Promise<void>;
  signOut: () => Promise<void>; // Alias for logout
  loading: boolean;
  refreshCoach: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          localStorage.removeItem('authToken');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('authToken');
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    if (!response.ok) {
      throw new Error('Login failed');
    }
    const data = await response.json();
    localStorage.setItem('authToken', data.token);
    setUser(data.user);
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        return { error: { message: errorData.error || 'Login failed' } };
      }
      const data = await response.json();
      localStorage.setItem('authToken', data.token);
      setUser(data.user);
      return {};
    } catch (error: any) {
      return { error: { message: 'Network error occurred' } };
    }
  };

  const signup = async (email: string, password: string, data: any) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          ...data,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        return { error: { message: errorData.error || 'Signup failed' } };
      }
      const result = await response.json();
      console.log(response.status, result);
      localStorage.setItem('authToken', result.token);
      setUser(result.user);
      return {};
    } catch (error) {
      return { error: { message: 'Network error occurred' } };
    }
  };

  const logout = async () => {
    localStorage.removeItem('authToken');
    setUser(null);
  };

  const signOut = logout; // Alias

  const refreshCoach = async () => {
    await checkAuth();
  };

  return (
    <AuthContext.Provider value={{ user, coach: user, login, signIn, signup, logout, signOut, loading, refreshCoach }}>
      {children}
    </AuthContext.Provider>
  );
};
