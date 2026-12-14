import React, { useEffect, useState } from 'react';
import {
  activateLicenseKey,
  changeUserPassword,
  updateUserProfile,
} from '../utils/authStorage';

const NAV_GROUPS = [
  {
    title: 'Tài khoản',
    items: [
      { id: 'profile', label: 'Hồ sơ', icon: 'user' },
      { id: 'experience', label: 'Trải nghiệm', icon: 'layout' },
      {
        id: 'linked',
        label: 'Liên kết',
        icon: 'at',
        children: [
          { id: 'emails', label: 'Email', icon: 'mail' },
          { id: 'watchlist_info', label: 'Watchlist', icon: 'calendar' },
        ],
      },
    ],
  },
  {
    title: 'Gói & Dịch vụ',
    items: [
      { id: 'billing', label: 'Gói & Thanh toán', icon: 'currency' },
      { id: 'key', label: 'Mã kích hoạt (Key)', icon: 'key', badge: 'New', dot: true },
      { id: 'security', label: 'Bảo mật', icon: 'shield' },
    ],
  },
  {
    title: 'Khác',
    items: [
      { id: 'updates', label: 'Cập nhật', icon: 'sparkle' },
      { id: 'support', label: 'Hỗ trợ', icon: 'chat' },
      { id: 'logout', label: 'Đăng xuất', icon: 'logout' },
    ],
  },
];

const SAMPLE_KEYS = ['LUMI-PRO-2026', 'LUMI-VIP-8888', 'LUMI-STUDIO-2026'];

function SmallIcon({ name, size = 15 }) {
  const p = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };
  switch (name) {
    case 'close':
      return <svg {...p} strokeWidth={1.9}><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>;
    case 'user':
      return <svg {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.2 18.6a6.2 6.2 0 0 1 11.6 0" /></svg>;
    case 'layout':
      return <svg {...p}><rect x="3" y="4" width="18" height="16" rx="2.2" /><path d="M12 4v16" /></svg>;
    case 'at':
      return <svg {...p}><circle cx="12" cy="12" r="4" /><path d="M16 8v5.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1" /></svg>;
    case 'mail':
      return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2.2" /><path d="m3.8 6.6 8.2 6 8.2-6" /></svg>;
    case 'calendar':
      return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2.2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
    case 'currency':
      return <svg {...p}><path d="M12 3v18" /><path d="M16.5 6.8H9.8a2.9 2.9 0 0 0 0 5.8h4.4a2.9 2.9 0 0 1 0 5.8H7" /></svg>;
    case 'key':
      return <svg {...p}><circle cx="8.5" cy="14" r="3.8" /><path d="m11.2 11.3 8-8 1.8 1.8-1.8 1.8 1.8 1.8-2.7 2.7-1.8-1.8-1.8 1.8" /></svg>;
    case 'shield':
      return <svg {...p}><path d="M12 3.2 4 7v6c0 4.4 3.3 7.2 8 7.8 4.7-.6 8-3.4 8-7.8V7z" /><path d="m9 12 2.2 2.2L15.2 10" /></svg>;
    case 'sparkle':
      return <svg {...p}><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /></svg>;
    case 'chat':
      return <svg {...p}><path d="M20.5 12a7.5 6.6 0 0 1-7.5 6.6 8.4 8.4 0 0 1-3.2-.6L4.5 19.5l1.3-3.7A6.4 6.4 0 0 1 5.5 12 7.5 6.6 0 0 1 13 5.4 7.5 6.6 0 0 1 20.5 12z" /></svg>;
    case 'logout':
      return <svg {...p}><path d="M13.5 3.5H6.5a1.5 1.5 0 0 0-1.5 1.5v14a1.5 1.5 0 0 0 1.5 1.5h7" /><path d="M17.5 15.5 21 12l-3.5-3.5M21 12h-9" /></svg>;
    case 'tag':
      return <svg {...p} width={14} height={14}><path d="M3.5 11.5V4.5a1 1 0 0 1 1-1h7l9 9-8 8z" /><circle cx="8" cy="8" r="1.4" /></svg>;
    case 'calSimple':
      return <svg {...p} width={14} height={14}><rect x="3.5" y="5" width="17" height="15.5" rx="2.2" /><path d="M3.5 9.6h17M8 3v4M16 3v4" /></svg>;
    case 'calCheck':
      return <svg {...p} width={14} height={14}><rect x="3.5" y="5" width="17" height="15.5" rx="2.2" /><path d="M3.5 9.6h17M8 3v4M16 3v4" /><path d="m9 14.6 2 2 4-4" /></svg>;
    case 'users':
      return <svg {...p} width={14} height={14}><circle cx="9" cy="8.5" r="3.2" /><path d="M3 19a6.2 6.2 0 0 1 12 0" /><path d="M16.4 6a3.2 3.2 0 0 1 0 5.6M18.6 19a6.3 6.3 0 0 0-2-4.6" /></svg>;
    case 'coin':
      return <svg {...p} width={14} height={14}><circle cx="10" cy="10" r="6.5" /><path d="M15.4 5.6A6.5 6.5 0 1 1 14 18.4" /></svg>;
    case 'arrowUp':
      return <svg {...p} width={14} height={14} strokeWidth={1.9}><path d="M12 19.5v-15M5.5 11 12 4.5 18.5 11" /></svg>;
    case 'bars':
      return <svg {...p} width={14} height={14} strokeWidth={1.8}><path d="M5 19V9M12 19V5M19 19v-7" /></svg>;
    case 'extLink':
      return <svg {...p} width={14} height={14} strokeWidth={1.8}><path d="M13.5 4.5H19.5V10.5" /><path d="M19.5 4.5 11 13" /><path d="M18 14.4v4.1a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6h4.1" /></svg>;
    case 'chevronDown':
      return <svg {...p} width={15} height={15} strokeWidth={1.8}><path d="m6.5 9.5 5.5 5.5 5.5-5.5" /></svg>;
    case 'card':
      return <svg {...p} width={14} height={14}><rect x="2.8" y="5" width="18.4" height="14" rx="2.2" /><path d="M2.8 9.6h18.4M6.4 14.4h3.4" /></svg>;
    default:
      return null;
  }
}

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
  const [yearlyBilling, setYearlyBilling] = useState(false);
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
    NAV_GROUPS.flatMap((g) => g.items)
      .flatMap((i) => (i.children ? [i, ...i.children] : [i]))
      .find((i) => i.id === activeTab)?.label || 'Gói & Thanh toán';

  const handleNavClick = (id) => {
    if (id === 'logout') {
      onClose();
      onSignOut();
      return;
    }
    setActiveTab(id);
    setFeedback({ type: '', text: '' });
  };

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
      text: `Đã kích hoạt gói ${res.plan} (${res.licenseKey}).`,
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

  const zBtnClass =
    'inline-flex items-center gap-[8px] h-[32px] px-[12px] border border-[#e4e4ea] rounded-[8px] bg-[#fcfcfd] text-[#16161c] text-[13px] font-medium tracking-[-0.006em] shadow-[0_1px_1.5px_rgba(20,20,32,0.06)] cursor-pointer transition-all duration-150 hover:bg-[#f6f6f8] hover:border-[#d7d7de] active:translate-y-[1px]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt tài khoản LUMIFLIX"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#f1f1f4] text-[#16161c] [font-variant-numeric:tabular-nums]"
    >
      <div className="flex flex-col min-[881px]:flex-row items-stretch min-h-screen">
        {/* Left Navigation Column (Zircon layout) */}
        <div className="flex-none min-[881px]:w-[300px] min-[1181px]:w-[545px] flex justify-start min-[881px]:justify-end p-[20px] min-[881px]:pt-[20px] min-[881px]:pr-[30px] min-[881px]:pb-[28px] min-[881px]:pl-[20px] min-[1181px]:pl-[24px]">
          <nav aria-label="Cài đặt tài khoản" className="w-full min-[881px]:w-[232px] flex flex-col h-full min-[881px]:sticky min-[881px]:top-[20px]">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-[10px] py-[6px] px-[8px] m-0 mb-[24px] -ml-[8px] rounded-[8px] bg-transparent border-0 text-[13.5px] font-medium tracking-[-0.006em] text-[#16161c] cursor-pointer transition-colors hover:bg-[rgba(20,20,32,0.045)]"
            >
              <span className="text-[#75757f]"><SmallIcon name="close" /></span>
              <span>Thoát cài đặt</span>
            </button>

            {NAV_GROUPS.map((grp, idx) => (
              <div key={grp.title} className={idx > 0 ? 'mt-[24px]' : ''}>
                <p className="m-0 mb-[8px] px-[8px] text-[12px] font-medium text-[#9a9aa5] tracking-[-0.002em]">
                  {grp.title}
                </p>
                <div>
                  {grp.items.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <React.Fragment key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleNavClick(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`group relative w-full flex items-center gap-[10px] h-[30px] px-[8px] rounded-[8px] border-0 text-[13.5px] tracking-[-0.006em] cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-[rgba(20,20,32,0.06)] text-[#16161c] font-medium'
                              : item.id === 'logout'
                                ? 'bg-transparent text-[#b42318] hover:bg-[rgba(180,35,24,0.06)]'
                                : 'bg-transparent text-[#43434f] hover:bg-[rgba(20,20,32,0.045)] hover:text-[#16161c]'
                          }`}
                        >
                          {item.dot && (
                            <span aria-hidden="true" className="absolute -left-[16px] top-1/2 -translate-y-1/2 w-[5px] h-[5px] rounded-full bg-[#1f6f8b]" />
                          )}
                          <span className={`shrink-0 ${isActive ? 'text-[#16161c]' : item.id === 'logout' ? 'text-[#b42318]' : 'text-[#75757f] group-hover:text-[#43434f]'}`}>
                            <SmallIcon name={item.icon} />
                          </span>
                          <span className="truncate">{item.label}</span>
                          {item.badge && (
                            <span className="ml-auto text-[11px] text-[#9a9aa5] bg-[rgba(20,20,32,0.05)] rounded-[5px] px-[6px] py-[2px] leading-[1.3]">
                              {item.badge}
                            </span>
                          )}
                        </button>

                        {item.children && (
                          <div className="relative pl-[20px]">
                            <span aria-hidden="true" className="absolute left-[9px] -top-[4px] bottom-[15px] w-[1px] bg-[#e4e4ea]" />
                            {item.children.map((child) => {
                              const childActive = activeTab === child.id;
                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  onClick={() => handleNavClick(child.id)}
                                  className={`group relative w-full flex items-center gap-[10px] h-[30px] px-[8px] rounded-[8px] border-0 text-[13.5px] tracking-[-0.006em] cursor-pointer transition-colors ${
                                    childActive
                                      ? 'bg-[rgba(20,20,32,0.06)] text-[#16161c] font-medium'
                                      : 'bg-transparent text-[#43434f] hover:bg-[rgba(20,20,32,0.045)] hover:text-[#16161c]'
                                  }`}
                                >
                                  <span aria-hidden="true" className="absolute -left-[11px] top-1/2 w-[8px] h-[1px] bg-[#e4e4ea]" />
                                  <span className="shrink-0 text-[#75757f]"><SmallIcon name={child.icon} /></span>
                                  <span className="truncate">{child.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Footer switch matching Zircon "Advanced" switch */}
            <div className="mt-auto mb-[2px] pt-[24px] flex items-center gap-[10px] relative pl-[8px]">
              <span aria-hidden="true" className="absolute -left-[8px] top-[calc(50%+12px)] -translate-y-1/2 w-[5px] h-[5px] rounded-full bg-[#1f6f8b]" />
              <span className="text-[13.5px] text-[#43434f] tracking-[-0.006em]">
                Trailer tự động
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={autoPlayTrailer}
                aria-label="Tự động phát Trailer 30s"
                onClick={() => onToggleAutoPlayTrailer(!autoPlayTrailer)}
                className={`ml-auto w-[36px] h-[20px] rounded-full border-0 relative cursor-pointer transition-colors duration-200 shadow-[inset_0_1px_2px_rgba(20,20,32,0.16)] ${
                  autoPlayTrailer ? 'bg-[#1f6f8b]' : 'bg-[rgba(20,20,32,0.22)]'
                }`}
              >
                <span
                  className={`block absolute top-[2px] w-[16px] h-[16px] rounded-full bg-[#fdfdfe] shadow-[0_1px_2px_rgba(20,20,32,0.28)] transition-all duration-200 ${
                    autoPlayTrailer ? 'left-[18px]' : 'left-[2px]'
                  }`}
                />
              </button>
            </div>
          </nav>
        </div>

        {/* Right Main Panel */}
        <div className="flex-1 min-w-0 flex flex-col px-[16px] pb-[24px] min-[881px]:px-0 min-[881px]:pr-[12px] min-[881px]:pb-0">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-[7px] pt-[24px] pb-[15px] pl-[4px] text-[13px] text-[#9a9aa5] tracking-[-0.004em]">
            <button type="button" onClick={onClose} className="bg-transparent border-0 p-0 text-[#9a9aa5] hover:text-[#43434f] cursor-pointer">
              LUMIFLIX
            </button>
            <span className="text-[#e4e4ea]">/</span>
            <button type="button" onClick={() => setActiveTab('billing')} className="bg-transparent border-0 p-0 text-[#9a9aa5] hover:text-[#43434f] cursor-pointer">
              Tài khoản
            </button>
            <span className="text-[#e4e4ea]">/</span>
            <span className="text-[#16161c] font-medium">{activeLabel}</span>
          </div>

          <div className="flex-1 bg-[#fcfcfd] border border-[#e4e4ea] rounded-[12px] shadow-[0_1px_1px_rgba(20,20,32,0.03),0_12px_32px_-20px_rgba(20,20,32,0.28)] pt-[36px] px-[24px] sm:px-[34px] pb-[56px]">
            <div className="max-w-[512px]">
              <h1 className="text-[20px] font-semibold tracking-[-0.022em] m-0 mb-[32px] leading-[1.2] text-[#16161c]">
                {activeLabel}
              </h1>

              {feedback.text && (
                <div
                  role="status"
                  className={`mb-[20px] px-[12px] py-[9px] rounded-[8px] border text-[13px] ${
                    feedback.type === 'error'
                      ? 'border-[#fecdca] bg-[#fef3f2] text-[#b42318]'
                      : 'border-[#c3dde6] bg-[#e2eef3] text-[#175a72]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {/* TAB: Gói & Thanh toán (Zircon Billing replica) */}
              {activeTab === 'billing' && (
                <div>
                  <section>
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 leading-[1.35] text-[#16161c]">
                      Gói thành viên
                    </h2>
                    <p className="text-[13px] text-[#75757f] mt-[5px] mb-0 leading-[1.5]">
                      Thông tin gói xem phim hiện tại của bạn
                    </p>

                    <div className="mt-[16px]">
                      <div className="border border-[#e4e4ea] rounded-[8px] py-[12px] px-[14px] bg-[#fcfcfd]">
                        <div className="flex items-center gap-[16px] h-[29px]">
                          <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#75757f] text-[13px]">
                            <span className="text-[#9a9aa5]"><SmallIcon name="tag" /></span>
                            Gói hiện tại
                          </span>
                          <span className="text-[13px] text-[#16161c] flex items-center gap-[7px]">
                            <span className="text-[12px] leading-[1.4] py-[2px] px-[8px] rounded-[5px] bg-[#e2eef3] text-[#175a72] shadow-[inset_0_0_0_1px_#c3dde6]">
                              {currentPlan}
                            </span>
                            {!isPro && (
                              <span className="text-[12px] leading-[1.4] py-[2px] px-[8px] rounded-[5px] bg-[rgba(20,20,32,0.05)] text-[#43434f]">
                                Trial
                              </span>
                            )}
                          </span>
                        </div>

                        <div className="flex items-center gap-[16px] h-[29px]">
                          <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#75757f] text-[13px]">
                            <span className="text-[#9a9aa5]"><SmallIcon name="calSimple" /></span>
                            Chu kỳ thanh toán
                          </span>
                          <span className="text-[13px] text-[#16161c]">
                            {yearlyBilling || isPro ? 'Theo năm' : 'Hàng tháng'}
                          </span>
                        </div>

                        <div className="flex items-center gap-[16px] h-[29px]">
                          <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#75757f] text-[13px]">
                            <span className="text-[#9a9aa5]"><SmallIcon name="calCheck" /></span>
                            Ngày gia hạn
                          </span>
                          <span className="text-[13px] text-[#16161c]">
                            {userProfile?.renewalDate || '15/01/2027'}
                          </span>
                        </div>

                        <div className="flex items-center gap-[16px] h-[29px]">
                          <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#75757f] text-[13px]">
                            <span className="text-[#9a9aa5]"><SmallIcon name="users" /></span>
                            Thiết bị đồng thời
                          </span>
                          <span className="text-[13px] text-[#16161c]">{isPro ? '4' : '1'}</span>
                        </div>

                        <div className="flex items-center gap-[16px] h-[29px]">
                          <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#75757f] text-[13px]">
                            <span className="text-[#9a9aa5]"><SmallIcon name="coin" /></span>
                            Băng thông / kỳ
                          </span>
                          <span className="text-[13px] text-[#16161c]">{creditsTotal} GB</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-[10px] mt-[16px]">
                        <button type="button" onClick={() => setActiveTab('key')} className={zBtnClass}>
                          <span className="text-[#75757f]"><SmallIcon name="arrowUp" /></span>
                          {isPro ? 'Đổi mã Key' : 'Kích hoạt Key Pro'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setYearlyBilling((v) => !v)}
                          className={zBtnClass}
                        >
                          <span className="text-[#75757f]"><SmallIcon name="arrowUp" /></span>
                          {yearlyBilling ? 'Chuyển sang tháng' : 'Chuyển sang năm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('profile')}
                          className={zBtnClass}
                        >
                          <span className="text-[#75757f]"><SmallIcon name="arrowUp" /></span>
                          Hồ sơ tài khoản
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Usage meter */}
                  <section className="mt-[32px]">
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 leading-[1.35] text-[#16161c]">
                      Mức sử dụng băng thông
                    </h2>
                    <p className="text-[13px] text-[#75757f] mt-[5px] mb-0 leading-[1.5]">
                      Theo dõi dung lượng phát 4K &amp; HLS trong chu kỳ hiện tại.
                    </p>

                    <div className="mt-[16px]">
                      <div className="border border-[#e4e4ea] rounded-[8px] pt-[13px] px-[14px] pb-[15px]">
                        <div className="flex items-baseline justify-between gap-[16px]">
                          <span className="text-[13px] text-[#75757f]">Đã sử dụng</span>
                          <span className="text-[13px] text-[#16161c]">
                            {creditsUsed}/{creditsTotal} GB
                          </span>
                        </div>
                        <div
                          className="mt-[11px] h-[6px] rounded-full bg-[rgba(20,20,32,0.07)] overflow-hidden"
                          role="progressbar"
                          aria-valuenow={creditsUsed}
                          aria-valuemin={0}
                          aria-valuemax={creditsTotal}
                        >
                          <div
                            style={{
                              width: `${creditsPct}%`,
                              background: 'linear-gradient(90deg, #175a72, #1f6f8b)',
                            }}
                            className="h-full rounded-full transition-all duration-300"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-[10px] mt-[16px]">
                        <button
                          type="button"
                          onClick={() =>
                            setFeedback({
                              type: 'success',
                              text: `Bạn đã lưu ${watchlistCount} phim trong Watchlist.`,
                            })
                          }
                          className={zBtnClass}
                        >
                          <span className="text-[#75757f]"><SmallIcon name="bars" /></span>
                          Xem chi tiết
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('key')}
                          className={zBtnClass}
                        >
                          <span className="text-[#75757f]"><SmallIcon name="extLink" /></span>
                          Cách hoạt động của Key
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Resource select */}
                  <section className="mt-[32px]">
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 leading-[1.35] text-[#16161c]">
                      Hạn mức băng thông
                    </h2>
                    <p className="text-[13px] text-[#75757f] mt-[5px] mb-0 leading-[1.5]">
                      Dung lượng được cấp mới vào đầu mỗi chu kỳ xem phim
                    </p>
                    <div className="mt-[16px]">
                      <div
                        aria-disabled={!isPro}
                        className={`flex items-center justify-between gap-[16px] h-[38px] px-[12px] border border-[#e4e4ea] rounded-[8px] bg-[#fcfcfd] text-[13px] ${
                          isPro ? 'text-[#16161c]' : 'text-[#9a9aa5] cursor-not-allowed'
                        }`}
                      >
                        <span>{isPro ? '100 GB 4K HDR — Đã kích hoạt Key' : '40 GB HD — 0đ'}</span>
                        <span className="text-[#9a9aa5]"><SmallIcon name="chevronDown" /></span>
                      </div>
                      <p className="mt-[7px] mb-0 text-[12.5px] text-[#9a9aa5]">
                        {isPro
                          ? 'Gói Pro đang hoạt động qua mã Key của bạn'
                          : 'Nhập Key kích hoạt để mở khóa băng thông 4K'}
                      </p>
                    </div>
                  </section>

                  {/* Manage billing */}
                  <section className="mt-[32px]">
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 leading-[1.35] text-[#16161c]">
                      Quản lý thanh toán
                    </h2>
                    <p className="text-[13px] text-[#75757f] mt-[5px] mb-0 leading-[1.5]">
                      Cập nhật phương thức thanh toán hoặc xem lịch sử kích hoạt Key
                    </p>
                    <div className="mt-[16px]">
                      <button type="button" onClick={() => setActiveTab('key')} className={zBtnClass}>
                        <span className="text-[#75757f]"><SmallIcon name="card" /></span>
                        Quản lý Key &amp; Hóa đơn
                      </button>
                    </div>
                  </section>

                  {/* Cancel */}
                  <section className="mt-[32px]">
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 leading-[1.35] text-[#16161c]">
                      Hủy gói thành viên
                    </h2>
                    <p className="text-[13px] text-[#9a9aa5] mt-[5px] mb-0 leading-[1.5]">
                      Tài khoản sẽ quay về gói miễn phí khi kết thúc chu kỳ hiện tại
                    </p>
                  </section>
                </div>
              )}

              {/* TAB: Mã kích hoạt (Key) */}
              {activeTab === 'key' && (
                <div className="space-y-[20px]">
                  {userProfile?.licenseKey && (
                    <div className="flex items-center justify-between gap-[10px] px-[14px] py-[12px] rounded-[8px] border border-[#c3dde6] bg-[#e2eef3]">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#175a72]">
                          Key đang kích hoạt ({currentPlan})
                        </div>
                        <div className="text-[14px] font-mono font-bold text-[#16161c]">
                          {userProfile.licenseKey}
                        </div>
                      </div>
                      <button type="button" onClick={handleCopyKey} className={zBtnClass}>
                        {copiedKey ? 'Đã copy' : 'Copy Key'}
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleActivateKey} className="border border-[#e4e4ea] rounded-[8px] p-[16px] space-y-[14px]">
                    <div>
                      <label htmlFor="license-key-input" className="block text-[12px] font-medium text-[#75757f] mb-[6px]">
                        Nhập mã kích hoạt (Key)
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
                        className="w-full h-[38px] px-[12px] rounded-[8px] border border-[#e4e4ea] bg-[#fcfcfd] font-mono text-[13.5px] text-[#16161c] focus:outline-none focus:border-[#1f6f8b]"
                      />
                    </div>

                    <div>
                      <span className="block text-[12px] text-[#9a9aa5] mb-[6px]">
                        Key dùng thử nhanh:
                      </span>
                      <div className="flex flex-wrap gap-[8px]">
                        {SAMPLE_KEYS.map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setLicenseInput(k)}
                            className="px-[9px] py-[4px] rounded-[5px] border border-[#e4e4ea] bg-[#f1f1f4] font-mono text-[12px] text-[#43434f] cursor-pointer hover:border-[#1f6f8b] hover:text-[#16161c]"
                          >
                            {k}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="h-[34px] px-[14px] rounded-[8px] border-0 bg-[#1f6f8b] text-[13px] font-medium text-white cursor-pointer hover:bg-[#175a72]"
                    >
                      Kích hoạt Key ngay
                    </button>
                  </form>
                </div>
              )}

              {/* TAB: Hồ sơ */}
              {activeTab === 'profile' && (
                <form onSubmit={handleProfileSave} className="border border-[#e4e4ea] rounded-[8px] p-[16px] space-y-[14px]">
                  <div className="flex items-center gap-[12px]">
                    <span className="w-[44px] h-[44px] rounded-[8px] flex items-center justify-center text-[18px] font-bold text-white bg-[#1f6f8b]">
                      {userProfile?.initial || 'L'}
                    </span>
                    <div>
                      <div className="text-[14px] font-semibold text-[#16161c]">{userProfile?.name}</div>
                      <div className="text-[12.5px] text-[#75757f]">{userProfile?.email || 'Chưa có email'}</div>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="profile-name-input" className="block text-[12px] font-medium text-[#75757f] mb-[6px]">
                      Tên hiển thị
                    </label>
                    <input
                      id="profile-name-input"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full h-[38px] px-[12px] rounded-[8px] border border-[#e4e4ea] bg-[#fcfcfd] text-[13.5px] text-[#16161c] focus:outline-none focus:border-[#1f6f8b]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-[34px] px-[14px] rounded-[8px] border-0 bg-[#1f6f8b] text-[13px] font-medium text-white cursor-pointer hover:bg-[#175a72]"
                  >
                    Lưu hồ sơ
                  </button>
                </form>
              )}

              {/* TAB: Trải nghiệm */}
              {activeTab === 'experience' && (
                <div className="border border-[#e4e4ea] rounded-[8px] p-[16px]">
                  <label className="flex items-center justify-between gap-[16px] cursor-pointer">
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#16161c]">
                        Tự động phát Trailer 30s trên Hero
                      </div>
                      <div className="text-[12.5px] text-[#75757f] mt-[2px]">
                        Tự phát đoạn xem trước 30 giây tắt tiếng khi chọn phim.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={autoPlayTrailer}
                      onChange={(e) => onToggleAutoPlayTrailer(e.target.checked)}
                      className="accent-[#1f6f8b] w-[16px] h-[16px] cursor-pointer"
                    />
                  </label>
                </div>
              )}

              {/* TAB: Bảo mật */}
              {activeTab === 'security' && (
                <form onSubmit={handlePasswordChange} className="border border-[#e4e4ea] rounded-[8px] p-[16px] space-y-[12px]">
                  <p className="text-[12.5px] text-[#75757f] m-0">
                    Đổi mật khẩu tài khoản (mã hóa PBKDF2-SHA256). Yêu cầu ≥ 8 ký tự, chữ hoa, chữ thường và số.
                  </p>
                  <input
                    type="password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    placeholder="Mật khẩu hiện tại"
                    className="w-full h-[38px] px-[12px] rounded-[8px] border border-[#e4e4ea] bg-[#fcfcfd] text-[13px] text-[#16161c] focus:outline-none focus:border-[#1f6f8b]"
                  />
                  <input
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="Mật khẩu mới"
                    className="w-full h-[38px] px-[12px] rounded-[8px] border border-[#e4e4ea] bg-[#fcfcfd] text-[13px] text-[#16161c] focus:outline-none focus:border-[#1f6f8b]"
                  />
                  <input
                    type="password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    className="w-full h-[38px] px-[12px] rounded-[8px] border border-[#e4e4ea] bg-[#fcfcfd] text-[13px] text-[#16161c] focus:outline-none focus:border-[#1f6f8b]"
                  />
                  <button
                    type="submit"
                    className="h-[34px] px-[14px] rounded-[8px] border-0 bg-[#1f6f8b] text-[13px] font-medium text-white cursor-pointer hover:bg-[#175a72]"
                  >
                    Cập nhật mật khẩu
                  </button>
                </form>
              )}

              {/* Secondary tabs empty states */}
              {['linked', 'emails', 'watchlist_info', 'updates', 'support'].includes(activeTab) && (
                <div className="border border-[#e4e4ea] rounded-[8px] p-[16px]">
                  <p className="text-[13px] text-[#75757f] m-0 mb-[14px]">
                    Mục {activeLabel} hiện chưa có cấu hình bổ sung. Quay lại Gói &amp; Thanh toán để quản lý gói thành viên.
                  </p>
                  <button type="button" onClick={() => setActiveTab('billing')} className={zBtnClass}>
                    Quay lại Gói &amp; Thanh toán
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
