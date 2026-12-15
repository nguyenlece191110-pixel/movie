import kfilmsMovies from './kfilmsCatalog.json';

export const BRAND = {
  name: 'LUMIFLIX',
  subLabel: 'Originals',
  profileInitial: 'L',
  profileName: 'Linh',
};

export const NAV_LINKS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'films', label: 'Films' },
  { id: 'series', label: 'Series' },
];

export const GENRE_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'series', label: 'Phim bộ' },
  { id: 'films', label: 'Phim lẻ' },
  { id: 'vietnam', label: 'Phim Việt Nam' },
  { id: 'action', label: 'Hành động' },
  { id: 'counter-terror', label: 'Chống khủng bố' },
  { id: 'thriller', label: 'Tâm lý · Trinh thám' },
  { id: 'horror', label: 'Kinh dị' },
  { id: 'comedy', label: 'Hài hước' },
  { id: 'romance', label: 'Tình cảm' },
  { id: 'sci-fi', label: 'Viễn tưởng' },
  { id: 'animation', label: 'Hoạt hình' },
  { id: 'tokusatsu', label: 'Siêu nhân' },
  { id: 'drama', label: 'Chính kịch' },
];

export const MOVIES_CATALOG = kfilmsMovies;

export const FEATURED_SHOW = MOVIES_CATALOG[0];

/**
 * Pick top-rated unique movies without duplicate titles, franchise seasons, or posters.
 */
export function pickUniqueTopMovies(movies, count = 10) {
  const seenTitles = new Set();
  const seenPosters = new Set();
  const sorted = [...movies]
    .filter((m) => m.posterUrl)
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));

  const picked = [];
  for (const m of sorted) {
    const rawTitle = String(m.seriesName || m.episodeTitle || '').trim().toLowerCase();
    const baseTitle = rawTitle
      .replace(/\s*[\(\[]?\s*(phần|season|part|mùa|s)\s*\d+\s*[\)\]]?\s*$/i, '')
      .trim();
    const posterKey = String(m.posterUrl || '').trim().toLowerCase();
    if ((baseTitle && seenTitles.has(baseTitle)) || (posterKey && seenPosters.has(posterKey))) {
      continue;
    }
    if (baseTitle) seenTitles.add(baseTitle);
    if (posterKey) seenPosters.add(posterKey);
    picked.push(m);
    if (picked.length >= count) break;
  }
  return picked;
}
