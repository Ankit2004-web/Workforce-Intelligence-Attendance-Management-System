import { get, put } from './apiClient';
import { unwrapResponse } from './apiUtils';
import {
  mapPermissionMatrixFromApi,
  diffPermissionMatrix,
  cloneMatrix,
} from './permissionMapper';
import { getCachedRequest, invalidateRequestCache } from './requestCache';

const PERMISSION_MATRIX_CACHE_TTL_MS = 5 * 60_000;

let cachedEntryLookup = new Map();
let cachedBaselineMatrix = {};

export async function fetchPermissionMatrix() {
  const mapped = await getCachedRequest('permissions:matrix', PERMISSION_MATRIX_CACHE_TTL_MS, async () => {
    const response = await get('/api/permissions/matrix');
    const apiData = unwrapResponse(response);
    return mapPermissionMatrixFromApi(apiData);
  });
  cachedEntryLookup = mapped.entryLookup;
  cachedBaselineMatrix = cloneMatrix(mapped.matrix);
  return mapped;
}

export async function updatePermissionMatrix(currentMatrix) {
  const changes = diffPermissionMatrix(currentMatrix, cachedBaselineMatrix, cachedEntryLookup);
  if (changes.length === 0) {
    return { message: 'No changes to save.' };
  }

  const response = await put('/api/permissions/matrix/batch', { changes });
  const result = unwrapResponse(response);
  cachedBaselineMatrix = cloneMatrix(currentMatrix);
  invalidateRequestCache('permissions:');
  return result;
}

export function getPermissionBaselineMatrix() {
  return cachedBaselineMatrix;
}
