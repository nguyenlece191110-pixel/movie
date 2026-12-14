import React, { useEffect, useMemo, useState } from 'react';
import LumiflixLogo from './LumiflixLogo';
import PosterMarqueeBackdrop from './PosterMarqueeBackdrop';
import InfoModal from './InfoModal';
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
  const [infoModalType, setInfoModalType] = useState(null);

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

  const inputClass =
    'w-full h-[52px] px-[16px] rounded-[4px] border border-white/28 bg-[rgba(22,22,22,0.82)] text-[15px] text-white placeholder:text-white/50 focus:outline-none focus:border-white focus:bg-[rgba(28,28,28,0.92)] transition-colors';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-black text-white flex flex-col">
      <PosterMarqueeBackdrop />

      {/* Subtle Netflix top header */}
      <header className="relative z-10 flex items-center justify-between px-[24px] min-[621px]:px-[56px] py-[24px]">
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
          className="bg-transparent border border-white/25 hover:border-white/55 px-[14px] py-[6px] rounded-[4px] text-[13px] font-medium text-white/85 hover:text-white cursor-pointer transition-colors"
        >
          Trang chủ
        </button>
      </header>

      {/* Authentic Netflix centered dark translucent auth card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-[16px] pt-[8px] pb-[64px]">
        <div className="w-full max-w-[450px] rounded-[4px] bg-[rgba(0,0,0,0.78)] backdrop-blur-sm px-[28px] py-[36px] sm:px-[60px] sm:py-[48px] shadow-[0_24px_64px_rgba(0,0,0,0.8)]">
          <h1 className="text-[32px] font-bold tracking-[-0.015em] leading-[1.2] text-white m-0 mb-[24px]">
            {isRegister ? 'Đăng ký' : 'Đăng nhập'}
          </h1>

          {/* Saved profiles quick-pick (Sign In only) */}
          {!isRegister && savedProfiles.length > 0 && (
            <div className="mb-[18px]">
              <div className="text-[12px] text-white/55 mb-[8px]">Chọn tài khoản đã lưu</div>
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
                      className={`flex items-center gap-[9px] px-[10px] py-[6px] rounded-[4px] border text-left cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-white bg-white/12 text-white'
                          : 'border-white/18 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="w-[26px] h-[26px] rounded-[3px] bg-[#e50914] flex items-center justify-center text-[12px] font-extrabold text-white shrink-0">
                        {profile.initial}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium leading-tight truncate max-w-[160px]">
                          {profile.name}
                        </span>
                        <span className="block text-[11px] text-white/50 truncate max-w-[160px]">
                          {profile.email}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} method="post" autoComplete="on" className="space-y-[16px]">
            {isRegister && (
              <div>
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
                  placeholder="Tên hiển thị"
                  aria-label="Tên hiển thị"
                  className={inputClass}
                />
              </div>
            )}

            <div>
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
                placeholder="Email"
                aria-label="Địa chỉ email"
                className={inputClass}
              />
            </div>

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
                placeholder={isRegister ? 'Mật khẩu (≥ 8 ký tự, hoa, thường, số)' : 'Mật khẩu'}
                aria-label="Mật khẩu"
                className={`${inputClass} pr-[44px]`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-[12px] top-1/2 -translate-y-1/2 bg-transparent border-0 p-[4px] text-white/55 hover:text-white cursor-pointer"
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

            {isRegister && password.length > 0 && (
              <div className="space-y-[6px] -mt-[4px]">
                <div className="grid grid-cols-4 gap-[4px]">
                  {[1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={`h-[3px] rounded-full transition-colors ${
                        strength.score >= bar
                          ? strength.isValid
                            ? 'bg-[#46d369]'
                            : 'bg-[#e87c03]'
                          : 'bg-white/18'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11.5px] text-white/55">
                  <span>
                    <span className={strength.checks.minLength ? 'text-[#46d369]' : ''}>8+ ký tự</span>
                    {' · '}
                    <span className={strength.checks.hasUpper ? 'text-[#46d369]' : ''}>A-Z</span>
                    {' · '}
                    <span className={strength.checks.hasLower ? 'text-[#46d369]' : ''}>a-z</span>
                    {' · '}
                    <span className={strength.checks.hasNumber ? 'text-[#46d369]' : ''}>0-9</span>
                  </span>
                  <span className={`font-medium ${strength.isValid ? 'text-[#46d369]' : 'text-[#e87c03]'}`}>
                    {strength.label}
                  </span>
                </div>
              </div>
            )}

            {isRegister && (
              <div>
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
                  aria-label="Nhập lại mật khẩu"
                  className={inputClass}
                />
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="px-[14px] py-[10px] rounded-[4px] bg-[#e87c03]/18 border border-[#e87c03]/55 text-[13px] text-[#ffb86b] leading-[1.4]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-[48px] mt-[8px] rounded-[4px] bg-[#e50914] border-0 text-[16px] font-semibold text-white cursor-pointer transition-colors duration-150 hover:bg-[#c11119] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? 'Đang xử lý...'
                : isRegister
                  ? 'Đăng ký'
                  : 'Đăng nhập'}
            </button>

            <div className="flex items-center justify-between pt-[2px]">
              <label className="flex items-center gap-[8px] text-[13.5px] text-white/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-white w-[15px] h-[15px] cursor-pointer"
                />
                Ghi nhớ tôi
              </label>

              {!isRegister && (
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="bg-transparent border-0 p-0 text-[13px] text-white/60 hover:text-white hover:underline cursor-pointer"
                >
                  Cần trợ giúp?
                </button>
              )}
            </div>
          </form>

          <p className="text-[15px] text-white/60 m-0 mt-[32px]">
            {isRegister ? 'Đã có tài khoản? ' : 'Bạn mới tham gia LUMIFLIX? '}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="bg-transparent border-0 p-0 text-white font-semibold cursor-pointer hover:underline"
            >
              {isRegister ? 'Đăng nhập ngay.' : 'Đăng ký ngay.'}
            </button>
          </p>

          <p className="text-[12px] text-white/40 m-0 mt-[14px] leading-[1.5]">
            Tài khoản được bảo vệ bằng mã hóa PBKDF2-HMAC-SHA256 trên thiết bị này.
          </p>
        </div>
      </main>

      {/* Authentic Netflix subtle dark footer */}
      <footer className="relative z-10 w-full bg-[rgba(0,0,0,0.75)] border-t border-white/10 px-[24px] min-[621px]:px-[56px] py-[28px] text-[12.5px] text-white/50">
        <div className="max-w-[980px] mx-auto">
          <div className="mb-[14px]">LUMIFLIX · Trải nghiệm xem phim điện ảnh tại nhà</div>
          <div className="flex flex-wrap gap-x-[28px] gap-y-[8px]">
            <button
              type="button"
              onClick={() => setInfoModalType('faq')}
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
    </div>
  );
}
