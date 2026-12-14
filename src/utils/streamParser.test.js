import { describe, expect, it } from 'vitest';
import {
  extractTitleFromUrl,
  normalizeKfilmsEpisodesJson,
  parseBulkLinks,
  parseStreamUrl,
} from './streamParser';

describe('parseStreamUrl', () => {
  it('detects HLS .m3u8 streams', () => {
    const res = parseStreamUrl('https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8');
    expect(res.ok).toBe(true);
    expect(res.kind).toBe('hls');
  });

  it('parses kfilms:// deep links and extracts kfname', () => {
    const res = parseStreamUrl(
      'kfilms://https://films-addon.pages.dev/episodes/Arcane.json?kfname=Arcane%20S2&kftype=group'
    );
    expect(res.ok).toBe(true);
    expect(res.kind).toBe('kfilms-json');
    expect(res.suggestedTitle).toBe('Arcane S2');
    expect(res.url).toContain('https://films-addon.pages.dev/episodes/Arcane.json');
  });

  it('detects direct MP4/WebM links', () => {
    const res = parseStreamUrl('https://cdn.example.com/movies/nocturne-ep1.mp4?token=abc');
    expect(res.ok).toBe(true);
    expect(res.kind).toBe('video');
  });

  it('converts YouTube watch and short links to privacy embed URLs', () => {
    const res1 = parseStreamUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(res1.ok).toBe(true);
    expect(res1.kind).toBe('youtube');
    expect(res1.embedUrl).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0');

    const res2 = parseStreamUrl('https://youtu.be/dQw4w9WgXcQ');
    expect(res2.ok).toBe(true);
    expect(res2.kind).toBe('youtube');
  });

  it('rejects unsafe protocols and empty input', () => {
    expect(parseStreamUrl('javascript:alert(1)').ok).toBe(false);
    expect(parseStreamUrl('data:text/html,<h1>hi</h1>').ok).toBe(false);
    expect(parseStreamUrl('   ').ok).toBe(false);
  });
});

describe('parseBulkLinks', () => {
  it('parses labeled, poster-attached, and unlabeled multi-line lists', () => {
    const input = `
      # Comment line
      Tập 1 | https://cdn.example.com/ep1.m3u8 | https://img.example.com/p1.jpg
      https://cdn.example.com/ep2.mp4
      not a url
    `;
    const { items, errors } = parseBulkLinks(input);
    expect(items).toHaveLength(2);
    expect(items[0].title).toBe('Tập 1');
    expect(items[0].posterUrl).toBe('https://img.example.com/p1.jpg');
    expect(items[0].kind).toBe('hls');
    expect(items[1].kind).toBe('video');
    expect(errors).toHaveLength(1);
  });

  it('parses M3U playlists with tvg-logo avatars', () => {
    const m3u = `#EXTM3U
#EXTINF:-1 tvg-logo="https://image.tmdb.org/t/p/w780/poster.jpg" group-title="Action",Inception
https://cdn.example.com/inception.m3u8`;
    const { items, errors } = parseBulkLinks(m3u);
    expect(errors).toHaveLength(0);
    expect(items).toHaveLength(1);
    expect(items[0].title).toBe('Inception');
    expect(items[0].posterUrl).toBe('https://image.tmdb.org/t/p/w780/poster.jpg');
    expect(items[0].group).toBe('Action');
    expect(items[0].kind).toBe('hls');
  });
});

describe('normalizeKfilmsEpisodesJson', () => {
  it('normalizes episode arrays from KFilms JSON format', () => {
    const eps = normalizeKfilmsEpisodesJson(
      [{ name: 'Tap 1.m3u8', path: 'https://cdn.example.com/1.m3u8', format: 'm3u8' }],
      'https://img.example.com/cover.jpg'
    );
    expect(eps).toHaveLength(1);
    expect(eps[0].title).toBe('Tap 1');
    expect(eps[0].posterUrl).toBe('https://img.example.com/cover.jpg');
  });
});

describe('extractTitleFromUrl', () => {
  it('formats slug filenames cleanly', () => {
    expect(extractTitleFromUrl('https://cdn.example.com/quiet_signal-ep1.mp4')).toBe('quiet signal ep1');
  });
});
