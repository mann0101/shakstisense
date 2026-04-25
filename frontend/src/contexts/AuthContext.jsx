import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    // Mock authentication - check for token
    if (token) {
      // In real app, verify token with backend
      setUser({ id: 1, email: 'demo@shaktisense.com', name: 'Demo User' });
    }
  }, [token]);

  const login = async (email, password) => {
    // Mock login - in real app, call backend
    const mockToken = 'mock_jwt_token_' + Date.now();
    localStorage.setItem('token', mockToken);
    setToken(mockToken);
    setUser({ id: 1, email, name: 'Demo User' });
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

