import { get, put } from './apiClient';
import { unwrapResponse } from './apiUtils';
import { mapLeavePolicyFromApi, mapLeavePolicyToApi } from './settingsMapper';

export async function fetchPublishedLeavePolicy() {
  const response = await get('/api/leave-policies/published');
  const policy = unwrapResponse(response);
  return mapLeavePolicyFromApi(policy);
}

export async function updatePublishedLeavePolicy(leavePolicy) {
  const response = await put('/api/leave-policies/published', mapLeavePolicyToApi(leavePolicy));
  const policy = unwrapResponse(response);
  return mapLeavePolicyFromApi(policy);
}
