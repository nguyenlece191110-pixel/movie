import React, { useEffect, useState } from 'react';
import {
  activateLicenseKey,
  changeUserPassword,
  updateUserProfile,
} from '../utils/authStorage';

const NAV_GROUPS = [
  {
    group: 'Tài khoản',
    items: [
      { id: 'profile', label: 'Hồ sơ' },
      { id: 'experience', label: 'Trải nghiệm' },
    ],
  },
  {
    group: 'Gói & Kích hoạt',
    items: [
      { id: 'billing', label: 'Gói & Thanh toán' },
      { id: 'key', label: 'Mã kích hoạt (Key)', badge: 'New' },
      { id: 'security', label: 'Bảo mật' },
    ],
  },
];

const SAMPLE_KEYS = ['LUMI-PRO-2026', 'LUMI-VIP-8888', 'LUMI-STUDIO-2026'];

export default function AccountSettingsModal({
  isOpen,
  onClose,
  userProfile,
  onUpdateUser,
  onSignOut,
  autoPlayTrailer,
  onToggleAutoPlayTrailer,
  watchlistCount,
}) {
  const [activeTab, setActiveTab] = useState('billing');
  const [displayName, setDisplayName] = useState(userProfile?.name || '');
  const [licenseInput, setLicenseInput] = useState(userProfile?.licenseKey || '');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDisplayName(userProfile?.name || '');
    setLicenseInput(userProfile?.licenseKey || '');
    setFeedback({ type: '', text: '' });
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, userProfile]);

  if (!isOpen) return null;

  const currentPlan = userProfile?.plan || 'Free';
  const isPro = currentPlan !== 'Free';
  const creditsTotal = isPro ? 100 : 40;
  const creditsUsed = isPro ? 12.4 : 26.4;
  const creditsPct = Math.min(100, Math.round((creditsUsed / creditsTotal) * 100));

  const activeLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Tài khoản';

  const handleProfileSave = (e) => {
    e.preventDefault();
    const res = updateUserProfile({ email: userProfile?.email, name: displayName });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    onUpdateUser({ ...userProfile, ...res.user });
    setFeedback({ type: 'success', text: 'Đã cập nhật tên hiển thị thành công.' });
  };

  const handleActivateKey = (e) => {
    e.preventDefault();
    const res = activateLicenseKey({ email: userProfile?.email, key: licenseInput });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    onUpdateUser({
      ...userProfile,
      plan: res.plan,
      licenseKey: res.licenseKey,
      renewalDate: res.renewalDate,
    });
    setFeedback({
      type: 'success',
      text: `Kích hoạt thành công gói LUMIFLIX ${res.plan} (${res.licenseKey})!`,
    });
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const res = await changeUserPassword({
      email: userProfile?.email,
      currentPassword: currentPw,
      newPassword: newPw,
      confirmPassword: confirmPw,
    });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setFeedback({ type: 'success', text: 'Đã đổi mật khẩu an toàn (PBKDF2-SHA256).' });
  };

  const handleCopyKey = async () => {
    if (!userProfile?.licenseKey) return;
    try {
      await navigator.clipboard.writeText(userProfile.licenseKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt tài khoản LUMIFLIX"
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-[20px] bg-[rgba(4,4,6,0.86)] backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[1040px] h-full sm:h-[min(86vh,740px)] sm:rounded-[12px] border border-white/12 bg-[#0c0d12] text-white shadow-[0_28px_80px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col sm:flex-row">
        {/* Left Sidebar (matching reference Settings navigation) */}
        <aside className="w-full sm:w-[250px] shrink-0 border-b sm:border-b-0 sm:border-r border-white/10 bg-[#08090c] p-[18px] flex flex-col justify-between overflow-y-auto">
          <div>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-[8px] text-[13px] font-medium text-white/65 hover:text-white bg-transparent border-0 p-[4px] mb-[18px] cursor-pointer transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
              <span>Thoát cài đặt</span>
            </button>

            <div className="space-y-[18px]">
              {NAV_GROUPS.map((grp) => (
                <div key={grp.group}>
                  <div className="px-[10px] mb-[6px] text-[11px] font-semibold uppercase tracking-[0.08em] text-white/40">
                    {grp.group}
                  </div>
                  <div className="space-y-[2px]">
                    {grp.items.map((item) => {
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setFeedback({ type: '', text: '' });
                          }}
                          className={`w-full flex items-center justify-between px-[10px] py-[8px] rounded-[6px] border-0 text-[13.5px] cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-white/10 text-white font-semibold'
                              : 'bg-transparent text-white/65 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="px-[6px] py-[1px] rounded-[4px] bg-[#e50914]/20 border border-[#e50914]/40 text-[10px] font-bold text-[#ff6b6b]">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-[16px] mt-[16px] border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="w-full flex items-center gap-[8px] px-[10px] py-[8px] rounded-[6px] bg-transparent border-0 text-[13.5px] font-medium text-[#ff6b6b] hover:bg-[#e50914]/10 cursor-pointer transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>

        {/* Right Detail Panel */}
        <main className="flex-1 overflow-y-auto p-[24px] sm:p-[36px]">
          {/* Breadcrumb */}
          <div className="text-[12px] text-white/45 mb-[10px]">
            <span>LUMIFLIX</span>
            <span className="mx-[6px]">›</span>
            <span>Tài khoản</span>
            <span className="mx-[6px]">›</span>
            <span className="text-white/85 font-medium">{activeLabel}</span>
          </div>

          <h2 className="text-[24px] font-bold tracking-[-0.02em] text-white m-0 mb-[22px]">
            {activeLabel}
          </h2>

          {feedback.text && (
            <div
              role="status"
              className={`mb-[18px] px-[14px] py-[10px] rounded-[6px] border text-[13px] ${
                feedback.type === 'error'
                  ? 'border-[#e50914]/45 bg-[#e50914]/15 text-[#ff8a8a]'
                  : 'border-[#4ade80]/40 bg-[#4ade80]/12 text-[#86efac]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* TAB: Billing / Subscription */}
          {activeTab === 'billing' && (
            <div className="space-y-[24px]">
              <div>
                <h3 className="text-[15px] font-semibold text-white m-0 mb-[4px]">
                  Gói thành viên
                </h3>
                <p className="text-[13px] text-white/55 m-0 mb-[14px]">
                  Thông tin gói xem phim & trạng thái kích hoạt của bạn.
                </p>

                <div className="rounded-[8px] border border-white/12 bg-[#12141b] divide-y divide-white/8">
                  <div className="flex items-center justify-between px-[16px] py-[11px] text-[13.5px]">
                    <span className="text-white/55">Gói hiện tại</span>
                    <div className="flex items-center gap-[8px]">
                      <span className="px-[8px] py-[2px] rounded-[4px] bg-[#38bdf8]/15 border border-[#38bdf8]/35 text-[12px] font-bold text-[#7dd3fc]">
                        {currentPlan}
                      </span>
                      {!isPro && (
                        <span className="px-[7px] py-[2px] rounded-[4px] bg-white/10 text-[11px] text-white/75">
                          Trial
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-[16px] py-[11px] text-[13.5px]">
                    <span className="text-white/55">Chu kỳ</span>
                    <span className="text-white font-medium">{isPro ? 'Theo năm (Key)' : 'Hàng tháng'}</span>
                  </div>
                  <div className="flex items-center justify-between px-[16px] py-[11px] text-[13.5px]">
                    <span className="text-white/55">Ngày gia hạn</span>
                    <span className="text-white font-medium tabular-nums">
                      {userProfile?.renewalDate || '15/01/2027'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-[16px] py-[11px] text-[13.5px]">
                    <span className="text-white/55">Thiết bị xem đồng thời</span>
                    <span className="text-white font-medium tabular-nums">{isPro ? '4 màn hình 4K' : '1 màn hình HD'}</span>
                  </div>
                  <div className="flex items-center justify-between px-[16px] py-[11px] text-[13.5px]">
                    <span className="text-white/55">Phim đã lưu (Watchlist)</span>
                    <span className="text-white font-medium tabular-nums">{watchlistCount}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-[10px] mt-[14px]">
                  <button
                    type="button"
                    onClick={() => setActiveTab('key')}
                    className="px-[16px] py-[8px] rounded-[6px] bg-[#e50914] border-0 text-[13px] font-semibold text-white cursor-pointer hover:bg-[#c11119]"
                  >
                    {isPro ? 'Đổi mã Key nâng cấp' : 'Nhập Key kích hoạt Pro'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('experience')}
                    className="liquid-glass-btn px-[16px] py-[8px] rounded-full text-[13px] font-medium text-white cursor-pointer"
                  >
                    Tùy chỉnh phát video
                  </button>
                </div>
              </div>

              {/* Usage / Credits Progress Bar */}
              <div>
                <h3 className="text-[15px] font-semibold text-white m-0 mb-[4px]">
                  Hạn mức băng thông 4K tháng này
                </h3>
                <p className="text-[13px] text-white/55 m-0 mb-[12px]">
                  Theo dõi dung lượng phát trực tuyến chất lượng cao trong chu kỳ.
                </p>
                <div className="rounded-[8px] border border-white/12 bg-[#12141b] p-[16px]">
                  <div className="flex items-center justify-between text-[13px] mb-[10px]">
                    <span className="text-white/75 font-medium">Đã sử dụng</span>
                    <span className="text-white font-semibold tabular-nums">
                      {creditsUsed} / {creditsTotal} GB
                    </span>
                  </div>
                  <div className="w-full h-[7px] rounded-full bg-white/10 overflow-hidden">
                    <div
                      style={{ width: `${creditsPct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#e50914]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: License Key */}
          {activeTab === 'key' && (
            <div className="space-y-[20px]">
              <div className="rounded-[8px] border border-white/12 bg-[#12141b] p-[20px]">
                <h3 className="text-[15px] font-semibold text-white m-0 mb-[4px]">
                  Kích hoạt gói bằng Mã Key
                </h3>
                <p className="text-[13px] text-white/55 m-0 mb-[16px]">
                  Nhập mã Key LUMIFLIX để mở khóa chất lượng 4K HDR & xem không giới hạn thiết bị.
                </p>

                {userProfile?.licenseKey && (
                  <div className="flex items-center justify-between gap-[10px] px-[14px] py-[10px] rounded-[6px] border border-[#4ade80]/35 bg-[#4ade80]/10 mb-[16px]">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.08em] text-[#86efac]">
                        Key đang kích hoạt ({currentPlan})
                      </div>
                      <div className="text-[14px] font-mono font-bold text-white">
                        {userProfile.licenseKey}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyKey}
                      className="liquid-glass-btn px-[12px] py-[6px] rounded-full text-[12px] font-semibold text-white cursor-pointer"
                    >
                      {copiedKey ? 'Đã copy' : 'Copy Key'}
                    </button>
                  </div>
                )}

                <form onSubmit={handleActivateKey} className="space-y-[14px]">
                  <div>
                    <label htmlFor="license-key-input" className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65 mb-[6px]">
                      Nhập mã Key
                    </label>
                    <input
                      id="license-key-input"
                      type="text"
                      value={licenseInput}
                      onChange={(e) => {
                        setLicenseInput(e.target.value.toUpperCase());
                        setFeedback({ type: '', text: '' });
                      }}
                      placeholder="VD: LUMI-PRO-2026"
                      className="w-full h-[44px] px-[14px] rounded-[6px] border border-white/20 bg-[#191b24] font-mono text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-white"
                    />
                  </div>

                  <div>
                    <span className="block text-[11.5px] text-white/45 mb-[6px]">
                      Mã Key dùng thử nhanh:
                    </span>
                    <div className="flex flex-wrap gap-[8px]">
                      {SAMPLE_KEYS.map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setLicenseInput(k)}
                          className="px-[10px] py-[5px] rounded-[5px] border border-white/15 bg-white/5 font-mono text-[12px] text-white/80 cursor-pointer hover:border-white/40 hover:text-white"
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-[20px] py-[10px] rounded-[6px] bg-[#e50914] border-0 text-[13.5px] font-bold text-white cursor-pointer hover:bg-[#c11119]"
                  >
                    Kích hoạt Key ngay
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB: Profile */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="rounded-[8px] border border-white/12 bg-[#12141b] p-[20px] space-y-[16px] max-w-[520px]">
              <div className="flex items-center gap-[14px]">
                <span className="w-[52px] h-[52px] rounded-[8px] flex items-center justify-center text-[22px] font-extrabold text-white bg-gradient-to-br from-[#e50914] to-[#b20710]">
                  {userProfile?.initial || 'L'}
                </span>
                <div>
                  <div className="text-[16px] font-bold text-white">{userProfile?.name}</div>
                  <div className="text-[13px] text-white/55">{userProfile?.email || 'Tài khoản khách'}</div>
                </div>
              </div>

              <div>
                <label htmlFor="profile-name-input" className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65 mb-[6px]">
                  Tên hiển thị
                </label>
                <input
                  id="profile-name-input"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full h-[44px] px-[14px] rounded-[6px] border border-white/20 bg-[#191b24] text-[14px] text-white focus:outline-none focus:border-white"
                />
              </div>

              <button
                type="submit"
                className="px-[20px] py-[10px] rounded-[6px] bg-[#e50914] border-0 text-[13.5px] font-bold text-white cursor-pointer hover:bg-[#c11119]"
              >
                Lưu hồ sơ
              </button>
            </form>
          )}

          {/* TAB: Experience */}
          {activeTab === 'experience' && (
            <div className="rounded-[8px] border border-white/12 bg-[#12141b] p-[20px] space-y-[16px] max-w-[560px]">
              <label className="flex items-center justify-between gap-[16px] cursor-pointer">
                <div>
                  <div className="text-[14.5px] font-semibold text-white">
                    Tự động phát Trailer 30s trên Hero
                  </div>
                  <div className="text-[12.5px] text-white/55 mt-[2px]">
                    Tự phát đoạn xem trước 30 giây tắt tiếng khi chọn phim.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoPlayTrailer}
                  onChange={(e) => onToggleAutoPlayTrailer(e.target.checked)}
                  className="accent-[#e50914] w-[18px] h-[18px] cursor-pointer"
                />
              </label>
            </div>
          )}

          {/* TAB: Security */}
          {activeTab === 'security' && (
            <form onSubmit={handlePasswordChange} className="rounded-[8px] border border-white/12 bg-[#12141b] p-[20px] space-y-[14px] max-w-[520px]">
              <div>
                <h3 className="text-[15px] font-semibold text-white m-0 mb-[4px]">
                  Đổi mật khẩu (PBKDF2-SHA256)
                </h3>
                <p className="text-[12.5px] text-white/55 m-0">
                  Mật khẩu mới phải từ 8 ký tự trở lên, gồm chữ hoa, chữ thường và số.
                </p>
              </div>

              <div>
                <label htmlFor="sec-cur-pw" className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65 mb-[6px]">
                  Mật khẩu hiện tại
                </label>
                <input
                  id="sec-cur-pw"
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="w-full h-[42px] px-[14px] rounded-[6px] border border-white/20 bg-[#191b24] text-[14px] text-white focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label htmlFor="sec-new-pw" className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65 mb-[6px]">
                  Mật khẩu mới
                </label>
                <input
                  id="sec-new-pw"
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="w-full h-[42px] px-[14px] rounded-[6px] border border-white/20 bg-[#191b24] text-[14px] text-white focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label htmlFor="sec-cfm-pw" className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-white/65 mb-[6px]">
                  Nhập lại mật khẩu mới
                </label>
                <input
                  id="sec-cfm-pw"
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  className="w-full h-[42px] px-[14px] rounded-[6px] border border-white/20 bg-[#191b24] text-[14px] text-white focus:outline-none focus:border-white"
                />
              </div>

              <button
                type="submit"
                className="px-[20px] py-[10px] rounded-[6px] bg-[#e50914] border-0 text-[13.5px] font-bold text-white cursor-pointer hover:bg-[#c11119]"
              >
                Cập nhật mật khẩu
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
