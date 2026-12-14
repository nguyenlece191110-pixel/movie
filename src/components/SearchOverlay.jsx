import React, { useEffect, useRef } from 'react';
import MovieAvatar from './MovieAvatar';

export default function SearchOverlay({ isOpen, query, onQueryChange, results, onSelectItem, onClose }) {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm phim và link đã lưu"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[84px] px-[16px] bg-[rgba(6,6,8,0.82)] backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[560px] rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] card-shadow overflow-hidden">
        <div className="flex items-center gap-[12px] px-[18px] py-[14px] border-b border-[var(--hairline-soft)]">
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="text-[var(--text-3)] shrink-0"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M16.4 16.4 21 21" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Tìm tập phim, extras hoặc link đã dán..."
            className="flex-1 bg-transparent border-0 text-[15px] text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-3)] bg-transparent border border-[var(--hairline-soft)] rounded-[3px] px-[6px] py-[3px] cursor-pointer hover:text-[var(--text)]"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-[12px]">
          {results.length === 0 ? (
            <div className="py-[32px] px-[16px] text-center">
              <p className="text-[14px] font-semibold text-[var(--text)] m-0 mb-[4px]">
                Không tìm thấy kết quả cho &ldquo;{query}&rdquo;
              </p>
              <p className="text-[12.5px] text-[var(--text-3)] m-0">
                Thử từ khóa khác hoặc bấm &ldquo;Dán link&rdquo; để phát trực tiếp nguồn phim ngoài.
              </p>
            </div>
          ) : (
            <ul className="list-none m-0 p-0 space-y-[4px]">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectItem(item);
                      onClose();
                    }}
                    className="w-full text-left flex items-center justify-between gap-[12px] px-[10px] py-[8px] rounded-[5px] bg-transparent border border-transparent cursor-pointer transition-colors hover:bg-[var(--surface-2)] hover:border-[var(--hairline-soft)]"
                  >
                    <div className="flex items-center gap-[12px] min-w-0">
                      <div className="w-[34px] h-[48px] rounded-[3px] overflow-hidden border border-[var(--hairline-soft)] shrink-0 bg-[var(--surface-2)]">
                        <MovieAvatar
                          title={item.title}
                          posterUrl={item.posterUrl}
                          posterTheme={item.posterTheme}
                          compact
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[var(--text)] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11.5px] uppercase tracking-[0.06em] text-[var(--text-3)] truncate">
                          {item.kind}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[var(--text-2)] tabular-nums shrink-0">
                      {item.duration}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
