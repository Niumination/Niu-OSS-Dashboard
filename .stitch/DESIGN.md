# DESIGN.md — Niu-OSS-Dashboard (ekstrak 9 Des 2026)

Dokumen ini diekstrak dari kode aktual (`tailwind.config.ts`, `app/globals.css`, komponen) memakai
metode skill `extract-design-md` + standar `taste-design` dari bank skill `stitch/`. Ia sumber
kebenaran untuk layar baru: ikuti token di sini, jangan mengarang warna/font baru.

## Atmosphere

- **Density:** Daily-app balanced (5/10) — editorial gelap, lapang, teks sebagai protagonis.
- **Motion:** Fluid CSS (6/10) — micro-interaction hover pada kartu/link; tanpa animasi masuk layar.
- **Variance:** Predictable symmetric (3/10) — grid rapi; keunikan datang dari tipografi display serif + label mono mikro.
- **Kata kunci:** ink-dark editorial, ember accent, dot-grid ambient, glass tipis.

## Color Calibration

| Token | Hex | Peran |
|---|---|---|
| ink | `#14110d` | Latar utama (off-black hangat, bukan hitam murni) |
| ink-2 | `#1b1712` | Panel hero/kartu menonjol |
| ink-3 | `#241e17` | Elevasi tertinggi |
| cream | `#f2ecdf` | Teks utama |
| cream/dim | `#b9b1a2` | Teks sekunder |
| ember | `#e05a1e` | Aksen utama tunggal (CTA, hover, fokus) |
| ember-soft | `#f07f45` | Hover ember, ujung gradien teks |
| spotlight | `#00e5ff` | Aksen sekunder korporat, dipakai hemat (gradien teks, progress) |
| success / warn / danger | `#3ddc97` / `#f5c518` / `#ff5d5d` | Status semantik |

Aturan: maksimum satu aksen dominan per layar (ember); spotlight hanya aksen tipis.
Overlay kartu memakai putih 2–9% di atas ink, bukan warna baru. Teks pendukung memakai cream
dengan opacity 35–70%, bukan abu netral lepas.

## Typography

- **Display:** serif eksisting situs (`var(--font-display)` → Georgia fallback), tracking ketat, leading 1.0–1.1. Dipakai untuk judul halaman/kartu/angka metrik.
- **Sans:** system stack untuk body (13–15px, leading relaxed, maks ~65 karakter/baris pada kolom artikel 900px).
- **Mono:** ui-monospace untuk semua label mikro: uppercase, tracking 0.22em, 10px (`micro`), dan angka/badge kecil.
- Hierarki lewat bobot + warna, bukan ukuran berteriak: h1 40–56px, h2 kartu 28px, body 13–15px.

## Shape, Shadow, Surface

- Radius: kartu 22px (`rounded-3xl`), panel hero 28px (`rounded-4xl`), chip/pill penuh.
- Shadow: `glow` ember untuk CTA primer saat hover; shadow kartu digelapkan ke arah ink.
- Surface: `glass` = border white/10 + bg white 3.5% + blur; kartu standar bg white 2.5% + border white 9%.
- Ambient: radial ember/cyan sangat lemah di sudut viewport + dot-grid 14px (opacity 5%) — jangan menambah tekstur lain.

## Components

- **Primary CTA:** pill h-11 (44px), bg ember, teks mono uppercase 11px ink, ikon kiri.
- **Secondary CTA:** pill h-11 outline white/15, teks cream/80, hover border spotlight.
- **Card:** hover = border ember/35 + `card-glow` (ring ember lembut); judul display, metrik dalam tile ink/50, chip stack mono 9px.
- **Input:** pill/rounded besar, ikon kiri di dalam field, label sr-only bila placeholder dipakai, target sentuh ≥44px, fokus mengikuti `:focus-visible` global (outline ember 2px).
- **Filter chips:** pill h-11, `aria-pressed`, aktif = border+bg ember lembut.
- **Empty state:** panel dashed tengah dengan satu tombol jelas (“Bersihkan filter”) — bukan teks kosong polos.
- **Progress/navigasi baca:** progress bar atas 3px gradien aksen studi → spotlight; anchor nav pill ke Masalah/Pendekatan/Hasil dengan `scroll-mt`.

## Layout

- Kontainer halaman: maks 1440px (index) / 900px (artikel), padding 16→32px bertingkat.
- Grid kartu: 1 kolom mobile → 3 kolom desktop; metrik: numerik display yang tidak boleh terpotong truncate di mobile.
- Semua target interaktif minimum 44px; tidak ada overflow horizontal di viewport kecil.

## Motion

- Transisi warna/transform mikro saja (150–300ms), panah link bergeser 2px saat hover kartu.
- `prefers-reduced-motion`: smooth-scroll mati, durasi animasi/transisi dipersingkat global (globals.css).

## Anti-patterns (jangan)

- Warna ungu neon / gradien pelangi generik; hitam murni `#000000`.
- Font baru di luar tiga keluarga di atas tanpa pembaruan dokumen ini.
- Kartu bertumpuk tanpa hierarki; spinner generik saat loading (pakai skeleton shimmer yang sudah ada).
- Mengubah API kontrak data demi tampilan (data studi berasal dari `content/studies/*.mdx`).
