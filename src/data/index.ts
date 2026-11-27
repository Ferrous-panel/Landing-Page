import { DocChapter } from '../types';
import { DOCS_CHAPTERS_PART_1 } from './docsChaptersPart1';
import { DOCS_CHAPTERS_PART_2 } from './docsChaptersPart2';

export const ALL_DOC_CHAPTERS: DocChapter[] = [
  ...DOCS_CHAPTERS_PART_1,
  ...DOCS_CHAPTERS_PART_2,
];

export const ECOSYSTEM_METRICS = [
  {
    label: 'Mức tiêu thụ RAM FerrousX',
    value: '~11.8 MB',
    detail: 'Nhẹ hơn ~3.2x so với stack C/script truyền thống',
  },
  {
    label: 'Phụ thuộc Node.js trên VPS',
    value: '0 Bytes',
    detail: '100% Pure-Rust Binary nhúng giao diện qua rust-embed',
  },
  {
    label: 'Framework Hỗ trợ Git-Deploy',
    value: '23+ Runtimes',
    detail: 'Rust Native, Vite/React 19, Next 15, Nuxt 3, PHP 8.4, Go, Python',
  },
  {
    label: 'An toàn bộ nhớ & Thực thi',
    value: '100% Safe Rust',
    detail: '#![forbid(unsafe_code)] · Allowlist execve · Zero sh -c',
  },
];

export const COMPARISON_ROWS = [
  {
    criterion: 'Ngôn ngữ nhân & Phụ thuộc máy chủ',
    ferrous: '100% Pure-Rust (ferrous-panel + ferrousx-bin), 0 Node.js / 0 Python daemon',
    legacy: 'Python / PHP / Node.js nặng nề, kéo theo hàng trăm gói runtime dễ xung đột',
  },
  {
    criterion: 'Độ trung thực số liệu & Trạng thái lỗi',
    ferrous: 'Đọc thật từ /proc & sysinfo; thiếu binary báo HTTP 409 + lệnh cài gợi ý',
    legacy: 'Thường ẩn lỗi shell hoặc hiển thị chỉ số giả lập khi thiếu công cụ nền',
  },
  {
    criterion: 'Thực thi lệnh đặc quyền & Chống SSRF',
    ferrous: 'Allowlist execve + `--` chống flag injection, SafePath + ghim IP chống SSRF',
    legacy: 'Gọi chuỗi `sh -c` dễ tổn thương command injection và path traversal',
  },
  {
    criterion: 'Web Server & Nạp nóng cấu hình',
    ferrous: 'Kép Nginx ⇄ FerrousX (UDS IPC SO_PEERCRED + 256-bit Token + RCU 0-downtime)',
    legacy: 'Cố định 1 web server, reload toàn cục dễ gây gián đoạn kết nối nếu lỗi cú pháp',
  },
  {
    criterion: 'Triển khai Git & Frontend hiện đại',
    ferrous: 'Git Clone/Pull an toàn + tự build Cargo & Bun/Tailwind CLI (Zero-Node.js)',
    legacy: 'Phải cài Node.js/npm thủ công, cấu hình PM2 và reverse proxy rời rạc',
  },
  {
    criterion: 'Quản trị Cơ sở dữ liệu SQL',
    ferrous: 'Chạy song song FerrousAdmin (/phpadmin/) & Myphpadmin (/phpmyadmin/) SSO, mật khẩu qua stdin',
    legacy: 'Chỉ có phpMyAdmin độc lập, dễ lộ mật khẩu trên dòng lệnh khi backup',
  },
];
