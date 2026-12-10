# Niu-OSS-Dashboard — Sub-BACKLOG

**Master:** `BACKLOG.md` (root ekosistem `~/Desktop/Niumination/`)
**Repo:** `github.com/Niumination/Niu-OSS-Dashboard` · **Path:** `sites/niu-oss-dashboard/`

## Tasks

- [x] **Fase 4 — Go-live Vercel + DNS `niumination.web.id`** — domain Verified Vercel; registrar idwebhost, nameserver → `ns1/ns2.vercel-dns.com` (zona DNS dikelola Vercel — koreksi 21 Sep: catatan "via Cloudflare" sebelumnya keliru); HTTP 200, title "Niumination — Dasbor OSS" (21 Sep 2026) — @niu-oss-dashboard
- [ ] **Fase 4 — Baseline observabilitas** — catat p50/p95 `/api/vitals` 1 minggu + skor Lighthouse pertama di domain produksi; ~~tambahkan `niumination.web.id` ke `scripts/uptime-check.mjs`~~ ✅ situs utama dipantau permanen (paling atas, repo lain 9) — 21 Sep 2026 — @niu-oss-dashboard
- [x] **Fase 4 — Set `GITHUB_TOKEN` di Vercel** — ✅ SELESAI 22 Sep 2026: `live: true`, `source: github-api`. Token fine-grained (nilai dirahasikan) + fix `GITHUB_OWNER` kosong (`9c820d3` — pitfall: `??` tidak menggantikan string kosong) — @niu-oss-dashboard
- [x] **🔐 Upgrade `next@15.3.3`** — ~~naik ke patch Next 15~~ **SELESAI lebih jauh: `next@16.3.5` + React 19.2 + TS 7 + Vitest 5** (19 Sep 2026; CVE-2025-66478 tertutup, audit 0 temuan; lihat CHANGELOG "Stack 2026") — @niu-oss-dashboard
- [x] **Fase 4 — Patch arena.ai v5 (`c60387f`)** — BreadcrumbList JSON-LD, avatar `next/image`, `docs/AUDIT-2026.5.md`, `CHANGELOG.md` [Stack 2026.5] (21 Sep 2026) — @niu-oss-dashboard
- [x] **Fase 7 (parsial) — Patch arena.ai v7 (`1ad946c`)** — CSP fase 1 report-only + `/api/csp-report`, `SoftwareSourceCode` JSON-LD di `/repo/[slug]`, audit bundel (initial `/` 915 KB, three.js lazy ✓, framer+cmdk 248 KB kandidat T3), `docs/PANDUAN-OPS.md` (21 Sep 2026) — @niu-oss-dashboard
- [x] **Fase 5 — Studi kasus MDX + kalender kontribusi live** — ✅ SELESAI 10 Des 2026 via orkestrasi OpenCode→Hermes: migrasi `data/studies.json` → MDX (`3909433`), heatmap GraphQL `contributionsCalendar` + overlay deskripsi EN lengkap (`9d7c9f3`); detail di `CHANGELOG.md` [Orkestrasi OpenCode–Hermes] — @niu-oss-dashboard
- [ ] **Fase 6 — Distribusi** — widget embed `/embed/repo/[slug]`, badge SVG ala shields, `/share` vCard + QR — @niu-oss-dashboard
- [ ] **Fase 7 — Kualitas** — E2E Playwright alur kritis, Lighthouse per-PR, Sentry penuh, budget bundel di CI — @niu-oss-dashboard
- [ ] **Fase 8 — Monetisasi lanjutan** — produk digital + portal klien ringan (setelah ada trafik) — @niu-oss-dashboard

## Recent Activity

- [x] **Data regen pasca penghapusan Mobile-Harness** — 90→89 repo (`f8466b5`) — @niu-oss-dashboard
- [x] **Uptime check berkala** — CI uptime monitor (`9145663`, `aee41a1`) — @niu-oss-dashboard

---

*Terakhir diperbarui: 10 Des 2026 — Fase 4–5 done (orkestrasi OpenCode–Hermes, lihat CHANGELOG [Orkestrasi OpenCode–Hermes]), Fase 6–8 pending*
