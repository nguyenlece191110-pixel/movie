import React, { useMemo, useState } from 'react';
import { MOVIES_CATALOG } from '../data/catalog';

export default function LandingGate({ onEnterApp }) {
  const [email, setEmail] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Pick 24 real posters for the tilted background collage wall
  const collagePosters = useMemo(() => {
    return MOVIES_CATALOG.filter((m) => m.posterUrl).slice(0, 24);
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
    <div className="relative min-h-screen w-full overflow-hidden bg-[#060608] text-[#f3f2f0] flex flex-col">
      {/* Tilted Movie Poster Collage Wall Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-14%] grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-[14px] -rotate-[11deg] scale-110 opacity-85 brightness-95 contrast-105"
      >
        {collagePosters.map((movie) => (
          <div
            key={movie.id}
            className="aspect-[2/3] rounded-[8px] overflow-hidden bg-[#12131a] border border-[rgba(255,255,255,0.12)] shadow-2xl"
          >
            <img
              src={movie.posterUrl}
              alt=""
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Balanced dark vignette scrim — keeps posters clearly visible while text pops */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(6,6,8,0.48) 0%, rgba(6,6,8,0.62) 55%, rgba(6,6,8,0.82) 100%), linear-gradient(180deg, rgba(6,6,8,0.58) 0%, rgba(6,6,8,0.18) 45%, rgba(6,6,8,0.72) 100%)',
        }}
      />

      {/* Top Landing Header */}
      <header className="relative z-10 flex items-center justify-between px-[24px] min-[621px]:px-[56px] py-[24px]">
        <span className="text-[24px] min-[621px]:text-[28px] font-black tracking-[0.06em] uppercase text-[#e50914] select-none">
          LUMIFLIX
        </span>

        <button
          type="button"
          onClick={() => setShowLoginModal(true)}
          className="px-[20px] py-[8px] rounded-full border border-[rgba(229,9,20,0.75)] bg-[rgba(12,12,16,0.55)] text-[13.5px] font-semibold text-[#f3f2f0] cursor-pointer transition-all duration-200 hover:bg-[#e50914] hover:border-[#e50914]"
        >
          Đăng nhập
        </button>
      </header>

      {/* Centered Hero Copy & Email Pill CTA */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-[20px] pb-[64px]">
        <h1 className="text-[34px] min-[621px]:text-[52px] min-[1001px]:text-[60px] font-extrabold tracking-[-0.025em] leading-[1.12] text-[#ffffff] max-w-[18ch] m-0 mb-[18px] drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]">
          Phim hay, xem không giới hạn.
        </h1>

        <p className="text-[16px] min-[621px]:text-[20px] font-medium text-[#f3f2f0] m-0 mb-[14px]">
          Phim bộ, phim lẻ, anime. Mọi lúc, mọi nơi.
        </p>

        <p className="text-[13.5px] min-[621px]:text-[15px] text-[#c7c5c0] m-0 mb-[22px]">
          Sẵn sàng xem? Nhập email để tạo tài khoản.
        </p>

        <form
          onSubmit={handleGetStarted}
          className="w-full max-w-[540px] flex items-center p-[5px] pl-[20px] rounded-full border border-[rgba(243,242,240,0.2)] bg-[rgba(14,15,20,0.78)] backdrop-blur-md shadow-[0_18px_50px_rgba(0,0,0,0.75)] focus-within:border-[rgba(229,9,20,0.8)] transition-colors"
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
            className="flex-1 min-w-0 bg-transparent border-0 text-[15px] text-[#ffffff] placeholder:text-[#9c9a96] focus:outline-none pr-[10px]"
          />
          <button
            type="submit"
            className="px-[24px] min-[621px]:px-[30px] py-[12px] rounded-full bg-[#e50914] border-0 text-[15px] font-bold text-[#ffffff] cursor-pointer shrink-0 transition-all duration-200 hover:bg-[#f40612] active:scale-[0.98]"
          >
            Bắt đầu
          </button>
        </form>

        {errorMsg && (
          <p role="alert" className="text-[13px] text-[#ff6b6b] mt-[10px] m-0">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-[rgba(6,6,8,0.82)] backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowLoginModal(false);
          }}
        >
          <div className="w-full max-w-[400px] rounded-[8px] border border-[rgba(243,242,240,0.14)] bg-[#101014] p-[28px] shadow-2xl">
            <div className="flex items-center justify-between mb-[18px]">
              <h2 className="text-[22px] font-bold text-[#ffffff] m-0">Đăng nhập</h2>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                aria-label="Đóng"
                className="bg-transparent border-0 text-[#b0aeaa] cursor-pointer hover:text-[#ffffff]"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-[14px]">
              <div>
                <label htmlFor="login-email" className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-[#b0aeaa] mb-[6px]">
                  Email hoặc tên hiển thị
                </label>
                <input
                  id="login-email"
                  type="text"
                  autoFocus
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="linh@lumiflix.vn"
                  className="w-full px-[14px] py-[11px] rounded-[5px] border border-[rgba(243,242,240,0.16)] bg-[#191920] text-[14px] text-[#ffffff] placeholder:text-[#7d7b78] focus:outline-none focus:border-[#e50914]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-[12px] rounded-full bg-[#e50914] border-0 text-[15px] font-bold text-[#ffffff] cursor-pointer hover:bg-[#f40612] transition-colors"
              >
                Vào xem phim ngay
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
