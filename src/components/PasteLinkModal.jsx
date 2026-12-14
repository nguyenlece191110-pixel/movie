import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SAMPLE_PASTE_LINKS } from '../data/catalog';
import { extractTitleFromUrl, parseBulkLinks, parseStreamUrl } from '../utils/streamParser';

export default function PasteLinkModal({ isOpen, onClose, onPlayCustom, onAddBulkLinks }) {
  const [mode, setMode] = useState('single'); // 'single' | 'bulk'
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [subtitleUrl, setSubtitleUrl] = useState('');
  const [saveToList, setSaveToList] = useState(true);
  const [bulkText, setBulkText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const liveDetection = useMemo(() => {
    if (!url.trim()) return null;
    return parseStreamUrl(url);
  }, [url]);

  if (!isOpen) return null;

  const handleSingleSubmit = (e) => {
    e.preventDefault();
    const parsed = parseStreamUrl(url);
    if (!parsed.ok) {
      setErrorMsg(parsed.error);
      return;
    }

    const cleanTitle = title.trim() || parsed.suggestedTitle || extractTitleFromUrl(parsed.url);
    onPlayCustom(
      {
        id: `custom-${Date.now()}`,
        title: cleanTitle,
        kind: parsed.label,
        duration: parsed.kind.toUpperCase(),
        streamUrl: parsed.url,
        embedUrl: parsed.embedUrl,
        streamKind: parsed.kind,
        posterUrl: posterUrl.trim() || '',
        subtitleUrl: subtitleUrl.trim() || null,
        artworkVariant: 'card-custom-link',
        isCustom: true,
      },
      saveToList
    );
    setUrl('');
    setTitle('');
    setPosterUrl('');
    setSubtitleUrl('');
    setErrorMsg('');
    onClose();
  };

  const handleBulkSubmit = (e) => {
    e.preventDefault();
    const { items, errors } = parseBulkLinks(bulkText);
    if (items.length === 0) {
      setErrorMsg(
        errors.length > 0
          ? `Không tìm thấy link hợp lệ (${errors.length} dòng lỗi).`
          : 'Vui lòng dán ít nhất 1 đường dẫn phim.'
      );
      return;
    }

    const mapped = items.map((item, idx) => ({
      id: `custom-${Date.now()}-${idx}`,
      title: item.title,
      kind: item.group ? `${item.label} · ${item.group}` : item.label,
      duration: item.kind.toUpperCase(),
      streamUrl: item.url,
      embedUrl: item.embedUrl,
      streamKind: item.kind,
      posterUrl: item.posterUrl || '',
      artworkVariant: 'card-custom-link',
      isCustom: true,
    }));

    onAddBulkLinks(mapped);
    setBulkText('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paste-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-[rgba(6,6,8,0.82)] backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[580px] rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] card-shadow overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-[24px] py-[18px] border-b border-[var(--hairline-soft)]">
          <div>
            <h2
              id="paste-modal-title"
              className="text-[18px] font-bold tracking-[-0.012em] text-[var(--text)] m-0"
            >
              Dán link xem phim
            </h2>
            <p className="text-[12.5px] text-[var(--text-3)] m-0 mt-[3px]">
              Hỗ trợ HLS (.m3u8), MP4, YouTube, kfilms://, JSON tập phim &amp; M3U có Avatar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-[32px] h-[32px] rounded-[4px] border border-transparent bg-transparent text-[var(--text-2)] flex items-center justify-center cursor-pointer transition-colors hover:text-[var(--text)] hover:border-[var(--hairline)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Mode switch */}
        <div className="flex gap-[8px] px-[24px] pt-[16px]">
          <button
            type="button"
            onClick={() => {
              setMode('single');
              setErrorMsg('');
            }}
            className={`px-[12px] py-[7px] rounded-[4px] text-[12px] font-semibold tracking-[0.08em] uppercase cursor-pointer border transition-colors duration-200 ${
              mode === 'single'
                ? 'border-[var(--accent)] bg-[rgba(51,191,174,0.14)] text-[var(--accent)]'
                : 'border-[var(--hairline-soft)] bg-transparent text-[var(--text-2)] hover:text-[var(--text)]'
            }`}
          >
            Dán 1 link
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('bulk');
              setErrorMsg('');
            }}
            className={`px-[12px] py-[7px] rounded-[4px] text-[12px] font-semibold tracking-[0.08em] uppercase cursor-pointer border transition-colors duration-200 ${
              mode === 'bulk'
                ? 'border-[var(--accent)] bg-[rgba(51,191,174,0.14)] text-[var(--accent)]'
                : 'border-[var(--hairline-soft)] bg-transparent text-[var(--text-2)] hover:text-[var(--text)]'
            }`}
          >
            Dán nhiều tập (List)
          </button>
        </div>

        {mode === 'single' ? (
          <form onSubmit={handleSingleSubmit} className="p-[24px] pt-[18px] space-y-[16px]">
            {/* Stream URL input */}
            <div>
              <div className="flex items-center justify-between mb-[6px]">
                <label htmlFor="stream-url-input" className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[var(--text-2)]">
                  Đường dẫn video / stream
                </label>
                {liveDetection && (
                  <span
                    className={`text-[11px] font-semibold px-[7px] py-[2px] rounded-[3px] ${
                      liveDetection.ok
                        ? 'bg-[rgba(51,191,174,0.16)] text-[var(--accent)]'
                        : 'bg-[rgba(224,108,117,0.16)] text-[#e06c75]'
                    }`}
                  >
                    {liveDetection.ok ? liveDetection.label : 'URL không hợp lệ'}
                  </span>
                )}
              </div>
              <input
                ref={inputRef}
                id="stream-url-input"
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="https://.../index.m3u8 hoặc .mp4, YouTube, embed..."
                className="w-full px-[13px] py-[11px] rounded-[5px] border border-[var(--hairline)] bg-[var(--surface-2)] text-[14px] text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Optional title & subtitle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div>
                <label htmlFor="stream-title-input" className="block text-[12px] font-semibold tracking-[0.08em] uppercase text-[var(--text-2)] mb-[6px]">
                  Tên phim / tập (tuỳ chọn)
                </label>
                <input
                  id="stream-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Tập 1 — Vietsub"
                  className="w-full px-[12px] py-[9px] rounded-[5px] border border-[var(--hairline)] bg-[var(--surface-2)] text-[13.5px] text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label htmlFor="stream-sub-input" className="block text-[12px] font-semibold tracking-[0.08em] uppercase text-[var(--text-2)] mb-[6px]">
                  Phụ đề .VTT (tuỳ chọn)
                </label>
                <input
                  id="stream-sub-input"
                  type="text"
                  value={subtitleUrl}
                  onChange={(e) => setSubtitleUrl(e.target.value)}
                  placeholder="https://.../sub-vi.vtt"
                  className="w-full px-[12px] py-[9px] rounded-[5px] border border-[var(--hairline)] bg-[var(--surface-2)] text-[13.5px] text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {/* Optional Movie Avatar / Poster URL */}
            <div>
              <label htmlFor="stream-poster-input" className="block text-[12px] font-semibold tracking-[0.08em] uppercase text-[var(--text-2)] mb-[6px]">
                Link ảnh Avatar / Poster phim (tuỳ chọn)
              </label>
              <input
                id="stream-poster-input"
                type="url"
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
                placeholder="https://.../poster.jpg (để trống sẽ tự tạo poster)"
                className="w-full px-[12px] py-[9px] rounded-[5px] border border-[var(--hairline)] bg-[var(--surface-2)] text-[13.5px] text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            {/* Quick sample links */}
            <div>
              <span className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-3)] mb-[8px]">
                Dùng thử nhanh bằng link mẫu:
              </span>
              <div className="flex flex-wrap gap-[8px]">
                {SAMPLE_PASTE_LINKS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setUrl(sample.url);
                      setTitle(sample.title);
                      if (sample.posterUrl) setPosterUrl(sample.posterUrl);
                      setErrorMsg('');
                    }}
                    className="px-[10px] py-[5px] rounded-[4px] border border-[var(--hairline-soft)] bg-[var(--surface-2)] text-[12px] text-[var(--text-2)] cursor-pointer transition-colors hover:border-[rgba(51,191,174,0.5)] hover:text-[var(--accent)]"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Save checkbox */}
            <label className="flex items-center gap-[9px] text-[13px] text-[var(--text-2)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={saveToList}
                onChange={(e) => setSaveToList(e.target.checked)}
                className="accent-[var(--accent)] w-[15px] h-[15px]"
              />
              Lưu vào mục &ldquo;Link đã dán&rdquo; trên máy này
            </label>

            {errorMsg && (
              <p role="alert" className="text-[13px] text-[#e06c75] m-0">
                {errorMsg}
              </p>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-[10px] pt-[6px]">
              <button
                type="button"
                onClick={onClose}
                className="px-[15px] py-[9px] rounded-[5px] border border-[var(--hairline)] bg-transparent text-[13px] font-semibold text-[var(--text-2)] cursor-pointer hover:text-[var(--text)]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-[18px] py-[9px] rounded-[5px] border border-[var(--accent)] bg-[var(--accent)] text-[#060608] text-[13px] font-bold tracking-[0.04em] cursor-pointer transition-opacity hover:opacity-90"
              >
                Phát ngay
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleBulkSubmit} className="p-[24px] pt-[18px] space-y-[14px]">
            <div>
              <label htmlFor="bulk-links-input" className="block text-[12px] font-semibold tracking-[0.08em] uppercase text-[var(--text-2)] mb-[6px]">
                Dán list &ldquo;Tên tập | URL | Link Avatar&rdquo; hoặc danh sách #EXTM3U
              </label>
              <textarea
                id="bulk-links-input"
                rows={5}
                value={bulkText}
                onChange={(e) => {
                  setBulkText(e.target.value);
                  setErrorMsg('');
                }}
                placeholder={`Tập 1 | https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8 | https://image.tmdb.org/t/p/w780/yEB6bMYgNu6qEQWoBvlkg6Ea5P.jpg\n# hoặc dán nguyên playlist #EXTM3U có tvg-logo`}
                className="w-full px-[13px] py-[11px] rounded-[5px] border border-[var(--hairline)] bg-[var(--surface-2)] text-[13px] font-mono text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none focus:border-[var(--accent)] resize-y"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-[13px] text-[#e06c75] m-0">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-[10px]">
              <button
                type="button"
                onClick={onClose}
                className="px-[15px] py-[9px] rounded-[5px] border border-[var(--hairline)] bg-transparent text-[13px] font-semibold text-[var(--text-2)] cursor-pointer hover:text-[var(--text)]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-[18px] py-[9px] rounded-[5px] border border-[var(--accent)] bg-[var(--accent)] text-[#060608] text-[13px] font-bold tracking-[0.04em] cursor-pointer transition-opacity hover:opacity-90"
              >
                Nhập danh sách &amp; phát tập 1
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
