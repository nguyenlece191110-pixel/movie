const DIRECT_VIDEO_EXT = /\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i;
const HLS_EXT = /\.m3u8(\?.*)?$/i;
const JSON_EXT = /\.json(\?.*)?$/i;
const M3U_EXT = /\.m3u8?(\?.*)?$/i;

/**
 * Validate and classify a pasted movie/stream URL (KFilms Pro style).
 * Supports kfilms://, .m3u8, .mp4/.webm, .json episode feeds, YouTube, Vimeo, and web embeds.
 */
export function parseStreamUrl(rawInput) {
  if (typeof rawInput !== 'string') {
    return { ok: false, kind: 'invalid', error: 'Vui lòng dán một đường dẫn hợp lệ.' };
  }

  let trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, kind: 'invalid', error: 'Đường dẫn đang trống.' };
  }

  // Handle kfilms:// deep links
  let kfilmsTitle = '';
  if (/^kfilms:\/\//i.test(trimmed)) {
    trimmed = trimmed.replace(/^kfilms:\/\//i, '');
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

  if (parsed.searchParams.get('kfname')) {
    kfilmsTitle = parsed.searchParams.get('kfname') || '';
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
        suggestedTitle: kfilmsTitle,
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
        suggestedTitle: kfilmsTitle,
      };
    }
  }

  // KFilms JSON episode feed
  if (JSON_EXT.test(parsed.pathname)) {
    return {
      ok: true,
      kind: 'kfilms-json',
      label: 'KFilms JSON',
      url: href,
      embedUrl: null,
      suggestedTitle: kfilmsTitle,
    };
  }

  // HLS (.m3u8)
  if (HLS_EXT.test(parsed.pathname) || parsed.search.toLowerCase().includes('.m3u8')) {
    return {
      ok: true,
      kind: 'hls',
      label: 'HLS (.m3u8)',
      url: href,
      embedUrl: null,
      suggestedTitle: kfilmsTitle,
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
      suggestedTitle: kfilmsTitle,
    };
  }

  // Generic embed / web player URL (KFilms Pro server links)
  return {
    ok: true,
    kind: 'embed',
    label: 'Web Embed',
    url: href,
    embedUrl: href,
    suggestedTitle: kfilmsTitle,
  };
}

/**
 * Derive a clean display title from a URL when the user omits a custom title.
 */
export function extractTitleFromUrl(url) {
  try {
    const parsed = new URL(url);
    const kfname = parsed.searchParams.get('kfname');
    if (kfname) return kfname;

    const segments = parsed.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1];
    if (last && !/^index\.(m3u8|html?)$/i.test(last) && !/^master\.m3u8$/i.test(last)) {
      return (
        decodeURIComponent(last)
          .replace(/\.(m3u8|mp4|webm|json)$/i, '')
          .replace(/[-_]+/g, ' ')
          .trim() || parsed.hostname
      );
    }
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'Custom Stream';
  }
}

/**
 * Parse M3U playlist text (#EXTM3U / #EXTINF:-1 tvg-logo="..." group-title="...",Name)
 * or multi-line KFilms Pro lists ("Tên tập | URL | LinkAvatar").
 */
export function parseBulkLinks(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { items: [], errors: [] };
  }

  const lines = rawText.split(/\r?\n/).map((line) => line.trim());
  const items = [];
  const errors = [];

  // Detect M3U format
  const isM3u = lines.some((l) => l.startsWith('#EXTINF') || l.startsWith('#EXTM3U'));
  if (isM3u) {
    let pendingMeta = null;
    lines.forEach((line, idx) => {
      if (!line || line.startsWith('#EXTM3U')) return;
      if (line.startsWith('#EXTINF')) {
        const logoMatch = line.match(/tvg-logo="([^"]*)"/i);
        const groupMatch = line.match(/group-title="([^"]*)"/i);
        const commaIdx = line.lastIndexOf(',');
        const title = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : '';
        pendingMeta = {
          title,
          posterUrl: logoMatch ? logoMatch[1].trim() : '',
          group: groupMatch ? groupMatch[1].trim() : '',
        };
        return;
      }
      if (line.startsWith('#')) return;

      const res = parseStreamUrl(line);
      if (res.ok) {
        items.push({
          title: pendingMeta?.title || res.suggestedTitle || extractTitleFromUrl(res.url),
          posterUrl: pendingMeta?.posterUrl || '',
          group: pendingMeta?.group || '',
          ...res,
        });
      } else {
        errors.push({ line: idx + 1, raw: line, error: res.error });
      }
      pendingMeta = null;
    });
    return { items, errors };
  }

  // Line-by-line: "Tên | URL | PosterURL(tuỳ chọn)"
  lines
    .filter((line) => line && !line.startsWith('#'))
    .forEach((line, idx) => {
      const parts = line.split('|').map((p) => p.trim());
      let customTitle = '';
      let urlPart = line;
      let posterUrl = '';

      if (parts.length >= 2) {
        customTitle = parts[0];
        urlPart = parts[1];
        if (parts[2]) posterUrl = parts[2];
      }

      const result = parseStreamUrl(urlPart);
      if (result.ok) {
        items.push({
          title:
            customTitle ||
            result.suggestedTitle ||
            `Tập ${items.length + 1} — ${extractTitleFromUrl(result.url)}`,
          posterUrl,
          ...result,
        });
      } else {
        errors.push({ line: idx + 1, raw: line, error: result.error });
      }
    });

  return { items, errors };
}

/**
 * Normalize episodes array from a remote KFilms JSON payload.
 */
export function normalizeKfilmsEpisodesJson(payload, fallbackPoster = '') {
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.episodes)
      ? payload.episodes
      : Array.isArray(payload?.preloadedEpisodes)
        ? payload.preloadedEpisodes
        : [];

  return rawList
    .map((ep, idx) => {
      const url = ep.path || ep.url || ep.link_m3u8 || ep.link_embed || '';
      if (!url) return null;
      return {
        id: ep.id || `kf-ep-${idx + 1}`,
        title: (ep.title || ep.name || `Tập ${idx + 1}`).replace(/\.m3u8$/i, ''),
        kind: rawList.length > 1 ? `Tập ${idx + 1}` : 'Full HD',
        duration: (ep.format || (M3U_EXT.test(url) ? 'HLS' : 'STREAM')).toUpperCase(),
        streamUrl: url,
        posterUrl: ep.coverPath || ep.posterUrl || fallbackPoster || '',
      };
    })
    .filter(Boolean);
}
