import { categorize } from './categories';
import type { Deployment, Snapshot } from './types';

export interface Summary {
  totalRepos: number;
  originalRepos: number;
  totalStars: number;
  totalForks: number;
  followers: number;
  activeLast90d: number;
  withLiveDemo: number;
  languageCounts: { lang: string; count: number }[];
  categoryCounts: Record<string, number>;
  deployments: Deployment[];
  commitsLast4Weeks: number;
  eventsLast30d: number;
  mostUsedLanguage: string | null;
  /** Total subscriber GitHub hanya bila semua repo punya angka nyata; selain itu null. */
  totalWatchers: number | null;
  /** Jumlah repo dengan subscriber terverifikasi (cakupan, bukan tebakan). */
  watchersKnownRepos: number;
}

/**
 * Hitung metrik agregat dari snapshot — dipakai Overview & System & Metrics.
 *
 * `now` (ms) opsional: WAJIB dilewatkan dengan nilai deterministik (mis.
 * `snapshot.updatedAt`) saat dipanggil dari komponen klien yang menerima
 * snapshot penuh — jika default `Date.now()` yang dipakai, nilai SSR (build)
 * dan hidrasi (klien) bisa berbeda setelah berganti hari → hydration mismatch
 * (React #418). Komponen server aman memakai default (dihitung sekali saat
 * build, payload flight tidak dihitung ulang klien).
 */
export function computeSummary(snap: Snapshot, now: number = Date.now()): Summary {
  const repos = snap.repos;
  const DAY = 86_400_000;

  const langMap = new Map<string, number>();
  // Konsisten dengan countByCategory(): sertakan 'all' = total repositori.
  const catCounts: Record<string, number> = { all: repos.length };
  let stars = 0;
  let forks = 0;
  let originals = 0;
  let live = 0;
  let active90 = 0;

  for (const r of repos) {
    stars += r.stars;
    forks += r.forks;
    if (!r.fork) originals += 1;
    if (r.homepage) live += 1;
    const age = (now - new Date(r.pushedAt).getTime()) / DAY;
    if (age >= 0 && age <= 90) active90 += 1;
    if (r.language) langMap.set(r.language, (langMap.get(r.language) ?? 0) + 1);
    const cat = categorize(r);
    catCounts[cat] = (catCounts[cat] ?? 0) + 1;
  }

  const languageCounts = [...langMap.entries()]
    .map(([lang, count]) => ({ lang, count }))
    .sort((a, b) => b.count - a.count);

  // Deployment: repo original dengan homepage, terbaru dulu.
  const deployments: Deployment[] = repos
    .filter((r) => r.homepage && !r.fork)
    .sort((a, b) => +new Date(b.pushedAt) - +new Date(a.pushedAt))
    .slice(0, 10)
    .map((r) => ({ repo: r.name, url: r.homepage as string, pushedAt: r.pushedAt }));

  const knownSubscribers = repos.filter(
    (r) => Number.isInteger(r.subscribers) && (r.subscribers as number) >= 0,
  );
  const totalWatchers =
    repos.length > 0 && knownSubscribers.length === repos.length
      ? knownSubscribers.reduce((acc, r) => acc + (r.subscribers as number), 0)
      : null;

  const pushEvents = snap.events.filter((e) => e.type === 'PushEvent');
  const commitsLast4Weeks = pushEvents
    .filter((e) => {
      const age = now - +new Date(e.createdAt);
      return age >= 0 && age <= 28 * DAY;
    })
    .reduce((acc, e) => acc + 1, 0);

  return {
    totalRepos: repos.length,
    originalRepos: originals,
    totalStars: stars,
    totalForks: forks,
    followers: snap.user.followers,
    activeLast90d: active90,
    withLiveDemo: live,
    languageCounts,
    categoryCounts: catCounts,
    deployments,
    commitsLast4Weeks,
    eventsLast30d: snap.events.filter((e) => {
      const age = now - +new Date(e.createdAt);
      return age >= 0 && age <= 30 * DAY;
    }).length,
    mostUsedLanguage: languageCounts[0]?.lang ?? null,
    totalWatchers,
    watchersKnownRepos: knownSubscribers.length,
  };
}
