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
