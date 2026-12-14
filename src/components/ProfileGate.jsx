import React, { useEffect, useState } from 'react';
import LumiflixLogo from './LumiflixLogo';
import {
  CLASSIC_AVATARS,
  CONAN_AVATARS,
  DORAEMON_AVATARS,
  LOL_AVATARS,
} from '../data/profileAvatars';

const PROFILES_KEY = 'lumiflix.profiles.v1';
const MAX_PROFILES = 5;

export const AVATAR_GRADIENTS = [
  { id: 'crimson', label: 'Đỏ', className: 'from-[#e50914] to-[#991b1b]' },
  { id: 'ocean', label: 'Xanh dương', className: 'from-[#0284c7] to-[#1e3a8a]' },
  { id: 'emerald', label: 'Xanh ngọc', className: 'from-[#059669] to-[#064e3b]' },
  { id: 'amber', label: 'Vàng cam', className: 'from-[#f59e0b] to-[#b45309]' },
  { id: 'violet', label: 'Tím', className: 'from-[#8b5cf6] to-[#4c1d95]' },
  { id: 'slate', label: 'Xám', className: 'from-[#64748b] to-[#1e293b]' },
];

export const AVATAR_PRESETS = CLASSIC_AVATARS;

const THEMED_BG_MAP = Object.fromEntries(
  [...DORAEMON_AVATARS, ...CONAN_AVATARS].map((a) => [a.id, a.bg])
);

const AVATAR_TABS = [
  { id: 'lol', label: 'LMHT' },
  { id: 'doraemon', label: 'Doraemon' },
  { id: 'conan', label: 'Conan' },
  { id: 'classic', label: 'Cổ điển' },
];

export function getGradientClass(gradientId) {
  return AVATAR_GRADIENTS.find((g) => g.id === gradientId)?.className || AVATAR_GRADIENTS[0].className;
}

function AvatarGlyph({ avatarId, initial }) {
  switch (avatarId) {
    /* ---- Doraemon characters ---- */
    case 'doraemon':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#0096d6" />
          <circle cx="32" cy="37" r="21" fill="#fff" />
          <ellipse cx="25" cy="22" rx="6.5" ry="7.8" fill="#fff" stroke="#1e293b" strokeWidth="1.8" />
          <ellipse cx="39" cy="22" rx="6.5" ry="7.8" fill="#fff" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="27" cy="23" r="2.2" fill="#111" />
          <circle cx="37" cy="23" r="2.2" fill="#111" />
          <circle cx="32" cy="30" r="4.5" fill="#e50914" />
          <circle cx="30.5" cy="28.5" r="1.3" fill="#fff" />
          <line x1="32" y1="34.5" x2="32" y2="46" stroke="#1e293b" strokeWidth="1.8" />
          <path d="M19 42c4 7 22 7 26 0" stroke="#1e293b" strokeWidth="2" fill="none" strokeLinecap="round" />
          <line x1="12" y1="33" x2="22" y2="35" stroke="#1e293b" strokeWidth="1.5" />
          <line x1="11" y1="38" x2="21" y2="38" stroke="#1e293b" strokeWidth="1.5" />
          <line x1="42" y1="35" x2="52" y2="33" stroke="#1e293b" strokeWidth="1.5" />
          <line x1="43" y1="38" x2="53" y2="38" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="14" y="52" width="36" height="6" rx="3" fill="#e50914" />
          <circle cx="32" cy="56" r="5" fill="#facc15" stroke="#92400e" strokeWidth="1.2" />
        </svg>
      );
    case 'nobita':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#facc15" />
          <path d="M12 24c0-11 9-17 20-17s20 6 20 17v4H12v-4Z" fill="#18181b" />
          <circle cx="32" cy="35" r="18" fill="#fed7aa" />
          <path d="M14 27c5-6 31-6 36 0v-6c-4-10-32-10-36 0v6Z" fill="#18181b" />
          <circle cx="24" cy="35" r="6.8" fill="#fff" stroke="#18181b" strokeWidth="2.4" />
          <circle cx="40" cy="35" r="6.8" fill="#fff" stroke="#18181b" strokeWidth="2.4" />
          <line x1="30.8" y1="35" x2="33.2" y2="35" stroke="#18181b" strokeWidth="2.2" />
          <circle cx="24" cy="35" r="2.2" fill="#18181b" />
          <circle cx="40" cy="35" r="2.2" fill="#18181b" />
          <path d="M27 46c2.5 2.6 7.5 2.6 10 0" stroke="#9a3412" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'shizuka':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#ec4899" />
          <path d="M12 28c0-12 9-20 20-20s20 8 20 20v16H12V28Z" fill="#27272a" />
          <circle cx="32" cy="36" r="16" fill="#ffedd5" />
          <path d="M16 29c4-8 28-8 32 0l-2-8c-8-7-20-7-28 0l-2 8Z" fill="#27272a" />
          <circle cx="26" cy="36" r="2.5" fill="#18181b" />
          <circle cx="38" cy="36" r="2.5" fill="#18181b" />
          <circle cx="21" cy="40" r="3" fill="#fda4af" opacity="0.7" />
          <circle cx="43" cy="40" r="3" fill="#fda4af" opacity="0.7" />
          <path d="M28 43c2 2.2 6 2.2 8 0" stroke="#be123c" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <circle cx="15" cy="21" r="5" fill="#f472b6" />
          <circle cx="49" cy="21" r="5" fill="#f472b6" />
        </svg>
      );
    case 'dorami':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#fbbf24" />
          <path d="M21 15l11-8 11 8-11 6-11-6Z" fill="#e50914" />
          <circle cx="32" cy="39" r="19" fill="#fff" />
          <ellipse cx="25" cy="26" rx="5.8" ry="6.8" fill="#fff" stroke="#78350f" strokeWidth="1.7" />
          <ellipse cx="39" cy="26" rx="5.8" ry="6.8" fill="#fff" stroke="#78350f" strokeWidth="1.7" />
          <circle cx="27" cy="27" r="2" fill="#111" />
          <circle cx="37" cy="27" r="2" fill="#111" />
          <circle cx="32" cy="33" r="3.8" fill="#f43f5e" />
          <path d="M21 43c3.5 6 18.5 6 22 0" stroke="#78350f" strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="16" y="53" width="32" height="5" rx="2.5" fill="#2563eb" />
          <circle cx="32" cy="56" r="4.5" fill="#facc15" stroke="#92400e" strokeWidth="1.1" />
        </svg>
      );

    /* ---- Detective Conan characters ---- */
    case 'conan':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#1e3a8a" />
          <path d="M12 27c2-11 10-18 20-18 11 0 18 7 20 18l-4 3H16l-4-3Z" fill="#18181b" />
          <path d="M46 13l7 4-6 3" fill="#18181b" />
          <circle cx="32" cy="34" r="16" fill="#fed7aa" />
          <path d="M16 29c4-7 28-7 32 0l-2-7H18l-2 7Z" fill="#18181b" />
          <rect x="17" y="29" width="13" height="9" rx="2.5" fill="#e0f2fe" fillOpacity="0.92" stroke="#18181b" strokeWidth="2.2" />
          <rect x="34" y="29" width="13" height="9" rx="2.5" fill="#e0f2fe" fillOpacity="0.92" stroke="#18181b" strokeWidth="2.2" />
          <line x1="30" y1="33" x2="34" y2="33" stroke="#18181b" strokeWidth="2.2" />
          <line x1="20" y1="31" x2="25" y2="36" stroke="#fff" strokeWidth="1.8" opacity="0.8" />
          <line x1="37" y1="31" x2="42" y2="36" stroke="#fff" strokeWidth="1.8" opacity="0.8" />
          <path d="M27 43c2.5 1.8 7.5 1.8 10 0" stroke="#9a3412" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Signature red voice-changing bowtie */}
          <path d="M20 53l12 4-12 4v-8Zm24 0-12 4 12 4v-8Z" fill="#e50914" />
          <circle cx="32" cy="57" r="3" fill="#991b1b" />
        </svg>
      );
    case 'kaito':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#0f172a" />
          {/* White top hat */}
          <rect x="19" y="5" width="26" height="16" rx="2" fill="#f8fafc" />
          <rect x="19" y="17" width="26" height="4" fill="#2563eb" />
          <rect x="11" y="20" width="42" height="4.5" rx="2" fill="#f8fafc" />
          <circle cx="32" cy="39" r="15" fill="#ffedd5" />
          <circle cx="26" cy="37" r="2.2" fill="#18181b" />
          <circle cx="39" cy="37" r="6" fill="#bae6fd" fillOpacity="0.65" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="39" cy="37" r="2.1" fill="#18181b" />
          <path d="M27 46c3 2.5 7 2 10-0.5" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M24 55l8 4 8-4" stroke="#f8fafc" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'ran':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#6b21a8" />
          <path d="M12 24l6-14 14 6 14-6 6 14v24H12V24Z" fill="#18181b" />
          <circle cx="32" cy="36" r="15" fill="#ffedd5" />
          <path d="M17 28c4-6 26-6 30 0l-2-8H19l-2 8Z" fill="#18181b" />
          <circle cx="26" cy="36" r="2.4" fill="#18181b" />
          <circle cx="38" cy="36" r="2.4" fill="#18181b" />
          <path d="M27 44c2.8 2.4 7.2 2.4 10 0" stroke="#9f1239" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'haibara':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#78350f" />
          <path d="M13 28c0-13 8-19 19-19s19 6 19 19v18H13V28Z" fill="#b45309" />
          <circle cx="32" cy="37" r="15" fill="#ffedd5" />
          <path d="M17 29c5-6 25-6 30 0l-2-10H19l-2 10Z" fill="#b45309" />
          <circle cx="26" cy="37" r="2.3" fill="#0d9488" />
          <circle cx="38" cy="37" r="2.3" fill="#0d9488" />
          <path d="M28 45c2.5 1 5.5 1 8 0" stroke="#9a3412" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );

    /* ---- Classic icons ---- */
    case 'smile':
      return (
        <svg viewBox="0 0 64 64" className="w-[74%] h-[74%]" fill="none" aria-hidden="true">
          <circle cx="22" cy="26" r="4.5" fill="#fff" />
          <circle cx="42" cy="26" r="4.5" fill="#fff" />
          <path d="M18 39c4.2 7.5 23.8 7.5 28 0" stroke="#fff" strokeWidth="4.8" strokeLinecap="round" />
        </svg>
      );
    case 'cool':
      return (
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none" aria-hidden="true">
          <rect x="10" y="21" width="18" height="12" rx="4" fill="#111" stroke="#fff" strokeWidth="2.8" />
          <rect x="36" y="21" width="18" height="12" rx="4" fill="#111" stroke="#fff" strokeWidth="2.8" />
          <path d="M28 26h8" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M21 43c4.2 4.5 17.8 4.5 22 0" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 64 64" className="w-[76%] h-[76%]" fill="none" aria-hidden="true">
          <path d="M14 26 17 11l12 9h6l12-9 3 15" stroke="#fff" strokeWidth="3.6" strokeLinejoin="round" fill="rgba(255,255,255,0.16)" />
          <circle cx="24" cy="31" r="3.8" fill="#fff" />
          <circle cx="40" cy="31" r="3.8" fill="#fff" />
          <path d="M29 38h6l-3 3.5-3-3.5Z" fill="#fff" />
          <path d="M24 44c2.8 3 5.4 3 8 0 2.6 3 5.2 3 8 0" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'robot':
      return (
        <svg viewBox="0 0 64 64" className="w-[76%] h-[76%]" fill="none" aria-hidden="true">
          <path d="M32 9v8" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="32" cy="8" r="3.2" fill="#fff" />
          <rect x="14" y="18" width="36" height="30" rx="8" fill="rgba(255,255,255,0.16)" stroke="#fff" strokeWidth="3.5" />
          <circle cx="25" cy="31" r="4" fill="#fff" />
          <circle cx="39" cy="31" r="4" fill="#fff" />
          <rect x="23" y="40" width="18" height="3.8" rx="1.9" fill="#fff" />
        </svg>
      );
    case 'bear':
      return (
        <svg viewBox="0 0 64 64" className="w-[76%] h-[76%]" fill="none" aria-hidden="true">
          <circle cx="17" cy="18" r="6.5" fill="rgba(255,255,255,0.22)" stroke="#fff" strokeWidth="3" />
          <circle cx="47" cy="18" r="6.5" fill="rgba(255,255,255,0.22)" stroke="#fff" strokeWidth="3" />
          <circle cx="24" cy="31" r="3.8" fill="#fff" />
          <circle cx="40" cy="31" r="3.8" fill="#fff" />
          <ellipse cx="32" cy="40" rx="9" ry="6.5" fill="rgba(255,255,255,0.9)" />
          <ellipse cx="32" cy="38" rx="3.4" ry="2.2" fill="#18181b" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]" fill="none" aria-hidden="true">
          <path
            d="M32 10l6.6 13.4 14.8 2.1-10.7 10.4 2.5 14.7L32 43.6 18.8 50.6l2.5-14.7L10.6 25.5l14.8-2.1L32 10Z"
            fill="rgba(255,255,255,0.2)"
            stroke="#fff"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ninja':
      return (
        <svg viewBox="0 0 64 64" className="w-[76%] h-[76%]" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill="rgba(0,0,0,0.42)" stroke="#fff" strokeWidth="3.2" />
          <rect x="13" y="25" width="38" height="12" rx="6" fill="#fff" />
          <circle cx="25" cy="31" r="3.5" fill="#111" />
          <circle cx="39" cy="31" r="3.5" fill="#111" />
          <path d="M12 20h40" stroke="#e50914" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return <span>{initial || 'L'}</span>;
  }
}

export function ProfileAvatar({
  initial = 'L',
  gradient = 'crimson',
  avatar = 'initial',
  customImage = '',
  sizeClass = 'w-[36px] h-[36px] text-[15px]',
  radiusClass = 'rounded-[4px]',
  className = '',
}) {
  if (customImage) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 overflow-hidden bg-[#1b1b1f] ${sizeClass} ${radiusClass} ${className}`}
      >
        <img src={customImage} alt="" className="w-full h-full object-cover" />
      </span>
    );
  }

  const isThemed = Boolean(THEMED_BG_MAP[avatar]);
  const bgClass = isThemed ? THEMED_BG_MAP[avatar] : getGradientClass(gradient);

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden font-extrabold text-white bg-gradient-to-br ${bgClass} ${sizeClass} ${radiusClass} ${className}`}
    >
      <AvatarGlyph avatarId={avatar} initial={initial} />
    </span>
  );
}

function resizeAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Vui lòng chọn đúng định dạng ảnh (PNG, JPG, WebP...).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Ảnh không hợp lệ hoặc bị lỗi.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function hashProfilePin(pin, salt) {
  const input = `${salt}:${pin}`;
  if (globalThis.crypto?.subtle) {
    const enc = new TextEncoder();
    const buf = await globalThis.crypto.subtle.digest('SHA-256', enc.encode(input));
    return `sha256$${Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv$${(h >>> 0).toString(16)}`;
}

function makePinSalt() {
  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(8);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(16).slice(2, 10);
}

function loadAccountProfiles(userAccount) {
  const emailKey = (userAccount?.email || userAccount?.name || 'default').toLowerCase();
  try {
    const raw = window.localStorage.getItem(PROFILES_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const list = map[emailKey];
    if (Array.isArray(list) && list.length > 0) return list;
  } catch {
    // Ignore storage errors
  }

  const defaultName = userAccount?.name || 'Thành viên';
  return [
    {
      id: `profile-${Date.now()}`,
      name: defaultName,
      initial: (defaultName[0] || 'L').toUpperCase(),
      gradient: 'crimson',
      avatar: 'smile',
      isKids: false,
    },
  ];
}

function saveAccountProfiles(userAccount, profiles) {
  const emailKey = (userAccount?.email || userAccount?.name || 'default').toLowerCase();
  try {
    const raw = window.localStorage.getItem(PROFILES_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[emailKey] = profiles;
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export default function ProfileGate({ userAccount, onSelectProfile, onSignOut }) {
  const [profiles, setProfiles] = useState(() => loadAccountProfiles(userAccount));
  const [managing, setManaging] = useState(false);
  const [editing, setEditing] = useState(null);
  const [avatarTab, setAvatarTab] = useState('lol');
  const [pinPrompt, setPinPrompt] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setProfiles(loadAccountProfiles(userAccount));
  }, [userAccount]);

  const persist = (next) => {
    setProfiles(next);
    saveAccountProfiles(userAccount, next);
  };

  const openCreate = () => {
    const nextColor = AVATAR_GRADIENTS[profiles.length % AVATAR_GRADIENTS.length].id;
    const nextAvatar = AVATAR_PRESETS[(profiles.length + 1) % AVATAR_PRESETS.length].id;
    setErrorMsg('');
    setEditing({
      mode: 'create',
      name: '',
      gradient: nextColor,
      avatar: nextAvatar,
      customImage: '',
      isKids: false,
      lockEnabled: false,
      pinInput: '',
      hasExistingPin: false,
    });
  };

  const openEdit = (profile) => {
    setErrorMsg('');
    setEditing({
      mode: 'edit',
      id: profile.id,
      name: profile.name,
      gradient: profile.gradient || 'crimson',
      avatar: profile.avatar || 'initial',
      customImage: profile.customImage || '',
      isKids: Boolean(profile.isKids),
      lockEnabled: Boolean(profile.pinHash),
      pinInput: '',
      hasExistingPin: Boolean(profile.pinHash),
    });
  };

  const handleProfileClick = (profile) => {
    const intent = managing ? 'edit' : 'enter';
    if (profile.pinHash) {
      setPinPrompt({ profile, intent, digits: '', error: '' });
      return;
    }
    if (intent === 'edit') {
      openEdit(profile);
    } else {
      onSelectProfile(profile);
    }
  };

  const handlePinSubmit = async (e) => {
    e?.preventDefault();
    if (!pinPrompt) return;
    const code = pinPrompt.digits.replace(/\D/g, '');
    if (code.length !== 4) {
      setPinPrompt((prev) => ({ ...prev, error: 'Vui lòng nhập đủ 4 chữ số PIN.' }));
      return;
    }
    const candidate = await hashProfilePin(code, pinPrompt.profile.pinSalt || '');
    if (candidate !== pinPrompt.profile.pinHash) {
      setPinPrompt((prev) => ({
        ...prev,
        digits: '',
        error: 'Mã PIN không đúng. Vui lòng thử lại.',
      }));
      return;
    }

    const { profile, intent } = pinPrompt;
    setPinPrompt(null);
    if (intent === 'edit') {
      openEdit(profile);
    } else {
      onSelectProfile(profile);
    }
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const dataUrl = await resizeAvatarFile(file);
      setEditing((prev) => ({ ...prev, customImage: dataUrl }));
    } catch (err) {
      setErrorMsg(err?.message || 'Không thể tải ảnh lên.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const cleanName = (editing.name || '').replace(/[<>]/g, '').trim().slice(0, 24);
    if (!cleanName) {
      setErrorMsg('Vui lòng nhập tên hồ sơ.');
      return;
    }

    let pinFields = { pinHash: '', pinSalt: '' };
    if (editing.lockEnabled) {
      const cleanPin = (editing.pinInput || '').replace(/\D/g, '');
      if (cleanPin.length === 4) {
        const salt = makePinSalt();
        const hash = await hashProfilePin(cleanPin, salt);
        pinFields = { pinHash: hash, pinSalt: salt };
      } else if (editing.mode === 'edit' && editing.hasExistingPin && cleanPin.length === 0) {
        const existing = profiles.find((p) => p.id === editing.id);
        pinFields = {
          pinHash: existing?.pinHash || '',
          pinSalt: existing?.pinSalt || '',
        };
      } else {
        setErrorMsg('Vui lòng nhập mã PIN gồm đúng 4 chữ số.');
        return;
      }
    }

    if (editing.mode === 'create') {
      const nextProfile = {
        id: `profile-${Date.now()}`,
        name: cleanName,
        initial: cleanName[0].toUpperCase(),
        gradient: editing.gradient,
        avatar: editing.avatar,
        customImage: editing.customImage || '',
        isKids: editing.isKids,
        ...pinFields,
      };
      persist([...profiles, nextProfile]);
    } else {
      const nextList = profiles.map((p) =>
        p.id === editing.id
          ? {
              ...p,
              name: cleanName,
              initial: cleanName[0].toUpperCase(),
              gradient: editing.gradient,
              avatar: editing.avatar,
              customImage: editing.customImage || '',
              isKids: editing.isKids,
              ...pinFields,
            }
          : p
      );
      persist(nextList);
    }

    setEditing(null);
    setErrorMsg('');
  };

  const handleDelete = () => {
    if (!editing || editing.mode !== 'edit' || profiles.length <= 1) return;
    persist(profiles.filter((p) => p.id !== editing.id));
    setEditing(null);
  };

  return (
    <div
      className="relative min-h-screen w-full text-white flex flex-col overflow-hidden bg-[#0a0a0c]"
    >
      {/* Subtle cinematic ambient backdrop (soft blurred glow like modern Netflix) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(229, 9, 20, 0.22) 0%, rgba(120, 12, 22, 0.12) 26%, rgba(16, 16, 20, 0.96) 58%, #070709 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[140px] bg-gradient-to-b from-black/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[140px] bg-gradient-to-t from-black/85 to-transparent"
      />

      {/* Minimal Netflix top bar */}
      <header className="relative z-10 flex items-center justify-between px-[24px] min-[621px]:px-[56px] py-[24px]">
        <LumiflixLogo size="md" />
        <div className="flex items-center gap-[12px]">
          {userAccount?.email && (
            <span className="hidden sm:inline-flex items-center gap-[8px] px-[12px] py-[5px] rounded-full bg-white/6 border border-white/10 text-[12.5px] text-white/65">
              <span className="w-[6px] h-[6px] rounded-full bg-[#e50914]" />
              <span className="max-w-[200px] truncate">{userAccount.email}</span>
              {userAccount.plan && (
                <span className="text-[10.5px] font-bold uppercase tracking-[0.05em] text-white/90 pl-[4px] border-l border-white/15">
                  {userAccount.plan}
                </span>
              )}
            </span>
          )}
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="bg-white/6 hover:bg-[#e50914] border border-white/18 hover:border-[#e50914] px-[14px] py-[6px] rounded-[4px] text-[13px] font-medium text-white/80 hover:text-white cursor-pointer transition-colors"
            >
              Đăng xuất
            </button>
          )}
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-[20px] pb-[64px]">
        {editing ? (
          /* Authentic Netflix seamless flat Create / Edit Profile screen */
          <form onSubmit={handleSave} className="w-full max-w-[660px]">
            <h1 className="text-[38px] sm:text-[52px] font-normal tracking-[-0.02em] text-white m-0 pb-[14px] border-b border-white/20">
              {editing.mode === 'create' ? 'Thêm hồ sơ' : 'Chỉnh sửa hồ sơ'}
            </h1>

            <div className="py-[26px] flex flex-col sm:flex-row gap-[26px] items-center sm:items-start">
              {/* Avatar preview with bottom-left Netflix edit badge */}
              <label
                title="Bấm để tải ảnh avatar từ máy"
                className="group relative shrink-0 cursor-pointer"
              >
                <ProfileAvatar
                  initial={(editing.name.trim()[0] || 'L').toUpperCase()}
                  gradient={editing.gradient}
                  avatar={editing.avatar}
                  customImage={editing.customImage}
                  sizeClass="w-[128px] h-[128px] text-[54px]"
                  radiusClass="rounded-[4px]"
                  className="shadow-[0_14px_30px_rgba(0,0,0,0.65)] transition-transform duration-150 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-[8px] left-[8px] w-[30px] h-[30px] rounded-full bg-black/80 border border-white/75 flex items-center justify-center text-white shadow">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </span>
                {editing.isKids && (
                  <span className="absolute bottom-[8px] right-[8px] px-[6px] py-[1px] rounded-[2px] bg-white text-[#141414] text-[9.5px] font-black uppercase tracking-[0.04em]">
                    Kids
                  </span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadImage}
                  className="hidden"
                />
              </label>

              {/* Right fields column */}
              <div className="flex-1 w-full space-y-[18px]">
                <div>
                  <input
                    id="profile-name"
                    type="text"
                    autoFocus
                    maxLength={24}
                    value={editing.name}
                    onChange={(e) => {
                      setEditing((prev) => ({ ...prev, name: e.target.value }));
                      setErrorMsg('');
                    }}
                    placeholder="Tên hồ sơ"
                    aria-label="Tên hồ sơ"
                    className="w-full h-[42px] px-[14px] rounded-[2px] border-0 bg-[#666]/55 text-[16px] text-white placeholder:text-white/55 focus:outline-none focus:bg-[#777]/65 transition-colors"
                  />
                  {errorMsg && (
                    <p role="alert" className="text-[12.5px] text-[#ffb86b] mt-[8px] m-0">
                      {errorMsg}
                    </p>
                  )}
                </div>

                {/* Upload & Reset photo row */}
                <div className="flex flex-wrap items-center gap-[14px]">
                  <label className="inline-flex items-center gap-[7px] text-[13px] font-medium text-white/80 hover:text-white cursor-pointer underline-offset-4 hover:underline">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    Tải ảnh từ máy
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                  {editing.customImage && (
                    <button
                      type="button"
                      onClick={() => setEditing((prev) => ({ ...prev, customImage: '' }))}
                      className="bg-transparent border-0 p-0 text-[13px] text-white/55 hover:text-white underline cursor-pointer"
                    >
                      Gỡ ảnh riêng
                    </button>
                  )}
                </div>

                {/* Categorized Netflix Avatar Picker: LMHT / Doraemon / Conan / Classic */}
                <div className="pt-[14px] border-t border-white/15">
                  <div className="flex flex-wrap items-center justify-between gap-[8px] mb-[12px]">
                    <div className="text-[13px] font-medium text-white/75">Chọn biểu tượng</div>
                    <div className="flex items-center gap-[6px]">
                      {AVATAR_TABS.map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setAvatarTab(tab.id)}
                          className={`px-[10px] py-[4px] rounded-full border text-[11.5px] cursor-pointer transition-colors ${
                            avatarTab === tab.id
                              ? 'bg-white border-white text-[#141414] font-semibold'
                              : 'bg-transparent border-white/20 text-white/65 hover:border-white/55 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {avatarTab === 'lol' && (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-[8px]">
                      {LOL_AVATARS.map((champ) => {
                        const isActive = editing.customImage === champ.imageUrl;
                        return (
                          <button
                            key={champ.id}
                            type="button"
                            onClick={() =>
                              setEditing((prev) => ({
                                ...prev,
                                customImage: champ.imageUrl,
                                avatar: 'initial',
                              }))
                            }
                            aria-label={champ.name}
                            title={champ.name}
                            className={`group flex flex-col items-center gap-[4px] bg-transparent border-0 p-0 cursor-pointer transition-transform ${
                              isActive ? 'scale-105' : 'opacity-85 hover:opacity-100 hover:scale-105'
                            }`}
                          >
                            <span
                              className={`w-full aspect-square rounded-[6px] overflow-hidden bg-[#18181b] ${
                                isActive ? 'ring-2 ring-white shadow-lg' : 'ring-1 ring-white/15'
                              }`}
                            >
                              <img
                                src={champ.imageUrl}
                                alt={champ.name}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            </span>
                            <span className="text-[10px] text-white/55 group-hover:text-white truncate max-w-full">
                              {champ.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {avatarTab === 'doraemon' && (
                    <div className="grid grid-cols-4 gap-[10px]">
                      {DORAEMON_AVATARS.map((ch) => {
                        const isActive = !editing.customImage && editing.avatar === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() =>
                              setEditing((prev) => ({ ...prev, avatar: ch.id, customImage: '' }))
                            }
                            aria-label={ch.label}
                            title={ch.label}
                            className={`group flex flex-col items-center gap-[5px] bg-transparent border-0 p-0 cursor-pointer transition-transform ${
                              isActive ? 'scale-105' : 'opacity-85 hover:opacity-100 hover:scale-105'
                            }`}
                          >
                            <ProfileAvatar
                              initial={(editing.name.trim()[0] || 'L').toUpperCase()}
                              gradient={editing.gradient}
                              avatar={ch.id}
                              sizeClass="w-full aspect-square"
                              radiusClass="rounded-[6px]"
                              className={isActive ? 'ring-2 ring-white shadow-lg' : 'ring-1 ring-white/15'}
                            />
                            <span className="text-[11px] text-white/60 group-hover:text-white truncate max-w-full">
                              {ch.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {avatarTab === 'conan' && (
                    <div className="grid grid-cols-4 gap-[10px]">
                      {CONAN_AVATARS.map((ch) => {
                        const isActive = !editing.customImage && editing.avatar === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() =>
                              setEditing((prev) => ({ ...prev, avatar: ch.id, customImage: '' }))
                            }
                            aria-label={ch.label}
                            title={ch.label}
                            className={`group flex flex-col items-center gap-[5px] bg-transparent border-0 p-0 cursor-pointer transition-transform ${
                              isActive ? 'scale-105' : 'opacity-85 hover:opacity-100 hover:scale-105'
                            }`}
                          >
                            <ProfileAvatar
                              initial={(editing.name.trim()[0] || 'L').toUpperCase()}
                              gradient={editing.gradient}
                              avatar={ch.id}
                              sizeClass="w-full aspect-square"
                              radiusClass="rounded-[6px]"
                              className={isActive ? 'ring-2 ring-white shadow-lg' : 'ring-1 ring-white/15'}
                            />
                            <span className="text-[11px] text-white/60 group-hover:text-white truncate max-w-full">
                              {ch.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {avatarTab === 'classic' && (
                    <>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-[8px]">
                        {AVATAR_PRESETS.map((preset) => {
                          const isActive = !editing.customImage && editing.avatar === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setEditing((prev) => ({ ...prev, avatar: preset.id, customImage: '' }))}
                              aria-label={preset.label}
                              title={preset.label}
                              className={`flex items-center justify-center aspect-square rounded-[4px] bg-transparent p-0 border-0 cursor-pointer transition-transform ${
                                isActive ? 'scale-105' : 'opacity-70 hover:opacity-100 hover:scale-105'
                              }`}
                            >
                              <ProfileAvatar
                                initial={(editing.name.trim()[0] || 'L').toUpperCase()}
                                gradient={editing.gradient}
                                avatar={preset.id}
                                sizeClass="w-full h-full text-[18px]"
                                radiusClass="rounded-[4px]"
                                className={isActive ? 'ring-2 ring-white' : ''}
                              />
                            </button>
                          );
                        })}
                      </div>

                      {/* Color swatches for classic icons */}
                      <div className="flex flex-wrap gap-[8px] mt-[12px]">
                        {AVATAR_GRADIENTS.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setEditing((prev) => ({ ...prev, gradient: g.id }))}
                            aria-label={g.label}
                            title={g.label}
                            className={`w-[26px] h-[26px] rounded-full bg-gradient-to-br ${g.className} cursor-pointer transition-transform ${
                              editing.gradient === g.id
                                ? 'ring-2 ring-white ring-offset-2 ring-offset-[#141414] scale-110 border-0'
                                : 'border border-white/15 hover:scale-105'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Kids & Profile Lock rows */}
                <div className="pt-[14px] border-t border-white/15 space-y-[12px]">
                  <label className="flex items-center gap-[10px] text-[14px] text-white/80 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editing.isKids}
                      onChange={(e) => setEditing((prev) => ({ ...prev, isKids: e.target.checked }))}
                      className="w-[16px] h-[16px] accent-white cursor-pointer"
                    />
                    Hồ sơ trẻ em (Kids)
                  </label>

                  <div className="space-y-[8px]">
                    <label className="flex items-center gap-[10px] text-[14px] text-white/80 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={editing.lockEnabled}
                        onChange={(e) => {
                          setEditing((prev) => ({
                            ...prev,
                            lockEnabled: e.target.checked,
                            pinInput: '',
                          }));
                          setErrorMsg('');
                        }}
                        className="w-[16px] h-[16px] accent-[#e50914] cursor-pointer"
                      />
                      <span className="inline-flex items-center gap-[6px]">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="11" width="18" height="11" rx="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Khóa hồ sơ (Mã PIN 4 số)
                      </span>
                    </label>

                    {editing.lockEnabled && (
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={editing.pinInput}
                        onChange={(e) => {
                          setEditing((prev) => ({
                            ...prev,
                            pinInput: e.target.value.replace(/\D/g, '').slice(0, 4),
                          }));
                          setErrorMsg('');
                        }}
                        placeholder={
                          editing.hasExistingPin
                            ? 'Để trống nếu giữ nguyên PIN cũ'
                            : 'Nhập 4 chữ số PIN (VD: 1234)'
                        }
                        aria-label="Mã PIN khóa hồ sơ"
                        className="w-full max-w-[260px] h-[40px] px-[12px] rounded-[2px] border border-white/25 bg-[#26262a] text-[14px] tracking-[0.22em] text-white placeholder:text-white/40 placeholder:tracking-normal focus:outline-none focus:border-white tabular-nums"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Netflix flat bottom action bar */}
            <div className="flex flex-wrap items-center gap-[14px] pt-[24px] border-t border-white/20">
              <button
                type="submit"
                className="px-[28px] h-[42px] rounded-[2px] border-0 bg-white text-[#141414] text-[15px] font-bold tracking-[0.06em] uppercase cursor-pointer hover:bg-[#e50914] hover:text-white transition-colors"
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setErrorMsg('');
                }}
                className="px-[24px] h-[42px] rounded-[2px] bg-transparent border border-white/35 text-white/60 text-[15px] font-medium tracking-[0.06em] uppercase cursor-pointer hover:border-white hover:text-white transition-colors"
              >
                Hủy
              </button>
              {editing.mode === 'edit' && profiles.length > 1 && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="sm:ml-auto px-[22px] h-[42px] rounded-[2px] bg-transparent border border-white/35 text-white/60 text-[14px] tracking-[0.06em] uppercase cursor-pointer hover:border-[#e50914] hover:text-[#ff7b7b] transition-colors"
                >
                  Xóa hồ sơ
                </button>
              )}
            </div>
          </form>
        ) : (
          /* Authentic Netflix "Ai đang xem?" / "Quản lý hồ sơ:" Picker */
          <div className="w-full max-w-[1040px] flex flex-col items-center text-center">
            <h1 className="text-[38px] sm:text-[54px] font-medium tracking-[-0.02em] text-white m-0 mb-[10px] drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]">
              {managing ? 'Quản lý hồ sơ:' : 'Ai đang xem?'}
            </h1>
            <p className="text-[14.5px] sm:text-[15.5px] text-white/48 m-0 mb-[42px]">
              {managing
                ? 'Chọn một hồ sơ để đổi tên, ảnh đại diện hoặc mã PIN khóa'
                : 'Chọn hồ sơ của bạn để tiếp tục xem trên LUMIFLIX'}
            </p>

            <div className="flex flex-wrap items-start justify-center gap-[22px] sm:gap-[32px] mb-[52px]">
              {profiles.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => handleProfileClick(profile)}
                  className="group flex flex-col items-center gap-[14px] bg-transparent border-0 p-0 cursor-pointer w-[132px] sm:w-[168px] transition-transform duration-200 ease-cinema hover:-translate-y-[4px]"
                >
                  <div className="relative w-[132px] h-[132px] sm:w-[168px] sm:h-[168px] rounded-[8px] border-[3px] border-white/10 group-hover:border-white transition-all duration-200 shadow-[0_18px_42px_-10px_rgba(0,0,0,0.85)] group-hover:shadow-[0_24px_54px_-10px_rgba(229,9,20,0.32)] overflow-hidden bg-[#18181c]">
                    <ProfileAvatar
                      initial={profile.initial}
                      gradient={profile.gradient}
                      avatar={profile.avatar || 'initial'}
                      customImage={profile.customImage || ''}
                      sizeClass="w-full h-full text-[54px] sm:text-[66px]"
                      radiusClass="rounded-[4px]"
                      className={`transition-transform duration-200 group-hover:scale-[1.04] ${managing ? 'opacity-45' : ''}`}
                    />

                    {profile.isKids && (
                      <span className="absolute bottom-[8px] right-[8px] px-[6px] py-[2px] rounded-[3px] bg-white text-[#141414] text-[10px] font-black uppercase tracking-[0.04em] shadow">
                        Kids
                      </span>
                    )}

                    {managing && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/48">
                        <span className="w-[48px] h-[48px] rounded-full border-2 border-white/90 bg-black/40 flex items-center justify-center">
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-white">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-[6px] max-w-full">
                    <span className="text-[16px] sm:text-[18px] font-medium text-white/65 group-hover:text-white transition-colors truncate">
                      {profile.name}
                    </span>
                    {profile.pinHash && (
                      <span
                        title="Hồ sơ đã khóa bằng PIN"
                        aria-label="Đã khóa"
                        className="text-white/45 group-hover:text-[#ff6b6b] transition-colors shrink-0"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="11" width="18" height="11" rx="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </span>
                    )}
                  </div>
                </button>
              ))}

              {/* Aligned square Add profile tile */}
              {profiles.length < MAX_PROFILES && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="group flex flex-col items-center gap-[14px] bg-transparent border-0 p-0 cursor-pointer w-[132px] sm:w-[168px] transition-transform duration-200 ease-cinema hover:-translate-y-[4px]"
                >
                  <div className="w-[132px] h-[132px] sm:w-[168px] sm:h-[168px] rounded-[8px] bg-white/[0.04] group-hover:bg-white/[0.11] flex items-center justify-center border-2 border-dashed border-white/22 group-hover:border-white/75 transition-all duration-200 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.65)]">
                    <span className="w-[54px] h-[54px] sm:w-[62px] sm:h-[62px] rounded-full bg-white/15 group-hover:bg-white flex items-center justify-center text-white/85 group-hover:text-[#141414] transition-colors">
                      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </div>
                  <span className="text-[16px] sm:text-[18px] font-medium text-white/55 group-hover:text-white transition-colors">
                    Thêm hồ sơ
                  </span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setManaging((m) => !m)}
              className={`px-[30px] py-[10px] rounded-[4px] border text-[14px] tracking-[0.1em] uppercase cursor-pointer transition-all duration-200 ${
                managing
                  ? 'border-white bg-white text-[#141414] font-bold hover:bg-[#e50914] hover:border-[#e50914] hover:text-white'
                  : 'bg-transparent border-white/35 text-white/65 font-medium hover:border-white hover:text-white hover:bg-white/6'
              }`}
            >
              {managing ? 'Xong' : 'Quản lý hồ sơ'}
            </button>
          </div>
        )}
      </main>

      {/* Netflix-style 4-digit PIN Unlock Modal */}
      {pinPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Nhập mã PIN khóa hồ sơ"
          className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-black/82 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPinPrompt(null);
          }}
        >
          <form
            onSubmit={handlePinSubmit}
            className="w-full max-w-[400px] rounded-[4px] border border-white/15 bg-[#141414] p-[32px] text-center shadow-[0_28px_80px_rgba(0,0,0,0.92)]"
          >
            <div className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white/45 mb-[10px]">
              Khóa hồ sơ đang bật
            </div>
            <h2 className="text-[22px] font-bold text-white m-0 mb-[8px]">
              Nhập mã PIN để truy cập
            </h2>
            <p className="text-[13.5px] text-white/60 m-0 mb-[22px]">
              Hồ sơ <strong className="text-white">{pinPrompt.profile.name}</strong>
            </p>

            <input
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={4}
              value={pinPrompt.digits}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                setPinPrompt((prev) => ({ ...prev, digits: val, error: '' }));
              }}
              placeholder="••••"
              aria-label="Mã PIN 4 chữ số"
              className="w-[180px] h-[58px] mx-auto block rounded-[2px] border border-white/30 bg-[#222228] text-center text-[30px] font-bold tracking-[0.45em] text-white placeholder:text-white/25 focus:outline-none focus:border-white tabular-nums"
            />

            {pinPrompt.error && (
              <p role="alert" className="text-[13px] text-[#ffb86b] mt-[12px] m-0">
                {pinPrompt.error}
              </p>
            )}

            <div className="flex items-center justify-center gap-[10px] mt-[24px]">
              <button
                type="submit"
                className="px-[26px] h-[42px] rounded-[2px] border-0 bg-[#e50914] text-[14px] font-bold text-white cursor-pointer hover:bg-[#c11119] transition-colors"
              >
                Mở khóa
              </button>
              <button
                type="button"
                onClick={() => setPinPrompt(null)}
                className="px-[20px] h-[42px] rounded-[2px] bg-transparent border border-white/30 text-[14px] text-white/75 cursor-pointer hover:border-white hover:text-white transition-colors"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
