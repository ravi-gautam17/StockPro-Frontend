import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi, setToken } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem('stockpro_token');
    if (!t) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((u) =>
        setUser({
          userId: u.id,
          email: u.email,
          fullName: u.fullName,
          role: u.role,
        }),
      )
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await authApi.login(email, password);
    setToken(res.token);
    setUser({
      userId: res.userId,
      email: res.email,
      fullName: res.fullName,
      role: res.role,
    });
    return res;
  }

  function logout() {
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
