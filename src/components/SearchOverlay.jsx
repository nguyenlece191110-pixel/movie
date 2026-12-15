import React, { useEffect, useRef } from 'react';
import MovieAvatar from './MovieAvatar';

export default function SearchOverlay({
  isOpen,
  query,
  onQueryChange,
  results,
  searchHistory = [],
  onSaveSearchHistory,
  onRemoveSearchHistory,
  onClearSearchHistory,
  onSelectItem,
  onClose,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasQuery = query.trim().length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm phim"
      className="fixed inset-0 z-50 flex flex-col bg-[#0b0b0d]/92 backdrop-blur-lg"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Netflix-style top search bar */}
      <div className="w-full max-w-[1040px] mx-auto px-[20px] min-[621px]:px-[40px] pt-[36px] min-[621px]:pt-[56px] pb-[20px]">
        <div className="flex items-center gap-[14px]">
          <div className="flex-1 flex items-center gap-[14px] h-[52px] px-[20px] rounded-full bg-[#1b1b1e]/95 border border-white/35 focus-within:border-white/65 transition-colors shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white/95 shrink-0"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M16.4 16.4 21 21" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) {
                  onSaveSearchHistory?.(query.trim());
                }
              }}
              placeholder="Tên phim, diễn viên, thể loại"
              aria-label="Tìm kiếm phim, diễn viên hoặc thể loại"
              className="flex-1 min-w-0 bg-transparent border-0 text-[16px] text-white caret-white placeholder:text-white/45 focus:outline-none"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => {
                  onQueryChange('');
                  inputRef.current?.focus();
                }}
                aria-label="Xóa từ khóa"
                className="w-[26px] h-[26px] rounded-full bg-white/10 border-0 text-white/80 cursor-pointer flex items-center justify-center hover:bg-white/20 hover:text-white transition-colors shrink-0"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            title="Đóng (Esc)"
            className="w-[46px] h-[46px] rounded-full bg-transparent border border-white/15 text-white/80 cursor-pointer flex items-center justify-center hover:bg-white/10 hover:text-white hover:border-white/35 transition-colors shrink-0"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Recent search chips when input is empty */}
        {!hasQuery && searchHistory.length > 0 && (
          <div className="mt-[18px]">
            <div className="flex items-center justify-between mb-[10px]">
              <span className="text-[12px] font-semibold tracking-[0.04em] uppercase text-white/50">
                Tìm kiếm gần đây
              </span>
              <button
                type="button"
                onClick={() => onClearSearchHistory?.()}
                className="bg-transparent border-0 p-0 text-[12px] text-white/50 hover:text-white cursor-pointer"
              >
                Xóa tất cả
              </button>
            </div>
            <div className="flex flex-wrap gap-[8px]">
              {searchHistory.map((term) => (
                <span
                  key={term}
                  className="inline-flex items-center gap-[4px] rounded-full bg-white/10 border border-white/15 pl-[12px] pr-[6px] py-[5px] text-[13px] text-white/90"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onQueryChange(term);
                      onSaveSearchHistory?.(term);
                      inputRef.current?.focus();
                    }}
                    className="bg-transparent border-0 p-0 text-white/90 hover:text-white cursor-pointer"
                  >
                    {term}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSearchHistory?.(term)}
                    aria-label={`Xóa "${term}"`}
                    className="bg-transparent border-0 p-[2px] text-white/45 hover:text-white cursor-pointer flex"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Result heading */}
        <div className="flex items-center justify-between mt-[22px]">
          <h2 className="text-[14px] font-semibold tracking-[0.04em] uppercase text-white/60 m-0">
            {hasQuery ? `Kết quả tìm kiếm (${results.length})` : 'Gợi ý nổi bật'}
          </h2>
          {hasQuery && (
            <span className="text-[12.5px] text-white/40 truncate max-w-[40ch]">
              &ldquo;{query}&rdquo;
            </span>
          )}
        </div>
      </div>

      {/* Netflix-style poster results grid */}
      <div
        className="scrollbar-dark flex-1 w-full max-w-[1040px] mx-auto px-[20px] min-[621px]:px-[40px] pb-[48px] overflow-y-auto"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {results.length === 0 ? (
          <div className="py-[64px] px-[16px] text-center">
            <p className="text-[18px] font-semibold text-white m-0 mb-[8px]">
              Không tìm thấy nội dung khớp với &ldquo;{query}&rdquo;
            </p>
            <p className="text-[14px] text-white/50 m-0">
              Hãy thử tìm bằng tên phim, series hoặc thể loại khác.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-[16px] gap-y-[24px]">
            {results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectItem(item);
                  onClose();
                }}
                className="group text-left bg-transparent border-0 p-0 cursor-pointer transition-transform duration-200 ease-cinema hover:-translate-y-[4px]"
              >
                <div className="relative aspect-[2/3] rounded-[6px] overflow-hidden bg-[#141414] border border-white/10 group-hover:border-white/30 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.85)] transition-all duration-200">
                  <MovieAvatar
                    title={item.title}
                    posterUrl={item.posterUrl}
                    posterTheme={item.posterTheme}
                  />
                  {item.duration && (
                    <span className="absolute top-[8px] left-[8px] px-[7px] py-[2px] rounded-[4px] bg-black/75 backdrop-blur-sm border border-white/10 text-[10.5px] font-semibold tracking-[0.04em] uppercase text-white/90">
                      {item.duration}
                    </span>
                  )}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="w-[44px] h-[44px] rounded-full bg-[#e50914] text-white flex items-center justify-center shadow-lg scale-90 group-hover:scale-100 transition-transform duration-200">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M7 4.6 19 12 7 19.4z" />
                      </svg>
                    </span>
                  </div>
                </div>
                <div className="pt-[9px] px-[2px]">
                  <div
                    title={item.title}
                    className="text-[13.5px] font-semibold text-white/92 group-hover:text-white truncate leading-[1.3]"
                  >
                    {item.title}
                  </div>
                  <div className="text-[11.5px] text-white/48 truncate mt-[2px]">
                    {item.kind}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
