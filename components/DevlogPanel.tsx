'use client';

import { GitCommitHorizontal, Sparkles } from 'lucide-react';
import type { DevlogItem } from '@/lib/devlog';
import { useLocale } from './LocaleProvider';

/**
 * Devlog publik deterministik: baris commit/push-head/event dari snapshot.
 * Waktu diformat UTC saat render (tanpa jam klien) agar hidrasi aman.
 */
export default function DevlogPanel({
  items,
  compact = false,
}: {
  items: DevlogItem[];
  compact?: boolean;
}) {
  const { t } = useLocale();

  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[12px] text-cream/45">
        {t('devlog.empty')}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-white/[0.05]" aria-label={t('devlog.aria')}>
      {items.map((it) => (
        <li key={it.key} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-ember">
            {it.kind === 'event' ? (
              <Sparkles className="size-3.5" aria-hidden />
            ) : (
              <GitCommitHorizontal className="size-3.5" aria-hidden />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              {it.repoHref ? (
                <a
                  href={it.repoHref}
                  className="truncate font-mono text-[11.5px] text-cream/85 underline-offset-4 hover:text-ember hover:underline"
                >
                  {it.repoName}
                </a>
              ) : (
                <span className="truncate font-mono text-[11.5px] text-cream/85">{it.repoName}</span>
              )}
              {it.shortSha && (
                <span className="shrink-0 rounded-md bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9px] text-cream/45">
                  {it.commitHref ? (
                    <a
                      href={it.commitHref}
                      title={t('devlog.openCommit', { sha: it.shortSha })}
                      className="hover:text-ember"
                    >
                      {it.shortSha}
                    </a>
                  ) : (
                    it.shortSha
                  )}
                </span>
              )}
              {it.kind === 'push-head' && (
                <span className="shrink-0 font-mono text-[8.5px] uppercase tracking-wider text-cream/35">
                  {t('devlog.pushHead')}
                </span>
              )}
            </div>
            <div className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-cream/60">
              {it.message}
            </div>
          </div>
          {!compact && (
            <time
              dateTime={it.createdAt}
              className="hidden shrink-0 font-mono text-[9px] text-cream/30 sm:block"
            >
              {it.createdAt.slice(0, 16).replace('T', ' ')} UTC
            </time>
          )}
        </li>
      ))}
    </ul>
  );
}
