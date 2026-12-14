import React from 'react';
import ArtworkPoster from './ArtworkPoster';
import MovieAvatar from './MovieAvatar';

const TABS = [
  { id: 'extras', label: 'Extras' },
  { id: 'episodes', label: 'Episodes' },
  { id: 'links', label: 'Link đã dán' },
];

export default function MediaRail({
  activeTab,
  onTabChange,
  items,
  onPlayItem,
  onRemoveCustomLink,
  onOpenPasteModal,
  savedCount,
}) {
  const activeHeading =
    activeTab === 'extras'
      ? 'Extras'
      : activeTab === 'episodes'
        ? 'Episodes'
        : 'Link đã dán';

  return (
    <section
      id="media-rail"
      aria-label={activeHeading}
      className="relative z-[2] max-w-[1440px] px-[20px] pt-[6px] pb-[56px] min-[621px]:px-[56px] min-[621px]:pt-[10px] min-[621px]:pb-[80px]"
    >
      {/* Heading row matching reference 20px h2 + subtle rail switcher */}
      <div className="flex flex-wrap items-baseline justify-between gap-[16px] mb-[16px]">
        <h2 className="text-[20px] font-bold tracking-[-0.012em] m-0 text-[var(--text)]">
          {activeHeading}
        </h2>

        <div
          role="tablist"
          aria-label="Content sections"
          className="flex items-center gap-[20px]"
        >
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onTabChange(tab.id)}
                className={`bg-transparent border-0 p-0 text-[12px] font-semibold tracking-[0.11em] uppercase cursor-pointer transition-colors duration-300 ease-cinema ${
                  isSelected
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--text-3)] hover:text-[var(--text-2)]'
                }`}
              >
                {tab.label}
                {tab.id === 'links' && savedCount > 0 ? ` (${savedCount})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty state for custom pasted links */}
      {items.length === 0 ? (
        <div className="rounded-[5px] border border-[var(--hairline)] bg-[var(--surface)] px-[24px] py-[44px] text-center">
          <div className="mx-auto mb-[14px] w-[44px] h-[44px] rounded-full border border-[var(--hairline)] bg-[var(--surface-2)] flex items-center justify-center text-[var(--accent)]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </div>
          <p className="text-[15px] font-semibold text-[var(--text)] m-0 mb-[6px]">
            Chưa có link phim nào được lưu
          </p>
          <p className="text-[13.5px] text-[var(--text-2)] m-0 mb-[20px] max-w-[44ch] mx-auto leading-[1.55]">
            Dán đường dẫn HLS (.m3u8), MP4 trực tiếp, YouTube hoặc link embed từ nguồn phim của anh để xem ngay và lưu lại cho lần sau.
          </p>
          <button
            type="button"
            onClick={onOpenPasteModal}
            className="inline-flex items-center gap-[8px] px-[16px] py-[9px] rounded-[5px] border border-[var(--accent)] bg-[rgba(51,191,174,0.14)] text-[12.5px] font-semibold tracking-[0.1em] uppercase text-[var(--text)] cursor-pointer transition-all duration-300 ease-cinema hover:bg-[rgba(51,191,174,0.24)]"
          >
            Dán link ngay
          </button>
        </div>
      ) : (
        /* 4-column desktop -> 2-column <=1000px -> 1-column <=620px */
        <div className="grid grid-cols-1 min-[621px]:grid-cols-2 min-[1001px]:grid-cols-4 gap-[16px]">
          {items.map((item) => (
            <article key={item.id} className="media-card group relative">
              <button
                type="button"
                onClick={() => onPlayItem(item)}
                className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
              >
                <div className="media-card-shot card-shadow relative aspect-[16/9] rounded-[5px] overflow-hidden bg-[var(--surface-2)] transition-transform duration-[450ms] ease-cinema group-hover:-translate-y-[4px]">
                  {item.posterUrl ? (
                    <MovieAvatar
                      title={item.title}
                      posterUrl={item.posterUrl}
                      compact
                    />
                  ) : (
                    <ArtworkPoster variant={item.artworkVariant || 'card-custom-link'} />
                  )}

                  {/* Subtle center play glyph on hover */}
                  <div className="absolute inset-0 z-[1] flex items-center justify-center bg-[rgba(6,6,8,0.18)] opacity-0 transition-opacity duration-300 ease-cinema group-hover:opacity-100">
                    <span className="w-[38px] h-[38px] rounded-full border border-[rgba(243,242,240,0.85)] bg-[rgba(6,6,8,0.6)] flex items-center justify-center text-[var(--text)]">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M7 4.6 19 12 7 19.4z" />
                      </svg>
                    </span>
                  </div>

                  {/* Duration or format badge */}
                  <span className="absolute right-[8px] bottom-[8px] z-[2] bg-[rgba(6,6,8,0.78)] rounded-[3px] px-[6px] py-[2px] text-[11px] tracking-[0.04em] text-[var(--text)] tabular-nums">
                    {item.duration}
                  </span>
                </div>

                <h3 className="text-[13.5px] font-semibold mt-[11px] mb-[3px] tracking-[-0.005em] text-[var(--text)] transition-colors duration-[350ms] ease-cinema group-hover:text-[var(--accent)] truncate">
                  {item.title}
                </h3>
                <p className="text-[12px] text-[var(--text-3)] tracking-[0.04em] uppercase m-0 truncate">
                  {item.kind}
                </p>
              </button>

              {/* Delete action for user-pasted links */}
              {item.isCustom && onRemoveCustomLink && (
                <button
                  type="button"
                  onClick={() => onRemoveCustomLink(item.id)}
                  aria-label={`Xóa ${item.title}`}
                  title="Xóa link khỏi danh sách"
                  className="absolute top-[8px] right-[8px] z-[3] w-[26px] h-[26px] rounded-[4px] border border-[var(--hairline)] bg-[rgba(6,6,8,0.78)] text-[var(--text-2)] flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 hover:border-[#e06c75] hover:text-[#e06c75]"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
