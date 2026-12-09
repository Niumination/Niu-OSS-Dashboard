import type { Locale } from '@/lib/i18n';

export interface StudyApproach {
  title: string;
  text: string;
}

export interface StudyMetric {
  label: string;
  value: string;
}

/** Terjemahan EN — overlay di atas field basis yang tidak diterjemahkan. */
export interface CaseStudyEn {
  tagline: string;
  metrics?: StudyMetric[];
  problem: string;
  approach: StudyApproach[];
  outcome: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  tagline: string;
  kind: string;
  year: string;
  repo: string;
  demo?: string;
  stack: string[];
  metrics: StudyMetric[];
  problem: string;
  approach: StudyApproach[];
  outcome: string;
  accent: string;
  en?: CaseStudyEn;
}

/**
 * Varian bahasa dari sebuah studi: locale 'en' + ada field `en` ->
 * overlay EN di atas basis ID; selain itu basis ID dikembalikan apa adanya.
 */
export function localizedStudy(c: CaseStudy, locale: Locale): CaseStudy {
  if (locale !== 'en' || !c.en) return c;
  return {
    ...c,
    tagline: c.en.tagline,
    metrics: c.en.metrics ?? c.metrics,
    problem: c.en.problem,
    approach: c.en.approach,
    outcome: c.en.outcome,
  };
}
