import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import TopBar from './components/TopBar';
import HeroSection from './components/HeroSection';
import MediaRail from './components/MediaRail';
import MovieCatalogGrid from './components/MovieCatalogGrid';
import PasteLinkModal from './components/PasteLinkModal';
import SearchOverlay from './components/SearchOverlay';
import NavDrawer from './components/NavDrawer';
import LandingGate from './components/LandingGate';
import { MOVIES_CATALOG } from './data/catalog';
import { normalizeKfilmsEpisodesJson } from './utils/streamParser';

const TheaterPlayer = lazy(() => import('./components/TheaterPlayer'));

const STORAGE_LINKS_KEY = 'kinolink.customLinks.v1';
const STORAGE_WATCHLIST_KEY = 'kinolink.watchlist.v1';
const STORAGE_USER_KEY = 'lumiflix.user.v1';

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [userAccount, setUserAccount] = useState(() => readStorage(STORAGE_USER_KEY, ''));
  const [selectedMovieId, setSelectedMovieId] = useState(MOVIES_CATALOG[0].id);
  const [activeNav, setActiveNav] = useState('all');
  const [catalogFilter, setCatalogFilter] = useState('all');
  const [activeRailTab, setActiveRailTab] = useState('episodes');
  const [customLinks, setCustomLinks] = useState(() => readStorage(STORAGE_LINKS_KEY, []));
  const [watchlistIds, setWatchlistIds] = useState(() => readStorage(STORAGE_WATCHLIST_KEY, []));

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [activePlayerItem, setActivePlayerItem] = useState(null);
  const [activePlaylist, setActivePlaylist] = useState([]);
  const [toast, setToast] = useState('');

  const [remoteEpisodesMap, setRemoteEpisodesMap] = useState({});

  const selectedMovie = useMemo(() => {
    const base = MOVIES_CATALOG.find((m) => m.id === selectedMovieId) || MOVIES_CATALOG[0];
    if (remoteEpisodesMap[base.id]) {
      return {
        ...base,
        episodes: remoteEpisodesMap[base.id],
        streamUrl: base.streamUrl || remoteEpisodesMap[base.id][0]?.streamUrl || '',
      };
    }
    return base;
  }, [selectedMovieId, remoteEpisodesMap]);

  const resolveMovieEpisodes = async (movie) => {
    if (movie.episodes && movie.episodes.length > 0) return movie.episodes;
    if (remoteEpisodesMap[movie.id]) return remoteEpisodesMap[movie.id];
    if (!movie.episodesJsonUrl) return [];

    try {
      showToast(`Đang tải danh sách tập: ${movie.seriesName}...`);
      const res = await fetch(movie.episodesJsonUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const eps = normalizeKfilmsEpisodesJson(json, movie.posterUrl);
      if (eps.length > 0) {
        setRemoteEpisodesMap((prev) => ({ ...prev, [movie.id]: eps }));
      }
      return eps;
    } catch {
      showToast('Không thể tải JSON tập phim từ nguồn ngoài.');
      return [];
    }
  };

  useEffect(() => {
    if (!userAccount) {
      document.title = 'LUMIFLIX — Phim hay, xem không giới hạn';
      return;
    }
    const label = selectedMovie.category === 'series'
      ? `${selectedMovie.seriesName} — ${selectedMovie.episodeTitle}`
      : selectedMovie.episodeTitle;
    document.title = `${label} — LUMIFLIX`;
  }, [selectedMovie, userAccount]);

  const handleEnterApp = (accountLabel) => {
    setUserAccount(accountLabel);
    try {
      window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(accountLabel));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSignOut = () => {
    setUserAccount('');
    setIsDrawerOpen(false);
    try {
      window.localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LINKS_KEY, JSON.stringify(customLinks));
    } catch {
      // Ignore storage quota errors
    }
  }, [customLinks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WATCHLIST_KEY, JSON.stringify(watchlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlistIds]);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__kinolinkToastTimer);
    window.__kinolinkToastTimer = window.setTimeout(() => setToast(''), 2600);
  };

  const inWatchlist = watchlistIds.includes(selectedMovie.id);

  const handleToggleWatchlist = () => {
    const label = selectedMovie.category === 'series'
      ? selectedMovie.seriesName
      : selectedMovie.episodeTitle;
    setWatchlistIds((prev) => {
      const exists = prev.includes(selectedMovie.id);
      const next = exists
        ? prev.filter((id) => id !== selectedMovie.id)
        : [...prev, selectedMovie.id];
      showToast(exists ? `Đã xóa "${label}" khỏi Watchlist` : `Đã thêm "${label}" vào Watchlist`);
      return next;
    });
  };

  const filteredMovies = useMemo(() => {
    if (catalogFilter === 'all') return MOVIES_CATALOG;
    if (catalogFilter === 'films' || catalogFilter === 'series') {
      return MOVIES_CATALOG.filter((m) => m.category === catalogFilter);
    }
    return MOVIES_CATALOG.filter((m) => m.genre === catalogFilter);
  }, [catalogFilter]);

  const railItems = useMemo(() => {
    if (activeRailTab === 'links') return customLinks;
    return selectedMovie.episodes || [];
  }, [activeRailTab, customLinks, selectedMovie]);

  const allSearchable = useMemo(() => {
    const catalogEntries = MOVIES_CATALOG.map((movie) => ({
      id: `movie-${movie.id}`,
      movieId: movie.id,
      title: movie.category === 'series' ? `${movie.seriesName} — ${movie.episodeTitle}` : movie.episodeTitle,
      kind: `${movie.genreLabel} · ${movie.year}`,
      duration: movie.badge,
      posterUrl: movie.posterUrl,
      posterTheme: movie.posterTheme,
      streamUrl: movie.streamUrl,
      isCatalogMovie: true,
      movieRef: movie,
    }));
    return [...customLinks, ...catalogEntries];
  }, [customLinks]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allSearchable.slice(0, 8);
    return allSearchable.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q)
    );
  }, [allSearchable, searchQuery]);

  const watchlistItems = useMemo(
    () =>
      watchlistIds
        .map((id) => MOVIES_CATALOG.find((m) => m.id === id))
        .filter(Boolean)
        .map((movie) => ({
          id: movie.id,
          title: movie.category === 'series' ? movie.seriesName : movie.episodeTitle,
          kind: movie.genreLabel,
          duration: movie.meta[0],
          posterUrl: movie.posterUrl,
          posterTheme: movie.posterTheme,
          streamUrl: movie.streamUrl,
          movieRef: movie,
        })),
    [watchlistIds]
  );

  const handleSelectMovie = async (movie) => {
    setSelectedMovieId(movie.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const eps = await resolveMovieEpisodes(movie);
    if (eps.length > 1) {
      setActiveRailTab('episodes');
    }
  };

  const handleQuickPlayMovie = async (movie) => {
    setSelectedMovieId(movie.id);
    const eps = await resolveMovieEpisodes(movie);
    const list = eps.length > 0
      ? eps
      : [
          {
            id: movie.id,
            title: movie.episodeTitle,
            kind: movie.genreLabel,
            duration: movie.meta[0],
            streamUrl: movie.streamUrl,
            posterUrl: movie.posterUrl,
          },
        ];
    if (!list[0]?.streamUrl) {
      showToast('Phim này chưa có link phát trực tiếp.');
      return;
    }
    setActivePlaylist(list);
    setActivePlayerItem(list[0]);
  };

  const handlePlayHero = () => {
    handleQuickPlayMovie(selectedMovie);
  };

  const handlePlayTrailer = () => {
    setActivePlaylist([]);
    setActivePlayerItem({
      id: `${selectedMovie.id}-trailer`,
      title: `${selectedMovie.episodeTitle} — Trailer`,
      kind: 'Trailer',
      duration: '1:42',
      streamUrl:
        selectedMovie.trailerUrl ||
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    });
  };

  const handlePlayRailItem = (item) => {
    setActivePlaylist(railItems);
    setActivePlayerItem(item);
  };

  const handlePlayCustomLink = async (newItem, save) => {
    if (newItem.streamKind === 'kfilms-json') {
      try {
        showToast('Đang nạp danh sách tập KFilms JSON...');
        const res = await fetch(newItem.streamUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const eps = normalizeKfilmsEpisodesJson(json, newItem.posterUrl).map((ep, idx) => ({
          ...ep,
          id: `${newItem.id}-ep-${idx}`,
          isCustom: true,
        }));
        if (eps.length > 0) {
          handleAddBulkLinks(eps);
          return;
        }
      } catch {
        showToast('Không thể đọc file JSON từ URL này.');
        return;
      }
    }

    let nextLinks = customLinks;
    if (save) {
      nextLinks = [newItem, ...customLinks];
      setCustomLinks(nextLinks);
      setActiveRailTab('links');
      showToast(`Đã lưu "${newItem.title}"`);
    }
    setActivePlaylist(save ? nextLinks : [newItem]);
    setActivePlayerItem(newItem);
  };

  const handleAddBulkLinks = (items) => {
    const nextLinks = [...items, ...customLinks];
    setCustomLinks(nextLinks);
    setActiveRailTab('links');
    setActivePlaylist(nextLinks);
    setActivePlayerItem(items[0]);
    showToast(`Đã nhập ${items.length} link phim`);
  };

  const handleRemoveCustomLink = (id) => {
    setCustomLinks((prev) => prev.filter((item) => item.id !== id));
    showToast('Đã xóa link khỏi danh sách');
  };

  const handleSelectMoreEpisodes = () => {
    setActiveRailTab('episodes');
    document.getElementById('media-rail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNavChange = (navId) => {
    setActiveNav(navId);
    setCatalogFilter(navId);
    document.getElementById('movie-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!userAccount) {
    return <LandingGate onEnterApp={handleEnterApp} />;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative">
      <TopBar
        activeNav={activeNav}
        onSelectNav={handleNavChange}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenPasteModal={() => setIsPasteModalOpen(true)}
        savedCount={customLinks.length}
      />

      <main>
        <HeroSection
          show={selectedMovie}
          inWatchlist={inWatchlist}
          onPlay={handlePlayHero}
          onToggleWatchlist={handleToggleWatchlist}
          onSelectMoreEpisodes={handleSelectMoreEpisodes}
          onPlayTrailer={handlePlayTrailer}
          onOpenPasteModal={() => setIsPasteModalOpen(true)}
          activeRailTab={activeRailTab}
        />

        <MediaRail
          activeTab={activeRailTab}
          onTabChange={setActiveRailTab}
          items={railItems}
          fallbackPoster={selectedMovie.backdropUrl || selectedMovie.posterUrl}
          onPlayItem={handlePlayRailItem}
          onRemoveCustomLink={handleRemoveCustomLink}
          onOpenPasteModal={() => setIsPasteModalOpen(true)}
          savedCount={customLinks.length}
        />

        <MovieCatalogGrid
          movies={filteredMovies}
          selectedMovieId={selectedMovie.id}
          activeFilter={catalogFilter}
          onFilterChange={(f) => {
            setCatalogFilter(f);
            if (f === 'all' || f === 'films' || f === 'series') {
              setActiveNav(f);
            }
          }}
          onSelectMovie={handleSelectMovie}
          onQuickPlayMovie={handleQuickPlayMovie}
        />
      </main>

      {/* Modals & Overlays */}
      <PasteLinkModal
        isOpen={isPasteModalOpen}
        onClose={() => setIsPasteModalOpen(false)}
        onPlayCustom={handlePlayCustomLink}
        onAddBulkLinks={handleAddBulkLinks}
      />

      {activePlayerItem && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,6,8,0.92)] text-[14px] text-[var(--text-2)]">
              Đang khởi tạo trình phát...
            </div>
          }
        >
          <TheaterPlayer
            item={activePlayerItem}
            playlist={activePlaylist}
            onSelectItem={setActivePlayerItem}
            onClose={() => setActivePlayerItem(null)}
          />
        </Suspense>
      )}

      <SearchOverlay
        isOpen={isSearchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        results={searchResults}
        onSelectItem={(item) => {
          if (item.isCatalogMovie && item.movieRef) {
            handleSelectMovie(item.movieRef);
            return;
          }
          setActivePlaylist(allSearchable.filter((x) => !x.isCatalogMovie));
          setActivePlayerItem(item);
        }}
        onClose={() => setIsSearchOpen(false)}
      />

      <NavDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        activeNav={activeNav}
        onSelectNav={handleNavChange}
        onOpenPasteModal={() => setIsPasteModalOpen(true)}
        watchlistItems={watchlistItems}
        onPlayItem={(item) => {
          if (item.movieRef) {
            handleSelectMovie(item.movieRef);
          } else {
            setActivePlaylist([]);
            setActivePlayerItem(item);
          }
        }}
        onSignOut={handleSignOut}
      />

      {/* Live toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[24px] right-[24px] z-40 px-[16px] py-[10px] rounded-[5px] border border-[rgba(51,191,174,0.45)] bg-[var(--surface)] text-[13px] font-medium text-[var(--text)] card-shadow"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
