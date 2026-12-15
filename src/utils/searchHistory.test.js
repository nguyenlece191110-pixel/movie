import { beforeEach, describe, expect, it } from 'vitest';
import {
  addSearchHistory,
  clearSearchHistory,
  loadSearchHistory,
  removeSearchHistoryItem,
} from './searchHistory';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

describe('searchHistory', () => {
  beforeEach(() => {
    globalThis.localStorage = createMemoryStorage();
  });

  it('saves, deduplicates case-insensitively, and orders newest first', () => {
    addSearchHistory('Thỏ Ơi', 'u1');
    addSearchHistory('Làm Giàu Với Ma', 'u1');
    const result = addSearchHistory('thỏ ơi', 'u1');
    expect(result).toEqual(['thỏ ơi', 'Làm Giàu Với Ma']);
    expect(loadSearchHistory('u1')).toEqual(['thỏ ơi', 'Làm Giàu Với Ma']);
  });

  it('removes a single keyword and clears all', () => {
    addSearchHistory('Conan', 'u2');
    addSearchHistory('Naruto', 'u2');
    expect(removeSearchHistoryItem('conan', 'u2')).toEqual(['Naruto']);
    expect(clearSearchHistory('u2')).toEqual([]);
    expect(loadSearchHistory('u2')).toEqual([]);
  });

  it('caps history at 10 items and isolates by scope', () => {
    for (let i = 1; i <= 12; i++) {
      addSearchHistory(`Phim ${i}`, 'user-a');
    }
    const list = loadSearchHistory('user-a');
    expect(list).toHaveLength(10);
    expect(list[0]).toBe('Phim 12');
    expect(loadSearchHistory('user-b')).toEqual([]);
  });
});
