import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import AppShell from '@/components/AppShell';
import TitleSync from '@/components/TitleSync';
import { ProdukShowcase } from '@/components/produk-ui';
import { getGithubSnapshot } from '@/lib/github';
import T from '@/components/T';

// Statik murni tanpa ISR: regenerasi ISR di Vercel pernah mencampur generasi
// render (DOM segar vs payload flight RSC basi) sehingga hydration gagal
// (React #418) di semua halaman. Data diperbarui per deploy — cron mingguan
// refresh-data push data baru -> auto-redeploy. Lihat CHANGELOG [Stack 2026.1].

export const metadata: Metadata = {
  title: 'Produk Unggulan',
  description:
    'Tiga kandidat produk Niumination — MATA Watchdog, Niu Gayo Agro-Climate, dan Kelas. Ditandai sebagai demo/kandidat, bukan produk yang dijual.',
  alternates: { canonical: '/produk' },
};

export default async function ProdukPage() {
  const snap = await getGithubSnapshot();

  return (
    <AppShell snapshot={snap}>
      <TitleSync k="title.produk" />
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-8 md:px-6 lg:px-8">
        <header>
          <div className="micro flex items-center gap-2 text-cream/45">
            <span className="size-1.5 rounded-full bg-ember" />
            <T k="produk.page.micro" />
          </div>
          <h1 className="mt-3 font-display text-[40px] leading-[1.0] tracking-tight md:text-[54px]">
            <T k="produk.page.title" />
          </h1>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-cream/60">
            <T k="produk.page.sub" />
          </p>
        </header>

        {/* Peringatan status: kandidat demo, bukan penjualan */}
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-ember/25 bg-ember/[0.07] px-4 py-3 text-[12px] leading-relaxed text-cream/70">
          <Info className="mt-0.5 size-4 shrink-0 text-ember" />
          <span>
            <T k="produk.page.notice" />
          </span>
        </div>

        <ProdukShowcase />

        {/* Konteks */}
        <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.07] pt-6 font-mono text-[10px] uppercase tracking-wider text-cream/40">
          <Link
            href="/studies"
            className="inline-flex items-center gap-1.5 text-cream/60 transition-colors hover:text-ember"
          >
            <ArrowLeft className="size-3" />
            <T k="produk.link.studies" />
          </Link>
          <Link
            href="/repositories"
            className="inline-flex items-center gap-1.5 text-cream/60 transition-colors hover:text-ember"
          >
            <ArrowLeft className="size-3" />
            <T k="produk.link.repos" />
          </Link>
          <span className="ml-auto">
            <T k="produk.page.foot" />
          </span>
        </div>
      </div>
    </AppShell>
  );
}