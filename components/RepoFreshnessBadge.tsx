'use client';

import { getRepoFreshness, parseRepoTimestamp } from '@/lib/repo-freshness';
import { useLocale } from './LocaleProvider';

const STYLE: Record<string, string> = {
  active: 'border-success/30 bg-success/10 text-success',
  idle: 'border-warn/30 bg-warn/10 text-warn',
  dormant: 'border-white/10 bg-white/[0.03] text-cream/45',
};

/**
 * Kesegaran repo relatif terhadap instan snapshot (bukan jam klien):
 * aktif <30 hari, idle 30–<180, dormant ≥180; tanggal invalid/masa depan
 * = unknown dan tidak dirender.
 */
export default function RepoFreshnessBadge({
  pushedAt,
  referenceTime,
}: {
  pushedAt: string | null | undefined;
  referenceTime: string;
}) {
  const { t } = useLocale();
  const freshness = getRepoFreshness(
    parseRepoTimestamp(pushedAt),
    parseRepoTimestamp(referenceTime),
  );
  if (freshness === 'unknown') return null;
  const label = t(`repo.freshness.${freshness}`);
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-wider ${STYLE[freshness]}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {label}
    </span>
  );
}
