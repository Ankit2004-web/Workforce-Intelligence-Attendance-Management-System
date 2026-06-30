import { get, put, post } from './apiClient';
import { unwrapResponse } from './apiUtils';
import {
  mapSettingsGroupFromApi,
  mapSettingsGroupToBatch,
} from './settingsMapper';

export async function fetchSettings(group) {
  const response = await get('/api/settings', { params: { group } });
  const settings = unwrapResponse(response) ?? [];
  return mapSettingsGroupFromApi(group, settings);
}

export async function updateSettings(group, values) {
  const payload = mapSettingsGroupToBatch(group, values);
  const response = await put('/api/settings/batch', payload);
  return unwrapResponse(response);
}

export async function testTeamsWebhook(webhookUrl) {
  const response = await post('/api/settings/teams/test', { webhookUrl });
  return unwrapResponse(response);
}
