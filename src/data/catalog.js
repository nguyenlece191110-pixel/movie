import kfilmsMovies from './kfilmsCatalog.json';

export const BRAND = {
  name: 'KinoLink',
  subLabel: 'KFilms Pro Edition',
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
  { id: 'action', label: 'Hành động' },
  { id: 'thriller', label: 'Tâm lý · Trinh thám' },
  { id: 'sci-fi', label: 'Viễn tưởng' },
  { id: 'animation', label: 'Hoạt hình' },
];

export const MOVIES_CATALOG = kfilmsMovies;

export const FEATURED_SHOW = MOVIES_CATALOG[0];

export const EXTRAS_ITEMS = [
  {
    id: 'extra-1',
    title: 'Hậu trường & Đạo diễn',
    kind: 'Behind the scenes',
    duration: '4:18',
    artworkVariant: 'card-amber-stage',
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'extra-2',
    title: 'Kỹ xảo & Bối cảnh',
    kind: 'Featurette',
    duration: '2:54',
    artworkVariant: 'card-teal-hall',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  },
  {
    id: 'extra-3',
    title: 'Âm thanh vòm 5.1',
    kind: 'Sound design',
    duration: '3:12',
    artworkVariant: 'card-indigo-console',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
  },
  {
    id: 'extra-4',
    title: 'Trailer chính thức',
    kind: 'Trailer',
    duration: '1:42',
    artworkVariant: 'card-crimson-harbor',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
  },
];

export const SAMPLE_PASTE_LINKS = [
  {
    label: 'HLS Demo (.m3u8)',
    title: 'Mux Adaptive HLS Stream',
    url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    posterUrl: 'https://image.tmdb.org/t/p/w780/yEB6bMYgNu6qEQWoBvlkg6Ea5P.jpg',
  },
  {
    label: 'MP4 Direct',
    title: 'Sintel — Open Cinema Cut',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    posterUrl: 'https://image.tmdb.org/t/p/w780/oTGEwkp1mPgWNMgVSM53TWfzgSc.jpg',
  },
  {
    label: 'MP4 Sci-Fi',
    title: 'Tears of Steel — Test Reel',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    posterUrl: 'https://image.tmdb.org/t/p/w780/zvGTZYDCoMSMIBkXExxRxLYimqN.jpg',
  },
];
