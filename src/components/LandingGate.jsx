import React, { useState } from 'react';
import LumiflixLogo from './LumiflixLogo';
import PosterMarqueeBackdrop from './PosterMarqueeBackdrop';
import { validateEmail } from '../utils/authStorage';

export default function LandingGate({ onOpenLogin, onOpenRegister }) {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleGetStarted = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (trimmed && !validateEmail(trimmed)) {
      setErrorMsg('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    setErrorMsg('');
    onOpenRegister(trimmed);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-white flex flex-col">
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
            onClick={onOpenLogin}
            className="px-[18px] py-[7px] rounded-[4px] border-0 bg-[#e50914] text-[14px] font-semibold text-white cursor-pointer transition-colors duration-150 hover:bg-[#c11119]"
          >
            Đăng nhập
          </button>
        </div>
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
    </div>
  );
}
