import { beforeEach, describe, expect, it } from 'vitest';
import {
  getWatchHistory,
  recordWatchProgress,
  removeWatchHistoryItem,
} from './watchHistory';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('watchHistory persistence', () => {
  beforeEach(() => {
    globalThis.window = { localStorage: createMemoryStorage() };
  });

  it('persists progress and returns newest first', () => {
    recordWatchProgress('a@gmail.com::profile-primary', {
      movieId: 'm1',
      seriesName: 'Film 1',
      streamUrl: 'https://example.com/1.m3u8',
      currentTime: 120,
      duration: 600,
    });
    const list = getWatchHistory('a@gmail.com::profile-primary');
    expect(list).toHaveLength(1);
    expect(list[0].currentTime).toBe(120);
    expect(list[0].percent).toBe(20);
  });

  it('recovers history from older random profile IDs of the same account', () => {
    recordWatchProgress('a@gmail.com::profile-170000000', {
      movieId: 'm2',
      seriesName: 'Film 2',
      streamUrl: 'https://example.com/2.m3u8',
      currentTime: 90,
      duration: 300,
    });
    const recovered = getWatchHistory('a@gmail.com::profile-primary');
    expect(recovered).toHaveLength(1);
    expect(recovered[0].movieId).toBe('m2');
  });

  it('recovers from legacy kinolink.playbackProgress.v1 when history is empty', () => {
    window.localStorage.setItem(
      'kinolink.playbackProgress.v1',
      JSON.stringify({ 'https://example.com/legacy.m3u8': 450 })
    );
    const catalog = [
      {
        id: 'm-legacy',
        category: 'films',
        episodeTitle: 'Legacy Movie',
        streamUrl: 'https://example.com/legacy.m3u8',
        posterUrl: 'https://example.com/p.jpg',
        episodes: [],
      },
    ];
    const recovered = getWatchHistory('a@gmail.com::profile-primary', catalog);
    expect(recovered).toHaveLength(1);
    expect(recovered[0].seriesName).toBe('Legacy Movie');
    expect(recovered[0].currentTime).toBe(450);
  });

  it('removes a single item cleanly', () => {
    recordWatchProgress('a@gmail.com::profile-primary', {
      movieId: 'm1',
      seriesName: 'Film 1',
      streamUrl: 'https://example.com/1.m3u8',
      currentTime: 30,
      duration: 100,
    });
    const next = removeWatchHistoryItem('a@gmail.com::profile-primary', 'm1');
    expect(next).toHaveLength(0);
  });
});
