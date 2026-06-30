import { useMemo } from 'react';
import { getAuthSession } from '../services/authSession';

const ADMIN_ROLES = new Set(['admin', 'hr']);

export function getSessionPermissions() {
  return getAuthSession()?.user?.permissions ?? [];
}

export function hasPermission(module, action, permissions = getSessionPermissions()) {
  const roleCode = getAuthSession()?.user?.roleCode?.toLowerCase();
  if (roleCode && ADMIN_ROLES.has(roleCode)) {
    return true;
  }

  const key = `${module}:${action}`;
  return permissions.some((permission) => permission.toLowerCase() === key.toLowerCase());
}

export function hasAnyPermission(checks, permissions = getSessionPermissions()) {
  return checks.some(([module, action]) => hasPermission(module, action, permissions));
}

export function usePermissions() {
  const session = getAuthSession();
  const permissions = session?.user?.permissions ?? [];

  return useMemo(
    () => ({
      permissions,
      can: (module, action) => hasPermission(module, action, permissions),
      canAny: (checks) => hasAnyPermission(checks, permissions),
      roleCode: session?.user?.roleCode?.toLowerCase() ?? null,
    }),
    [permissions, session?.user?.roleCode],
  );
}
