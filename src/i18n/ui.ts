import { Language } from '../types';

export interface UiDictionary {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    showcase: string;
    docs: string;
    docsMobile: string;
    searchPlaceholderShort: string;
    themeToggleTitle: string;
    langSwitchTitle: string;
    runtimeChecking: string;
    runtimeBackendLive: string;
    runtimeStaticSpa: string;
  };
  footer: {
    stackLicense: string;
    docsLink: string;
    autoSyncBadge: string;
  };
  search: {
    inputPlaceholder: string;
    noResultsPrefix: string;
    chapterLabel: string;
  };
  codeSnippet: {
    copy: string;
    copied: string;
  };
  hero: {
    metaLine: (version: string, rustVer: string) => string;
    headlinePrefix: string;
    headlineAccent: string;
    leadPart1: string;
    leadPanelDesc: string;
    leadAnd: string;
    leadFxDesc: string;
    ctaDocs: string;
    ctaLiveUpdates: string;
    quickCardTitle: string;
    quickCardVerified: string;
    quickSnippet1Title: string;
    quickSnippet2Title: string;
    quickSnippet2Comment: string;
  };
  liveSync: {
    eyebrow: string;
    title: string;
    subtitle: string;
    syncNow: string;
    syncing: string;
    sourceLiveGithub: string;
    sourceBackendCache: string;
    sourceSnapshot: string;
    lastSynced: string;
    filterAll: string;
    latestCommitLabel: string;
    branchLabel: string;
    rustMsrvLabel: string;
    viewCommit: string;
    viewRepo: string;
  };
  pillars: {
    eyebrow: string;
    title: string;
    binariesLabel: string;
    latestPushLabel: string;
  };
  installBuilder: {
    eyebrow: string;
    title: string;
    processedByBackend: string;
    processedInBrowser: string;
    traditionalLabel: string;
    bindModeLabel: string;
    bindLoopbackOption: string;
    bindPublicOption: string;
    panelPortLabel: string;
    securityEntranceLabel: string;
    customDomainLabel: string;
    prebuiltCheckbox: string;
    noJsCheckbox: string;
    step1Filename: string;
    step2Filename: string;
    step3Filename: string;
    warnReservedPorts: string;
    warnPublicBindNoTls: string;
  };
  vhostBuilder: {
    eyebrow: string;
    title: string;
    domainLabel: string;
    frameworkLabel: string;
    upstreamPortLabel: string;
    rateLimitLabel: string;
    gitRepoLabel: string;
    sslCheckbox: string;
    wsCheckbox: string;
    staticSystemdComment: (modeKind: string) => string;
  };
  comparison: {
    eyebrow: string;
    title: string;
    colCriterion: string;
    colFerrous: string;
    colLegacy: string;
  };
  docsDirectory: {
    eyebrow: string;
    title: string;
    openReader: string;
    chapterPrefix: string;
    readMore: string;
  };
  docsReader: {
    mobileSelectLabel: (num: number, total: number) => string;
    chapterHeaderMeta: (num: string, cat: string, readTime: string) => string;
    prevChapter: string;
    nextChapter: string;
    tocTitle: string;
  };
}

export const UI_STRINGS: Record<Language, UiDictionary> = {
  vi: {
    meta: {
      title: 'FerrousPanel & FerrousX — Hệ Sinh Thái Quản Trị VPS & Web Server 100% Pure-Rust',
      description:
        'Trang giới thiệu chính thức và Tài liệu toàn tập song ngữ (VI/EN) cho FerrousPanel (100% Pure-Rust Ubuntu VPS Control Panel) & FerrousX (Pure-Rust HTTP/1.1 · H2 · H3 QUIC Web Server & L7 WAF). Tự động đồng bộ dữ liệu mới nhất từ GitHub.',
    },
    nav: {
      showcase: 'Giới thiệu Dự án',
      docs: 'Tài liệu (12 Chương)',
      docsMobile: 'Tài liệu Toàn tập (12 Chương)',
      searchPlaceholderShort: 'Tìm tài liệu...',
      themeToggleTitle: 'Đổi giao diện Sáng / Tối',
      langSwitchTitle: 'Chuyển đổi ngôn ngữ Tiếng Việt / English',
      runtimeChecking: 'Đang kiểm tra runtime...',
      runtimeBackendLive: 'Actix-Web Rust API Live',
      runtimeStaticSpa: 'Zero-Node Static SPA',
    },
    footer: {
      stackLicense: 'MIT / Apache-2.0 • Pure-Rust Stack (Actix-Web 4.9 + Vite React 19)',
      docsLink: 'Tài liệu',
      autoSyncBadge: 'Auto-Synced với GitHub',
    },
    search: {
      inputPlaceholder:
        'Tìm trong Docs: ferrousx.toml, fpsql, pgadmin, git-deploy, panel-admin.sock, fp ssl...',
      noResultsPrefix: 'Không tìm thấy mục tài liệu phù hợp với',
      chapterLabel: 'Chương',
    },
    codeSnippet: {
      copy: 'Sao chép',
      copied: 'Đã chép',
    },
    hero: {
      metaLine: (version, rustVer) =>
        `Hệ sinh thái v${version} • Rust ${rustVer} • Ubuntu 22.04 / 24.04 LTS • Zero Node.js`,
      headlinePrefix: 'Hạ tầng Quản trị VPS & Web Server',
      headlineAccent: '100% Pure-Rust',
      leadPart1: 'Kết hợp sức mạnh của',
      leadPanelDesc:
        '(Bảng điều khiển máy chủ một binary duy nhất tích hợp giao diện VI/EN, bộ 3 quản trị SQL & Git Auto-Deploy, không cần Node.js)',
      leadAnd: 'và',
      leadFxDesc:
        '(Web Server, Reverse Proxy & L7 WAF thuần Rust ~11.8 MB RAM, HTTP/1.1 · H2 · H3 QUIC, nạp nóng ArcSwap RCU < 50 µs).',
      ctaDocs: 'Đọc Tài Liệu Toàn Tập (12 Chương)',
      ctaLiveUpdates: 'Cập Nhật Mới Nhất Từ 2 Dự Án',
      quickCardTitle: '1-Command Pure-Rust Stack',
      quickCardVerified: 'SHA-256 Verified',
      quickSnippet1Title: 'Ubuntu 22.04 / 24.04 LTS (FerrousPanel + FerrousX)',
      quickSnippet2Title: 'Truy cập bảo mật qua SSH Loopback Tunnel',
      quickSnippet2Comment: '# Mở trình duyệt: http://127.0.0.1:8443/panel',
    },
    liveSync: {
      eyebrow: 'Đồng Bộ Trực Tuyến Từ GitHub',
      title: 'Hoạt động & Phiên bản Mới Nhất của FerrousPanel và FerrousX',
      subtitle:
        'Tự động truy vấn phiên bản Cargo.toml, trạng thái kho mã nguồn và lịch sử commit mới nhất từ 2 dự án gốc trên GitHub.',
      syncNow: 'Đồng bộ ngay',
      syncing: 'Đang đồng bộ...',
      sourceLiveGithub: 'Trực tiếp từ GitHub API',
      sourceBackendCache: 'Đồng bộ qua Rust Backend',
      sourceSnapshot: 'Bản chụp chuẩn gần nhất',
      lastSynced: 'Cập nhật lúc',
      filterAll: 'Tất cả (2 Project)',
      latestCommitLabel: 'Commit mới nhất',
      branchLabel: 'Nhánh',
      rustMsrvLabel: 'Rust MSRV',
      viewCommit: 'Xem commit',
      viewRepo: 'Mã nguồn',
    },
    pillars: {
      eyebrow: 'Hai Trụ Cột Cốt Lõi',
      title: 'FerrousPanel & FerrousX — Đồng bộ từ Control Plane tới Data Plane',
      binariesLabel: 'Binaries',
      latestPushLabel: 'Đẩy mã gần nhất',
    },
    installBuilder: {
      eyebrow: 'Trình Tạo Lệnh Cài Đặt Tương Tác',
      title: 'Tùy biến lệnh cài đặt FerrousPanel & FerrousX cho VPS của bạn',
      processedByBackend: 'Xử lý bởi Rust Actix-Web API',
      processedInBrowser: 'Xử lý trực tiếp trên trình duyệt',
      traditionalLabel: 'Truyền thống',
      bindModeLabel: 'Chế độ Bind IP',
      bindLoopbackOption: '127.0.0.1 (Loopback an toàn)',
      bindPublicOption: '0.0.0.0 (Public IP)',
      panelPortLabel: 'Cổng Panel',
      securityEntranceLabel: 'Security Entrance',
      customDomainLabel: 'Domain riêng (Tùy chọn)',
      prebuiltCheckbox: 'Dùng Prebuilt Binary (--prebuilt-binary)',
      noJsCheckbox: 'Bỏ qua Bun/Tailwind (--no-js-toolchain)',
      step1Filename: '1. Lệnh cài đặt trên máy chủ Ubuntu',
      step2Filename: '2. Mở kết nối bảo mật / Cấp SSL cho Panel',
      step3Filename: '3. Lệnh cập nhật đồng bộ sau này',
      warnReservedPorts:
        'Cổng 80 và 443 được dành riêng cho Website trên FerrousX/Nginx; tự động chuyển cổng Panel về 8443.',
      warnPublicBindNoTls:
        'Cảnh báo bảo mật: Bind công khai (0.0.0.0) chưa gắn domain HTTPS sẽ truyền HTTP không mã hóa cho tới khi chạy `sudo fp ssl`.',
    },
    vhostBuilder: {
      eyebrow: 'Trình Mô Phỏng Biên Dịch Cấu Hình Kép',
      title: 'Xem trực tiếp tệp cấu hình FerrousX TOML, Nginx VHost & Systemd Unit khi Git-Deploy',
      domainLabel: 'Tên miền Website',
      frameworkLabel: 'Framework (Được FerrousPanel hỗ trợ)',
      upstreamPortLabel: 'Cổng Upstream',
      rateLimitLabel: 'Rate Limit (req/s/IP)',
      gitRepoLabel: 'Git Repository URL (Tự động Clone & Build)',
      sslCheckbox: "Let's Encrypt HTTPS",
      wsCheckbox: 'WebSocket Upgrade',
      staticSystemdComment: (modeKind) =>
        `# Chế độ ${modeKind} được phục vụ trực tiếp bởi FerrousX / Nginx (không cần tiến trình systemd phụ)`,
    },
    comparison: {
      eyebrow: 'So Sánh Kiến Trúc Thực Tế',
      title: 'Vì sao chọn FerrousPanel + FerrousX thay cho các Panel truyền thống?',
      colCriterion: 'Tiêu chí kỹ thuật',
      colFerrous: 'FerrousPanel + FerrousX (Pure-Rust)',
      colLegacy: 'Panel truyền thống (Python/PHP/Node)',
    },
    docsDirectory: {
      eyebrow: 'Danh Mục Tài Liệu Đầy Đủ',
      title: '12 Chương Tài Liệu Chính Thức từ Cơ Bản tới Chuyên Sâu',
      openReader: 'Mở trình đọc tài liệu →',
      chapterPrefix: 'Chương',
      readMore: 'Đọc chi tiết',
    },
    docsReader: {
      mobileSelectLabel: (num, total) => `Chọn chương tài liệu (${num}/${total})`,
      chapterHeaderMeta: (num, cat, readTime) => `Chương ${num} • ${cat} • ${readTime}`,
      prevChapter: 'Chương trước',
      nextChapter: 'Chương tiếp theo',
      tocTitle: 'Mục lục trang này',
    },
  },
  en: {
    meta: {
      title: 'FerrousPanel & FerrousX — 100% Pure-Rust VPS Control Plane & Web Server Ecosystem',
      description:
        'Official bilingual showcase and complete 12-chapter technical documentation for FerrousPanel (100% Pure-Rust Ubuntu VPS Control Panel) & FerrousX (Pure-Rust HTTP/1.1 · H2 · H3 QUIC Web Server & L7 WAF). Live-synced with GitHub.',
    },
    nav: {
      showcase: 'Project Overview',
      docs: 'Docs (12 Chapters)',
      docsMobile: 'Complete Documentation (12 Chapters)',
      searchPlaceholderShort: 'Search docs...',
      themeToggleTitle: 'Toggle Light / Dark Theme',
      langSwitchTitle: 'Switch Language (Tiếng Việt / English)',
      runtimeChecking: 'Probing runtime...',
      runtimeBackendLive: 'Actix-Web Rust API Live',
      runtimeStaticSpa: 'Zero-Node Static SPA',
    },
    footer: {
      stackLicense: 'MIT / Apache-2.0 • Pure-Rust Stack (Actix-Web 4.9 + Vite React 19)',
      docsLink: 'Documentation',
      autoSyncBadge: 'Auto-Synced with GitHub',
    },
    search: {
      inputPlaceholder:
        'Search Docs: ferrousx.toml, fpsql, pgadmin, git-deploy, panel-admin.sock, fp ssl...',
      noResultsPrefix: 'No documentation chapters matched',
      chapterLabel: 'Chapter',
    },
    codeSnippet: {
      copy: 'Copy',
      copied: 'Copied',
    },
    hero: {
      metaLine: (version, rustVer) =>
        `Ecosystem v${version} • Rust ${rustVer} • Ubuntu 22.04 / 24.04 LTS • Zero Node.js`,
      headlinePrefix: 'VPS Control Plane & Web Server Stack in',
      headlineAccent: '100% Pure-Rust',
      leadPart1: 'Uniting',
      leadPanelDesc:
        '(a single-binary server control panel with built-in EN/VI UI, Triple-Mode SQL Studio & Git Auto-Deploy — zero Node.js required)',
      leadAnd: 'with',
      leadFxDesc:
        '(a ~11.8 MB RAM Safe-Rust Web Server, Reverse Proxy & L7 WAF supporting HTTP/1.1 · H2 · H3 QUIC and <50 µs ArcSwap RCU hot-reload).',
      ctaDocs: 'Read Complete Docs (12 Chapters)',
      ctaLiveUpdates: 'Live Updates from Both Projects',
      quickCardTitle: '1-Command Pure-Rust Stack',
      quickCardVerified: 'SHA-256 Verified',
      quickSnippet1Title: 'Ubuntu 22.04 / 24.04 LTS (FerrousPanel + FerrousX)',
      quickSnippet2Title: 'Secure Access via SSH Loopback Tunnel',
      quickSnippet2Comment: '# Open in browser: http://127.0.0.1:8443/panel',
    },
    liveSync: {
      eyebrow: 'Live GitHub Auto-Sync',
      title: 'Latest Releases, Versions & Commits Across FerrousPanel and FerrousX',
      subtitle:
        'Automatically synchronizes Cargo.toml versions, repository telemetry, and recent commits directly from both upstream GitHub repositories.',
      syncNow: 'Sync Now',
      syncing: 'Syncing...',
      sourceLiveGithub: 'Live GitHub API',
      sourceBackendCache: 'Synced via Rust Backend',
      sourceSnapshot: 'Verified Snapshot',
      lastSynced: 'Last synced',
      filterAll: 'All (2 Projects)',
      latestCommitLabel: 'Latest commit',
      branchLabel: 'Branch',
      rustMsrvLabel: 'Rust MSRV',
      viewCommit: 'View commit',
      viewRepo: 'Repository',
    },
    pillars: {
      eyebrow: 'Two Core Pillars',
      title: 'FerrousPanel & FerrousX — Unified from Control Plane to Data Plane',
      binariesLabel: 'Binaries',
      latestPushLabel: 'Latest push',
    },
    installBuilder: {
      eyebrow: 'Interactive Install Command Builder',
      title: 'Customize your FerrousPanel & FerrousX installation command',
      processedByBackend: 'Computed by Rust Actix-Web API',
      processedInBrowser: 'Computed locally in browser',
      traditionalLabel: 'Traditional',
      bindModeLabel: 'Bind IP Mode',
      bindLoopbackOption: '127.0.0.1 (Secure Loopback)',
      bindPublicOption: '0.0.0.0 (Public IP)',
      panelPortLabel: 'Panel Port',
      securityEntranceLabel: 'Security Entrance',
      customDomainLabel: 'Custom Domain (Optional)',
      prebuiltCheckbox: 'Use Prebuilt Binary (--prebuilt-binary)',
      noJsCheckbox: 'Skip Bun/Tailwind (--no-js-toolchain)',
      step1Filename: '1. Install command on Ubuntu 22.04 / 24.04 LTS',
      step2Filename: '2. Open SSH tunnel / Provision Panel SSL',
      step3Filename: '3. Future in-place update command',
      warnReservedPorts:
        'Ports 80 and 443 are reserved for websites on FerrousX/Nginx; Panel port automatically reset to 8443.',
      warnPublicBindNoTls:
        'Security notice: Public bind (0.0.0.0) without an HTTPS domain transmits unencrypted HTTP until you run `sudo fp ssl`.',
    },
    vhostBuilder: {
      eyebrow: 'Dual-Engine Config Compiler Simulator',
      title: 'Preview live FerrousX TOML, Nginx VHost & Systemd Unit files for Git-Deploy',
      domainLabel: 'Website Domain',
      frameworkLabel: 'Framework (Supported Natively by FerrousPanel)',
      upstreamPortLabel: 'Upstream Port',
      rateLimitLabel: 'Rate Limit (req/s/IP)',
      gitRepoLabel: 'Git Repository URL (Auto Clone & Build)',
      sslCheckbox: "Let's Encrypt HTTPS",
      wsCheckbox: 'WebSocket Upgrade',
      staticSystemdComment: (modeKind) =>
        `# Mode ${modeKind} is served directly by FerrousX / Nginx (no auxiliary systemd daemon required)`,
    },
    comparison: {
      eyebrow: 'Architecture Comparison',
      title: 'Why choose FerrousPanel + FerrousX over legacy hosting panels?',
      colCriterion: 'Technical Criterion',
      colFerrous: 'FerrousPanel + FerrousX (Pure-Rust)',
      colLegacy: 'Legacy Panels (Python/PHP/Node)',
    },
    docsDirectory: {
      eyebrow: 'Complete Documentation Index',
      title: '12 Official Technical Chapters from Quickstart to Internals',
      openReader: 'Open documentation reader →',
      chapterPrefix: 'Chapter',
      readMore: 'Read chapter',
    },
    docsReader: {
      mobileSelectLabel: (num, total) => `Select documentation chapter (${num}/${total})`,
      chapterHeaderMeta: (num, cat, readTime) => `Chapter ${num} • ${cat} • ${readTime}`,
      prevChapter: 'Previous Chapter',
      nextChapter: 'Next Chapter',
      tocTitle: 'On this page',
    },
  },
};

export function formatRelativeTime(isoDate: string | undefined, lang: Language): string {
  if (!isoDate) return '—';
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return isoDate;

  const diffSec = Math.max(0, Math.floor((Date.now() - parsed) / 1000));
  if (diffSec < 60) {
    return lang === 'vi' ? 'vừa xong' : 'just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return lang === 'vi' ? `${diffMin} phút trước` : `${diffMin}m ago`;
  }
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return lang === 'vi' ? `${diffHours} giờ trước` : `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return lang === 'vi' ? `${diffDays} ngày trước` : `${diffDays}d ago`;
  }
  const d = new Date(parsed);
  return d.toISOString().slice(0, 10);
}
