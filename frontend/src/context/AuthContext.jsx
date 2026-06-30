import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getAuthSession, clearAuthSession } from '../services/authSession';
import { login as apiLogin } from '../services/authService';
import { invalidateEmployeeListCache } from '../services/employeeService';

const AuthContext = createContext(null);

function sessionsEqual(a, b) {
  if (a === b) return true;
  if (!a || !b) return !a && !b;
  return a.token === b.token && a.user?.userPublicId === b.user?.userPublicId;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getAuthSession());

  useEffect(() => {
    const refreshSession = () => {
      setSession((prev) => {
        const next = getAuthSession();
        return sessionsEqual(prev, next) ? prev : next;
      });
    };

    window.addEventListener('wfm:auth-updated', refreshSession);
    window.addEventListener('storage', refreshSession);

    return () => {
      window.removeEventListener('wfm:auth-updated', refreshSession);
      window.removeEventListener('storage', refreshSession);
    };
  }, []);

  const login = useCallback(async (username, password, options = {}) => {
    return apiLogin(username, password, options.requiredRoleCode ?? null);
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    invalidateEmployeeListCache();
    setSession((prev) => (prev === null ? prev : null));
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.token),
      login,
      logout,
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export default AuthContext;
