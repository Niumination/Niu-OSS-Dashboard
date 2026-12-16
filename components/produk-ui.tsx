'use client';

/*
 * Komponen Produk Unggulan — sadar-locale (id/en) via LocaleProvider.
 * Data murni di `lib/produk.ts` (id + overlay en), seperti studi kasus.
 *
 * Dipakai di: beranda (ProdukCards, ringkas) dan /produk (ProdukShowcase,
 * detail + FAQ). Kandidat demo, bukan penjualan — lihat produk.note.
 */

import Link from 'next/link';
import {
  ArrowRight,
  CloudRain,
  ExternalLink,
  GraduationCap,
  Radar,
} from 'lucide-react';
import { GithubMark } from './GithubMark';
import { useLocale } from './LocaleProvider';
import { SITE } from '@/lib/site.config';
import { FAQ, PRODUK, localizeProduk, type Produk } from '@/lib/produk';

const ICONS = {
  mata: Radar,
  cuaca: CloudRain,
  kelas: GraduationCap,
} as const;

const STATUS_KEY = {
  candidate: 'produk.status.candidate',
  demo: 'produk.status.demo',
  internal: 'produk.status.internal',
} as const;

function statusKey(p: Produk): string {
  return STATUS_KEY[p.status] ?? 'produk.status.candidate';
}

/** Kartu ringkas untuk beranda → /produk#<id>. */
export function ProdukCards() {
  const { locale, t } = useLocale();
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {PRODUK.map((p) => {
        const item = localizeProduk(p, locale);
        const Icon = ICONS[p.id];
        return (
          <Link
            key={p.id}
            href={`/produk#${p.id}`}
            className="card-glow group flex flex-col rounded-3xl border border-white/[0.09] bg-white/[0.025] p-5 transition-colors hover:border-ember/35"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className="grid size-10 shrink-0 place-items-center rounded-xl"
                style={{ background: `${p.accent}1a`, color: p.accent }}
              >
                <Icon className="size-4" />
              </span>
              <span
                className="shrink-0 rounded-full border px-2 py-1 font-mono text-[9px] uppercase tracking-wider"
                style={{ borderColor: `${p.accent}55`, color: p.accent }}
              >
                {t(statusKey(p))}
              </span>
            </div>
            <h3 className="mt-4 font-display text-[22px] leading-tight tracking-tight text-cream">
              {item.name}
            </h3>
            <p className="mt-1.5 text-[12px] leading-relaxed text-cream/55">{item.tagline}</p>
            <ul className="mt-3 space-y-1.5">
              {item.features.slice(0, 2).map((f) => (
                <li key={f} className="flex items-start gap-2 text-[11.5px] leading-snug text-cream/65">
                  <span
                    className="mt-1.5 size-1 shrink-0 rounded-full"
                    style={{ background: p.accent }}
                    aria-hidden="true"
                  />
                  {f}
                </li>
              ))}
            </ul>
            <span className="mt-auto flex items-center gap-1.5 pt-4 font-mono text-[10px] uppercase tracking-wider text-cream/50 transition-colors group-hover:text-ember">
              {t('produk.landing.cta')}
              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Kartu detail + FAQ untuk /produk. */
export function ProdukShowcase() {
  const { locale, t } = useLocale();

  return (
    <>
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {PRODUK.map((p) => {
          const item = localizeProduk(p, locale);
          const Icon = ICONS[p.id];
          return (
            <article
              key={p.id}
              id={p.id}
              className="scroll-mt-24 flex flex-col rounded-3xl border border-white/[0.09] bg-white/[0.025] p-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="grid size-11 place-items-center rounded-xl"
                  style={{ background: `${p.accent}1a`, color: p.accent }}
                >
                  <Icon className="size-5" />
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-wider text-cream/40">
                  {item.kind}
                </span>
                <span
                  className="ml-auto rounded-full border px-2 py-1 font-mono text-[9px] uppercase tracking-wider"
                  style={{ borderColor: `${p.accent}55`, color: p.accent }}
                >
                  {t(statusKey(p))}
                </span>
              </div>

              <h3 className="mt-4 font-display text-[30px] leading-tight tracking-tight text-cream">
                {item.name}
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/60">{item.tagline}</p>
              <p className="mt-3 text-[13px] leading-relaxed text-cream/65">{item.blurb}</p>

              <p className="mt-5 font-mono text-[9px] uppercase tracking-wider text-cream/35">
                {t('produk.feature.label')}
              </p>
              <ul className="mt-2 flex-1 space-y-2">
                {item.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[12.5px] leading-snug text-cream/75">
                    <span
                      className="mt-1.5 size-1.5 shrink-0 rounded-full"
                      style={{ background: p.accent }}
                      aria-hidden="true"
                    />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={p.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 font-mono text-[10px] uppercase tracking-wider text-cream/80 transition-colors hover:border-ember/40 hover:text-cream"
                >
                  <GithubMark className="size-3.5" />
                  {t('produk.link.repo')}
                  <ExternalLink className="size-3 opacity-60" />
                </a>
                {p.demo ? (
                  <a
                    href={p.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-2 rounded-full bg-ember/15 px-4 font-mono text-[10px] uppercase tracking-wider text-ember-soft transition-colors hover:bg-ember/25"
                  >
                    {t('produk.link.demo')}
                    <ExternalLink className="size-3" />
                  </a>
                ) : (
                  <span className="inline-flex h-9 items-center gap-2 rounded-full border border-white/10 px-4 font-mono text-[10px] uppercase tracking-wider text-cream/40">
                    {t('produk.demo.none')}
                  </span>
                )}
              </div>

              <p className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] leading-relaxed text-cream/40">
                {item.note}
              </p>
            </article>
          );
        })}
      </div>

      {/* FAQ — details native, tanpa JS */}
      <section className="mt-16" aria-labelledby="produk-faq">
        <div className="micro flex items-center gap-2 text-cream/45">
          <span className="size-1.5 rounded-full bg-ember" />
          {t('produk.faq.micro')}
        </div>
        <h2
          id="produk-faq"
          className="mt-2 font-display text-[30px] tracking-tight md:text-[38px]"
        >
          {t('produk.faq.title')}
        </h2>

        <div className="mt-6 divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-white/[0.02]">
          {FAQ.map((item) => {
            const q = locale === 'en' ? item.q.en : item.q.id;
            const a = locale === 'en' ? item.a.en : item.a.id;
            return (
              <details key={q} className="group px-5 py-4 first:pt-5 last:pb-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13px] font-medium text-cream/85">
                  <span>{q}</span>
                  <span
                    aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center rounded-full border border-white/10 font-mono text-[11px] text-cream/50 transition-colors group-hover:border-ember/40 group-hover:text-ember"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-cream/60">{a}</p>
              </details>
            );
          })}
        </div>
      </section>

      {/* CTA penutup */}
      <section className="mt-16 rounded-3xl border border-ember/25 bg-gradient-to-br from-ember/[0.14] via-ink-2 to-ink-2 p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <div className="micro flex items-center gap-2 text-cream/60">
              <span className="size-1.5 rounded-full bg-ember" />
              {t('produk.page.cta.micro')}
            </div>
            <h2 className="mt-2 font-display text-[28px] leading-tight tracking-tight text-cream md:text-[34px]">
              {t('produk.page.cta.title')}
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-cream/65">
              {t('produk.page.cta.text')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/services"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-ember px-5 font-mono text-[10.5px] uppercase tracking-wider text-ink transition hover:bg-ember-soft hover:shadow-glow"
            >
              {t('produk.page.cta.button')}
              <ArrowRight className="size-3.5" />
            </Link>
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-5 font-mono text-[10.5px] uppercase tracking-wider text-cream transition hover:bg-white/10"
            >
              {t('produk.page.cta.mail')}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}