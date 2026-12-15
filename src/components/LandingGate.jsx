import React, { useMemo, useRef, useState } from 'react';
import LumiflixLogo from './LumiflixLogo';
import PosterMarqueeBackdrop from './PosterMarqueeBackdrop';
import { FAQSection } from './InfoModal';
import NetflixFooter from './NetflixFooter';
import { MOVIES_CATALOG, pickUniqueTopMovies } from '../data/catalog';
import { validateEmail } from '../utils/authStorage';

export default function LandingGate({ onOpenLogin, onOpenRegister }) {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedTrending, setSelectedTrending] = useState(null);
  const railRef = useRef(null);

  const trendingMovies = useMemo(() => pickUniqueTopMovies(MOVIES_CATALOG, 10), []);

  const handleGetStarted = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (trimmed && !validateEmail(trimmed)) {
      setErrorMsg('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    setErrorMsg('');
    onOpenLogin(trimmed);
  };

  const scrollRail = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: dir * Math.max(320, railRef.current.clientWidth * 0.72),
      behavior: 'smooth',
    });
  };

  return (
    <div className="min-h-screen w-full bg-black text-white flex flex-col overflow-x-hidden">
      {/* Hero Section with scoped animated poster marquee */}
      <section className="relative min-h-[min(86vh,780px)] w-full overflow-hidden flex flex-col">
        <PosterMarqueeBackdrop />
        {/* Alternating Red/Blue PD Side Lights */}
        <div
          aria-hidden="true"
          className="pd-light-left pointer-events-none fixed inset-y-0 left-0 w-[120px] min-[621px]:w-[220px] z-[5]"
        />
        <div
          aria-hidden="true"
          className="pd-light-right pointer-events-none fixed inset-y-0 right-0 w-[120px] min-[621px]:w-[220px] z-[5]"
        />

        {/* Top Landing Header */}
        <header className="relative z-10 flex items-center justify-between px-[24px] min-[621px]:px-[56px] py-[22px]">
          <LumiflixLogo size="lg" />

          <div className="flex items-center gap-[10px]">
            <button
              type="button"
              onClick={() => onOpenRegister(email.trim())}
              className="liquid-glass-btn px-[16px] py-[7px] rounded-[4px] text-[14px] font-semibold text-white cursor-pointer transition-all duration-150"
            >
              Đăng ký
            </button>
            <button
              type="button"
              onClick={() => onOpenLogin(email.trim())}
              className="px-[18px] py-[7px] rounded-[4px] border-0 bg-[#e50914] text-[14px] font-semibold text-white cursor-pointer transition-colors duration-150 hover:bg-[#c11119]"
            >
              Đăng nhập
            </button>
          </div>
        </header>

        {/* Centered Hero Copy & Netflix Email CTA */}
        <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-[20px] pb-[64px]">
          <h1 className="text-[32px] min-[621px]:text-[48px] min-[1001px]:text-[56px] font-black tracking-[-0.02em] leading-[1.15] text-white max-w-[18ch] m-0 mb-[16px] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
            Phim hay, xem không giới hạn.
          </h1>

          <p className="text-[18px] min-[621px]:text-[22px] font-bold text-white m-0 mb-[22px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
            Giá từ 79.000 ₫. Hủy bất kỳ lúc nào.
          </p>

          <p className="text-[14.5px] min-[621px]:text-[16px] text-white/90 m-0 mb-[18px] max-w-[620px] leading-[1.45]">
            Bạn đã sẵn sàng xem chưa? Nhập email để tạo hoặc kích hoạt lại tư cách thành viên của bạn.
          </p>

          <form
            onSubmit={handleGetStarted}
            className="w-full max-w-[580px] flex flex-col sm:flex-row items-stretch sm:items-center gap-[10px]"
          >
            <input
              type="text"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrorMsg('');
              }}
              placeholder="Địa chỉ email"
              aria-label="Địa chỉ email"
              className="flex-1 min-w-0 h-[54px] px-[18px] rounded-[4px] border border-white/35 bg-[rgba(22,22,22,0.78)] backdrop-blur-sm text-[15.5px] text-white placeholder:text-white/60 focus:outline-none focus:border-white transition-colors"
            />
            <button
              type="submit"
              className="h-[54px] px-[26px] rounded-[4px] bg-[#e50914] border-0 text-[18px] font-semibold text-white cursor-pointer shrink-0 inline-flex items-center justify-center gap-[8px] transition-colors duration-150 hover:bg-[#c11119] active:scale-[0.99]"
            >
              <span>Bắt đầu</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </form>

          {errorMsg && (
            <p role="alert" className="text-[13px] text-[#ff6b6b] mt-[12px] m-0">
              {errorMsg}
            </p>
          )}
        </main>
      </section>

      {/* Iconic Netflix curved red/pink glow divider */}
      <div aria-hidden="true" className="netflix-curve-divider w-full -mt-[56px] z-10" />

      {/* Netflix "Hiện đang thịnh hành" Top 10 Section */}
      <section
        aria-label="Hiện đang thịnh hành"
        className="relative z-10 w-full max-w-[1280px] mx-auto px-[24px] min-[621px]:px-[56px] pt-[12px] pb-[64px]"
      >
        <div className="flex items-center justify-between gap-[16px] mb-[18px]">
          <h2 className="text-[22px] min-[621px]:text-[26px] font-bold tracking-[-0.015em] text-white m-0">
            Hiện đang thịnh hành
          </h2>
          <span className="text-[12px] font-semibold tracking-[0.06em] uppercase text-white/45">
            Top 10 trên LUMIFLIX
          </span>
        </div>

        <div className="relative group/rail">
          {/* Left scroll button */}
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Cuộn sang trái"
            className="flex absolute left-[2px] sm:left-[-32px] top-1/2 -translate-y-1/2 z-30 w-[26px] h-[52px] rounded-full border border-white/15 bg-black/75 hover:bg-black/95 hover:border-white/40 backdrop-blur-md text-white/85 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl opacity-0 group-hover/rail:opacity-100 focus:opacity-100"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          {/* Horizontal Top 10 cards with tall thin-outlined SVG numerals tucked behind left edge */}
          <div
            ref={railRef}
            className="scrollbar-dark flex items-center gap-[10px] sm:gap-[16px] overflow-x-auto pl-0 pr-[16px] pt-[6px] pb-[10px] snap-x snap-mandatory"
          >
            {trendingMovies.map((movie, idx) => {
              const title = movie.category === 'series' ? movie.seriesName : movie.episodeTitle;
              const rank = idx + 1;
              const showNewTag = Number(movie.year) >= 2025;
              const isDouble = rank >= 10;
              const svgViewBox = isDouble ? '0 0 184 200' : rank === 1 ? '0 0 86 200' : '0 0 124 200';
              const svgWidthClass = isDouble ? 'w-[144px] sm:w-[166px]' : rank === 1 ? 'w-[68px] sm:w-[78px]' : 'w-[98px] sm:w-[114px]';

              return (
                <button
                  key={movie.id}
                  type="button"
                  onClick={() => setSelectedTrending(movie)}
                  aria-label={`Hạng ${rank}: ${title}`}
                  className="group relative shrink-0 snap-start bg-transparent border-0 p-0 cursor-pointer flex items-stretch transition-transform duration-200 ease-cinema hover:scale-[1.03] hover:z-20"
                >
                  <svg
                    aria-hidden="true"
                    viewBox={svgViewBox}
                    preserveAspectRatio="xMaxYMid meet"
                    className={`select-none pointer-events-none h-[172px] sm:h-[198px] ${svgWidthClass} shrink-0 mr-[-18px] sm:mr-[-22px] z-0 overflow-visible`}
                  >
                    <text
                      x={isDouble ? '181' : rank === 1 ? '83' : '121'}
                      y="196"
                      textAnchor="end"
                      fill="#000000"
                      stroke="rgba(145, 145, 152, 0.65)"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                      paintOrder="stroke"
                      fontFamily='"Helvetica Neue", Arial, sans-serif'
                      fontWeight="700"
                      fontSize={isDouble ? '254' : '270'}
                      letterSpacing={isDouble ? '-16' : '-6'}
                    >
                      {rank}
                    </text>
                  </svg>

                  <div className="relative z-10 w-[115px] sm:w-[132px] h-[172px] sm:h-[198px] rounded-[8px] overflow-hidden bg-[#141414] shadow-[0_14px_32px_rgba(0,0,0,0.85)] border border-white/10 group-hover:border-white/40 transition-colors">
                    <img
                      src={movie.posterUrl}
                      alt={title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    {showNewTag && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap px-[8px] py-[2px] rounded-t-[3px] bg-[#e50914] text-white text-[9.5px] font-bold tracking-[0.01em] shadow">
                        Mới thêm
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right scroll button */}
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Cuộn sang phải"
            className="flex absolute right-[2px] sm:right-[-32px] top-1/2 -translate-y-1/2 z-30 w-[26px] h-[52px] rounded-full border border-white/15 bg-black/75 hover:bg-black/95 hover:border-white/40 backdrop-blur-md text-white/85 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl opacity-0 group-hover/rail:opacity-100 focus:opacity-100"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </section>

      {/* Netflix "Thêm lý do để tham gia" 4-card section */}
      <section
        aria-label="Thêm lý do để tham gia"
        className="relative z-10 w-full max-w-[1280px] mx-auto px-[24px] min-[621px]:px-[56px] pb-[64px]"
      >
        <h2 className="text-[22px] min-[621px]:text-[26px] font-bold tracking-[-0.015em] text-white m-0 mb-[18px]">
          Thêm lý do để tham gia
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[16px]">
          {[
            {
              title: 'Thưởng thức trên TV của bạn',
              desc: 'Xem trên TV thông minh, Playstation, Xbox, Chromecast, Apple TV, đầu phát Blu-ray và nhiều thiết bị khác.',
              icon: (
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="nf-tv-screen" x1="10" y1="14" x2="54" y2="44" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#1e1b4b" />
                      <stop offset="48%" stopColor="#a21caf" />
                      <stop offset="100%" stopColor="#e50914" />
                    </linearGradient>
                    <linearGradient id="nf-tv-frame" x1="6" y1="12" x2="58" y2="46" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#c084fc" />
                      <stop offset="100%" stopColor="#f43f5e" />
                    </linearGradient>
                  </defs>
                  <rect x="8" y="14" width="48" height="30" rx="4" fill="url(#nf-tv-screen)" stroke="url(#nf-tv-frame)" strokeWidth="2.4" />
                  <path d="M24 44h16l4 6H20l4-6z" fill="url(#nf-tv-frame)" opacity="0.85" />
                  <rect x="20" y="50" width="24" height="3" rx="1.5" fill="#f472b6" opacity="0.8" />
                </svg>
              ),
            },
            {
              title: 'Tải xuống nội dung để xem ngoại tuyến',
              desc: 'Lưu lại những nội dung yêu thích một cách dễ dàng và luôn có thứ để xem.',
              icon: (
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="nf-dl-bg" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#f9a8d4" />
                      <stop offset="45%" stopColor="#e879f9" />
                      <stop offset="100%" stopColor="#9333ea" />
                    </linearGradient>
                  </defs>
                  <circle cx="32" cy="32" r="22" fill="url(#nf-dl-bg)" />
                  <circle cx="32" cy="32" r="22" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
                  <path d="M32 20v18m0 0-8-8m8 8 8-8" stroke="#3b0764" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M21 44h22" stroke="#3b0764" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
                </svg>
              ),
            },
            {
              title: 'Xem ở mọi nơi',
              desc: 'Phát trực tuyến không giới hạn phim và series trên điện thoại, máy tính bảng, máy tính xách tay và TV.',
              icon: (
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="nf-scope" x1="14" y1="50" x2="50" y2="14" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#e50914" />
                      <stop offset="55%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#f5d0fe" />
                    </linearGradient>
                  </defs>
                  <path d="M16 42l22-22 10 10-22 22a4 4 0 0 1-5.6 0l-4.4-4.4a4 4 0 0 1 0-5.6z" fill="url(#nf-scope)" />
                  <ellipse cx="43" cy="25" rx="7.5" ry="5" transform="rotate(45 43 25)" fill="#fdf4ff" stroke="#c026d3" strokeWidth="2" />
                  <path d="M19 19l1.2 2.8L23 23l-2.8 1.2L19 27l-1.2-2.8L15 23l2.8-1.2L19 19z" fill="#fb7185" />
                  <circle cx="48" cy="46" r="2.2" fill="#e11d48" />
                  <circle cx="14" cy="28" r="1.4" fill="#f9a8d4" />
                </svg>
              ),
            },
            {
              title: 'Tạo hồ sơ cho trẻ em',
              desc: 'Đưa các em vào những cuộc phiêu lưu với nhân vật được yêu thích trong một không gian riêng. Tính năng này đi kèm miễn phí với tư cách thành viên của bạn.',
              icon: (
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="nf-kid-1" x1="10" y1="14" x2="36" y2="42" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#fbcfe8" />
                      <stop offset="100%" stopColor="#f472b6" />
                    </linearGradient>
                    <linearGradient id="nf-kid-2" x1="26" y1="26" x2="54" y2="54" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#f43f5e" />
                      <stop offset="100%" stopColor="#9333ea" />
                    </linearGradient>
                  </defs>
                  <rect x="10" y="16" width="28" height="28" rx="6" fill="url(#nf-kid-1)" />
                  <circle cx="19" cy="27" r="2" fill="#831843" />
                  <circle cx="29" cy="27" r="2" fill="#831843" />
                  <path d="M19 33c2.5 3 7.5 3 10 0" stroke="#831843" strokeWidth="2.2" strokeLinecap="round" />
                  <rect x="26" y="26" width="28" height="28" rx="6" fill="url(#nf-kid-2)" stroke="#1a1228" strokeWidth="2" />
                  <circle cx="35" cy="38" r="2" fill="#fff1f2" />
                  <circle cx="45" cy="38" r="2" fill="#fff1f2" />
                  <path d="M35 44c2.8 3.2 7.2 3.2 10 0" stroke="#fff1f2" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              ),
            },
          ].map((card) => (
            <div
              key={card.title}
              style={{
                background: 'linear-gradient(149deg, #192247 0%, #210e17 96.86%)',
              }}
              className="rounded-[16px] p-[24px] pb-[20px] min-h-[256px] flex flex-col justify-between gap-[16px] border border-white/6 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
            >
              <div>
                <h3 className="text-[20px] min-[621px]:text-[22px] font-bold leading-[1.25] tracking-[-0.01em] text-white m-0 mb-[12px]">
                  {card.title}
                </h3>
                <p className="text-[14.5px] leading-[1.45] text-white/70 m-0">
                  {card.desc}
                </p>
              </div>
              <div className="flex justify-end items-end">
                {card.icon}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Netflix-style FAQ Accordion */}
      <FAQSection id="faq" />

      {/* Bottom Repeat Email CTA */}
      <section className="relative z-10 w-full max-w-[680px] mx-auto px-[24px] pb-[64px] text-center">
        <p className="text-[15px] min-[621px]:text-[16px] text-white/90 m-0 mb-[16px]">
          Bạn đã sẵn sàng xem chưa? Nhập email để tạo hoặc kích hoạt lại tư cách thành viên của bạn.
        </p>
        <form
          onSubmit={handleGetStarted}
          className="w-full max-w-[580px] mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-[10px]"
        >
          <input
            type="text"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrorMsg('');
            }}
            placeholder="Địa chỉ email"
            aria-label="Địa chỉ email"
            className="flex-1 min-w-0 h-[54px] px-[18px] rounded-[4px] border border-white/35 bg-[rgba(22,22,22,0.82)] text-[15.5px] text-white placeholder:text-white/55 focus:outline-none focus:border-white transition-colors"
          />
          <button
            type="submit"
            className="h-[54px] px-[26px] rounded-[4px] bg-[#e50914] border-0 text-[18px] font-semibold text-white cursor-pointer shrink-0 inline-flex items-center justify-center gap-[8px] transition-colors duration-150 hover:bg-[#c11119] active:scale-[0.99]"
          >
            <span>Bắt đầu</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </form>
      </section>

      <NetflixFooter className="bg-black border-t border-white/10" />

      {/* Netflix-style Trending Movie Preview Modal */}
      {selectedTrending && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedTrending.seriesName || selectedTrending.episodeTitle}
          className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-black/78 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedTrending(null);
          }}
        >
          <div className="relative w-full max-w-[660px] rounded-[8px] overflow-hidden border border-white/15 bg-[#161616] shadow-[0_28px_80px_rgba(0,0,0,0.9)]">
            <div className="relative aspect-[16/9] w-full bg-black overflow-hidden">
              <img
                src={selectedTrending.backdropUrl || selectedTrending.posterUrl}
                alt={selectedTrending.seriesName || selectedTrending.episodeTitle}
                className="w-full h-full object-cover object-[50%_28%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#161616] via-[#161616]/25 to-transparent"
              />
              <button
                type="button"
                onClick={() => setSelectedTrending(null)}
                aria-label="Đóng"
                className="absolute top-[14px] right-[14px] w-[36px] h-[36px] rounded-full bg-black/65 border border-white/20 text-white flex items-center justify-center cursor-pointer hover:bg-black/90 transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
              <h3 className="absolute left-[24px] right-[24px] bottom-[12px] text-[26px] sm:text-[32px] font-black text-white m-0 drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
                {selectedTrending.category === 'series'
                  ? selectedTrending.seriesName
                  : selectedTrending.episodeTitle}
              </h3>
            </div>

            <div className="px-[24px] pb-[28px] pt-[8px]">
              <div className="flex flex-wrap items-center gap-[8px] mb-[14px]">
                <span className="px-[8px] py-[2px] rounded-[3px] bg-white/15 text-[12px] font-medium text-white/90 tabular-nums">
                  {selectedTrending.year}
                </span>
                <span className="px-[8px] py-[2px] rounded-[3px] bg-white/15 text-[12px] font-medium text-white/90">
                  {selectedTrending.badge}
                </span>
                <span className="px-[8px] py-[2px] rounded-[3px] bg-white/15 text-[12px] font-medium text-white/90">
                  {selectedTrending.genreLabel}
                </span>
                <span className="px-[8px] py-[2px] rounded-[3px] bg-white/15 text-[12px] font-semibold text-white inline-flex items-center gap-[4px] tabular-nums">
                  <span className="text-[#f5c518]" aria-hidden="true">★</span>
                  {selectedTrending.rating}
                </span>
              </div>

              <p className="text-[14.5px] leading-[1.6] text-white/80 m-0 mb-[22px]">
                {selectedTrending.synopsis}
              </p>

              <button
                type="button"
                onClick={() => {
                  setSelectedTrending(null);
                  onOpenLogin(email.trim());
                }}
                className="px-[24px] h-[46px] rounded-[4px] bg-[#e50914] border-0 text-[16px] font-semibold text-white cursor-pointer inline-flex items-center gap-[8px] hover:bg-[#c11119] transition-colors"
              >
                <span>Bắt đầu xem</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
