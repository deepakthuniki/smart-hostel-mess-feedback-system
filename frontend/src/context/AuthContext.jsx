import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loginUser, registerStudent } from '../services/authService';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem('mess_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());
  const [token, setToken] = useState(() => localStorage.getItem('mess_token'));
  const [sessionMessage, setSessionMessage] = useState('');

  const logout = useCallback((message = '') => {
    localStorage.removeItem('mess_token');
    localStorage.removeItem('mess_user');
    setToken(null);
    setUser(null);
    if (message) {
      setSessionMessage(message);
    }
  }, []);

  useEffect(() => {
    const handleExpired = (event) => {
      logout(event.detail || 'Your session has expired. Please sign in again.');
    };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    const userProfile = {
      userId: data.userId,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    };
    localStorage.setItem('mess_token', data.token);
    localStorage.setItem('mess_user', JSON.stringify(userProfile));
    setToken(data.token);
    setUser(userProfile);
    setSessionMessage('');
    return userProfile;
  }, []);

  const register = useCallback(async (payload) => {
    return registerStudent(payload);
  }, []);

  const clearSessionMessage = useCallback(() => setSessionMessage(''), []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'ADMIN',
    isStudent: user?.role === 'STUDENT',
    sessionMessage,
    clearSessionMessage,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
