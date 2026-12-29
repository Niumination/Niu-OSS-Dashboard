/**
 * Normalisasi aktivitas GitHub bersama untuk generator Node
 * (gen-mock.mjs dan gen-api.mjs).
 *
 * Cermin aturan runtime di lib/github.ts: payload PushEvent modern hanya
 * membawa `head` (tanpa daftar commit atau `size`), jadi ringkasan tidak
 * pernah mengarang "0 commit". Runtime TypeScript tetap sumber kontrak
 * halaman; modul ini menjaga kedua generator sepakat.
 */

const FULL_SHA = /^[0-9a-f]{40}$/i;
export const MAX_PUSH_COMMITS = 5;

/** Ujung push hanya bila SHA 40 hex non-nol. */
export function normalizeHeadSha(raw) {
  if (typeof raw !== 'string' || !FULL_SHA.test(raw)) return undefined;
  const sha = raw.toLowerCase();
  return /^0+$/.test(sha) ? undefined : sha;
}

/** Commit payload lama: SHA penuh valid, subjek satu baris, duplikat dibuang, ≤ batas. */
export function normalizePushCommits(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    if (out.length >= MAX_PUSH_COMMITS) break;
    if (!item || typeof item !== 'object') continue;
    const sha = typeof item.sha === 'string' && FULL_SHA.test(item.sha) ? item.sha.toLowerCase() : null;
    if (!sha || seen.has(sha)) continue;
    seen.add(sha);
    const message = typeof item.message === 'string' ? item.message.split('\n')[0].trim().slice(0, 200) : '';
    const author = typeof item.author?.name === 'string' && item.author.name.trim() ? item.author.name.trim().slice(0, 80) : undefined;
    out.push({ sha, message: message || '(tanpa pesan)', ...(author ? { author } : {}) });
  }
  return out;
}

/** Ringkasan push: size nyata bila ada, jumlah commit lama, atau label netral. */
export function pushSummary(payload, rawCommits = []) {
  const size = payload?.size?.total;
  if (typeof size === 'number' && Number.isFinite(size) && size >= 0) return `${size} commit`;
  if (rawCommits.length > 0) return `${Math.min(rawCommits.length, MAX_PUSH_COMMITS)} commit`;
  return 'Push';
}

/** Bentuk event publik v1 yang stabil: repo bersarang raw + metadata aktivitas. */
export function mapPublicEvent(e) {
  const rawCommits = e.type === 'PushEvent' && Array.isArray(e.payload?.commits) ? e.payload.commits : [];
  const commits = normalizePushCommits(rawCommits).map((c) => ({ sha: c.sha }));
  const headSha = e.type === 'PushEvent' ? normalizeHeadSha(e.payload?.head) : undefined;
  return {
    id: e.id,
    type: e.type,
    repo: e.repo,
    createdAt: e.created_at,
    summary: e.type === 'PushEvent' ? pushSummary(e.payload, rawCommits) : e.type.replace(/Event$/, '').toLowerCase(),
    ...(headSha ? { headSha } : {}),
    ...(commits.length > 0 ? { commits } : {}),
  };
}
