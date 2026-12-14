const DIRECT_VIDEO_EXT = /\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i;
const HLS_EXT = /\.m3u8(\?.*)?$/i;

/**
 * Validate and classify a pasted movie/stream URL (KFilms Pro style).
 * Rejects unsafe protocols (javascript:, data:, vbscript:, file:).
 */
export function parseStreamUrl(rawInput) {
  if (typeof rawInput !== 'string') {
    return { ok: false, kind: 'invalid', error: 'Vui lòng dán một đường dẫn hợp lệ.' };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, kind: 'invalid', error: 'Đường dẫn đang trống.' };
  }

  let normalized = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(normalized)) {
    if (normalized.startsWith('//')) {
      normalized = `https:${normalized}`;
    } else if (/^[\w.-]+\.[a-zA-Z]{2,}(\/|$)/.test(normalized)) {
      normalized = `https://${normalized}`;
    }
  }

  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    return { ok: false, kind: 'invalid', error: 'Định dạng URL không hợp lệ.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      ok: false,
      kind: 'invalid',
      error: 'Chỉ hỗ trợ đường dẫn http:// hoặc https://.',
    };
  }

  const href = parsed.href;
  const host = parsed.hostname.toLowerCase();

  // YouTube watch / short / embed links
  if (host === 'youtu.be' || host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0];
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }

    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        ok: true,
        kind: 'youtube',
        label: 'YouTube Embed',
        url: href,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`,
      };
    }
  }

  // Vimeo links
  if (host === 'vimeo.com' || host === 'www.vimeo.com') {
    const match = parsed.pathname.match(/^\/(\d+)/);
    if (match) {
      return {
        ok: true,
        kind: 'vimeo',
        label: 'Vimeo Embed',
        url: href,
        embedUrl: `https://player.vimeo.com/video/${match[1]}?autoplay=1`,
      };
    }
  }

  // HLS (.m3u8)
  if (HLS_EXT.test(parsed.pathname) || parsed.search.toLowerCase().includes('.m3u8')) {
    return {
      ok: true,
      kind: 'hls',
      label: 'HLS (.m3u8)',
      url: href,
      embedUrl: null,
    };
  }

  // Direct HTML5 video
  if (DIRECT_VIDEO_EXT.test(parsed.pathname)) {
    return {
      ok: true,
      kind: 'video',
      label: 'Direct Video',
      url: href,
      embedUrl: null,
    };
  }

  // Generic embed / web player URL (KFilms Pro server links)
  return {
    ok: true,
    kind: 'embed',
    label: 'Web Embed',
    url: href,
    embedUrl: href,
  };
}

/**
 * Derive a clean display title from a URL when the user omits a custom title.
 */
export function extractTitleFromUrl(url) {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1];
    if (last && !/^index\.(m3u8|html?)$/i.test(last) && !/^master\.m3u8$/i.test(last)) {
      return decodeURIComponent(last)
        .replace(/\.[a-z0-9]{2,5}$/i, '')
        .replace(/[-_]+/g, ' ')
        .trim() || parsed.hostname;
    }
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'Custom Stream';
  }
}

/**
 * Parse multi-line KFilms Pro style episode lists:
 *   "Tập 1 | https://example.com/ep1.m3u8"
 *   "https://example.com/ep2.mp4"
 */
export function parseBulkLinks(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { items: [], errors: [] };
  }

  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));

  const items = [];
  const errors = [];

  lines.forEach((line, idx) => {
    let customTitle = '';
    let urlPart = line;

    const pipeIdx = line.indexOf('|');
    if (pipeIdx > 0) {
      customTitle = line.slice(0, pipeIdx).trim();
      urlPart = line.slice(pipeIdx + 1).trim();
    }

    const result = parseStreamUrl(urlPart);
    if (result.ok) {
      items.push({
        title: customTitle || `Tập ${items.length + 1} — ${extractTitleFromUrl(result.url)}`,
        ...result,
      });
    } else {
      errors.push({ line: idx + 1, raw: line, error: result.error });
    }
  });

  return { items, errors };
}
