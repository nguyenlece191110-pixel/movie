import React, { useEffect, useState } from 'react';
import {
  PLAN_SPECS,
  activateLicenseKey,
  changeUserPassword,
  checkVietQrOrderStatus,
  createVietQrOrder,
  evaluatePasswordStrength,
  getPlanSpec,
  removeDeviceHwid,
  updateUserProfile,
} from '../utils/authStorage';
import { getDeviceHwid, getDeviceLabel } from '../utils/hwid';

const NAV_GROUPS = [
  {
    title: 'Tài khoản',
    items: [
      { id: 'profile', label: 'Hồ sơ', icon: 'user' },
      {
        id: 'linked',
        label: 'Liên kết',
        icon: 'at',
        children: [
          { id: 'emails', label: 'Thông báo Email', icon: 'mail' },
          { id: 'watchlist_info', label: 'Dữ liệu & Lịch sử', icon: 'calendar' },
        ],
      },
    ],
  },
  {
    title: 'Gói & Dịch vụ',
    items: [
      { id: 'billing', label: 'Gói & Thanh toán', icon: 'currency' },
      { id: 'key', label: 'Mã kích hoạt (Key)', icon: 'key', badge: 'New', dot: true },
      { id: 'security', label: 'Bảo mật & Thiết bị', icon: 'shield' },
    ],
  },
  {
    title: 'Khác',
    items: [
      { id: 'updates', label: 'Nhật ký cập nhật', icon: 'sparkle' },
      { id: 'support', label: 'Hỗ trợ', icon: 'chat' },
      { id: 'logout', label: 'Đăng xuất', icon: 'logout' },
    ],
  },
];

const AVATAR_COLORS = ['#e50914', '#1f6f8b', '#6366f1', '#10b981', '#f59e0b'];

const PLANS = [PLAN_SPECS.Free, PLAN_SPECS.Pro, PLAN_SPECS.Studio];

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
  watchlistCount,
}) {
  const [activeTab, setActiveTab] = useState('billing');
  const [yearlyBilling, setYearlyBilling] = useState(false);

  // Profile form state
  const [displayName, setDisplayName] = useState(userProfile?.name || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [birthday, setBirthday] = useState(userProfile?.birthday || '');
  const [country, setCountry] = useState(userProfile?.country || 'Việt Nam');
  const [language, setLanguage] = useState(userProfile?.language || 'Tiếng Việt');
  const [avatarColor, setAvatarColor] = useState(userProfile?.avatarColor || '#e50914');
  const [bio, setBio] = useState(userProfile?.bio || '');

  // Billing & Key state (never pre-fill already-used key)
  const [licenseInput, setLicenseInput] = useState('');
  const [checkoutPlan, setCheckoutPlan] = useState(null); // null | 'Pro' | 'Studio'
  const [transferOrderId, setTransferOrderId] = useState('');
  const [copiedTransfer, setCopiedTransfer] = useState(false);

  // Security & HWID devices state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const currentHwid = userProfile?.currentHwid || getDeviceHwid();
  const registeredDevices =
    Array.isArray(userProfile?.registeredDevices) && userProfile.registeredDevices.length > 0
      ? userProfile.registeredDevices
      : [{ hwid: currentHwid, label: getDeviceLabel(), addedAt: new Date().toISOString() }];

  // Email & Linked prefs
  const [emailPrefs, setEmailPrefs] = useState({
    newReleases: true,
    securityAlerts: true,
    billingReceipts: true,
  });
  const [linkedApps, setLinkedApps] = useState({ google: true, apple: false });

  // Support ticket
  const [supportTopic, setSupportTopic] = useState('Lỗi phát phim / Sub');
  const [supportMsg, setSupportMsg] = useState('');

  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!isOpen) return;
    setDisplayName(userProfile?.name || '');
    setPhone(userProfile?.phone || '');
    setBirthday(userProfile?.birthday || '');
    setCountry(userProfile?.country || 'Việt Nam');
    setLanguage(userProfile?.language || 'Tiếng Việt');
    setAvatarColor(userProfile?.avatarColor || '#e50914');
    setBio(userProfile?.bio || '');
    setLicenseInput('');
    setFeedback({ type: '', text: '' });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, userProfile]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const pendingList = (userProfile?.invoices || []).filter(
      (inv) => inv.status === 'Chờ đối soát ngân hàng'
    );
    if (pendingList.length === 0) return undefined;

    const timer = setInterval(() => {
      verifyPendingInvoice(pendingList[0], true);
    }, 3500);
    return () => clearInterval(timer);
  }, [isOpen, userProfile?.invoices]);

  if (!isOpen) return null;

  const currentPlan = userProfile?.plan || 'Free';
  const planSpec = getPlanSpec(currentPlan);
  const isPro = currentPlan !== 'Free';
  const bandwidthUsed = Number(userProfile?.bandwidthUsedGb) || 0;
  const creditsPct = planSpec.unlimitedBandwidth
    ? Math.min(100, Math.max(4, Math.round((bandwidthUsed / 200) * 100)))
    : Math.min(100, Math.round((bandwidthUsed / planSpec.bandwidthLimitGb) * 100));
  const pwStrength = evaluatePasswordStrength(newPw);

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
    const res = updateUserProfile({
      email: userProfile?.email,
      name: displayName,
      phone,
      birthday,
      country,
      language,
      avatarColor,
      bio,
    });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    onUpdateUser({ ...userProfile, ...res.user });
    setFeedback({ type: 'success', text: 'Đã lưu đầy đủ thông tin hồ sơ tài khoản.' });
  };

  const handleOpenCheckout = (planId) => {
    setCheckoutPlan(planId);
    setTransferOrderId(`LF${Math.floor(100000 + Math.random() * 900000)}`);
    setCopiedTransfer(false);
  };

  const handleConfirmCheckout = async (e) => {
    e.preventDefault();
    if (!checkoutPlan) return;
    const memo = `LUMIFLIX ${checkoutPlan.toUpperCase()} ${transferOrderId}`;
    const amountVnd = yearlyBilling
      ? PLAN_SPECS[checkoutPlan].yearlyPrice
      : PLAN_SPECS[checkoutPlan].monthlyPrice;
    const amount = yearlyBilling
      ? PLAN_SPECS[checkoutPlan].yearlyLabel
      : PLAN_SPECS[checkoutPlan].monthlyLabel;

    // Register pending order on Rust billing server
    await createVietQrOrder({
      orderId: transferOrderId,
      email: userProfile?.email || '',
      plan: checkoutPlan,
      amountVnd,
      memo,
    });

    // Record pending bank transfer order (never self-activate without real bank verification)
    const pendingInvoice = {
      id: transferOrderId,
      date: new Date().toLocaleDateString('vi-VN'),
      plan: checkoutPlan,
      amount,
      memo,
      status: 'Chờ đối soát ngân hàng',
    };

    const nextInvoices = [pendingInvoice, ...(userProfile?.invoices || [])].slice(0, 10);
    setCheckoutPlan(null);
    onUpdateUser({
      ...userProfile,
      invoices: nextInvoices,
    });
    setFeedback({
      type: 'success',
      text: `Đã tạo đơn #${transferOrderId} (${amount} · ${memo}). Hệ thống đang tự kiểm tra giao dịch Techcombank mỗi 3 giây.`,
    });
  };

  const verifyPendingInvoice = async (inv, silent = false) => {
    const res = await checkVietQrOrderStatus(inv.id);
    if (res?.ok && res.status === 'paid') {
      const updatedInvoices = (userProfile?.invoices || []).map((item) =>
        item.id === inv.id ? { ...item, status: 'Đã thanh toán' } : item
      );
      onUpdateUser({
        ...userProfile,
        plan: res.plan || inv.plan,
        renewalDate: res.renewalDate || '15/12/2027',
        paymentMethod: 'VietQR Techcombank',
        invoices: updatedInvoices,
      });
      setFeedback({
        type: 'success',
        text: `Thanh toán đơn #${inv.id} thành công! Đã kích hoạt gói ${res.plan || inv.plan}.`,
      });
      return true;
    }
    if (!silent) {
      setFeedback({
        type: 'error',
        text: `Đơn #${inv.id} vẫn đang chờ Techcombank đối soát. Nếu vừa chuyển khoản, thử lại sau vài giây.`,
      });
    }
    return false;
  };

  const handleRemoveHwid = (hwid) => {
    const res = removeDeviceHwid({ email: userProfile?.email, hwid });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    onUpdateUser({ ...userProfile, registeredDevices: res.registeredDevices });
    setFeedback({ type: 'success', text: `Đã gỡ thiết bị (${hwid}).` });
  };

  const handleCopyTransferMemo = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTransfer(true);
      setTimeout(() => setCopiedTransfer(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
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
    setLicenseInput('');
    setFeedback({
      type: 'success',
      text: `Đã kích hoạt thành công gói ${res.plan}.`,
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

  const handleSendSupport = (e) => {
    e.preventDefault();
    if (!supportMsg.trim()) {
      setFeedback({ type: 'error', text: 'Vui lòng nhập nội dung cần hỗ trợ.' });
      return;
    }
    const ticketId = `LF-${Math.floor(1000 + Math.random() * 9000)}`;
    setSupportMsg('');
    setFeedback({
      type: 'success',
      text: `Đã tiếp nhận yêu cầu #${ticketId} (${supportTopic}). Chúng tôi sẽ phản hồi qua email.`,
    });
  };

  const zBtnClass =
    'inline-flex items-center gap-[8px] h-[32px] px-[12px] border border-white/15 rounded-[8px] bg-[#16171f] text-[#f3f2f0] text-[13px] font-medium tracking-[-0.006em] shadow-[0_1px_2px_rgba(0,0,0,0.4)] cursor-pointer transition-all duration-150 hover:bg-[#1e202b] hover:border-white/25 active:translate-y-[1px]';

  const inputClass =
    'w-full h-[38px] px-[12px] rounded-[8px] border border-white/15 bg-[#0c0d12] text-[13.5px] text-white placeholder:text-[#7d7b78] focus:outline-none focus:border-[#e50914]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt tài khoản LUMIFLIX"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#060608] text-[#f3f2f0] [font-variant-numeric:tabular-nums]"
    >
      <div className="flex flex-col min-[881px]:flex-row items-stretch min-h-screen">
        {/* Left Navigation Column */}
        <div className="flex-none min-[881px]:w-[300px] min-[1181px]:w-[500px] flex justify-start min-[881px]:justify-end p-[20px] min-[881px]:pt-[20px] min-[881px]:pr-[30px] min-[881px]:pb-[28px] min-[881px]:pl-[20px] min-[1181px]:pl-[24px]">
          <nav aria-label="Cài đặt tài khoản" className="w-full min-[881px]:w-[232px] flex flex-col h-full min-[881px]:sticky min-[881px]:top-[20px]">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-[10px] py-[6px] px-[8px] m-0 mb-[24px] -ml-[8px] rounded-[8px] bg-transparent border-0 text-[13.5px] font-medium tracking-[-0.006em] text-[#f3f2f0] cursor-pointer transition-colors hover:bg-white/8"
            >
              <span className="text-[#9a9aa5]"><SmallIcon name="close" /></span>
              <span>Thoát cài đặt</span>
            </button>

            {NAV_GROUPS.map((grp, idx) => (
              <div key={grp.title} className={idx > 0 ? 'mt-[24px]' : ''}>
                <p className="m-0 mb-[8px] px-[8px] text-[12px] font-medium text-[#7d7b78] tracking-[-0.002em]">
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
                              ? 'bg-white/10 text-white font-medium'
                              : item.id === 'logout'
                                ? 'bg-transparent text-[#ff6b6b] hover:bg-[#e50914]/15'
                                : 'bg-transparent text-[#b0aeaa] hover:bg-white/6 hover:text-white'
                          }`}
                        >
                          {item.dot && (
                            <span aria-hidden="true" className="absolute -left-[16px] top-1/2 -translate-y-1/2 w-[5px] h-[5px] rounded-full bg-[#e50914]" />
                          )}
                          <span className={`shrink-0 ${isActive ? 'text-white' : item.id === 'logout' ? 'text-[#ff6b6b]' : 'text-[#7d7b78] group-hover:text-[#b0aeaa]'}`}>
                            <SmallIcon name={item.icon} />
                          </span>
                          <span className="truncate">{item.label}</span>
                          {item.badge && (
                            <span className="ml-auto text-[11px] text-[#b0aeaa] bg-white/8 rounded-[5px] px-[6px] py-[2px] leading-[1.3]">
                              {item.badge}
                            </span>
                          )}
                        </button>

                        {item.children && (
                          <div className="relative pl-[20px]">
                            <span aria-hidden="true" className="absolute left-[9px] -top-[4px] bottom-[15px] w-[1px] bg-white/12" />
                            {item.children.map((child) => {
                              const childActive = activeTab === child.id;
                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  onClick={() => handleNavClick(child.id)}
                                  className={`group relative w-full flex items-center gap-[10px] h-[30px] px-[8px] rounded-[8px] border-0 text-[13.5px] tracking-[-0.006em] cursor-pointer transition-colors ${
                                    childActive
                                      ? 'bg-white/10 text-white font-medium'
                                      : 'bg-transparent text-[#b0aeaa] hover:bg-white/6 hover:text-white'
                                  }`}
                                >
                                  <span aria-hidden="true" className="absolute -left-[11px] top-1/2 w-[8px] h-[1px] bg-white/12" />
                                  <span className="shrink-0 text-[#7d7b78]"><SmallIcon name={child.icon} /></span>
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
          </nav>
        </div>

        {/* Right Main Panel */}
        <div className="flex-1 min-w-0 flex flex-col px-[16px] pb-[24px] min-[881px]:px-0 min-[881px]:pr-[12px] min-[881px]:pb-0">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-[7px] pt-[24px] pb-[15px] pl-[4px] text-[13px] text-[#7d7b78] tracking-[-0.004em]">
            <button type="button" onClick={onClose} className="bg-transparent border-0 p-0 text-[#7d7b78] hover:text-[#b0aeaa] cursor-pointer">
              LUMIFLIX
            </button>
            <span className="text-white/20">/</span>
            <button type="button" onClick={() => setActiveTab('billing')} className="bg-transparent border-0 p-0 text-[#7d7b78] hover:text-[#b0aeaa] cursor-pointer">
              Tài khoản
            </button>
            <span className="text-white/20">/</span>
            <span className="text-[#f3f2f0] font-medium">{activeLabel}</span>
          </div>

          <div className="flex-1 bg-[#101014] border border-white/10 rounded-[12px] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] pt-[36px] px-[24px] sm:px-[34px] pb-[56px]">
            <div className="max-w-[660px]">
              <h1 className="text-[20px] font-semibold tracking-[-0.022em] m-0 mb-[28px] leading-[1.2] text-white">
                {activeLabel}
              </h1>

              {feedback.text && (
                <div
                  role="status"
                  className={`mb-[20px] px-[12px] py-[9px] rounded-[8px] border text-[13px] ${
                    feedback.type === 'error'
                      ? 'border-[#e50914]/45 bg-[#e50914]/15 text-[#ff8a8a]'
                      : 'border-[#38bdf8]/40 bg-[#38bdf8]/12 text-[#7dd3fc]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {/* TAB: Gói & Thanh toán */}
              {activeTab === 'billing' && (
                <div className="space-y-[32px]">
                  <section>
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 text-white">
                      Gói thành viên hiện tại
                    </h2>
                    <p className="text-[13px] text-[#9a9aa5] mt-[5px] mb-0">
                      Thông tin gói xem phim, chu kỳ và hạn mức thiết bị
                    </p>

                    <div className="mt-[16px] border border-white/10 rounded-[8px] py-[12px] px-[14px] bg-[#14151c]">
                      <div className="flex items-center gap-[16px] h-[29px]">
                        <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#9a9aa5] text-[13px]">
                          <span className="text-[#7d7b78]"><SmallIcon name="tag" /></span>
                          Gói hiện tại
                        </span>
                        <span className="text-[13px] text-[#f3f2f0] flex items-center gap-[7px]">
                          <span className="text-[12px] leading-[1.4] py-[2px] px-[8px] rounded-[5px] bg-[#e50914]/20 text-[#ff6b6b] shadow-[inset_0_0_0_1px_rgba(229,9,20,0.4)]">
                            {currentPlan}
                          </span>
                          {!isPro && (
                            <span className="text-[12px] leading-[1.4] py-[2px] px-[8px] rounded-[5px] bg-white/8 text-[#b0aeaa]">
                              Trial
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-[16px] h-[29px]">
                        <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#9a9aa5] text-[13px]">
                          <span className="text-[#7d7b78]"><SmallIcon name="calSimple" /></span>
                          Chu kỳ thanh toán
                        </span>
                        <span className="text-[13px] text-[#f3f2f0]">
                          {yearlyBilling || isPro ? 'Theo năm' : 'Hàng tháng'}
                        </span>
                      </div>
                      <div className="flex items-center gap-[16px] h-[29px]">
                        <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#9a9aa5] text-[13px]">
                          <span className="text-[#7d7b78]"><SmallIcon name="calCheck" /></span>
                          Ngày gia hạn
                        </span>
                        <span className="text-[13px] text-[#f3f2f0]">
                          {userProfile?.renewalDate || '15/01/2027'}
                        </span>
                      </div>
                      <div className="flex items-center gap-[16px] h-[29px]">
                        <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#9a9aa5] text-[13px]">
                          <span className="text-[#7d7b78]"><SmallIcon name="users" /></span>
                          Thiết bị (HWID)
                        </span>
                        <span className="text-[13px] text-[#f3f2f0]">
                          {registeredDevices.length} / {planSpec.maxDevices} thiết bị
                        </span>
                      </div>
                      <div className="flex items-center gap-[16px] h-[29px]">
                        <span className="flex items-center gap-[9px] w-[136px] sm:w-[172px] shrink-0 text-[#9a9aa5] text-[13px]">
                          <span className="text-[#7d7b78]"><SmallIcon name="coin" /></span>
                          Lưu lượng / kỳ
                        </span>
                        <span className="text-[13px] text-[#f3f2f0]">
                          {planSpec.unlimitedBandwidth ? 'Không giới hạn' : `${planSpec.bandwidthLimitGb} GB`}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-[10px] mt-[14px]">
                      <button type="button" onClick={() => setActiveTab('key')} className={zBtnClass}>
                        <span className="text-[#9a9aa5]"><SmallIcon name="arrowUp" /></span>
                        {isPro ? 'Đổi mã Key' : 'Kích hoạt Key'}
                      </button>
                      <button type="button" onClick={() => setYearlyBilling((v) => !v)} className={zBtnClass}>
                        <span className="text-[#9a9aa5]"><SmallIcon name="arrowUp" /></span>
                        {yearlyBilling ? 'Xem giá theo tháng' : 'Tiết kiệm 17% theo năm'}
                      </button>
                    </div>
                  </section>

                  {/* Bảng các gói & Nâng cấp bằng thanh toán */}
                  <section>
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 text-white">
                      Các gói dịch vụ
                    </h2>
                    <p className="text-[13px] text-[#9a9aa5] mt-[5px] mb-[14px]">
                      Gói chỉ được kích hoạt sau khi thanh toán thành công hoặc nạp Key bản quyền
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-[12px]">
                      {PLANS.map((plan) => {
                        const isSelected = currentPlan === plan.id;
                        const canUpgrade = plan.id !== 'Free' && !isSelected;
                        return (
                          <div
                            key={plan.id}
                            className={`rounded-[8px] border p-[14px] flex flex-col justify-between ${
                              isSelected
                                ? 'border-[#e50914] bg-[#e50914]/10'
                                : 'border-white/10 bg-[#14151c]'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-[6px]">
                                <span className="text-[14px] font-bold text-white">{plan.name}</span>
                                {plan.popular && (
                                  <span className="text-[10px] font-bold px-[6px] py-[1px] rounded-[4px] bg-[#e50914] text-white">
                                    Phổ biến
                                  </span>
                                )}
                              </div>
                              <div className="text-[18px] font-extrabold text-white mb-[8px]">
                                {yearlyBilling ? plan.yearlyLabel : plan.monthlyLabel}
                                <span className="text-[11px] font-normal text-[#9a9aa5]">
                                  {plan.id === 'Free' ? '' : yearlyBilling ? ' /năm' : ' /tháng'}
                                </span>
                              </div>
                              <p className="text-[12px] text-[#b0aeaa] m-0 mb-[3px]">
                                {plan.qualityLabel} · {plan.maxDevices} thiết bị (HWID)
                              </p>
                              <p className="text-[12px] text-[#7d7b78] m-0 mb-[14px]">
                                {plan.unlimitedBandwidth ? 'Không giới hạn lưu lượng' : `${plan.bandwidthLimitGb} GB / tháng`}
                              </p>
                            </div>

                            {isSelected ? (
                              <span className="w-full h-[32px] rounded-[6px] text-[12.5px] font-semibold bg-white/12 text-white flex items-center justify-center">
                                Đang sử dụng
                              </span>
                            ) : canUpgrade ? (
                              <button
                                type="button"
                                onClick={() => handleOpenCheckout(plan.id)}
                                className="w-full h-[32px] rounded-[6px] text-[12.5px] font-semibold border-0 bg-[#e50914] text-white cursor-pointer hover:bg-[#c11119] transition-colors"
                              >
                                Nạp gói {plan.name}
                              </button>
                            ) : (
                              <span className="w-full h-[32px] rounded-[6px] text-[12px] font-medium bg-white/5 text-[#7d7b78] flex items-center justify-center">
                                Gói cơ bản
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* VietQR Transfer Checkout Box (No Visa/Card) */}
                    {checkoutPlan && (
                      <form
                        onSubmit={handleConfirmCheckout}
                        className="mt-[14px] rounded-[10px] border border-[#e50914]/45 bg-[#14151c] p-[18px] space-y-[14px]"
                      >
                        <div className="flex items-center justify-between gap-[10px]">
                          <div>
                            <div className="text-[14px] font-bold text-white">
                              Quét mã QR chuyển khoản · Gói {checkoutPlan}
                            </div>
                            <div className="text-[12px] text-[#9a9aa5] mt-[2px]">
                              Chuyển khoản đúng nội dung bên dưới để kích hoạt gói tự động (không hỗ trợ thẻ Visa/Mastercard)
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCheckoutPlan(null)}
                            className="bg-transparent border-0 text-[12px] text-[#9a9aa5] hover:text-white cursor-pointer shrink-0"
                          >
                            Đóng
                          </button>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-[18px] rounded-[8px] border border-white/10 bg-[#0c0d12] p-[16px]">
                          {/* Real Techcombank VietQR Image */}
                          <div className="w-[180px] shrink-0 rounded-[8px] overflow-hidden border border-white/15 bg-white">
                            <img
                              src="/vietqr-tcb.png"
                              alt="Mã VietQR Techcombank - NGUYEN HUU TUAN ANH"
                              className="w-full h-auto block"
                            />
                          </div>

                          <div className="flex-1 w-full space-y-[8px] text-[13px]">
                            <div className="flex items-center justify-between gap-[8px]">
                              <span className="text-[#9a9aa5]">Ngân hàng</span>
                              <span className="font-semibold text-white">Techcombank · Napas 247</span>
                            </div>
                            <div className="flex items-center justify-between gap-[8px]">
                              <span className="text-[#9a9aa5]">Số tài khoản</span>
                              <span className="font-mono font-semibold text-white">252****789</span>
                            </div>
                            <div className="flex items-center justify-between gap-[8px]">
                              <span className="text-[#9a9aa5]">Chủ tài khoản</span>
                              <span className="font-semibold text-white">NGUYEN HUU TUAN ANH</span>
                            </div>
                            <div className="flex items-center justify-between gap-[8px]">
                              <span className="text-[#9a9aa5]">Số tiền</span>
                              <span className="font-bold text-[#ff6b6b]">
                                {yearlyBilling ? PLAN_SPECS[checkoutPlan].yearlyLabel : PLAN_SPECS[checkoutPlan].monthlyLabel}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-[8px] pt-[6px] border-t border-white/10">
                              <span className="text-[#9a9aa5]">Nội dung CK</span>
                              <button
                                type="button"
                                onClick={() => handleCopyTransferMemo(`LUMIFLIX ${checkoutPlan.toUpperCase()} ${transferOrderId}`)}
                                className="inline-flex items-center gap-[6px] px-[8px] py-[3px] rounded-[5px] border border-white/15 bg-white/8 font-mono text-[12px] font-bold text-[#7dd3fc] cursor-pointer hover:border-[#7dd3fc]"
                              >
                                <span>{`LUMIFLIX ${checkoutPlan.toUpperCase()} ${transferOrderId}`}</span>
                                <span className="text-[10.5px] font-sans font-normal text-white/80">
                                  {copiedTransfer ? '✓ Đã copy' : 'Copy'}
                                </span>
                              </button>
                            </div>
                            <p className="text-[11.5px] text-[#7d7b78] m-0 pt-[4px] leading-[1.45]">
                              Hệ thống kiểm tra giao dịch thật qua Techcombank. Nếu dùng thử nhanh, vui lòng nhập Key tại mục Mã kích hoạt.
                            </p>
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="h-[36px] px-[18px] rounded-[8px] border-0 bg-[#e50914] text-[13px] font-bold text-white cursor-pointer hover:bg-[#c11119]"
                        >
                          Tôi đã chuyển khoản · Gửi kiểm tra giao dịch
                        </button>
                      </form>
                    )}
                  </section>

                  {/* Usage meter */}
                  <section>
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 text-white">
                      Mức sử dụng lưu lượng
                    </h2>
                    <div className="mt-[12px] border border-white/10 rounded-[8px] bg-[#14151c] pt-[13px] px-[14px] pb-[15px]">
                      <div className="flex items-baseline justify-between gap-[16px]">
                        <span className="text-[13px] text-[#9a9aa5]">Đã sử dụng trong chu kỳ</span>
                        <span className="text-[13px] text-[#f3f2f0]">
                          {planSpec.unlimitedBandwidth
                            ? `${bandwidthUsed} GB / Không giới hạn`
                            : `${bandwidthUsed} / ${planSpec.bandwidthLimitGb} GB`}
                        </span>
                      </div>
                      <div
                        className="mt-[11px] h-[6px] rounded-full bg-white/10 overflow-hidden"
                        role="progressbar"
                        aria-valuenow={bandwidthUsed}
                        aria-valuemin={0}
                        aria-valuemax={planSpec.bandwidthLimitGb || 200}
                      >
                        <div
                          style={{
                            width: `${creditsPct}%`,
                            background: 'linear-gradient(90deg, #b20710, #e50914)',
                          }}
                          className="h-full rounded-full transition-all duration-300"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Lịch sử nạp gói & Hóa đơn (Không dùng Visa/thẻ) */}
                  <section>
                    <h2 className="text-[14px] font-semibold tracking-[-0.014em] m-0 text-white">
                      Lịch sử nạp gói &amp; Hóa đơn
                    </h2>
                    <div className="mt-[12px] border border-white/10 rounded-[8px] bg-[#14151c] p-[14px] space-y-[10px]">
                      <div className="flex items-center gap-[10px] text-[13px] text-[#b0aeaa]">
                        <span className="text-[#9a9aa5]"><SmallIcon name="card" /></span>
                        <span>Chỉ hỗ trợ chuyển khoản VietQR / Mã kích hoạt (không hỗ trợ thẻ Visa/Mastercard)</span>
                      </div>

                      {(userProfile?.invoices || []).length === 0 ? (
                        <p className="text-[12.5px] text-[#7d7b78] m-0 pt-[6px] border-t border-white/8">
                          Chưa có giao dịch nạp gói nào.
                        </p>
                      ) : (
                        <div className="pt-[10px] border-t border-white/8 text-[12.5px] space-y-[6px]">
                          {userProfile.invoices.map((inv) => {
                            const isPaid = inv.status === 'Đã thanh toán';
                            return (
                              <div key={inv.id} className="flex flex-wrap items-center justify-between gap-[8px] py-[4px] text-[#b0aeaa]">
                                <span>#{inv.id} · Gói {inv.plan} ({inv.amount})</span>
                                <div className="flex items-center gap-[8px]">
                                  <span className={isPaid ? 'text-emerald-400 font-semibold' : 'text-[#7dd3fc]'}>
                                    {inv.status}
                                  </span>
                                  {!isPaid && (
                                    <button
                                      type="button"
                                      onClick={() => verifyPendingInvoice(inv, false)}
                                      className="px-[8px] py-[3px] rounded-[5px] border border-white/15 bg-white/[0.06] hover:bg-white/[0.14] text-[11px] font-medium text-white cursor-pointer"
                                    >
                                      Kiểm tra ngay
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB: Mã kích hoạt (Key) */}
              {activeTab === 'key' && (
                <div className="space-y-[20px]">
                  {userProfile?.licenseKey && (
                    <div className="px-[14px] py-[12px] rounded-[8px] border border-[#38bdf8]/35 bg-[#38bdf8]/10">
                      <div className="text-[12px] font-semibold text-[#7dd3fc]">
                        Gói {currentPlan} đang hoạt động
                      </div>
                      <div className="text-[12.5px] text-[#b0aeaa] mt-[2px]">
                        Tài khoản đã được kích hoạt bản quyền. Mã Key đã sử dụng được ẩn để bảo mật.
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleActivateKey} className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] space-y-[14px]">
                    <div>
                      <label htmlFor="license-key-input" className="block text-[12px] font-medium text-[#9a9aa5] mb-[6px]">
                        Nhập mã kích hoạt (Key)
                      </label>
                      <input
                        id="license-key-input"
                        type="text"
                        autoComplete="off"
                        value={licenseInput}
                        onChange={(e) => {
                          setLicenseInput(e.target.value.toUpperCase());
                          setFeedback({ type: '', text: '' });
                        }}
                        placeholder="Nhập mã kích hoạt"
                        className={`${inputClass} font-mono`}
                      />
                    </div>

                    <button
                      type="submit"
                      className="h-[34px] px-[16px] rounded-[8px] border-0 bg-[#e50914] text-[13px] font-semibold text-white cursor-pointer hover:bg-[#c11119]"
                    >
                      Kích hoạt Key ngay
                    </button>
                  </form>
                </div>
              )}

              {/* TAB: Hồ sơ đầy đủ */}
              {activeTab === 'profile' && (
                <form onSubmit={handleProfileSave} className="border border-white/10 bg-[#14151c] rounded-[8px] p-[18px] space-y-[16px]">
                  <div className="flex flex-wrap items-center justify-between gap-[14px] pb-[14px] border-b border-white/8">
                    <div className="flex items-center gap-[12px]">
                      <span
                        style={{ backgroundColor: avatarColor }}
                        className="w-[48px] h-[48px] rounded-[8px] flex items-center justify-center text-[20px] font-bold text-white"
                      >
                        {userProfile?.initial || 'L'}
                      </span>
                      <div>
                        <div className="text-[15px] font-semibold text-white">{displayName || userProfile?.name}</div>
                        <div className="text-[12.5px] text-[#9a9aa5]">
                          {userProfile?.email || 'Chưa có email'} · Gói {currentPlan}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-[6px]">
                      {AVATAR_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setAvatarColor(c)}
                          aria-label={`Chọn màu avatar ${c}`}
                          style={{ backgroundColor: c }}
                          className={`w-[20px] h-[20px] rounded-full cursor-pointer border-2 ${
                            avatarColor === c ? 'border-white scale-110' : 'border-transparent'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                    <div>
                      <label htmlFor="profile-name-input" className="block text-[12px] font-medium text-[#9a9aa5] mb-[6px]">
                        Tên hiển thị
                      </label>
                      <input
                        id="profile-name-input"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-email-ro" className="block text-[12px] font-medium text-[#9a9aa5] mb-[6px]">
                        Email tài khoản
                      </label>
                      <input
                        id="profile-email-ro"
                        type="text"
                        disabled
                        value={userProfile?.email || 'Chưa liên kết'}
                        className={`${inputClass} opacity-65 cursor-not-allowed`}
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-phone" className="block text-[12px] font-medium text-[#9a9aa5] mb-[6px]">
                        Số điện thoại
                      </label>
                      <input
                        id="profile-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Nhập số điện thoại"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-birthday" className="block text-[12px] font-medium text-[#9a9aa5] mb-[6px]">
                        Ngày sinh
                      </label>
                      <input
                        id="profile-birthday"
                        type="date"
                        value={birthday}
                        onChange={(e) => setBirthday(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-country" className="block text-[12px] font-medium text-[#9a9aa5] mb-[6px]">
                        Quốc gia / Khu vực
                      </label>
                      <select
                        id="profile-country"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className={inputClass}
                      >
                        <option value="Việt Nam">Việt Nam</option>
                        <option value="Singapore">Singapore</option>
                        <option value="Nhật Bản">Nhật Bản</option>
                        <option value="Hoa Kỳ">Hoa Kỳ</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="profile-lang" className="block text-[12px] font-medium text-[#9a9aa5] mb-[6px]">
                        Ngôn ngữ phụ đề ưu tiên
                      </label>
                      <select
                        id="profile-lang"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className={inputClass}
                      >
                        <option value="Tiếng Việt">Tiếng Việt</option>
                        <option value="English">English</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="profile-bio" className="block text-[12px] font-medium text-[#9a9aa5] mb-[6px]">
                      Ghi chú hồ sơ
                    </label>
                    <input
                      id="profile-bio"
                      type="text"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Thể loại phim yêu thích..."
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    className="h-[34px] px-[16px] rounded-[8px] border-0 bg-[#e50914] text-[13px] font-semibold text-white cursor-pointer hover:bg-[#c11119]"
                  >
                    Lưu toàn bộ hồ sơ
                  </button>

                  {/* iOS VLC / SenPlayer M3U Playlist Box */}
                  {userProfile?.playlistToken && (
                    <div className="mt-[8px] border border-white/10 bg-[#14151c] rounded-[8px] p-[14px] space-y-[8px]">
                      <div className="flex items-center justify-between gap-[8px]">
                        <div>
                          <div className="text-[13px] font-semibold text-white">
                            Xem trên iPhone / iPad (VLC · SenPlayer · Infuse)
                          </div>
                          <div className="text-[12px] text-[#9a9aa5]">
                            Dán link Playlist .m3u này vào app VLC trên iOS để xem toàn bộ kho phim không cần cài .ipa.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            const url = `https://lumiflix-rust-api.onrender.com/api/v1/playlist.m3u?email=${encodeURIComponent(
                              userProfile.email || ''
                            )}&token=${encodeURIComponent(userProfile.playlistToken)}`;
                            try {
                              await navigator.clipboard.writeText(url);
                              setFeedback({ type: 'success', text: 'Đã copy link Playlist .m3u cho iOS (VLC/SenPlayer).' });
                            } catch {
                              setFeedback({ type: 'error', text: url });
                            }
                          }}
                          className="shrink-0 h-[32px] px-[12px] rounded-[6px] border border-white/15 bg-white/[0.08] hover:bg-white/[0.16] text-[12px] font-semibold text-white cursor-pointer"
                        >
                          Copy link .m3u
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}

              {/* TAB: Bảo mật & Thiết bị */}
              {activeTab === 'security' && (
                <div className="space-y-[24px]">
                  <form onSubmit={handlePasswordChange} className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] space-y-[12px]">
                    <h2 className="text-[14px] font-semibold text-white m-0">Đổi mật khẩu (PBKDF2-SHA256)</h2>
                    <input
                      type="password"
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      placeholder="Mật khẩu hiện tại"
                      className={inputClass}
                    />
                    <input
                      type="password"
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="Mật khẩu mới (≥ 8 ký tự, Hoa, thường, số)"
                      className={inputClass}
                    />
                    {newPw.length > 0 && (
                      <div className="text-[12px] text-[#9a9aa5]">
                        Độ mạnh: <span className={pwStrength.isValid ? 'text-[#4ade80] font-semibold' : 'text-[#fbbf24] font-semibold'}>{pwStrength.label}</span>
                      </div>
                    )}
                    <input
                      type="password"
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới"
                      className={inputClass}
                    />
                    <button
                      type="submit"
                      className="h-[34px] px-[16px] rounded-[8px] border-0 bg-[#e50914] text-[13px] font-semibold text-white cursor-pointer hover:bg-[#c11119]"
                    >
                      Cập nhật mật khẩu
                    </button>
                  </form>

                  <div className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] flex items-center justify-between gap-[12px]">
                    <div>
                      <div className="text-[13.5px] font-semibold text-white">Xác thực 2 bước (2FA)</div>
                      <div className="text-[12.5px] text-[#9a9aa5]">Bảo vệ tài khoản khi đăng nhập thiết bị lạ</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={twoFactorEnabled}
                      onClick={() => {
                        setTwoFactorEnabled((v) => !v);
                        setFeedback({ type: 'success', text: !twoFactorEnabled ? 'Đã bật xác thực 2 bước.' : 'Đã tắt xác thực 2 bước.' });
                      }}
                      className={`w-[36px] h-[20px] rounded-full border-0 relative cursor-pointer transition-colors ${
                        twoFactorEnabled ? 'bg-[#e50914]' : 'bg-white/20'
                      }`}
                    >
                      <span className={`block absolute top-[2px] w-[16px] h-[16px] rounded-full bg-white transition-all ${twoFactorEnabled ? 'left-[18px]' : 'left-[2px]'}`} />
                    </button>
                  </div>

                  <div className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] space-y-[10px]">
                    <div className="flex items-center justify-between">
                      <div className="text-[13.5px] font-semibold text-white">
                        Thiết bị định danh HWID ({registeredDevices.length}/{planSpec.maxDevices})
                      </div>
                      <span className="text-[11.5px] text-[#9a9aa5]">
                        Gói {currentPlan} · Tối đa {planSpec.maxDevices} thiết bị
                      </span>
                    </div>
                    {registeredDevices.map((dev) => {
                      const isCurrent = dev.hwid === currentHwid;
                      return (
                        <div key={dev.hwid} className="flex items-center justify-between gap-[10px] py-[8px] border-t border-white/8 text-[13px]">
                          <div className="min-w-0">
                            <div className="text-white truncate">{dev.label}</div>
                            <div className="text-[11.5px] font-mono text-[#7d7b78] truncate">
                              HWID: {dev.hwid}
                            </div>
                          </div>
                          {isCurrent ? (
                            <span className="text-[11px] font-semibold px-[7px] py-[2px] rounded-[4px] bg-[#38bdf8]/15 text-[#7dd3fc] shrink-0">
                              Thiết bị này
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRemoveHwid(dev.hwid)}
                              className={zBtnClass}
                            >
                              Gỡ HWID
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB: Liên kết */}
              {activeTab === 'linked' && (
                <div className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] space-y-[12px]">
                  {[
                    { key: 'google', name: 'Tài khoản Google', desc: 'Đồng bộ đăng nhập nhanh' },
                    { key: 'apple', name: 'Apple ID', desc: 'Xem trên iPhone / Apple TV' },
                  ].map((app) => (
                    <div key={app.key} className="flex items-center justify-between py-[6px]">
                      <div>
                        <div className="text-[13.5px] font-semibold text-white">{app.name}</div>
                        <div className="text-[12px] text-[#9a9aa5]">{app.desc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLinkedApps((p) => ({ ...p, [app.key]: !p[app.key] }))}
                        className={zBtnClass}
                      >
                        {linkedApps[app.key] ? 'Đã liên kết' : 'Liên kết'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB: Thông báo Email */}
              {activeTab === 'emails' && (
                <div className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] space-y-[12px]">
                  {[
                    { key: 'newReleases', label: 'Thông báo phim & tập mới phát hành' },
                    { key: 'securityAlerts', label: 'Cảnh báo đăng nhập từ thiết bị mới' },
                    { key: 'billingReceipts', label: 'Gửi hóa đơn thanh toán & gia hạn Key' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between gap-[12px] text-[13px] text-white cursor-pointer">
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={emailPrefs[item.key]}
                        onChange={(e) => setEmailPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                        className="accent-[#e50914] w-[16px] h-[16px]"
                      />
                    </label>
                  ))}
                </div>
              )}

              {/* TAB: Dữ liệu & Lịch sử */}
              {activeTab === 'watchlist_info' && (
                <div className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] space-y-[14px]">
                  <div className="text-[13.5px] text-white">
                    Hiện có <span className="font-bold text-[#ff6b6b]">{watchlistCount}</span> phim trong Watchlist của bạn.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        window.localStorage.removeItem('kinolink.playbackProgress.v1');
                      } catch {
                        // Ignore
                      }
                      setFeedback({ type: 'success', text: 'Đã xóa lịch sử mốc thời gian xem dở.' });
                    }}
                    className={zBtnClass}
                  >
                    Xóa lịch sử tiến độ xem phim
                  </button>
                </div>
              )}

              {/* TAB: Nhật ký cập nhật */}
              {activeTab === 'updates' && (
                <div className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] space-y-[12px] text-[13px]">
                  <div className="pb-[10px] border-b border-white/8">
                    <div className="font-semibold text-white">v2.4 — Trình phát Netflix &amp; Trailer 30s</div>
                    <div className="text-[#9a9aa5] mt-[2px]">Hỗ trợ chọn chất lượng HLS, tua ±10s, xem trước thời gian và giới hạn trailer 30s.</div>
                  </div>
                  <div>
                    <div className="font-semibold text-white">v2.3 — Bảo mật PBKDF2 &amp; Liquid Glass</div>
                    <div className="text-[#9a9aa5] mt-[2px]">Mã hóa mật khẩu PBKDF2-SHA256, khóa chống dò mật khẩu và giao diện lọc Liquid Glass.</div>
                  </div>
                </div>
              )}

              {/* TAB: Hỗ trợ */}
              {activeTab === 'support' && (
                <form onSubmit={handleSendSupport} className="border border-white/10 bg-[#14151c] rounded-[8px] p-[16px] space-y-[12px]">
                  <select
                    value={supportTopic}
                    onChange={(e) => setSupportTopic(e.target.value)}
                    className={inputClass}
                  >
                    <option value="Lỗi phát phim / Sub">Lỗi phát phim / Phụ đề</option>
                    <option value="Kích hoạt Key & Thanh toán">Kích hoạt Key &amp; Thanh toán</option>
                    <option value="Yêu cầu thêm phim mới">Yêu cầu thêm phim mới</option>
                  </select>
                  <textarea
                    rows={3}
                    value={supportMsg}
                    onChange={(e) => setSupportMsg(e.target.value)}
                    placeholder="Mô tả vấn đề bạn gặp phải..."
                    className="w-full p-[12px] rounded-[8px] border border-white/15 bg-[#0c0d12] text-[13px] text-white placeholder:text-[#7d7b78] focus:outline-none focus:border-[#e50914]"
                  />
                  <button
                    type="submit"
                    className="h-[34px] px-[16px] rounded-[8px] border-0 bg-[#e50914] text-[13px] font-semibold text-white cursor-pointer hover:bg-[#c11119]"
                  >
                    Gửi yêu cầu hỗ trợ
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
