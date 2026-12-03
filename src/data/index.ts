import snapshotFallbackJson from './snapshotFallback.json';
import { DocChapter, EcosystemSnapshot, Language } from '../types';
import { DOCS_CHAPTERS_PART_1 } from './docsChaptersPart1';
import { DOCS_CHAPTERS_PART_2 } from './docsChaptersPart2';
import { DOCS_CHAPTERS_EN_PART_1 } from './docsChaptersEnPart1';
import { DOCS_CHAPTERS_EN_PART_2 } from './docsChaptersEnPart2';

export const DOCS_VI: DocChapter[] = [
  ...DOCS_CHAPTERS_PART_1,
  ...DOCS_CHAPTERS_PART_2,
];

export const DOCS_EN: DocChapter[] = [
  ...DOCS_CHAPTERS_EN_PART_1,
  ...DOCS_CHAPTERS_EN_PART_2,
];

export const ALL_DOC_CHAPTERS: DocChapter[] = DOCS_VI;

export function getDocChapters(lang: Language): DocChapter[] {
  return lang === 'en' ? DOCS_EN : DOCS_VI;
}

export const INITIAL_SNAPSHOT = snapshotFallbackJson as EcosystemSnapshot;
