import React, { useState } from 'react';
import InfoModal from './InfoModal';

const FOOTER_COLUMNS = [
  [
    { label: 'Mô tả âm thanh', modal: 'help' },
    { label: 'Quan hệ nhà đầu tư', modal: 'faq' },
    { label: 'Thông báo pháp lý', modal: 'terms' },
  ],
  [
    { label: 'Trung tâm trợ giúp', modal: 'help' },
    { label: 'Tuyển dụng', modal: 'faq' },
    { label: 'Tùy chọn cookie', modal: 'privacy' },
  ],
  [
    { label: 'Thẻ quà tặng', modal: 'faq' },
    { label: 'Điều khoản sử dụng', modal: 'terms' },
    { label: 'Thông tin doanh nghiệp', modal: 'help' },
  ],
  [
    { label: 'Trung tâm truyền thông', modal: 'faq' },
    { label: 'Quyền riêng tư', modal: 'privacy' },
    { label: 'Liên hệ', modal: 'help' },
  ],
];

export default function NetflixFooter({ className = '' }) {
  const [modalType, setModalType] = useState(null);

  return (
    <>
      <footer
        className={`relative z-[2] w-full bg-[#0b0b0e] px-[24px] min-[621px]:px-[40px] pt-[36px] pb-[44px] ${className}`}
      >
        <div className="max-w-[980px] mx-auto">
          {/* Social Icons Row */}
          <div className="flex items-center gap-[22px] text-white mb-[24px]">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="text-white/90 hover:text-white transition-opacity hover:opacity-80"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2Z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="text-white/90 hover:text-white transition-opacity hover:opacity-80"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="text-white/90 hover:text-white transition-opacity hover:opacity-80"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
              </svg>
            </a>
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="text-white/90 hover:text-white transition-opacity hover:opacity-80"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
              </svg>
            </a>
          </div>

          {/* 4-column Netflix link grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-[24px] gap-y-[12px] mb-[26px]">
            {FOOTER_COLUMNS.map((col, colIdx) => (
              <ul key={colIdx} className="list-none m-0 p-0 space-y-[12px]">
                {col.map((link) => (
                  <li key={link.label}>
                    <button
                      type="button"
                      onClick={() => setModalType(link.modal)}
                      className="bg-transparent border-0 p-0 text-left text-[13px] text-[#808080] hover:text-white/90 hover:underline cursor-pointer transition-colors"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </div>

          {/* Copyright */}
          <p className="text-[12px] text-[#808080] m-0">
            © 2026 LUMIFLIX, Inc.
          </p>
        </div>
      </footer>

      <InfoModal type={modalType} onClose={() => setModalType(null)} />
    </>
  );
}
