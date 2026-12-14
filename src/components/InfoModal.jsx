import React, { useEffect, useState } from 'react';

export const FAQ_ITEMS = [
  {
    q: 'LUMIFLIX là gì?',
    a: 'LUMIFLIX là nền tảng xem phim trực tuyến mang trải nghiệm điện ảnh hiện đại, cung cấp phim bộ, phim lẻ, anime và nội dung chọn lọc chất lượng cao ngay trên trình duyệt. Giao diện tối ưu cho cả máy tính và điện thoại, giúp bạn tập trung hoàn toàn vào bộ phim.',
  },
  {
    q: 'Tôi có thể xem những gì trên LUMIFLIX?',
    a: 'Bạn có thể khám phá thư viện phong phú gồm phim hành động, tâm lý · trinh thám, khoa học viễn tưởng, hoạt hình và nhiều series nổi bật. Mỗi bộ phim đều có danh sách tập rõ ràng, điểm đánh giá và xem trước trực tiếp.',
  },
  {
    q: 'Tôi có cần tài khoản để xem phim không?',
    a: 'Có. Bạn cần đăng ký hoặc đăng nhập bằng tài khoản LUMIFLIX để truy cập kho phim, phát video đầy đủ và lưu danh sách Watchlist yêu thích. Việc tạo tài khoản hoàn toàn nhanh chóng chỉ với một bước.',
  },
  {
    q: 'Tôi có thể xem ở đâu và trên thiết bị nào?',
    a: 'Bạn có thể xem mọi lúc, mọi nơi trên mọi thiết bị có trình duyệt web hiện đại như máy tính, laptop, máy tính bảng và điện thoại. Trình phát hỗ trợ toàn màn hình, thu nhỏ PiP, chọn tốc độ phát và tùy chỉnh chất lượng HD.',
  },
  {
    q: 'Làm thế nào để lưu phim xem sau hoặc tìm phim nhanh?',
    a: 'Hãy nhấn biểu tượng dấu + ở trang chi tiết phim để thêm vào Watchlist và truy cập nhanh từ menu tài khoản. Bạn cũng có thể nhấn biểu tượng kính lúp trên thanh điều hướng để tìm kiếm tức thì theo tên phim, series hoặc thể loại.',
  },
  {
    q: 'Thông tin đăng nhập của tôi có được bảo mật không?',
    a: 'Mật khẩu của bạn không bao giờ được lưu dạng chữ thường. LUMIFLIX sử dụng thuật toán mã hóa PBKDF2-HMAC-SHA256 kèm salt ngẫu nhiên, kết hợp giới hạn số lần nhập sai và hỗ trợ trình quản lý mật khẩu an toàn của trình duyệt.',
  },
];

const INFO_DOCS = {
  faq: {
    title: 'Câu hỏi thường gặp',
    updated: 'Cập nhật: 2026',
    sections: FAQ_ITEMS.map((item) => ({ heading: item.q, body: item.a })),
  },
  terms: {
    title: 'Điều khoản sử dụng',
    updated: 'Hiệu lực từ tháng 12/2026',
    sections: [
      {
        heading: '1. Quyền sử dụng dịch vụ',
        body: 'Khi tạo tài khoản hoặc sử dụng LUMIFLIX, bạn đồng ý tuân thủ các điều khoản này. Tài khoản chỉ dành cho mục đích giải trí cá nhân, phi thương mại và bạn chịu trách nhiệm bảo mật thông tin đăng nhập của mình.',
      },
      {
        heading: '2. Tài khoản & bảo mật',
        body: 'Bạn cần cung cấp thông tin chính xác khi đăng ký. Mật khẩu được bảo vệ bằng chuẩn băm PBKDF2-HMAC-SHA256. Vui lòng không chia sẻ mật khẩu hoặc sử dụng tài khoản vào mục đích gây ảnh hưởng đến hệ thống.',
      },
      {
        heading: '3. Nội dung & trình phát',
        body: 'Danh mục phim, chất lượng phát, phụ đề và số lượng tập có thể thay đổi theo thời gian tùy thuộc nguồn phát. LUMIFLIX không chịu trách nhiệm đối với nội dung từ các máy chủ stream bên thứ ba.',
      },
      {
        heading: '4. Quy định sử dụng hợp lệ',
        body: 'Không được sao chép, phân phối trái phép, can thiệp vào giao diện/mã nguồn hoặc thực hiện hành vi gây quá tải máy chủ. Chúng tôi có quyền tạm ngừng hoặc chấm dứt quyền truy cập nếu phát hiện vi phạm.',
      },
      {
        heading: '5. Thay đổi điều khoản',
        body: 'LUMIFLIX có thể cập nhật Điều khoản sử dụng theo từng giai đoạn để phù hợp với tính năng mới. Việc tiếp tục sử dụng dịch vụ đồng nghĩa với việc bạn chấp nhận phiên bản cập nhật.',
      },
    ],
  },
  privacy: {
    title: 'Quyền riêng tư',
    updated: 'Hiệu lực từ tháng 12/2026',
    sections: [
      {
        heading: '1. Dữ liệu chúng tôi lưu trữ',
        body: 'LUMIFLIX chỉ lưu trữ những thông tin cần thiết để vận hành trải nghiệm của bạn: tên hiển thị, địa chỉ email, bản băm mật khẩu (salt + PBKDF2), danh sách Watchlist và tiến độ xem phim gần nhất.',
      },
      {
        heading: '2. Cách chúng tôi sử dụng dữ liệu',
        body: 'Dữ liệu chỉ được dùng để xác thực đăng nhập, cá nhân hóa tên/avatar tài khoản, khôi phục vị trí xem dở và ghi nhớ email đăng nhập gần nhất khi bạn chọn "Ghi nhớ tôi".',
      },
      {
        heading: '3. Bảo mật mật khẩu',
        body: 'Mật khẩu của bạn được băm bằng PBKDF2-HMAC-SHA256 (100.000 vòng lặp) cùng salt riêng biệt. Trình duyệt cũng có thể tự lưu mật khẩu an toàn thông qua trình quản lý mật khẩu mã hóa của hệ điều hành.',
      },
      {
        heading: '4. Lưu trữ cục bộ & quyền kiểm soát',
        body: 'Thông tin phiên đăng nhập và Watchlist được lưu trực tiếp trong trình duyệt (localStorage) trên thiết bị của bạn. Bạn có thể đăng xuất hoặc xóa dữ liệu trình duyệt bất kỳ lúc nào để xóa sạch toàn bộ thông tin đã lưu.',
      },
      {
        heading: '5. Chia sẻ với bên thứ ba',
        body: 'LUMIFLIX không bán hoặc chia sẻ thông tin tài khoản cá nhân của bạn cho đơn vị quảng cáo. Khi phát video, trình duyệt chỉ kết nối trực tiếp tới nguồn stream để tải hình ảnh và âm thanh.',
      },
    ],
  },
  help: {
    title: 'Trung tâm trợ giúp',
    updated: 'Hỗ trợ nhanh LUMIFLIX',
    sections: [
      {
        heading: 'Không phát được phim hoặc tải chậm?',
        body: 'Hãy thử kiểm tra kết nối mạng, giảm chất lượng phát trong biểu tượng bánh răng cài đặt ở trình phát, hoặc làm mới lại trang (Ctrl + Shift + R).',
      },
      {
        heading: 'Quên hoặc bị tạm khóa đăng nhập?',
        body: 'Để bảo vệ tài khoản, hệ thống sẽ tạm khóa 60 giây sau 5 lần nhập sai liên tiếp. Vui lòng đợi hết thời gian chờ rồi thử lại đúng email và mật khẩu đã đăng ký.',
      },
      {
        heading: 'Phím tắt nhanh trong trình phát',
        body: 'Space: Phát / Tạm dừng · ← / → hoặc J / L: Tua lùi / tới 10 giây · F: Toàn màn hình · M: Bật / Tắt tiếng · Esc: Đóng trình phát hoặc menu.',
      },
    ],
  },
};

export function FAQSection({ id = 'faq' }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id={id}
      aria-label="Câu hỏi thường gặp"
      className="relative z-10 w-full max-w-[1000px] mx-auto px-[24px] min-[621px]:px-[56px] pt-[12px] pb-[56px]"
    >
      <h2 className="text-[24px] min-[621px]:text-[28px] font-bold tracking-[-0.015em] text-white m-0 mb-[20px]">
        Câu hỏi thường gặp
      </h2>

      <div className="space-y-[8px]">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="bg-[#2d2d2d]/92 transition-colors hover:bg-[#3a3a3a]">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-full flex items-center justify-between gap-[16px] px-[22px] py-[20px] bg-transparent border-0 text-left text-[17px] min-[621px]:text-[20px] font-medium text-white cursor-pointer"
              >
                <span>{item.q}</span>
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>

              {isOpen && (
                <div className="px-[22px] pb-[22px] pt-[14px] border-t border-black/80 text-[15.5px] leading-[1.65] text-white/88">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function InfoModal({ type, onClose }) {
  useEffect(() => {
    if (!type) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [type, onClose]);

  const doc = type ? INFO_DOCS[type] : null;
  if (!doc) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-black/80 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[680px] max-h-[82vh] flex flex-col rounded-[8px] border border-white/15 bg-[#141414] shadow-[0_28px_80px_rgba(0,0,0,0.9)] overflow-hidden">
        <div className="flex items-center justify-between gap-[12px] px-[24px] py-[18px] border-b border-white/10 shrink-0">
          <div>
            <h2 className="text-[20px] sm:text-[22px] font-bold text-white m-0">{doc.title}</h2>
            <p className="text-[12px] text-white/45 m-0 mt-[3px]">{doc.updated}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-[34px] h-[34px] rounded-full bg-transparent border-0 text-white/65 cursor-pointer flex items-center justify-center hover:bg-white/10 hover:text-white transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="scrollbar-dark overflow-y-auto px-[24px] py-[20px] space-y-[18px]">
          {doc.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="text-[15.5px] font-semibold text-white m-0 mb-[6px]">
                {section.heading}
              </h3>
              <p className="text-[14px] leading-[1.65] text-white/75 m-0">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div className="px-[24px] py-[14px] border-t border-white/10 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-[20px] py-[8px] rounded-[4px] border-0 bg-[#e50914] text-[14px] font-semibold text-white cursor-pointer hover:bg-[#c11119] transition-colors"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
