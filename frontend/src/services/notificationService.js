import { get, patch, put } from './apiClient';
import { unwrapResponse } from './apiUtils';
import {
  mapNotificationFromApi,
  mapNotificationPreferencesFromApi,
  mapNotificationPreferencesToApi,
} from '../mappers/apiMappers';

export async function fetchMyNotifications() {
  const response = await get('/api/notifications/me');
  const data = unwrapResponse(response);
  const items = Array.isArray(data) ? data : (data?.items ?? data?.notifications ?? []);
  return items.map(mapNotificationFromApi);
}

export async function markNotificationRead(notificationId) {
  const response = await patch(`/api/notifications/${notificationId}/read`);
  return unwrapResponse(response);
}

export async function markAllNotificationsRead() {
  const response = await patch('/api/notifications/read-all');
  return unwrapResponse(response);
}

export async function archiveNotificationById(notificationId) {
  const response = await patch(`/api/notifications/${notificationId}/archive`);
  return unwrapResponse(response);
}

export async function fetchNotificationPreferences() {
  const response = await get('/api/notifications/preferences');
  return mapNotificationPreferencesFromApi(unwrapResponse(response));
}

export async function updateNotificationPreferences(preferences) {
  const response = await put(
    '/api/notifications/preferences',
    mapNotificationPreferencesToApi(preferences),
  );
  return mapNotificationPreferencesFromApi(unwrapResponse(response));
}
