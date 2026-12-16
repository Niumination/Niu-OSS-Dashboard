import type { Locale } from '@/lib/i18n';

export type ProdukStatus = 'candidate' | 'demo' | 'internal';

export interface Bilingual {
  id: string;
  en: string;
}

export interface Produk {
  id: 'mata' | 'cuaca' | 'kelas';
  /** Label kategori (bukan nama produk) — dipakai sebagai chip. */
  kind: Bilingual;
  name: string;
  tagline: Bilingual;
  blurb: Bilingual;
  features: Bilingual[];
  status: ProdukStatus;
  repo: string;
  /** Demo publik, bila ada. `null` = hanya repositori. */
  demo: string | null;
  note: Bilingual;
  accent: string;
}

export const PRODUK: Produk[] = [
  {
    id: 'mata',
    kind: { id: 'Sistem pemantauan', en: 'Monitoring system' },
    name: 'MATA Watchdog',
    tagline: {
      id: 'Watchdog akuntabilitas pengadaan publik untuk Aceh Tengah.',
      en: 'Procurement accountability watchdog for Central Aceh.',
    },
    blurb: {
      id: 'Dashboard Pi App Studio untuk memantau pengadaan publik dan membuat keputusan lebih transparan — dirancang untuk tim pengadaan dan publik.',
      en: 'A Pi App Studio dashboard for monitoring public procurement and making decisions more transparent — built for procurement teams and the public.',
    },
    features: [
      { id: 'Pemantauan pengadaan publik', en: 'Public procurement monitoring' },
      { id: 'Keputusan yang dapat ditelusuri', en: 'Traceable decisions' },
      { id: 'Dashboard ringan di Pi App Studio', en: 'Light dashboard on Pi App Studio' },
    ],
    status: 'candidate',
    repo: 'https://github.com/Niumination/mata-watchdog-pi',
    demo: null,
    note: {
      id: 'Kandidat demo. Situs demo (watchdog-mata.niumination.web.id) sengaja di-pause; repositori dan dokumentasi publik tetap bisa dibuka.',
      en: 'Demo candidate. The demo site (watchdog-mata.niumination.web.id) is intentionally paused; the repo and public docs remain open.',
    },
    accent: '#3ddc97',
  },
  {
    id: 'cuaca',
    kind: { id: 'Sistem informasi iklim', en: 'Climate information system' },
    name: 'Niu Gayo Agro-Climate',
    tagline: {
      id: 'Cuaca presisi untuk kopi Arabika Gayo dan mitigasi bencana Aceh Tengah.',
      en: 'Precision weather for Gayo Arabica coffee and disaster mitigation in Aceh Tengah.',
    },
    blurb: {
      id: 'Pipeline data cuaca resolusi tinggi (ECMWF / WeatherNext) untuk tiga keputusan: kebun, pascapanen, dan keselamatan warga.',
      en: 'A high-resolution weather data pipeline (ECMWF / WeatherNext) for three decisions: farm, post-harvest, and public safety.',
    },
    features: [
      { id: 'Data ECMWF / WeatherNext resolusi tinggi', en: 'High-res ECMWF / WeatherNext data' },
      { id: 'Tiga domain: kebun, pascapanen, mitigasi', en: 'Three domains: farm, post-harvest, mitigation' },
      { id: 'Prototipe ringan (React + Vite)', en: 'Light prototype (React + Vite)' },
    ],
    status: 'candidate',
    repo: 'https://github.com/Niumination/niu-gayo-agroclimate',
    demo: 'https://cuaca.abstract.biz.id',
    note: {
      id: 'Kandidat demo. Pipeline dan prototipe tersedia di repositori; demo publik berjalan di infrastruktur Lightvela.',
      en: 'Demo candidate. Pipeline and prototype live in the repo; the public demo runs on Lightvela infrastructure.',
    },
    accent: '#38bdf8',
  },
  {
    id: 'kelas',
    kind: { id: 'Platform pembelajaran', en: 'Learning platform' },
    name: 'Kelas',
    tagline: {
      id: 'Platform kelas gratis + berbayar untuk membangun sistem AI sendiri.',
      en: 'Free + paid course platform for building your own AI systems.',
    },
    blurb: {
      id: 'Kelas pertama: AI Agent Self-Host — dari `ollama run` sampai sistem yang siap produksi. Materi, progres, kuis, dan sertifikat, dengan kode yang bisa dipakai ulang.',
      en: 'First course: AI Agent Self-Host — from `ollama run` to a production-ready system. Lessons, progress, quizzes, and certificates, with reusable code.',
    },
    features: [
      { id: 'Materi gratis dan berbayar', en: 'Free and paid lessons' },
      { id: 'Progres, kuis, dan sertifikat', en: 'Progress, quizzes, and certificates' },
      { id: 'Checkout Midtrans + verifikasi sertifikat', en: 'Midtrans checkout + certificate verification' },
    ],
    status: 'demo',
    repo: 'https://github.com/Niumination/kelas',
    demo: 'https://kelas-hazel.vercel.app',
    note: {
      id: 'Kandidat produk. Aplikasi dan demo publik aktif; transaksi tidak dijual melalui situs ini.',
      en: 'Product candidate. The app and public demo are live; transactions are not sold through this site.',
    },
    accent: '#f0b429',
  },
];

export interface FaqItem {
  q: Bilingual;
  a: Bilingual;
}

export const FAQ: FaqItem[] = [
  {
    q: { id: 'Apakah ketiga produk ini sudah bisa dibeli?', en: 'Can I buy any of these three yet?' },
    a: {
      id: 'Belum. Ketiganya adalah kandidat produk/demo. Di situs ini tidak ada paket, harga, atau kerjasama penjualan — hanya penjelasan, repositori, dan (kalau ada) demo.',
      en: 'Not yet. All three are product/demo candidates. This site sells no packages, prices, or deals — only descriptions, repos, and (where available) demos.',
    },
  },
  {
    q: { id: 'Apakah saya bisa coba demo-nya?', en: 'Can I try the demos?' },
    a: {
      id: 'Kalau ada tombol "Buka demo", ya. Cuaca dan Kelas punya demo publik; MATA tetap lewat repositori karena situs demo-nya di-pause. Semua demo memakai data contoh.',
      en: 'If there is an "Open demo" button, yes. Cuaca and Kelas have public demos; MATA stays on the repo because its demo site is paused. All demos use sample data.',
    },
  },
  {
    q: { id: 'Apakah data pribadi saya dipakai?', en: 'Is my personal data used?' },
    a: {
      id: 'Halaman ini tidak mengumpulkan data pribadi. Demo memakai data contoh. Kalau Anda mengisi formulir konsultasi, data itu hanya untuk merespons permintaan Anda.',
      en: 'This site collects no personal data. Demos use sample data. If you fill in a consult form, it is only used to reply to your request.',
    },
  },
  {
    q: { id: 'Bagaimana cara memakai atau membangun produk ini?', en: 'How do I use or build one of these?' },
    a: {
      id: 'Mulai dari repositori yang tersedia, atau konsultasi dulu. Untuk integrasi atau kebutuhan instansi, kirim satu paragraf kebutuhan lewat halaman Jasa.',
      en: 'Start from the available repo, or talk first. For integration or institutional needs, send a short paragraph about the requirement via the Services page.',
    },
  },
];

/** Varian bahasa dari satu kandidat: overlay EN di atas basis ID. */
export interface ProdukContent
  extends Omit<Produk, 'features' | 'kind' | 'tagline' | 'blurb' | 'note'> {
  kind: string;
  tagline: string;
  blurb: string;
  features: string[];
  note: string;
}

export function localizeProduk(p: Produk, locale: Locale): ProdukContent {
  if (locale !== 'en') {
    return {
      ...p,
      kind: p.kind.id,
      tagline: p.tagline.id,
      blurb: p.blurb.id,
      features: p.features.map((f) => f.id),
      note: p.note.id,
    };
  }
  return {
    ...p,
    kind: p.kind.en,
    tagline: p.tagline.en,
    blurb: p.blurb.en,
    features: p.features.map((f) => f.en),
    note: p.note.en,
  };
}