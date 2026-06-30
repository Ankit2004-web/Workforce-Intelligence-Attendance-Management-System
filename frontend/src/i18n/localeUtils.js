export function mergeLocale(overrides, base) {
  return { ...base, ...overrides };
}

export function applyParams(text, params) {
  if (!text || !params || typeof params !== 'object') return text;
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value ?? '')),
    text,
  );
}
