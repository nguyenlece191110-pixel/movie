import React, { useEffect, useMemo, useState } from 'react';
import LumiflixLogo from './LumiflixLogo';
import PosterMarqueeBackdrop from './PosterMarqueeBackdrop';
import {
  evaluatePasswordStrength,
  getLastEmail,
  getSavedProfiles,
  loginAccount,
  registerAccount,
  saveLastEmail,
  storeBrowserCredential,
} from '../utils/authStorage';

export default function AuthPage({
  initialMode = 'login', // 'login' | 'register'
  initialEmail = '',
  onSuccess,
  onBackToLanding,
}) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => initialEmail || (initialMode === 'login' ? getLastEmail() : ''));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const savedProfiles = useMemo(() => getSavedProfiles(), [mode]);

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
  }, [initialMode]);

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setPassword('');
    setConfirmPassword('');
    if (nextMode === 'login' && !email) {
      const last = getLastEmail();
      if (last) setEmail(last);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      if (mode === 'register') {
        const res = await registerAccount({ name, email, password, confirmPassword });
        if (!res.ok) {
          setErrorMsg(res.error);
          return;
        }
        if (rememberMe) {
          saveLastEmail(res.user.email);
          await storeBrowserCredential({
            email: res.user.email,
            password,
            name: res.user.name,
          });
        }
        onSuccess(res.user, rememberMe);
      } else {
        const res = await loginAccount({ email, password });
        if (!res.ok) {
          setErrorMsg(res.error);
          return;
        }
        if (rememberMe) {
          saveLastEmail(res.user.email);
          await storeBrowserCredential({
            email: res.user.email,
            password,
            name: res.user.name,
          });
        }
        onSuccess(res.user, rememberMe);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isRegister = mode === 'register';

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-white flex flex-col">
      <PosterMarqueeBackdrop />

      {/* Top Auth Header */}
      <header className="relative z-10 flex items-center justify-between px-[24px] min-[621px]:px-[56px] py-[22px]">
        <button
          type="button"
          onClick={onBackToLanding}
          aria-label="Quay lại trang chủ LUMIFLIX"
          className="bg-transparent border-0 p-0 cursor-pointer"
        >
          <LumiflixLogo size="lg" />
        </button>

        <button
          type="button"
          onClick={onBackToLanding}
          className="liquid-glass-btn px-[16px] py-[7px] rounded-full text-[13px] font-semibold text-white cursor-pointer transition-all"
        >
          Quay lại
        </button>
      </header>

      {/* Centered Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-[16px] pb-[48px]">
        <div className="w-full max-w-[440px] rounded-[10px] border border-white/15 bg-[rgba(10,10,14,0.86)] backdrop-blur-xl p-[28px] sm:p-[42px] shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
          {/* Mode Tabs */}
          <div className="liquid-glass-dock grid grid-cols-2 p-[4px] rounded-full mb-[24px]">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-[8px] rounded-full text-[13px] cursor-pointer transition-all duration-200 ${
                !isRegister
                  ? 'liquid-glass-pill-active font-semibold'
                  : 'border border-transparent bg-transparent text-white/70 hover:text-white'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-[8px] rounded-full text-[13px] cursor-pointer transition-all duration-200 ${
                isRegister
                  ? 'liquid-glass-pill-active font-semibold'
                  : 'border border-transparent bg-transparent text-white/70 hover:text-white'
              }`}
            >
              Đăng ký
            </button>
          </div>

          <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-white m-0 mb-[6px]">
            {isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
          </h1>
          <p className="text-[13.5px] text-white/65 m-0 mb-[22px]">
            {isRegister
              ? 'Đăng ký tài khoản để xem trọn bộ phim & lưu Watchlist.'
              : 'Đăng nhập bằng tài khoản LUMIFLIX của bạn để xem phim.'}
          </p>

          <form onSubmit={handleSubmit} method="post" autoComplete="on" className="space-y-[14px]">
            {!isRegister && savedProfiles.length > 0 && (
              <div className="space-y-[6px] pb-[4px]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
                  Tài khoản đã lưu trên thiết bị
                </div>
                <div className="flex flex-wrap gap-[8px]">
                  {savedProfiles.map((profile) => {
                    const isSelected = email.trim().toLowerCase() === profile.email;
                    return (
                      <button
                        key={profile.email}
                        type="button"
                        onClick={() => {
                          setEmail(profile.email);
                          setErrorMsg('');
                        }}
                        className={`flex items-center gap-[8px] px-[10px] py-[6px] rounded-[6px] border text-left cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-white/55 bg-white/12 text-white'
                            : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="w-[24px] h-[24px] rounded-[4px] bg-gradient-to-br from-[#e50914] to-[#b20710] flex items-center justify-center text-[11px] font-extrabold text-white shrink-0">
                          {profile.initial}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12.5px] font-semibold leading-tight truncate max-w-[160px]">
                            {profile.name}
                          </span>
                          <span className="block text-[10.5px] text-white/50 truncate max-w-[160px]">
                            {profile.email}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/70 mb-[6px]"
                >
                  Tên hiển thị
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  autoFocus={isRegister}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="VD: Minh Anh"
                  className="w-full h-[46px] px-[14px] rounded-[6px] border border-white/20 bg-[rgba(24,24,30,0.85)] text-[14.5px] text-white placeholder:text-white/40 focus:outline-none focus:border-white transition-colors"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/70 mb-[6px]"
              >
                Địa chỉ email
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="username"
                autoFocus={!isRegister && !email}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="ban@gmail.com"
                className="w-full h-[46px] px-[14px] rounded-[6px] border border-white/20 bg-[rgba(24,24,30,0.85)] text-[14.5px] text-white placeholder:text-white/40 focus:outline-none focus:border-white transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/70 mb-[6px]"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  autoFocus={!isRegister && Boolean(email)}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder={isRegister ? 'Tối thiểu 8 ký tự (Hoa, thường, số)' : 'Nhập mật khẩu'}
                  className="w-full h-[46px] pl-[14px] pr-[44px] rounded-[6px] border border-white/20 bg-[rgba(24,24,30,0.85)] text-[14.5px] text-white placeholder:text-white/40 focus:outline-none focus:border-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-[10px] top-1/2 -translate-y-1/2 bg-transparent border-0 p-[4px] text-white/60 hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {isRegister && password.length > 0 && (
              <div className="space-y-[6px] pt-[2px]">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="text-white/60">Độ mạnh mật khẩu:</span>
                  <span
                    className={`font-semibold ${
                      strength.isValid ? 'text-[#4ade80]' : 'text-[#fbbf24]'
                    }`}
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-[4px]">
                  {[1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={`h-[4px] rounded-full transition-colors ${
                        strength.score >= bar
                          ? strength.isValid
                            ? 'bg-[#4ade80]'
                            : 'bg-[#fbbf24]'
                          : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-[12px] gap-y-[3px] text-[11px] text-white/60">
                  <span className={strength.checks.minLength ? 'text-[#4ade80]' : ''}>
                    ✓ ≥ 8 ký tự
                  </span>
                  <span className={strength.checks.hasUpper ? 'text-[#4ade80]' : ''}>
                    ✓ Chữ hoa
                  </span>
                  <span className={strength.checks.hasLower ? 'text-[#4ade80]' : ''}>
                    ✓ Chữ thường
                  </span>
                  <span className={strength.checks.hasNumber ? 'text-[#4ade80]' : ''}>
                    ✓ Số
                  </span>
                </div>
              </div>
            )}

            {isRegister && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/70 mb-[6px]"
                >
                  Nhập lại mật khẩu
                </label>
                <input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Nhập lại mật khẩu"
                  className="w-full h-[46px] px-[14px] rounded-[6px] border border-white/20 bg-[rgba(24,24,30,0.85)] text-[14.5px] text-white placeholder:text-white/40 focus:outline-none focus:border-white transition-colors"
                />
              </div>
            )}

            <div className="flex items-center pt-[2px]">
              <label className="flex items-center gap-[8px] text-[13px] text-white/75 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#e50914] w-[15px] h-[15px]"
                />
                Ghi nhớ đăng nhập
              </label>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="px-[12px] py-[9px] rounded-[5px] border border-[#e50914]/45 bg-[#e50914]/15 text-[13px] text-[#ff8a8a]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-[48px] mt-[6px] rounded-[6px] bg-[#e50914] border-0 text-[15.5px] font-bold text-white cursor-pointer transition-colors duration-150 hover:bg-[#c11119] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? 'Đang xác thực...'
                : isRegister
                  ? 'Tạo tài khoản & Xem phim'
                  : 'Đăng nhập'}
            </button>
          </form>

          <p className="text-[13.5px] text-white/65 m-0 mt-[22px] text-center">
            {isRegister ? 'Đã có tài khoản LUMIFLIX? ' : 'Bạn mới tham gia LUMIFLIX? '}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="bg-transparent border-0 p-0 text-white font-semibold cursor-pointer hover:underline"
            >
              {isRegister ? 'Đăng nhập ngay' : 'Đăng ký ngay'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
