import { get, post } from './apiClient';
import { unwrapResponse, toDateOnlyString } from './apiUtils';
import { mapLeaveRequestFromApi, mapLeaveBalanceFromApi } from '../mappers/apiMappers';
import { normalizeLeaveTypeCode } from '../utils/leavePolicyRules';

export const LEAVE_UPDATED_EVENT = 'wfm:leave-updated';

export function notifyLeaveUpdated() {
  window.dispatchEvent(new CustomEvent(LEAVE_UPDATED_EVENT));
}

export function mapLeaveTypeToApiCode(labelOrCode) {
  return normalizeLeaveTypeCode(labelOrCode) ?? String(labelOrCode ?? '').trim().toUpperCase();
}

export async function fetchLeaveBalance(employeePublicId, year) {
  const response = await get(`/api/leave/balance/${employeePublicId}`, {
    params: year ? { year } : undefined,
  });
  return unwrapResponse(response).map(mapLeaveBalanceFromApi);
}

export async function fetchLeaveRequests(employeePublicId) {
  const response = await get(`/api/leave/requests/${employeePublicId}`);
  return unwrapResponse(response).map(mapLeaveRequestFromApi);
}

export async function fetchPendingLeaveRequests() {
  const response = await get('/api/leave/requests/pending');
  return unwrapResponse(response).map(mapLeaveRequestFromApi);
}

export async function fetchAllLeaveRequests() {
  const response = await get('/api/leave/requests/all');
  return unwrapResponse(response).map(mapLeaveRequestFromApi);
}

export async function createLeaveRequest(payload) {
  const response = await post('/api/leave/requests', payload);
  const created = mapLeaveRequestFromApi(unwrapResponse(response));
  notifyLeaveUpdated();
  return created;
}

export async function approveLeaveRequest(leaveRequestPublicId, approverUserPublicId) {
  const response = await post(`/api/leave/requests/${leaveRequestPublicId}/approve`, {
    approverUserPublicId,
  });
  const updated = mapLeaveRequestFromApi(unwrapResponse(response));
  notifyLeaveUpdated();
  return updated;
}

export async function rejectLeaveRequest(leaveRequestPublicId, approverUserPublicId, rejectionReason) {
  const response = await post(`/api/leave/requests/${leaveRequestPublicId}/reject`, {
    approverUserPublicId,
    rejectionReason,
  });
  const updated = mapLeaveRequestFromApi(unwrapResponse(response));
  notifyLeaveUpdated();
  return updated;
}

export async function hasApprovedLeaveOnDate(employeePublicId, date = new Date()) {
  const target = toDateOnlyString(date);
  const requests = await fetchLeaveRequests(employeePublicId);
  return requests.some(
    (request) => request.status === 'Approved'
      && target >= String(request.fromDate).slice(0, 10)
      && target <= String(request.toDate).slice(0, 10),
  );
}
