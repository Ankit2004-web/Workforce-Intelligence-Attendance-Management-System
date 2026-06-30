import { get } from './apiClient';
import { unwrapResponse } from './apiUtils';

export async function fetchReportDefinitions() {
  const response = await get('/api/reports');
  return unwrapResponse(response);
}
