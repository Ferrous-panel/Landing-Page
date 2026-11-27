export type PageRoute = 'showcase' | 'docs' | 'git-guide';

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

export interface InstallBuilderInput {
  engine: 'ferrousx' | 'nginx';
  bind: string;
  port: number;
  entrance: string;
  domain: string;
  prebuiltBinary: boolean;
  noJsToolchain: boolean;
  noSwap: boolean;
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
}

export interface VhostPreviewOutput {
  domain: string;
  modeKind: string;
  ferrousxToml: string;
  nginxConf: string;
  systemdUnit: string;
  valid: boolean;
}
