const HISTORY_KEY = 'lumiflix.watchHistory.v1';
const MAX_HISTORY_ITEMS = 20;

function readAll() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAll(map) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getWatchHistory(scopeKey = 'default') {
  const all = readAll();
  const list = all[scopeKey];
  if (!Array.isArray(list)) return [];
  return [...list].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function recordWatchProgress(scopeKey = 'default', entry) {
  if (!entry) return [];
  const itemKey = entry.movieId || entry.streamUrl;
  if (!itemKey) return getWatchHistory(scopeKey);

  const currentTime = Number(entry.currentTime) || 0;
  const duration = Number(entry.duration) || 0;
  const percent =
    duration > 0 ? Math.min(100, Math.max(0, Math.round((currentTime / duration) * 100))) : 0;

  const all = readAll();
  const prevList = Array.isArray(all[scopeKey]) ? all[scopeKey] : [];
  const filtered = prevList.filter((item) => (item.movieId || item.streamUrl) !== itemKey);

  const nextEntry = {
    movieId: entry.movieId || '',
    seriesName: entry.seriesName || entry.episodeTitle || 'Phim',
    episodeId: entry.episodeId || '',
    episodeTitle: entry.episodeTitle || '',
    streamUrl: entry.streamUrl || '',
    posterUrl: entry.posterUrl || '',
    backdropUrl: entry.backdropUrl || '',
    currentTime: Math.max(0, Math.floor(currentTime)),
    duration: Math.max(0, Math.floor(duration)),
    percent,
    updatedAt: Date.now(),
  };

  const nextList = [nextEntry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
  all[scopeKey] = nextList;
  writeAll(all);
  return nextList;
}

export function removeWatchHistoryItem(scopeKey = 'default', itemKey) {
  const all = readAll();
  const prevList = Array.isArray(all[scopeKey]) ? all[scopeKey] : [];
  const nextList = prevList.filter((item) => (item.movieId || item.streamUrl) !== itemKey);
  all[scopeKey] = nextList;
  writeAll(all);
  return nextList;
}
