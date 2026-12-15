const HISTORY_KEY = 'lumiflix.watchHistory.v1';
const LEGACY_PROGRESS_KEY = 'kinolink.playbackProgress.v1';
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

/**
 * Load watch history for a profile scope.
 * Also merges any legacy entries saved under older random `profile-*` IDs for the
 * same account or inside `kinolink.playbackProgress.v1` so previously watched
 * movies are never lost after reloading or re-logging in.
 */
export function getWatchHistory(scopeKey = 'default', catalog = []) {
  const all = readAll();
  const emailPrefix = scopeKey.includes('::') ? `${scopeKey.split('::')[0]}::` : '';
  const merged = new Map();

  // 1) Collect current scope entries first
  const currentList = Array.isArray(all[scopeKey]) ? all[scopeKey] : [];
  for (const item of currentList) {
    const key = item?.movieId || item?.streamUrl;
    if (key) merged.set(key, item);
  }

  // 2) If current scope is empty, recover entries saved under earlier random profile IDs of the same account
  if (merged.size === 0 && emailPrefix) {
    for (const [k, list] of Object.entries(all)) {
      if (k !== scopeKey && k.startsWith(emailPrefix) && Array.isArray(list)) {
        for (const item of list) {
          const key = item?.movieId || item?.streamUrl;
          if (!key) continue;
          const prev = merged.get(key);
          if (!prev || (item.updatedAt || 0) > (prev.updatedAt || 0)) {
            merged.set(key, item);
          }
        }
      }
    }
  }

  // 3) Fallback: recover from legacy `kinolink.playbackProgress.v1` if still empty
  if (merged.size === 0 && Array.isArray(catalog) && catalog.length > 0) {
    try {
      const raw = window.localStorage.getItem(LEGACY_PROGRESS_KEY);
      const progressMap = raw ? JSON.parse(raw) : {};
      for (const movie of catalog) {
        const urls = [
          movie.streamUrl,
          ...(movie.episodes || []).map((ep) => ep.streamUrl),
        ].filter(Boolean);
        const matchedUrl = urls.find((u) => Number(progressMap[u]) >= 5);
        if (matchedUrl) {
          const ep = (movie.episodes || []).find((e) => e.streamUrl === matchedUrl);
          merged.set(movie.id, {
            movieId: movie.id,
            seriesName: movie.category === 'series' ? movie.seriesName : movie.episodeTitle,
            episodeId: ep?.id || movie.id,
            episodeTitle: ep?.title || '',
            streamUrl: matchedUrl,
            posterUrl: movie.posterUrl || '',
            backdropUrl: movie.backdropUrl || movie.posterUrl || '',
            currentTime: Math.floor(Number(progressMap[matchedUrl]) || 0),
            duration: 0,
            percent: 0,
            updatedAt: Date.now() - merged.size * 1000,
          });
        }
        if (merged.size >= MAX_HISTORY_ITEMS) break;
      }
    } catch {
      // Ignore storage errors
    }
  }

  const sorted = [...merged.values()]
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, MAX_HISTORY_ITEMS);

  // Persist recovered list under the current stable scope key so future loads are instant
  if (currentList.length === 0 && sorted.length > 0) {
    all[scopeKey] = sorted;
    writeAll(all);
  }

  return sorted;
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
