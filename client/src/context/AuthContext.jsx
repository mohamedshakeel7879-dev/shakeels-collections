import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services';
import { getToken, setToken, clearToken } from '../services/api';
import { TOKEN_KEY } from '../utils/constants';

const AuthContext = createContext(null);

/**
 * Who is logged in. On page load it checks the saved token with /auth/me.
 * `ready` is false until that check finishes, so protected pages don't flash the login screen.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      setReady(true);
      return;
    }
    authApi
      .me()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setReady(true));
  }, []);

  // api.js fires this when the server says the session expired.
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const login = useCallback(async ({ email, password, remember }) => {
    const res = await authApi.login({ email, password, remember });
    setToken(res.token, remember);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (form) => {
    const res = await authApi.register(form);
    setToken(res.token, true);
    setUser(res.user);
    return res.user;
  }, []);

  /** Store a new token (after a password change/reset) where the old one was kept. */
  const applyToken = useCallback((token, nextUser) => {
    setToken(token, Boolean(localStorage.getItem(TOKEN_KEY)) || !sessionStorage.getItem(TOKEN_KEY));
    if (nextUser) setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    authApi.logout().catch(() => {});
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, isAdmin: user?.role === 'admin', login, register, logout, setUser, applyToken }),
    [user, ready, login, register, logout, applyToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
