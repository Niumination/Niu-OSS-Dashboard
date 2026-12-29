import type { Ghevent, Snapshot } from './types';

/**
 * Devlog publik murni dari snapshot GitHub.
 *
 * Semantik yang dijaga:
 *  - Payload push modern hanya memberi `head`; satu baris "push-head" dengan
 *    SHA 7 karakter BUKAN bukti jumlah commit atau riwayat lengkap.
 *  - Commit hanya ditampilkan bila memang dikirim payload lama.
 *  - Non-push tetap tampil sebagai baris event dengan ringkasan aslinya.
 *  - Tidak ada Date.now()/waktu klien: urutan dan tautan deterministik.
 */

export type DevlogKind = 'commit' | 'push-head' | 'event';

export interface DevlogItem {
  /** Kunci stabil untuk React: id event + SHA/nomor. */
  key: string;
  eventID: string;
  /** "owner/name" apa adanya dari event. */
  repo: string;
  repoName: string;
  /** Tautan internal /repo/<nama> bila repo ada di snapshot; selain itu GitHub. */
  repoHref: string;
  internalRepo: boolean;
  kind: DevlogKind;
  type: string;
  sha?: string;
  shortSha?: string;
  /** Subjek commit, atau ringkasan event bila tidak ada detail. */
  message: string;
  commitHref?: string;
  createdAt: string;
}

const FULL_SHA = /^[0-9a-f]{40}$/i;
const OWNER_REPO = /^[A-Za-z0-9](?:[A-Za-z0-9-]*)\/([A-Za-z0-9._-]+)$/;

/** Nama repo dari "owner/name" (atau string apa adanya). */
export function repoNameOf(full: string): string {
  return full.includes('/') ? full.split('/').pop() ?? full : full;
}

/** URL GitHub manusia hanya untuk owner/repo yang bentuknya valid. */
export function githubRepoUrl(full: string): string | null {
  const m = OWNER_REPO.exec(full);
  return m ? `https://github.com/${full}` : null;
}

/** URL commit hanya untuk repo valid + SHA penuh 40 hex. */
export function githubCommitUrl(full: string, sha: string | undefined): string | undefined {
  const base = githubRepoUrl(full);
  if (!base || !sha || !FULL_SHA.test(sha)) return undefined;
  return `${base}/commit/${sha.toLowerCase()}`;
}

/**
 * Tautan repo: internal hanya bila nama benar-benar ada di snapshot
 * (case-insensitive, memakai ejaan snapshot agar rute cocok);
 * selain itu GitHub; bila tak valid, jatuh ke teks tanpa tautan.
 */
export function repoHref(
  full: string,
  knownNames: ReadonlySet<string>,
): { href: string; internal: boolean } {
  const name = repoNameOf(full);
  const canonical = [...knownNames].find((n) => n.toLowerCase() === name.toLowerCase());
  if (canonical) return { href: `/repo/${canonical}`, internal: true };
  return { href: githubRepoUrl(full) ?? '', internal: false };
}

/** Baris untuk satu event; maksimal `perEvent` detail commit. */
export function eventRows(
  e: Ghevent,
  knownNames: ReadonlySet<string>,
  perEvent = 3,
): DevlogItem[] {
  const repoName = repoNameOf(e.repo);
  const { href, internal } = repoHref(e.repo, knownNames);
  const base = {
    eventID: e.id,
    repo: e.repo,
    repoName,
    repoHref: href,
    internalRepo: internal,
    type: e.type,
    createdAt: e.createdAt,
  };

  const commits = (e.commits ?? []).filter((c) => FULL_SHA.test(c.sha)).slice(0, perEvent);
  if (commits.length > 0) {
    return commits.map((c) => ({
      ...base,
      key: `${e.id}:${c.sha}`,
      kind: 'commit' as const,
      sha: c.sha,
      shortSha: c.sha.slice(0, 7),
      message: c.message,
      commitHref: githubCommitUrl(e.repo, c.sha),
    }));
  }

  if (e.headSha && FULL_SHA.test(e.headSha)) {
    return [
      {
        ...base,
        key: `${e.id}:${e.headSha}`,
        kind: 'push-head',
        sha: e.headSha,
        shortSha: e.headSha.slice(0, 7),
        message: e.summary,
        commitHref: githubCommitUrl(e.repo, e.headSha),
      },
    ];
  }

  return [
    {
      ...base,
      key: `${e.id}:event`,
      kind: 'event',
      message: e.summary,
    },
  ];
}

function timeOf(iso: string): number {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : -Infinity;
}

/**
 * Devlog penuh: baris per event, urut terbaru, dedup repo+SHA, dibatasi.
 * Urutan stabil untuk timestamp sama (mempertahankan urutan masukan).
 */
export function buildDevlog(
  snap: Pick<Snapshot, 'events' | 'repos'>,
  { limit = 50, perEvent = 3 }: { limit?: number; perEvent?: number } = {},
): DevlogItem[] {
  const known = new Set((snap.repos ?? []).map((r) => r.name));
  const rows: DevlogItem[] = [];
  for (const e of snap.events) rows.push(...eventRows(e, known, perEvent));

  // Urutkan dulu, baru dedup: kemunculan TERBARU sebuah repo+SHA yang bertahan.
  const sorted = rows
    .map((row, i) => ({ row, i }))
    .sort((a, b) => timeOf(b.row.createdAt) - timeOf(a.row.createdAt) || a.i - b.i)
    .map((x) => x.row);

  const seen = new Set<string>();
  const out: DevlogItem[] = [];
  for (const row of sorted) {
    const dedupe = row.sha ? `${row.repo.toLowerCase()}:${row.sha.toLowerCase()}` : row.key;
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);
    out.push(row);
    if (out.length >= limit) break;
  }
  return out;
}
