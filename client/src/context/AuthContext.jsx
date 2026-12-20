import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setSessionExpiredHandler } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // The login cookie is hidden from JavaScript, so ask the server who we are.
  const loadUser = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setUser((await api.getCurrentUser()).user);
    } catch (error) {
      setUser(null);
      // 401 only means "not logged in". Anything else is a real problem.
      if (error.status !== 401) setLoadError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null));
    loadUser();
  }, [loadUser]);

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === 'admin',
      loading,
      loadError,
      retry: loadUser,
      login: async (data) => setUser((await api.login(data)).user),
      register: async (data) => setUser((await api.register(data)).user),
      logout: async () => {
        await api.logout();
        setUser(null);
      },
    }),
    [user, loading, loadError, loadUser],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  return useContext(AuthContext);
}
