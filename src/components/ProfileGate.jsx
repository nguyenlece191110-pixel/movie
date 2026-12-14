import React, { useEffect, useState } from 'react';
import LumiflixLogo from './LumiflixLogo';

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

export function getGradientClass(gradientId) {
  return AVATAR_GRADIENTS.find((g) => g.id === gradientId)?.className || AVATAR_GRADIENTS[0].className;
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
  const [editing, setEditing] = useState(null); // null | { mode: 'create' | 'edit', id?, name, gradient, isKids }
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
    setErrorMsg('');
    setEditing({
      mode: 'create',
      name: '',
      gradient: nextColor,
      isKids: false,
    });
  };

  const openEdit = (profile) => {
    setErrorMsg('');
    setEditing({
      mode: 'edit',
      id: profile.id,
      name: profile.name,
      gradient: profile.gradient || 'crimson',
      isKids: Boolean(profile.isKids),
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cleanName = (editing.name || '').replace(/[<>]/g, '').trim().slice(0, 24);
    if (!cleanName) {
      setErrorMsg('Vui lòng nhập tên hồ sơ.');
      return;
    }

    if (editing.mode === 'create') {
      const nextProfile = {
        id: `profile-${Date.now()}`,
        name: cleanName,
        initial: cleanName[0].toUpperCase(),
        gradient: editing.gradient,
        isKids: editing.isKids,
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
              isKids: editing.isKids,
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
    <div className="min-h-screen w-full bg-[#141414] text-white flex flex-col">
      {/* Minimal Netflix top bar */}
      <header className="flex items-center justify-between px-[24px] min-[621px]:px-[56px] py-[22px]">
        <LumiflixLogo size="md" />
        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="bg-transparent border border-white/20 hover:border-white/50 px-[14px] py-[6px] rounded-[4px] text-[13px] text-white/70 hover:text-white cursor-pointer transition-colors"
          >
            Đăng xuất
          </button>
        )}
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-[20px] pb-[64px]">
        {editing ? (
          /* Create / Edit Profile View */
          <form
            onSubmit={handleSave}
            className="w-full max-w-[540px]"
          >
            <h1 className="text-[34px] sm:text-[42px] font-medium tracking-[-0.01em] text-white m-0 mb-[8px]">
              {editing.mode === 'create' ? 'Thêm hồ sơ' : 'Chỉnh sửa hồ sơ'}
            </h1>
            <p className="text-[14.5px] text-white/55 m-0 mb-[24px]">
              {editing.mode === 'create'
                ? 'Thêm hồ sơ mới cho người thân cùng xem LUMIFLIX.'
                : 'Cập nhật tên hiển thị hoặc màu ảnh đại diện cho hồ sơ này.'}
            </p>

            <div className="border-t border-b border-white/15 py-[26px] flex flex-col sm:flex-row gap-[24px] items-start">
              {/* Live avatar preview */}
              <div
                className={`relative w-[108px] h-[108px] rounded-[6px] shrink-0 bg-gradient-to-br ${getGradientClass(editing.gradient)} flex items-center justify-center text-[46px] font-extrabold text-white shadow-xl`}
              >
                {(editing.name.trim()[0] || 'L').toUpperCase()}
                {editing.isKids && (
                  <span className="absolute bottom-[6px] right-[6px] px-[5px] py-[1px] rounded-[3px] bg-white text-[#141414] text-[9.5px] font-black uppercase tracking-[0.04em]">
                    Kids
                  </span>
                )}
              </div>

              <div className="flex-1 w-full space-y-[18px]">
                <div>
                  <input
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
                    className="w-full h-[46px] px-[14px] rounded-[3px] border border-white/25 bg-[#333]/80 text-[15.5px] text-white placeholder:text-white/45 focus:outline-none focus:border-white transition-colors"
                  />
                  {errorMsg && (
                    <p role="alert" className="text-[12.5px] text-[#ff6b6b] mt-[6px] m-0">
                      {errorMsg}
                    </p>
                  )}
                </div>

                {/* Color swatches */}
                <div>
                  <div className="text-[12.5px] text-white/60 mb-[8px]">Màu ảnh đại diện</div>
                  <div className="flex flex-wrap gap-[8px]">
                    {AVATAR_GRADIENTS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setEditing((prev) => ({ ...prev, gradient: g.id }))}
                        aria-label={g.label}
                        title={g.label}
                        className={`w-[30px] h-[30px] rounded-[4px] bg-gradient-to-br ${g.className} cursor-pointer transition-transform ${
                          editing.gradient === g.id
                            ? 'ring-2 ring-white scale-110 border-0'
                            : 'border border-white/15 hover:scale-105'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Kids toggle */}
                <label className="inline-flex items-center gap-[10px] text-[14px] text-white/80 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editing.isKids}
                    onChange={(e) => setEditing((prev) => ({ ...prev, isKids: e.target.checked }))}
                    className="w-[16px] h-[16px] accent-white cursor-pointer"
                  />
                  Hồ sơ trẻ em (Kids)
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-[12px] mt-[26px]">
              <button
                type="submit"
                className="px-[26px] h-[44px] border-0 bg-white text-[#141414] text-[15px] font-bold tracking-[0.04em] uppercase cursor-pointer hover:bg-[#e50914] hover:text-white transition-colors"
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setErrorMsg('');
                }}
                className="px-[24px] h-[44px] bg-transparent border border-white/40 text-white/75 text-[15px] font-medium tracking-[0.04em] uppercase cursor-pointer hover:border-white hover:text-white transition-colors"
              >
                Hủy
              </button>
              {editing.mode === 'edit' && profiles.length > 1 && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="sm:ml-auto px-[18px] h-[44px] bg-transparent border border-white/25 text-white/60 text-[14px] uppercase tracking-[0.04em] cursor-pointer hover:border-[#e50914] hover:text-[#ff6b6b] transition-colors"
                >
                  Xóa hồ sơ
                </button>
              )}
            </div>
          </form>
        ) : (
          /* Who's watching? Profile Picker */
          <div className="w-full max-w-[920px] flex flex-col items-center text-center">
            <h1 className="text-[34px] sm:text-[48px] font-medium tracking-[-0.015em] text-white m-0 mb-[36px]">
              Ai đang xem?
            </h1>

            <div className="flex flex-wrap items-start justify-center gap-[20px] sm:gap-[32px] mb-[48px]">
              {profiles.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => (managing ? openEdit(profile) : onSelectProfile(profile))}
                  className="group flex flex-col items-center gap-[12px] bg-transparent border-0 p-0 cursor-pointer w-[112px] sm:w-[144px]"
                >
                  <div
                    className={`relative w-[112px] h-[112px] sm:w-[144px] sm:h-[144px] rounded-[6px] bg-gradient-to-br ${getGradientClass(profile.gradient)} flex items-center justify-center text-[46px] sm:text-[58px] font-extrabold text-white border-[3px] border-transparent group-hover:border-white transition-all duration-150 shadow-[0_14px_32px_rgba(0,0,0,0.6)] overflow-hidden`}
                  >
                    <span className={managing ? 'opacity-45' : ''}>{profile.initial}</span>

                    {profile.isKids && (
                      <span className="absolute bottom-[8px] right-[8px] px-[6px] py-[1px] rounded-[3px] bg-white text-[#141414] text-[10px] font-black uppercase tracking-[0.04em]">
                        Kids
                      </span>
                    )}

                    {managing && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/45">
                        <span className="w-[44px] h-[44px] rounded-full border-2 border-white flex items-center justify-center text-white">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </span>
                      </span>
                    )}
                  </div>

                  <span className="text-[15px] sm:text-[17px] text-white/60 group-hover:text-white transition-colors truncate max-w-full">
                    {profile.name}
                  </span>
                </button>
              ))}

              {/* Add profile tile */}
              {profiles.length < MAX_PROFILES && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="group flex flex-col items-center gap-[12px] bg-transparent border-0 p-0 cursor-pointer w-[112px] sm:w-[144px]"
                >
                  <div className="w-[112px] h-[112px] sm:w-[144px] sm:h-[144px] rounded-[6px] bg-transparent group-hover:bg-white/10 flex items-center justify-center border-[3px] border-white/15 group-hover:border-white transition-all duration-150">
                    <span className="w-[54px] h-[54px] sm:w-[64px] sm:h-[64px] rounded-full bg-white/18 group-hover:bg-white flex items-center justify-center text-white/80 group-hover:text-[#141414] transition-colors">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </div>
                  <span className="text-[15px] sm:text-[17px] text-white/60 group-hover:text-white transition-colors">
                    Thêm hồ sơ
                  </span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setManaging((m) => !m)}
              className={`px-[26px] py-[9px] bg-transparent border text-[15px] tracking-[0.06em] uppercase cursor-pointer transition-colors ${
                managing
                  ? 'border-white bg-white text-[#141414] font-bold hover:bg-[#e50914] hover:border-[#e50914] hover:text-white'
                  : 'border-white/40 text-white/60 hover:border-white hover:text-white'
              }`}
            >
              {managing ? 'Xong' : 'Quản lý hồ sơ'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
