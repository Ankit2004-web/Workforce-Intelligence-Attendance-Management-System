import { get, post, put } from './apiClient';
import { unwrapResponse } from './apiUtils';
import { mapRoleFromApi } from '../mappers/apiMappers';
import { getCachedRequest } from './requestCache';

const ROLES_CACHE_TTL_MS = 10 * 60_000;

function groupRolePermissions(items) {
  const grouped = new Map();
  for (const dto of items) {
    const module = dto.moduleName ?? dto.module ?? 'General';
    const action = dto.actionName ?? dto.permissionKey ?? '';
    if (!grouped.has(module)) {
      grouped.set(module, { module, permissions: [] });
    }
    if (action) {
      grouped.get(module).permissions.push(action);
    }
  }
  return [...grouped.values()];
}

export async function fetchRoles() {
  return getCachedRequest('roles:list', ROLES_CACHE_TTL_MS, async () => {
    const response = await get('/api/roles');
    const data = unwrapResponse(response);
    const items = Array.isArray(data) ? data : (data?.items ?? data?.roles ?? []);
    return items.map(mapRoleFromApi);
  });
}

export async function fetchRolePermissions(roleId) {
  const response = await get(`/api/roles/${roleId}/permissions`);
  const data = unwrapResponse(response);
  const items = Array.isArray(data) ? data : (data?.items ?? data?.permissions ?? []);
  return groupRolePermissions(items);
}

export async function createRole(payload) {
  const response = await post('/api/roles', {
    roleCode: payload.roleCode,
    roleName: payload.roleName,
    description: payload.description || null,
  });
  return mapRoleFromApi(unwrapResponse(response));
}

export async function updateRole(rolePublicId, payload) {
  const response = await put(`/api/roles/${rolePublicId}`, {
    roleName: payload.roleName,
    description: payload.description || null,
  });
  return mapRoleFromApi(unwrapResponse(response));
}
