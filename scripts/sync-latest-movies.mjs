import fs from 'node:fs';
import crypto from 'node:crypto';

const CATALOG_PATH = new URL('../src/data/kfilmsCatalog.json', import.meta.url);
const PROXY_PREFIX = 'https://proxyvn.downcode.org/m3u8-proxy?url=';

function toProxyUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  if (rawUrl.startsWith(PROXY_PREFIX)) return rawUrl;
  return PROXY_PREFIX + encodeURIComponent(rawUrl);
}

function toImgUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://phimimg.com/${url.replace(/^\/+/, '')}`;
}

function stripHtml(text = '') {
  return String(text).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function mapGenre(categories = [], type = '') {
  const names = categories.map((c) => (c.slug || c.name || '').toLowerCase()).join(' ');
  if (type === 'hoathinh' || names.includes('hoat-hinh') || names.includes('anime')) {
    return { genre: 'animation', genreLabel: 'Hoạt hình' };
  }
  if (names.includes('vien-tuong') || names.includes('khoa-hoc')) {
    return { genre: 'sci-fi', genreLabel: 'Viễn tưởng' };
  }
  if (names.includes('hinh-su') || names.includes('tam-ly') || names.includes('bi-an') || names.includes('kinh-di')) {
    return { genre: 'thriller', genreLabel: 'Tâm lý · Trinh thám' };
  }
  if (names.includes('hanh-dong') || names.includes('phieu-luu') || names.includes('vo-thuat')) {
    return { genre: 'action', genreLabel: 'Hành động' };
  }
  return { genre: 'drama', genreLabel: 'Chính kịch' };
}

function makeHash(input) {
  return crypto.createHash('sha1').update(String(input)).digest('hex');
}

async function fetchJson(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'LUMIFLIX-DailySync/1.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function buildMovieEntry(slug) {
  try {
    const data = await fetchJson(`https://phimapi.com/phim/${slug}`);
    const m = data?.movie;
    const servers = data?.episodes || [];
    if (!m || !m.name) return null;
    const firstServer = servers.find((s) => Array.isArray(s.server_data) && s.server_data.length > 0);
    if (!firstServer) return null;
    const posterUrl = toImgUrl(m.poster_url || m.thumb_url);
    const backdropUrl = toImgUrl(m.thumb_url || m.poster_url);
    if (!posterUrl || !backdropUrl) return null;

    const rawEps = firstServer.server_data.filter((ep) => ep.link_m3u8).slice(0, 30);
    if (rawEps.length === 0) return null;
    const isSeries = m.type === 'series' || m.type === 'hoathinh' || rawEps.length > 1;
    const category = isSeries ? 'series' : 'films';

    const episodes = rawEps.map((ep, idx) => {
      const epRawName = String(ep.name || '').trim();
      const title =
        !isSeries && (/^(full|tập full|hd|fhd|sd|cam)$/i.test(epRawName) || !epRawName)
          ? m.name
          : epRawName.startsWith('Tập')
            ? epRawName
            : `Tập ${epRawName || idx + 1}`;
      return {
        id: makeHash(`${slug}-${ep.slug || idx}`),
        title,
        kind: epRawName || `Tập ${idx + 1}`,
        duration: 'M3U8',
        streamUrl: toProxyUrl(ep.link_m3u8),
        posterUrl,
      };
    });

    const { genre, genreLabel } = mapGenre(m.category || [], m.type);
    const year = String(m.year || '2026');
    const yearNum = Number(year) || 0;
    const isVietnam = (m.country || []).some((c) => c.slug === 'viet-nam');
    // Respect catalog freshness rules
    if (isVietnam && yearNum < 2025) return null;
    if (genre === 'thriller' && yearNum < 2024) return null;
    const badge = isSeries ? `${m.episode_current || `${episodes.length} Tập`}` : m.quality || 'HD';

    return {
      id: `kf-${makeHash(slug).slice(0, 12)}`,
      category,
      genre,
      genreLabel,
      ...(isVietnam ? { country: 'vietnam' } : {}),
      seriesName: m.name,
      episodeTitle: category === 'films' ? m.name : episodes[0].title,
      tagline: `${year} · ${genreLabel}${isVietnam ? ' · Việt Nam' : ''}`,
      rating: m.tmdb?.vote_average ? Number(m.tmdb.vote_average).toFixed(1) : '8.2',
      year,
      badge,
      meta: [badge, '16+', year, m.quality || 'HD', '5.1'],
      synopsis: stripHtml(m.content) || `${m.name} (${year}) — Cập nhật mới nhất trên LUMIFLIX.`,
      cast: Array.isArray(m.actor) ? m.actor.filter(Boolean).slice(0, 5) : [],
      posterUrl,
      backdropUrl,
      streamUrl: episodes[0].streamUrl,
      episodes,
    };
  } catch {
    return null;
  }
}

async function main() {
  const existing = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const byName = new Map(existing.map((x, idx) => [(x.seriesName || '').toLowerCase().trim(), idx]));

  const [animeP1, latestP1] = await Promise.all([
    fetchJson('https://phimapi.com/v1/api/danh-sach/hoat-hinh?page=1&limit=24').catch(() => null),
    fetchJson('https://phimapi.com/danh-sach/phim-moi-cap-nhat-v3?page=1').catch(() => null),
  ]);

  const slugs = [
    ...(animeP1?.data?.items || []).map((x) => x.slug),
    ...(latestP1?.items || []).map((x) => x.slug),
  ].filter(Boolean);

  const uniqueSlugs = [...new Set(slugs)].slice(0, 30);
  let addedCount = 0;
  let updatedCount = 0;
  const newlyAdded = [];

  for (let i = 0; i < uniqueSlugs.length; i += 5) {
    const batch = uniqueSlugs.slice(i, i + 5);
    const entries = await Promise.all(batch.map((s) => buildMovieEntry(s)));
    for (const entry of entries) {
      if (!entry) continue;
      const key = entry.seriesName.toLowerCase().trim();
      if (byName.has(key)) {
        const idx = byName.get(key);
        if (entry.episodes.length > (existing[idx].episodes?.length || 0)) {
          existing[idx] = { ...existing[idx], episodes: entry.episodes, badge: entry.badge, streamUrl: entry.streamUrl };
          updatedCount++;
        }
      } else {
        byName.set(key, -1);
        newlyAdded.push(entry);
        addedCount++;
      }
    }
  }

  if (addedCount === 0 && updatedCount === 0) {
    console.log('Catalog already up to date.');
    return;
  }

  const finalCatalog = [...existing, ...newlyAdded];
  fs.writeFileSync(CATALOG_PATH, JSON.stringify(finalCatalog, null, 2), 'utf8');
  console.log(`Synced daily catalog: +${addedCount} new movies, ${updatedCount} series episodes updated.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
