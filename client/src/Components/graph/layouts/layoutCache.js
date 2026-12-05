const MAX_CACHE_ENTRIES = 24;
const cache = new Map();

export function getCachedLayout(key) {
  if (!cache.has(key)) return null;
  const val = cache.get(key);
  // Refresh LRU recency
  cache.delete(key);
  cache.set(key, val);
  return val;
}

export function setCachedLayout(key, value) {
  if (cache.has(key)) {
    cache.delete(key);
  } else if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
  cache.set(key, value);
}

export function clearLayoutCache() {
  cache.clear();
}
