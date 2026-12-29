import { describe, expect, it } from 'vitest';
import {
  mapPublicEvent,
  normalizeHeadSha,
  normalizePushCommits,
  pushSummary,
} from '../scripts/github-activity.mjs';

const SHA_A = 'a'.repeat(40);
const SHA_B = 'b'.repeat(40);

describe('normalizeHeadSha()', () => {
  it('menerima 40 hex non-nol, menolak nol/pendek/bukan string', () => {
    expect(normalizeHeadSha(SHA_A.toUpperCase())).toBe(SHA_A);
    expect(normalizeHeadSha('0'.repeat(40))).toBeUndefined();
    expect(normalizeHeadSha('abc123')).toBeUndefined();
    expect(normalizeHeadSha(null)).toBeUndefined();
  });
});

describe('normalizePushCommits()', () => {
  it('dedup SHA, subjek satu baris, batas 5', () => {
    const rows = normalizePushCommits([
      { sha: SHA_A, message: 'fix: satu\n\nbody' },
      { sha: SHA_A, message: 'duplikat' },
      { sha: SHA_B, message: 'feat: dua' },
      ...Array.from({ length: 6 }, (_, i) => ({ sha: String(i).repeat(40), message: `c${i}` })),
    ]);
    expect(rows).toHaveLength(5);
    expect(rows[0]).toEqual({ sha: SHA_A, message: 'fix: satu' });
    expect(rows[1]).toEqual({ sha: SHA_B, message: 'feat: dua' });
  });

  it('bukan array / SHA invalid -> kosong', () => {
    expect(normalizePushCommits(null)).toEqual([]);
    expect(normalizePushCommits([{ sha: 'pendek', message: 'x' }])).toEqual([]);
  });
});

describe('pushSummary()', () => {
  it('size nyata menang; tanpa size jangan mengarang 0 commit', () => {
    expect(pushSummary({ size: { total: 3 } })).toBe('3 commit');
    expect(pushSummary({}, [{ sha: SHA_A }])).toBe('1 commit');
    expect(pushSummary({}, [])).toBe('Push');
    expect(pushSummary({ size: { total: 0 } })).toBe('0 commit');
  });
});

describe('mapPublicEvent()', () => {
  it('mempertahankan repo bersarang + createdAt/summary, hanya metadata SHA', () => {
    const out = mapPublicEvent({
      id: '1',
      type: 'PushEvent',
      repo: { id: 9, name: 'Niumination/web', url: 'https://api.github.com/repos/Niumination/web' },
      created_at: '2026-12-10T10:00:00Z',
      payload: { head: SHA_A, commits: [{ sha: SHA_B, message: 'rahasia?', author: { name: 'x' } }] },
    });
    expect(out.repo).toEqual({ id: 9, name: 'Niumination/web', url: 'https://api.github.com/repos/Niumination/web' });
    expect(out.createdAt).toBe('2026-12-10T10:00:00Z');
    expect(out.summary).toBe('1 commit');
    expect(out.headSha).toBe(SHA_A);
    expect(out.commits).toEqual([{ sha: SHA_B }]);
    expect(JSON.stringify(out)).not.toContain('rahasia?');
  });
});
