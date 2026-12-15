const STORAGE_PREFIX = 'lumiflix.searchHistory.v1';
const MAX_HISTORY_ITEMS = 10;

function getKey(scopeKey = 'default') {
  const safe = String(scopeKey || 'default').trim().toLowerCase() || 'default';
  return `${STORAGE_PREFIX}::${safe}`;
}

export function loadSearchHistory(scopeKey = 'default') {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getKey(scopeKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => String(item || '').trim())
      .filter(Boolean)
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

export function addSearchHistory(query, scopeKey = 'default') {
  const cleaned = String(query || '').trim();
  if (!cleaned) return loadSearchHistory(scopeKey);

  const current = loadSearchHistory(scopeKey);
  const lower = cleaned.toLowerCase();
  const next = [cleaned, ...current.filter((item) => item.toLowerCase() !== lower)].slice(
    0,
    MAX_HISTORY_ITEMS
  );

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(getKey(scopeKey), JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function removeSearchHistoryItem(query, scopeKey = 'default') {
  const lower = String(query || '').trim().toLowerCase();
  const next = loadSearchHistory(scopeKey).filter((item) => item.toLowerCase() !== lower);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(getKey(scopeKey), JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function clearSearchHistory(scopeKey = 'default') {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(getKey(scopeKey));
    } catch {
      // Ignore storage errors
    }
  }
  return [];
}
