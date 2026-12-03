import fallbackSnapshotJson from '../data/snapshotFallback.json';
import { EcosystemSnapshot, SyncedProject, UpstreamCommit } from '../types';

const CACHE_KEY = 'ferrous_ecosystem_live_sync_v2';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export type SyncSourceKind = 'github-live' | 'backend-live' | 'snapshot';

export interface LiveEcosystemState {
  snapshot: EcosystemSnapshot;
  source: SyncSourceKind;
  syncing: boolean;
  lastCheckedAt: string;
}

const FALLBACK_SNAPSHOT = fallbackSnapshotJson as EcosystemSnapshot;

interface CachedEntry {
  savedAt: number;
  source: SyncSourceKind;
  snapshot: EcosystemSnapshot;
}

function readCachedSnapshot(): CachedEntry | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEntry;
    if (
      parsed &&
      typeof parsed.savedAt === 'number' &&
      parsed.snapshot &&
      Array.isArray(parsed.snapshot.projects)
    ) {
      return parsed;
    }
  } catch {
    // Ignore invalid cache
  }
  return null;
}

function writeCachedSnapshot(snapshot: EcosystemSnapshot, source: SyncSourceKind): void {
  try {
    const entry: CachedEntry = {
      savedAt: Date.now(),
      source,
      snapshot,
    };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota issues
  }
}

function parseConventionalHeadline(rawMessage: string): {
  headline: string;
  type: string;
  scope: string;
} {
  const headline = String(rawMessage || '').split('\n')[0].trim();
  const match = headline.match(/^([a-zA-Z]+)(?:\(([^)]+)\))?!?:\s*(.+)$/);
  if (!match) {
    return { headline, type: 'update', scope: '' };
  }
  return {
    headline,
    type: match[1].toLowerCase(),
    scope: match[2] || '',
  };
}

function parseCargoTomlText(raw: string | null): {
  version?: string;
  rustVersion?: string;
  edition?: string;
  license?: string;
} {
  if (!raw) return {};
  const versionMatch = raw.match(/^\s*version\s*=\s*"([^"]+)"/m);
  const rustMatch = raw.match(/^\s*rust-version\s*=\s*"([^"]+)"/m);
  const editionMatch = raw.match(/^\s*edition\s*=\s*"([^"]+)"/m);
  const licenseMatch = raw.match(/^\s*license\s*=\s*"([^"]+)"/m);
  return {
    version: versionMatch?.[1],
    rustVersion: rustMatch?.[1],
    edition: editionMatch?.[1],
    license: licenseMatch?.[1],
  };
}

async function fetchStaticDiskSnapshot(): Promise<EcosystemSnapshot | null> {
  try {
    const res = await fetch('/data/ecosystem-snapshot.json', {
      method: 'GET',
      cache: 'no-cache',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as EcosystemSnapshot;
    if (data && Array.isArray(data.projects) && data.projects.length > 0) {
      return data;
    }
  } catch {
    // Fallback to bundled JSON
  }
  return null;
}

async function fetchBackendSyncedSnapshot(
  forceRefresh: boolean
): Promise<EcosystemSnapshot | null> {
  try {
    const endpoint = forceRefresh
      ? '/api/v1/upstream-sync?force=true'
      : '/api/v1/upstream-sync';
    const res = await fetch(endpoint, {
      method: forceRefresh ? 'POST' : 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as EcosystemSnapshot;
    if (data && Array.isArray(data.projects) && data.projects.length > 0) {
      return data;
    }
  } catch {
    // Backend offline or static SPA mode
  }
  return null;
}

interface GithubRepoApiDto {
  html_url?: string;
  description?: string;
  default_branch?: string;
  stargazers_count?: number;
  forks_count?: number;
  open_issues_count?: number;
  pushed_at?: string;
  license?: { spdx_id?: string };
}

interface GithubCommitApiDto {
  sha?: string;
  html_url?: string;
  commit?: {
    message?: string;
    author?: {
      name?: string;
      date?: string;
    };
  };
  author?: {
    login?: string;
  };
}

interface GithubReleaseApiDto {
  tag_name?: string;
  name?: string;
  published_at?: string;
  html_url?: string;
}

async function enrichSingleProjectFromBrowser(
  baseProject: SyncedProject
): Promise<{ project: SyncedProject; liveUpdated: boolean }> {
  const apiBase = `https://api.github.com/repos/${baseProject.owner}/${baseProject.repo}`;

  const [repoRes, commitsRes, releaseRes] = await Promise.all([
    fetch(apiBase, { headers: { Accept: 'application/vnd.github+json' } }).catch(() => null),
    fetch(`${apiBase}/commits?per_page=6`, {
      headers: { Accept: 'application/vnd.github+json' },
    }).catch(() => null),
    fetch(`${apiBase}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    }).catch(() => null),
  ]);

  const repoJson: GithubRepoApiDto | null =
    repoRes && repoRes.ok ? ((await repoRes.json()) as GithubRepoApiDto) : null;
  const commitsJson: GithubCommitApiDto[] | null =
    commitsRes && commitsRes.ok ? ((await commitsRes.json()) as GithubCommitApiDto[]) : null;
  const releaseJson: GithubReleaseApiDto | null =
    releaseRes && releaseRes.ok ? ((await releaseRes.json()) as GithubReleaseApiDto) : null;

  const branch = repoJson?.default_branch || baseProject.defaultBranch || 'main';
  const cargoRes = await fetch(
    `https://raw.githubusercontent.com/${baseProject.owner}/${baseProject.repo}/${branch}/Cargo.toml`
  ).catch(() => null);
  const cargoText = cargoRes && cargoRes.ok ? await cargoRes.text() : null;
  const cargoMeta = parseCargoTomlText(cargoText);

  const liveUpdated = Boolean(repoJson || (commitsJson && commitsJson.length > 0) || cargoText);

  const recentCommits: UpstreamCommit[] =
    commitsJson && commitsJson.length > 0
      ? commitsJson
          .filter((c) => Boolean(c.sha))
          .map((c) => {
            const sha = String(c.sha);
            const parsed = parseConventionalHeadline(c.commit?.message || '');
            return {
              sha,
              shortSha: sha.slice(0, 7),
              message: parsed.headline,
              type: parsed.type,
              scope: parsed.scope,
              date: c.commit?.author?.date || baseProject.pushedAt,
              author: c.commit?.author?.name || c.author?.login || baseProject.owner,
              url:
                c.html_url ||
                `https://github.com/${baseProject.owner}/${baseProject.repo}/commit/${sha}`,
            };
          })
      : baseProject.recentCommits;

  const latestCommit = recentCommits[0] || baseProject.latestCommit;
  const nextVersion =
    releaseJson?.tag_name?.replace(/^v/i, '') || cargoMeta.version || baseProject.version;
  const nextRustVer = cargoMeta.rustVersion || baseProject.rustVersion;
  const nextEdition = cargoMeta.edition || baseProject.edition;
  const nextLicense =
    cargoMeta.license ||
    (repoJson?.license?.spdx_id && repoJson.license.spdx_id !== 'NOASSERTION'
      ? repoJson.license.spdx_id
      : undefined) ||
    baseProject.license;

  return {
    liveUpdated,
    project: {
      ...baseProject,
      repoUrl: repoJson?.html_url || baseProject.repoUrl,
      description: repoJson?.description || baseProject.description,
      version: nextVersion,
      rustVersion: nextRustVer,
      edition: nextEdition,
      license: nextLicense,
      defaultBranch: branch,
      stars:
        typeof repoJson?.stargazers_count === 'number'
          ? repoJson.stargazers_count
          : baseProject.stars,
      forks:
        typeof repoJson?.forks_count === 'number' ? repoJson.forks_count : baseProject.forks,
      openIssues:
        typeof repoJson?.open_issues_count === 'number'
          ? repoJson.open_issues_count
          : baseProject.openIssues,
      pushedAt: repoJson?.pushed_at || latestCommit?.date || baseProject.pushedAt,
      latestRelease: releaseJson?.tag_name
        ? {
            tagName: releaseJson.tag_name,
            name: releaseJson.name || releaseJson.tag_name,
            publishedAt: releaseJson.published_at || new Date().toISOString(),
            url:
              releaseJson.html_url ||
              `https://github.com/${baseProject.owner}/${baseProject.repo}/releases`,
          }
        : baseProject.latestRelease,
      latestCommit,
      recentCommits,
    },
  };
}

export function getInitialEcosystemState(): LiveEcosystemState {
  const cached = readCachedSnapshot();
  if (cached) {
    return {
      snapshot: cached.snapshot,
      source: cached.source,
      syncing: false,
      lastCheckedAt: cached.snapshot.syncedAt,
    };
  }
  return {
    snapshot: FALLBACK_SNAPSHOT,
    source: 'snapshot',
    syncing: false,
    lastCheckedAt: FALLBACK_SNAPSHOT.syncedAt,
  };
}

export async function synchronizeEcosystemProjects(options: {
  backendOnline: boolean;
  force?: boolean;
}): Promise<{ snapshot: EcosystemSnapshot; source: SyncSourceKind }> {
  const cached = readCachedSnapshot();
  if (!options.force && cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
    return { snapshot: cached.snapshot, source: cached.source };
  }

  // 1. Load newest static disk snapshot if updated by cron / CI / webhook without rebuild
  const diskSnapshot = (await fetchStaticDiskSnapshot()) || FALLBACK_SNAPSHOT;

  // 2. Prefer Rust Actix-Web upstream sync endpoint when backend is online
  if (options.backendOnline) {
    const backendSynced = await fetchBackendSyncedSnapshot(Boolean(options.force));
    if (backendSynced) {
      const source: SyncSourceKind =
        backendSynced.syncSource === 'backend-live' ? 'backend-live' : 'snapshot';
      writeCachedSnapshot(backendSynced, source);
      return { snapshot: backendSynced, source };
    }
  }

  // 3. Browser-direct parallel sync against GitHub REST + raw Cargo.toml for both projects
  const results = await Promise.all(
    diskSnapshot.projects.map((proj) => enrichSingleProjectFromBrowser(proj))
  );

  const anyLive = results.some((r) => r.liveUpdated);
  const updatedProjects = results.map((r) => r.project);
  const panelProj = updatedProjects.find((p) => p.id === 'ferrous-panel');

  const merged: EcosystemSnapshot = {
    ...diskSnapshot,
    syncedAt: anyLive ? new Date().toISOString() : diskSnapshot.syncedAt,
    syncSource: anyLive ? 'github-live' : diskSnapshot.syncSource,
    ecosystem: {
      ...diskSnapshot.ecosystem,
      version: panelProj?.version || diskSnapshot.ecosystem.version,
      rustMinVersion: panelProj?.rustVersion
        ? `${panelProj.rustVersion}+`
        : diskSnapshot.ecosystem.rustMinVersion,
    },
    projects: updatedProjects,
  };

  const finalSource: SyncSourceKind = anyLive ? 'github-live' : 'snapshot';
  writeCachedSnapshot(merged, finalSource);
  return { snapshot: merged, source: finalSource };
}
