import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import TopBar from './components/TopBar';
import HeroSection from './components/HeroSection';
import MediaRail from './components/MediaRail';
import MovieCatalogGrid from './components/MovieCatalogGrid';
import SearchOverlay from './components/SearchOverlay';
import NavDrawer from './components/NavDrawer';
import LandingGate from './components/LandingGate';
import AuthPage from './components/AuthPage';
import ProfileGate from './components/ProfileGate';
import AccountSettingsModal from './components/AccountSettingsModal';
import NetflixFooter from './components/NetflixFooter';
import { MOVIES_CATALOG } from './data/catalog';
import { normalizeKfilmsEpisodesJson } from './utils/streamParser';
import { getInitialFromName, getPlanSpec, persistPlanSnapshot, recordBandwidthUsage, warmUpAuthServer } from './utils/authStorage';
import {
  getWatchHistory,
  recordWatchProgress,
  removeWatchHistoryItem,
} from './utils/watchHistory';
import {
  addSearchHistory,
  clearSearchHistory,
  loadSearchHistory,
  removeSearchHistoryItem,
} from './utils/searchHistory';

const TheaterPlayer = lazy(() => import('./components/TheaterPlayer'));

const STORAGE_WATCHLIST_KEY = 'lumiflix.watchlist.v1';
const STORAGE_USER_KEY = 'lumiflix.user.v1';

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeStoredUser(rawUser) {
  if (!rawUser) return null;
  if (typeof rawUser === 'string') {
    const clean = rawUser.trim();
    if (!clean) return null;
    return { name: clean, email: '', initial: getInitialFromName(clean) };
  }
  if (typeof rawUser === 'object' && rawUser.name) {
    return rawUser;
  }
  return null;
}

export default function App() {
  const [userAccount, setUserAccount] = useState(() =>
    normalizeStoredUser(readStorage(STORAGE_USER_KEY, null))
  );
  const [activeProfile, setActiveProfile] = useState(null);
  const [authView, setAuthView] = useState('landing'); // 'landing' | 'login' | 'register'
  const [prefillEmail, setPrefillEmail] = useState('');
  const [selectedMovieId, setSelectedMovieId] = useState(MOVIES_CATALOG[0].id);
  const [activeNav, setActiveNav] = useState('all');
  const [catalogFilter, setCatalogFilter] = useState('all');
  const [watchlistIds, setWatchlistIds] = useState([]);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [autoPlayTrailer, setAutoPlayTrailer] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [activePlayerItem, setActivePlayerItem] = useState(null);
  const [activePlaylist, setActivePlaylist] = useState([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    warmUpAuthServer();
  }, []);
  const [remoteEpisodesMap, setRemoteEpisodesMap] = useState({});
  const [watchHistory, setWatchHistory] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);

  const historyScopeKey = useMemo(() => {
    const emailPart = (userAccount?.email || userAccount?.name || 'default').toLowerCase();
    const profilePart = activeProfile?.id || 'main';
    return `${emailPart}::${profilePart}`;
  }, [userAccount?.email, userAccount?.name, activeProfile?.id]);

  useEffect(() => {
    if (!userAccount) {
      setWatchHistory([]);
      setSearchHistory([]);
      setWatchlistIds([]);
      return;
    }
    setWatchHistory(getWatchHistory(historyScopeKey, MOVIES_CATALOG));
    setSearchHistory(loadSearchHistory(historyScopeKey));
    const scopedKey = `${STORAGE_WATCHLIST_KEY}::${historyScopeKey}`;
    const scopedList = readStorage(scopedKey, null);
    if (Array.isArray(scopedList)) {
      setWatchlistIds(scopedList);
    } else {
      const legacy = readStorage(STORAGE_WATCHLIST_KEY, []);
      setWatchlistIds(Array.isArray(legacy) ? legacy : []);
    }
  }, [userAccount, historyScopeKey]);

  const handleSaveSearchHistory = (term) => {
    setSearchHistory(addSearchHistory(term, historyScopeKey));
  };

  const handleRemoveSearchHistory = (term) => {
    setSearchHistory(removeSearchHistoryItem(term, historyScopeKey));
  };

  const handleClearSearchHistory = () => {
    setSearchHistory(clearSearchHistory(historyScopeKey));
  };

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

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__lumiflixToastTimer);
    window.__lumiflixToastTimer = window.setTimeout(() => setToast(''), 2600);
  };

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
      showToast('Không thể tải danh sách tập cho phim này.');
      return [];
    }
  };

  useEffect(() => {
    if (!userAccount) {
      if (authView === 'login') {
        document.title = 'Đăng nhập — LUMIFLIX';
      } else if (authView === 'register') {
        document.title = 'Đăng ký tài khoản — LUMIFLIX';
      } else {
        document.title = 'LUMIFLIX — Phim hay, xem không giới hạn';
      }
      return;
    }
    const label = selectedMovie.category === 'series'
      ? `${selectedMovie.seriesName} — ${selectedMovie.episodeTitle}`
      : selectedMovie.episodeTitle;
    document.title = `${label} — LUMIFLIX`;
  }, [selectedMovie, userAccount, authView]);

  const handleAuthSuccess = (userObj, remember = true) => {
    setUserAccount(userObj);
    setActiveProfile(null);
    setAuthView('landing');
    try {
      if (remember) {
        window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userObj));
      } else {
        window.localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleUpdateUser = (nextUser) => {
    setUserAccount(nextUser);
    persistPlanSnapshot(nextUser);
    try {
      if (window.localStorage.getItem(STORAGE_USER_KEY)) {
        window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
      }
      if (window.sessionStorage?.getItem(STORAGE_USER_KEY)) {
        window.sessionStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleSignOut = () => {
    setUserAccount(null);
    setActiveProfile(null);
    setActivePlayerItem(null);
    setActivePlaylist([]);
    setSearchQuery('');
    setIsSearchOpen(false);
    setIsAccountOpen(false);
    setIsDrawerOpen(false);
    setWatchlistIds([]);
    setAuthView('landing');
    try {
      window.localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    if (!userAccount) return;
    try {
      const scopedKey = `${STORAGE_WATCHLIST_KEY}::${historyScopeKey}`;
      window.localStorage.setItem(scopedKey, JSON.stringify(watchlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlistIds, userAccount, historyScopeKey]);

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
    if (catalogFilter === 'vietnam') {
      return MOVIES_CATALOG.filter((m) => m.country === 'vietnam');
    }
    if (catalogFilter === 'tokusatsu') {
      return MOVIES_CATALOG.filter((m) => m.subgenre === 'tokusatsu');
    }
    if (catalogFilter === 'counter-terror') {
      return MOVIES_CATALOG.filter((m) => m.subgenre === 'counter-terror');
    }
    return MOVIES_CATALOG.filter((m) => m.genre === catalogFilter);
  }, [catalogFilter]);

  const railItems = useMemo(() => selectedMovie.episodes || [], [selectedMovie]);

  const allSearchable = useMemo(() => {
    return MOVIES_CATALOG.map((movie) => ({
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
  }, []);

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
    await resolveMovieEpisodes(movie);
  };

  const checkAndTrackStreamBandwidth = () => {
    const rawExpiry = userAccount?.planExpiresAt || userAccount?.expiresAt;
    if (rawExpiry) {
      const expiryMs = new Date(rawExpiry).getTime();
      if (!Number.isNaN(expiryMs) && expiryMs <= Date.now()) {
        const planName = userAccount?.plan || 'Free';
        showToast(`Gói ${planName} đã hết hạn. Vui lòng gia hạn để tiếp tục xem!`);
        setIsAccountOpen(true);
        return false;
      }
    }
    const res = recordBandwidthUsage({ email: userAccount?.email, addGb: 0.35 });
    if (!res.allowed) {
      showToast(res.error);
      setIsAccountOpen(true);
      return false;
    }
    if (userAccount) {
      handleUpdateUser({ ...userAccount, bandwidthUsedGb: res.bandwidthUsedGb });
    }
    return true;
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
      showToast('Phim này đang cập nhật nguồn phát.');
      return;
    }
    if (!checkAndTrackStreamBandwidth()) return;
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
      title: `${selectedMovie.seriesName || selectedMovie.episodeTitle} — Trailer (30s)`,
      kind: 'Trailer 30s',
      duration: '0:30',
      isTrailer: true,
      maxDurationSeconds: 30,
      streamUrl:
        selectedMovie.trailerUrl ||
        selectedMovie.streamUrl ||
        selectedMovie.episodes?.[0]?.streamUrl ||
        'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    });
  };

  const handlePlayRailItem = (entry) => {
    if (!checkAndTrackStreamBandwidth()) return;
    const movie = MOVIES_CATALOG.find((m) => m.id === entry.movieId);
    if (movie) {
      setSelectedMovieId(movie.id);
      const eps = movie.episodes?.length > 0 ? movie.episodes : remoteEpisodesMap[movie.id] || [];
      setActivePlaylist(eps);
      const matchedEp =
        eps.find((ep) => ep.id === entry.episodeId || ep.streamUrl === entry.streamUrl) ||
        eps[0];
      if (matchedEp) {
        setActivePlayerItem(matchedEp);
        return;
      }
    }
    setActivePlaylist([]);
    setActivePlayerItem({
      id: entry.episodeId || entry.movieId || entry.streamUrl,
      title: entry.episodeTitle || entry.seriesName,
      kind: 'Tiếp tục xem',
      streamUrl: entry.streamUrl,
      posterUrl: entry.posterUrl,
    });
  };

  const handleRemoveHistoryItem = (entry) => {
    const key = entry.movieId || entry.streamUrl;
    setWatchHistory(removeWatchHistoryItem(historyScopeKey, key));
  };

  const handlePlayerProgress = ({ item: playedItem, currentTime, duration }) => {
    if (!playedItem || playedItem.isTrailer) return;
    const parentMovie =
      MOVIES_CATALOG.find(
        (m) =>
          m.id === playedItem.id ||
          m.id === selectedMovie.id ||
          m.streamUrl === playedItem.streamUrl ||
          (m.episodes || []).some((ep) => ep.id === playedItem.id || ep.streamUrl === playedItem.streamUrl)
      ) || selectedMovie;

    const updated = recordWatchProgress(historyScopeKey, {
      movieId: parentMovie.id,
      seriesName: parentMovie.category === 'series' ? parentMovie.seriesName : parentMovie.episodeTitle,
      episodeId: playedItem.id,
      episodeTitle: playedItem.title || '',
      streamUrl: playedItem.streamUrl || parentMovie.streamUrl || '',
      posterUrl: parentMovie.posterUrl || '',
      backdropUrl: parentMovie.backdropUrl || parentMovie.posterUrl || '',
      currentTime,
      duration,
    });
    setWatchHistory(updated);
  };

  const handleSelectMoreEpisodes = () => {
    document.getElementById('media-rail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleGoHome = () => {
    setActiveNav('all');
    setCatalogFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavChange = (navId) => {
    setActiveNav(navId);
    setCatalogFilter(navId);
    if (navId === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById('movie-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const currentProfile = activeProfile
    ? {
        ...userAccount,
        name: activeProfile.name,
        initial: activeProfile.initial,
        gradient: activeProfile.gradient,
        avatar: activeProfile.avatar || 'initial',
        customImage: activeProfile.customImage || '',
      }
    : userAccount;

  if (!userAccount) {
    if (authView === 'login' || authView === 'register') {
      return (
        <AuthPage
          initialMode={authView}
          initialEmail={prefillEmail}
          onSuccess={handleAuthSuccess}
          onBackToLanding={() => setAuthView('landing')}
        />
      );
    }
    return (
      <LandingGate
        onOpenLogin={(emailVal) => {
          setPrefillEmail(emailVal || '');
          setAuthView('login');
        }}
        onOpenRegister={(emailVal) => {
          setPrefillEmail(emailVal || '');
          setAuthView('register');
        }}
      />
    );
  }

  if (!activeProfile) {
    return (
      <ProfileGate
        userAccount={userAccount}
        onSelectProfile={(profile) => setActiveProfile(profile)}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative">
      <TopBar
        activeNav={activeNav}
        onSelectNav={handleNavChange}
        onGoHome={handleGoHome}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAccountSettings={() => setIsAccountOpen(true)}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        searchResults={searchResults}
        searchHistory={searchHistory}
        onSaveSearchHistory={handleSaveSearchHistory}
        onRemoveSearchHistory={handleRemoveSearchHistory}
        onClearSearchHistory={handleClearSearchHistory}
        onSelectSearchItem={(item) => {
          if (item.isCatalogMovie && item.movieRef) {
            handleSelectMovie(item.movieRef);
          }
        }}
        onSelectMovie={handleSelectMovie}
        userProfile={currentProfile}
        accountInfo={userAccount}
      />

      <main>
        <HeroSection
          show={selectedMovie}
          inWatchlist={inWatchlist}
          onPlay={handlePlayHero}
          onToggleWatchlist={handleToggleWatchlist}
          onSelectMoreEpisodes={handleSelectMoreEpisodes}
          onPlayTrailer={handlePlayTrailer}
          activeRailTab="episodes"
          autoPlayEnabled={autoPlayTrailer}
        />

        <MovieCatalogGrid
          movies={filteredMovies}
          selectedMovieId={selectedMovie.id}
          activeFilter={catalogFilter}
          watchlistIds={watchlistIds}
          onToggleWatchlistMovie={(movie) => {
            if (!movie?.id) return;
            const title = movie.seriesName || movie.episodeTitle;
            setWatchlistIds((prev) => {
              const exists = prev.includes(movie.id);
              showToast(exists ? `Đã xóa "${title}" khỏi danh sách` : `Đã thêm "${title}" vào danh sách`);
              return exists ? prev.filter((id) => id !== movie.id) : [...prev, movie.id];
            });
          }}
          continueWatchingSlot={
            <MediaRail
              embedded
              historyItems={watchHistory}
              onResumeItem={handlePlayRailItem}
              onRemoveItem={handleRemoveHistoryItem}
            />
          }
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

      <NetflixFooter className="relative z-[2] border-t border-white/8 bg-gradient-to-b from-transparent via-[#07070a]/75 to-[#050507]" />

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
            onProgressUpdate={handlePlayerProgress}
            maxQualityHeight={getPlanSpec(userAccount?.plan || 'Free').maxQualityHeight}
            planName={userAccount?.plan || 'Free'}
            onClose={() => setActivePlayerItem(null)}
          />
        </Suspense>
      )}

      <SearchOverlay
        isOpen={isSearchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        results={searchResults}
        searchHistory={searchHistory}
        onSaveSearchHistory={handleSaveSearchHistory}
        onRemoveSearchHistory={handleRemoveSearchHistory}
        onClearSearchHistory={handleClearSearchHistory}
        onSelectItem={(item) => {
          handleSaveSearchHistory(searchQuery.trim() || item.title);
          if (item.isCatalogMovie && item.movieRef) {
            handleSelectMovie(item.movieRef);
          }
        }}
        onClose={() => setIsSearchOpen(false)}
      />

      <NavDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        activeNav={activeNav}
        activeGenre={catalogFilter}
        onSelectNav={handleNavChange}
        onSelectGenre={(genreId) => {
          setCatalogFilter(genreId);
          document.getElementById('movie-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        watchlistItems={watchlistItems}
        onPlayItem={(item) => {
          if (item.movieRef) {
            handleSelectMovie(item.movieRef);
          }
        }}
        onRemoveWatchlist={(id) => {
          setWatchlistIds((prev) => prev.filter((x) => x !== id));
          showToast('Đã xóa khỏi Watchlist');
        }}
        onSignOut={handleSignOut}
        onSwitchProfile={() => {
          setIsDrawerOpen(false);
          setActiveProfile(null);
        }}
        userProfile={currentProfile}
        accountInfo={userAccount}
        onOpenAccountSettings={() => setIsAccountOpen(true)}
      />

      <AccountSettingsModal
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        userProfile={userAccount}
        onUpdateUser={handleUpdateUser}
        onSignOut={handleSignOut}
        autoPlayTrailer={autoPlayTrailer}
        onToggleAutoPlayTrailer={setAutoPlayTrailer}
        watchlistCount={watchlistItems.length}
      />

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
