export type Language = 'vi' | 'en';

export type PageRoute = 'showcase' | 'docs';

export interface DocTableColumn {
  header: string;
  key: string;
  mono?: boolean;
}

export interface DocBlock {
  type: 'paragraph' | 'callout' | 'code' | 'list' | 'table';
  variant?: 'info' | 'tip' | 'warning' | 'security';
  title?: string;
  text?: string;
  language?: string;
  filename?: string;
  code?: string;
  items?: string[];
  columns?: DocTableColumn[];
  rows?: Record<string, string>[];
}

export interface DocSection {
  id: string;
  heading: string;
  blocks: DocBlock[];
}

export interface DocChapter {
  slug: string;
  chapterNumber: number;
  category: string;
  title: string;
  summary: string;
  readTime: string;
  keywords: string[];
  sections: DocSection[];
}

export interface UpstreamCommit {
  sha: string;
  shortSha: string;
  message: string;
  type: string;
  scope: string;
  date: string;
  author: string;
  url: string;
}

export interface UpstreamRelease {
  tagName: string;
  name: string;
  publishedAt: string;
  url: string;
}

export interface ProjectLocalizedInfo {
  roleBadge: string;
  tagline: string;
  summary: string;
  highlights: string[];
  primaryCta: string;
  secondaryCta: string;
}

export interface SyncedProject {
  id: 'ferrous-panel' | 'ferrousx' | string;
  name: string;
  owner: string;
  repo: string;
  repoUrl: string;
  description: string;
  version: string;
  rustVersion: string;
  edition: string;
  license: string;
  defaultBranch: string;
  stars: number;
  forks: number;
  openIssues: number;
  pushedAt: string;
  latestRelease: UpstreamRelease | null;
  latestCommit: UpstreamCommit | null;
  recentCommits: UpstreamCommit[];
  binaryNames: string[];
  memoryFootprint: string;
  stackLine: string;
  coreStack: string[];
  docSlugPrimary: string;
  docSlugSecondary: string;
  i18n: {
    vi: ProjectLocalizedInfo;
    en: ProjectLocalizedInfo;
  };
}

export interface EcosystemMetric {
  label: string;
  value: string;
  detail: string;
}

export interface ComparisonRow {
  criterion: string;
  ferrous: string;
  legacy: string;
}

export interface EcosystemSnapshot {
  schemaVersion: number;
  syncedAt: string;
  syncSource: string;
  ecosystem: {
    version: string;
    rustMinVersion: string;
    supportedOs: string[];
    supportedArch: string[];
    metrics: {
      vi: EcosystemMetric[];
      en: EcosystemMetric[];
    };
    comparisonRows: {
      vi: ComparisonRow[];
      en: ComparisonRow[];
    };
  };
  projects: SyncedProject[];
}

export interface InstallBuilderInput {
  engine: 'ferrousx' | 'nginx';
  bind: string;
  port: number;
  entrance: string;
  domain: string;
  prebuiltBinary: boolean;
  noJsToolchain: boolean;
  noSwap: boolean;
  lang?: Language;
}

export interface InstallBuilderOutput {
  installCmd: string;
  tunnelOrAccessCmd: string;
  updateCmd: string;
  warnings: string[];
}

export interface VhostPreviewInput {
  domain: string;
  framework: string;
  internalPort: number;
  sslEnabled: boolean;
  websocketEnabled: boolean;
  rateLimitRps: number;
  memoryLimitMb: number;
  gitRepoUrl: string;
  lang?: Language;
}

export interface VhostPreviewOutput {
  domain: string;
  modeKind: string;
  ferrousxToml: string;
  nginxConf: string;
  systemdUnit: string;
  valid: boolean;
}
