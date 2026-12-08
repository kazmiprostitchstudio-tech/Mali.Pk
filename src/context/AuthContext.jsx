
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, jsonBody, restoreSession, setAccessToken } from '../services/api';
import { AuthContext } from './contextStore';

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then(async (session) => {
        if (!active) return;
        if (session?.user?.role === 'admin') {
          setAdmin(session.user);
          return;
        }
        if (session?.user) await api('/auth/logout', { method: 'POST' }, false);
        setAccessToken(null);
      })
      .catch(() => {
        setAccessToken(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    const session = await api('/auth/login', {
      method: 'POST',
      body: jsonBody({ email, password, rememberMe: true })
    }, false);
    setAccessToken(session.accessToken);
    if (session.user?.role !== 'admin') {
      await api('/auth/logout', { method: 'POST' }, false);
      setAccessToken(null);
      throw new Error('Is account ko admin panel access nahi hai.');
    }
    setAdmin(session.user);
    return session.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' }, false);
    } finally {
      setAccessToken(null);
      setAdmin(null);
    }
  }, []);

  const value = useMemo(() => ({ admin, loading, login, logout }), [admin, loading, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
