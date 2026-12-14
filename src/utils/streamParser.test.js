import { describe, expect, it } from 'vitest';
import { extractTitleFromUrl, parseBulkLinks, parseStreamUrl } from './streamParser';

describe('parseStreamUrl', () => {
  it('detects HLS .m3u8 streams', () => {
    const res = parseStreamUrl('https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8');
    expect(res.ok).toBe(true);
    expect(res.kind).toBe('hls');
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

  it('classifies generic HTTPS player links as embed', () => {
    const res = parseStreamUrl('https://player.example.org/embed/12345');
    expect(res.ok).toBe(true);
    expect(res.kind).toBe('embed');
    expect(res.embedUrl).toBe('https://player.example.org/embed/12345');
  });

  it('rejects unsafe protocols and empty input', () => {
    expect(parseStreamUrl('javascript:alert(1)').ok).toBe(false);
    expect(parseStreamUrl('data:text/html,<h1>hi</h1>').ok).toBe(false);
    expect(parseStreamUrl('   ').ok).toBe(false);
  });
});

describe('parseBulkLinks', () => {
  it('parses labeled and unlabeled multi-line KFilms Pro lists', () => {
    const input = `
      # Comment line
      Tập 1 | https://cdn.example.com/ep1.m3u8
      https://cdn.example.com/ep2.mp4
      not a url
    `;
    const { items, errors } = parseBulkLinks(input);
    expect(items).toHaveLength(2);
    expect(items[0].title).toBe('Tập 1');
    expect(items[0].kind).toBe('hls');
    expect(items[1].kind).toBe('video');
    expect(errors).toHaveLength(1);
  });
});

describe('extractTitleFromUrl', () => {
  it('formats slug filenames cleanly', () => {
    expect(extractTitleFromUrl('https://cdn.example.com/quiet_signal-ep1.mp4')).toBe('quiet signal ep1');
  });
});
