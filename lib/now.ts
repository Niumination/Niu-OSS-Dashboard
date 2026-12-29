import { eventRows, type DevlogItem } from './devlog';
import type { Snapshot } from './types';

/*
 * /now — data "apa yang sedang dikerjakan" (konvensi halaman /now).
 *
 * Sumber: events publik snapshot (per-deploy). Tanpa server, tanpa ISR —
 * halaman statis murni; penyegaran mengikuti ritme deploy (pelajaran #418:
 * JANGAN tambahkan revalidate di sini).
 *
 * Tanggal diformat saat BUILD (deterministik) — bukan waktu klien — agar
 * hydration selalu cocok. Urutan event yang masuk diurutkan ulang terbaru
 * dulu; item tetap satu per event, detail commit hanya baris turunan.
 */

export interface NowRepo {
  repo: string;
  repoUrl: string;
  /** Jumlah event push 30 hari terakhir (bukan jumlah commit). */
  pushes: number;
  /** ISO waktu aktivitas terakhir. */
  lastAt: string;
}

export interface NowItem {
  id: string;
  repo: string;
  repoUrl: string;
  summary: string;
  type: string;
  createdAt: string;
  /** Baris detail terbatas (commit lama / ujung push / event). */
  rows: DevlogItem[];
}

export interface NowDay {
  /** 'YYYY-MM-DD' atau 'unknown'. */
  date: string;
  items: NowItem[];
}

export interface NowData {
  focus: NowRepo[];
  timeline: NowDay[];
  updatedAt: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Batas kejadian yang ditampilkan per hari (halaman ringkas, bukan log). */
const PER_DAY = 6;
/** Batas total baris detail per hari agar halaman tetap ringan. */
const ROWS_PER_DAY = 18;
const ROWS_PER_EVENT = 3;

function timeOf(iso: string): number {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : -Infinity;
}

export function computeNow(snap: Snapshot, now: number = Date.now()): NowData {
  const cutoff = now - 30 * DAY_MS;

  // ── fokus: repo dengan push terbanyak 30 hari terakhir ───────────────
  const byRepo = new Map<string, NowRepo>();
  for (const e of snap.events) {
    if (e.type !== 'PushEvent' || +new Date(e.createdAt) < cutoff) continue;
    const cur = byRepo.get(e.repo);
    if (cur) {
      cur.pushes += 1;
      if (+new Date(e.createdAt) > +new Date(cur.lastAt)) cur.lastAt = e.createdAt;
    } else {
      byRepo.set(e.repo, {
        repo: e.repo,
        repoUrl: e.repoUrl,
        pushes: 1,
        lastAt: e.createdAt,
      });
    }
  }
  const focus = [...byRepo.values()]
    .sort((a, b) => b.pushes - a.pushes || +new Date(b.lastAt) - +new Date(a.lastAt))
    .slice(0, 6);

  // ── linimasa: kejadian terbaru dulu, dikelompokkan per hari ─────────
  const ordered = snap.events
    .map((e, i) => ({ e, i }))
    .sort((a, b) => timeOf(b.e.createdAt) - timeOf(a.e.createdAt) || a.i - b.i)
    .map((x) => x.e);
  const known = new Set((snap.repos ?? []).map((r) => r.name));

  const days = new Map<string, NowDay>();
  for (const e of ordered) {
    const date =
      typeof e.createdAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(e.createdAt)
        ? e.createdAt.slice(0, 10)
        : 'unknown';
    let d = days.get(date);
    if (!d) {
      d = { date, items: [] };
      days.set(date, d);
    }
    if (d.items.length >= PER_DAY) continue;

    const used = d.items.reduce((n, it) => n + it.rows.filter((r) => r.sha).length, 0);
    const allowed = Math.max(0, ROWS_PER_DAY - used);
    const rows = eventRows(e, known, ROWS_PER_EVENT).slice(0, Math.max(1, Math.min(ROWS_PER_EVENT, allowed)));

    d.items.push({
      id: e.id,
      repo: e.repo,
      repoUrl: e.repoUrl,
      summary: e.summary,
      type: e.type,
      createdAt: e.createdAt,
      rows,
    });
  }
  const timeline = [...days.values()]
    .sort((a, b) =>
      a.date === 'unknown' ? 1 : b.date === 'unknown' ? -1 : a.date < b.date ? 1 : -1,
    )
    .slice(0, 5);

  return { focus, timeline, updatedAt: snap.updatedAt };
}

/** '2026-09-22' -> '22 Sep' (format build-time, id-ID ringkas). */
export function shortDay(day: string): string {
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const [y, m, d] = day.split('-').map(Number);
  if (!y || !m || !d) return day;
  return `${d} ${BULAN[m - 1]}`;
}
