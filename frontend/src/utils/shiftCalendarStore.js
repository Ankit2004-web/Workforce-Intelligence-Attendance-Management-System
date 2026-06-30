const STORAGE_KEY = 'wfm:shift-calendar-draft';

function readStore() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { drafts: [], removed: [], published: [] };
  } catch {
    return { drafts: [], removed: [], published: [] };
  }
}

function writeStore(store) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function getDraftStore() {
  return readStore();
}

export function addDraftAssignments(assignments) {
  const store = readStore();
  store.drafts.push(...assignments.map((item) => ({
    ...item,
    id: item.id ?? `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: item.status ?? 'draft',
  })));
  writeStore(store);
  return store;
}

export function removeDraftAssignment(id) {
  const store = readStore();
  store.drafts = store.drafts.filter((item) => item.id !== id);
  store.removed.push(id);
  writeStore(store);
  return store;
}

export function updateDraftAssignment(id, patch) {
  const store = readStore();
  store.drafts = store.drafts.map((item) => (
    item.id === id ? { ...item, ...patch } : item
  ));
  writeStore(store);
  return store;
}

export function publishPeriod(from, to) {
  const store = readStore();
  store.published.push({ from, to, publishedAt: new Date().toISOString() });
  store.drafts = store.drafts.map((item) => {
    if (item.date >= from && item.date <= to) {
      return { ...item, status: 'published' };
    }
    return item;
  });
  writeStore(store);
  return store;
}

export function isPeriodPublished(from, to) {
  const store = readStore();
  return store.published.some((range) => range.from <= to && range.to >= from);
}

export function clearDraftStore() {
  sessionStorage.removeItem(STORAGE_KEY);
}
