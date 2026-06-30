export function unwrapResponse(response) {
  const envelope = response?.data;
  if (!envelope?.success) {
    throw new Error(envelope?.message || envelope?.errors?.[0] || 'Request failed');
  }
  return envelope.data;
}

export function getErrorMessage(error, fallback = 'Request failed') {
  const data = error?.response?.data;
  if (data?.message) return data.message;
  if (Array.isArray(data?.errors) && data.errors.length > 0) return data.errors[0];
  return error?.message || fallback;
}

export function formatTimeFromIso(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatDateOnly(value) {
  if (!value) return '—';
  return String(value);
}

export function minutesToHoursLabel(minutes) {
  const total = Math.max(0, Number(minutes) || 0);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return `${hours}h ${mins}m`;
}

export function toDateOnlyString(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function isDateInRange(date, startDate, endDate) {
  const d = toDateOnlyString(date);
  return d >= startDate && d <= endDate;
}
