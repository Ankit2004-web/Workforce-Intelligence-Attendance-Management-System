const cache = new Map();

export function getCachedRequest(key, ttlMs, fetcher) {
  const now = Date.now();
  const entry = cache.get(key);

  if (entry && now - entry.loadedAt < ttlMs) {
    return Promise.resolve(entry.data);
  }

  if (entry?.promise) {
    return entry.promise;
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      const current = cache.get(key);
      if (current?.promise !== promise) {
        return data;
      }
      cache.set(key, { loadedAt: Date.now(), data, promise: null });
      return data;
    })
    .catch((error) => {
      const current = cache.get(key);
      if (current?.promise === promise) {
        cache.delete(key);
      }
      throw error;
    });

  cache.set(key, { loadedAt: entry?.loadedAt ?? 0, data: entry?.data, promise });
  return promise;
}

export function invalidateRequestCache(keyPrefix) {
  for (const key of cache.keys()) {
    if (key.startsWith(keyPrefix)) {
      cache.delete(key);
    }
  }
}
