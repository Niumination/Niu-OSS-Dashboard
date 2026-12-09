/*
 * Studi kasus — konten in-repo (tanpa CMS), berbasis fakta repositori nyata.
 * Sumber tunggal: content/studies/<slug>.mdx — frontmatter = CaseStudy,
 * dipakai UI (studies-ui.tsx) DAN API publik v1 (scripts/gen-api.mjs).
 * Struktur: masalah -> pendekatan -> hasil.
 *
 * Field `en` = varian bahasa Inggris (overlay di atas basis Indonesia);
 * dipilih sesuai locale aktif lewat localizedStudy().
 */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CaseStudy } from '@/lib/case-study';

export type {
  CaseStudy,
  CaseStudyEn,
  StudyApproach,
  StudyMetric,
} from '@/lib/case-study';
export { localizedStudy } from '@/lib/case-study';

// Frontmatter = JSON persis (ditulis gen-studies-mdx); loader cukup JSON.parse.
const here = dirname(fileURLToPath(import.meta.url));
const STUDIES_DIR = join(here, '..', 'content', 'studies');

function loadOne(file: string): CaseStudy {
  const raw = readFileSync(join(STUDIES_DIR, file), 'utf8');
  const start = raw.indexOf('---\n');
  const end = raw.indexOf('\n---\n', start + 4);
  if (start !== 0 || end < 0) throw new Error(`frontmatter rusak: ${file}`);
  return JSON.parse(raw.slice(start + 4, end)) as CaseStudy;
}

function loadAll(): CaseStudy[] {
  return readdirSync(STUDIES_DIR)
    .filter((f) => f.endsWith('.mdx'))
    .sort()
    .map(loadOne);
}

export const CASE_STUDIES: CaseStudy[] = loadAll();

export function getStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}

/** Studi sebelum & sesudah `slug` (untuk navigasi bawah halaman detail). */
export function getAdjacent(slug: string): {
  prev: CaseStudy | undefined;
  next: CaseStudy | undefined;
} {
  const idx = CASE_STUDIES.findIndex((x) => x.slug === slug);
  return { prev: CASE_STUDIES[idx - 1], next: CASE_STUDIES[idx + 1] };
}
