import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  canAccessNavModule,
  canAccessPath,
  getCurrentRoleCode,
  getDashboardRouteForRole,
  isAdminRole,
} from '../config/roleAccess';
import { AUTH_SESSION_KEY } from '../services/authSession';

export function useRoleAccess() {
  const [roleCode, setRoleCode] = useState(getCurrentRoleCode);

  useEffect(() => {
    const refresh = () => setRoleCode(getCurrentRoleCode());
    window.addEventListener('storage', refresh);
    window.addEventListener('wfm:auth-updated', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('wfm:auth-updated', refresh);
    };
  }, []);

  const dashboardRoute = useMemo(
    () => getDashboardRouteForRole(roleCode),
    [roleCode],
  );

  const canAccessModule = useCallback(
    (moduleId) => canAccessNavModule(moduleId, roleCode),
    [roleCode],
  );

  const canAccessPathForRole = useCallback(
    (pathname) => canAccessPath(pathname, roleCode),
    [roleCode],
  );

  return {
    roleCode,
    dashboardRoute,
    canAccessModule,
    canAccessPath: canAccessPathForRole,
    isEmployee: roleCode === 'employee',
    isAdmin: isAdminRole(roleCode),
  };
}

export { AUTH_SESSION_KEY };
