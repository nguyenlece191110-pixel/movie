import React, { useMemo, useRef, useState } from 'react';
import LumiflixLogo from './LumiflixLogo';
import PosterMarqueeBackdrop from './PosterMarqueeBackdrop';
import InfoModal, { FAQSection } from './InfoModal';
import { MOVIES_CATALOG } from '../data/catalog';
import { validateEmail } from '../utils/authStorage';

export default function LandingGate({ onOpenLogin, onOpenRegister }) {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedTrending, setSelectedTrending] = useState(null);
  const [infoModalType, setInfoModalType] = useState(null);
  const railRef = useRef(null);

  const trendingMovies = useMemo(() => {
    return [...MOVIES_CATALOG]
      .filter((m) => m.posterUrl)
      .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
      .slice(0, 10);
  }, []);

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

          <p className="text-[17px] min-[621px]:text-[20px] font-medium text-white/95 m-0 mb-[24px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
            Phim bộ, phim lẻ, anime. Mọi lúc, mọi nơi.
          </p>

          <p className="text-[14px] min-[621px]:text-[16px] text-white/85 m-0 mb-[18px] max-w-[560px]">
            Sẵn sàng xem chưa? Nhập email để tạo hoặc kích hoạt tài khoản.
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
      <div aria-hidden="true" className="netflix-curve-divider w-full -mt-[28px] z-10" />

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
            className="flex absolute left-[2px] sm:left-[-12px] top-1/2 -translate-y-1/2 z-20 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          {/* Horizontal Top 10 cards */}
          <div
            ref={railRef}
            className="scrollbar-dark flex items-end gap-[22px] sm:gap-[32px] overflow-x-auto pl-[18px] sm:pl-[26px] pr-[16px] pt-[14px] pb-[20px] snap-x snap-mandatory"
          >
            {trendingMovies.map((movie, idx) => {
              const title = movie.category === 'series' ? movie.seriesName : movie.episodeTitle;
              const rank = idx + 1;

              return (
                <button
                  key={movie.id}
                  type="button"
                  onClick={() => setSelectedTrending(movie)}
                  aria-label={`Hạng ${rank}: ${title}`}
                  className="group relative shrink-0 snap-start bg-transparent border-0 p-0 cursor-pointer text-left transition-transform duration-300 ease-cinema hover:scale-[1.06] hover:z-10"
                >
                  <div className="relative w-[150px] sm:w-[176px] aspect-[2/3] rounded-[8px] overflow-hidden bg-[#141414] shadow-[0_14px_34px_rgba(0,0,0,0.8)] border border-white/10 group-hover:border-white/30 transition-colors">
                    <img
                      src={movie.posterUrl}
                      alt={title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                    />
                  </div>

                  {/* Iconic Netflix hollow stroke rank number */}
                  <span
                    aria-hidden="true"
                    className={`netflix-rank-num absolute bottom-[6px] z-10 pointer-events-none ${
                      rank === 10
                        ? 'left-[-34px] sm:left-[-42px] text-[82px] sm:text-[98px] tracking-[-0.08em]'
                        : 'left-[-20px] sm:left-[-26px] text-[92px] sm:text-[108px]'
                    }`}
                  >
                    {rank}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right scroll button */}
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Cuộn sang phải"
            className="flex absolute right-[2px] sm:right-[-12px] top-1/2 -translate-y-1/2 z-20 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </section>

      {/* Netflix-style FAQ Accordion */}
      <FAQSection id="faq" />

      {/* Bottom Repeat Email CTA */}
      <section className="relative z-10 w-full max-w-[680px] mx-auto px-[24px] pb-[64px] text-center">
        <p className="text-[15px] min-[621px]:text-[16px] text-white/85 m-0 mb-[16px]">
          Sẵn sàng xem chưa? Nhập email để tạo hoặc kích hoạt tài khoản.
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

      {/* Subtle Landing Footer */}
      <footer className="w-full border-t border-white/10 px-[24px] min-[621px]:px-[56px] py-[28px] text-[12.5px] text-white/50">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-[12px]">
          <span>LUMIFLIX · Phim bộ, phim lẻ & anime chất lượng cao</span>
          <div className="flex flex-wrap items-center gap-[20px]">
            <button
              type="button"
              onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-transparent border-0 p-0 text-[12.5px] text-white/55 hover:text-white hover:underline cursor-pointer"
            >
              Câu hỏi thường gặp
            </button>
            <button
              type="button"
              onClick={() => setInfoModalType('help')}
              className="bg-transparent border-0 p-0 text-[12.5px] text-white/55 hover:text-white hover:underline cursor-pointer"
            >
              Trung tâm trợ giúp
            </button>
            <button
              type="button"
              onClick={() => setInfoModalType('terms')}
              className="bg-transparent border-0 p-0 text-[12.5px] text-white/55 hover:text-white hover:underline cursor-pointer"
            >
              Điều khoản sử dụng
            </button>
            <button
              type="button"
              onClick={() => setInfoModalType('privacy')}
              className="bg-transparent border-0 p-0 text-[12.5px] text-white/55 hover:text-white hover:underline cursor-pointer"
            >
              Quyền riêng tư
            </button>
          </div>
        </div>
      </footer>

      <InfoModal type={infoModalType} onClose={() => setInfoModalType(null)} />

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
