import React, { useMemo, useState } from 'react';
import { MOVIES_CATALOG } from '../data/catalog';
import LumiflixLogo from './LumiflixLogo';

export default function LandingGate({ onEnterApp }) {
  const [email, setEmail] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Split real posters into 5 horizontal marquee rows for seamless edge-to-edge coverage
  const posterRows = useMemo(() => {
    const valid = MOVIES_CATALOG.filter((m) => m.posterUrl);
    if (valid.length === 0) return [];
    const perRow = 10;
    const durations = [28, 34, 24, 38, 30];
    return [0, 1, 2, 3, 4].map((rowIdx) => {
      const start = (rowIdx * 7) % valid.length;
      const items = [];
      for (let i = 0; i < perRow; i += 1) {
        items.push(valid[(start + i) % valid.length]);
      }
      return {
        id: rowIdx,
        direction: rowIdx % 2 === 0 ? 'poster-marquee-left' : 'poster-marquee-right',
        duration: durations[rowIdx],
        items,
      };
    });
  }, []);

  const handleGetStarted = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      // Allow quick entry or prompt gently if invalid format
      onEnterApp('Khách');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Vui lòng nhập địa chỉ email hợp lệ (hoặc để trống để vào xem ngay).');
      return;
    }
    setErrorMsg('');
    onEnterApp(trimmed);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const trimmed = loginEmail.trim() || 'Thành viên';
    setShowLoginModal(false);
    onEnterApp(trimmed);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-white flex flex-col">
      {/* Animated Horizontally Scrolling Poster Wall Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-18%] flex flex-col justify-center gap-[12px] -rotate-[5deg] scale-[1.08] opacity-90"
      >
        {posterRows.map((row) => (
          <div key={row.id} className="w-full overflow-hidden">
            <div
              className={row.direction}
              style={{ '--marquee-duration': `${row.duration}s` }}
            >
              {[0, 1].map((dup) => (
                <div
                  key={`${row.id}-track-${dup}`}
                  className="flex shrink-0 gap-[12px] pr-[12px]"
                >
                  {row.items.map((movie, idx) => (
                    <div
                      key={`${row.id}-${dup}-${movie.id}-${idx}`}
                      className="w-[128px] sm:w-[152px] lg:w-[172px] aspect-[2/3] shrink-0 rounded-[6px] overflow-hidden bg-[#141414] border border-white/10 shadow-[0_12px_30px_rgba(0,0,0,0.55)]"
                    >
                      <img
                        src={movie.posterUrl}
                        alt=""
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover brightness-[0.95] contrast-[1.05]"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Balanced dark scrim — keeps moving posters vivid while keeping hero copy sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.46) 55%, rgba(0,0,0,0.66) 100%), linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.12) 28%, rgba(0,0,0,0.18) 72%, rgba(0,0,0,0.82) 100%)',
        }}
      />

      {/* Top Landing Header */}
      <header className="relative z-10 flex items-center justify-between px-[24px] min-[621px]:px-[56px] py-[22px]">
        <LumiflixLogo size="lg" />

        <button
          type="button"
          onClick={() => setShowLoginModal(true)}
          className="px-[18px] py-[7px] rounded-[4px] border-0 bg-[#e50914] text-[14px] font-semibold text-white cursor-pointer transition-colors duration-150 hover:bg-[#c11119]"
        >
          Đăng nhập
        </button>
      </header>

      {/* Centered Hero Copy & Netflix Email CTA */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-[20px] pb-[72px]">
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

      {/* Sign In Modal */}
      {showLoginModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Đăng nhập LUMIFLIX"
          className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-black/75 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowLoginModal(false);
          }}
        >
          <div className="w-full max-w-[420px] rounded-[6px] border border-white/10 bg-[rgba(0,0,0,0.88)] p-[36px] sm:p-[44px] shadow-2xl">
            <div className="flex items-center justify-between mb-[24px]">
              <h2 className="text-[28px] font-bold text-white m-0">Đăng nhập</h2>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                aria-label="Đóng"
                className="w-[32px] h-[32px] rounded-full bg-transparent border-0 text-white/60 cursor-pointer flex items-center justify-center hover:text-white hover:bg-white/10 transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-[18px]">
              <div>
                <label htmlFor="login-email" className="block text-[13px] font-medium text-white/70 mb-[8px]">
                  Email hoặc tên hiển thị
                </label>
                <input
                  id="login-email"
                  type="text"
                  autoFocus
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="linh@lumiflix.vn"
                  className="w-full h-[50px] px-[16px] rounded-[4px] border border-white/25 bg-[#333]/65 text-[15px] text-white placeholder:text-white/45 focus:outline-none focus:border-white transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full h-[48px] rounded-[4px] bg-[#e50914] border-0 text-[15.5px] font-semibold text-white cursor-pointer hover:bg-[#c11119] transition-colors"
              >
                Đăng nhập
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
