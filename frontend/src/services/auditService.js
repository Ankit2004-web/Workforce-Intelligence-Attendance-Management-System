import { get } from './apiClient';
import { unwrapResponse } from './apiUtils';

function formatAuditEvent(action, entityType) {
  const actionLabel = String(action ?? '').trim().toUpperCase();
  const entity = String(entityType ?? '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim();

  if (actionLabel === 'CREATE') return `${entity} created`;
  if (actionLabel === 'UPDATE') return `${entity} updated`;
  if (actionLabel === 'DELETE') return `${entity} deleted`;
  if (actionLabel) return `${actionLabel} · ${entity}`;
  return entity || 'System event';
}

function mapAuditSeverity(action, entityType) {
  const actionLabel = String(action ?? '').toUpperCase();
  const entity = String(entityType ?? '').toLowerCase();

  if (actionLabel === 'DELETE') return 'high';
  if (entity.includes('security') || entity.includes('role') || entity.includes('permission')) {
    return 'medium';
  }
  return 'low';
}

function formatTimeAgo(iso) {
  if (!iso) return 'Recent';
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs)) return 'Recent';

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function mapAuditLogToAlert(dto) {
  return {
    id: `audit-${dto.id}`,
    severity: mapAuditSeverity(dto.action, dto.entityType),
    event: formatAuditEvent(dto.action, dto.entityType),
    user: dto.userEmail ?? dto.userName ?? 'System',
    time: formatTimeAgo(dto.eventTime),
  };
}

export async function fetchRecentAuditLogs(limit = 10) {
  const response = await get('/api/audit/recent', { params: { limit } });
  const data = unwrapResponse(response);
  const items = Array.isArray(data) ? data : (data?.items ?? []);
  return items.map(mapAuditLogToAlert);
}
