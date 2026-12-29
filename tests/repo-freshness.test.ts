import { describe, expect, it } from 'vitest';
import { getRepoFreshness, parseRepoTimestamp } from '@/lib/repo-freshness';

const DAY = 86_400_000;
const REF = Date.parse('2026-12-11T00:00:00Z');

describe('getRepoFreshness()', () => {
  it('batas aktif <30 hari dan idle 30–<180 hari', () => {
    expect(getRepoFreshness(REF - 1, REF)).toBe('active');
    expect(getRepoFreshness(REF - (30 * DAY - 1), REF)).toBe('active');
    expect(getRepoFreshness(REF - 30 * DAY, REF)).toBe('idle');
    expect(getRepoFreshness(REF - (180 * DAY - 1), REF)).toBe('idle');
    expect(getRepoFreshness(REF - 180 * DAY, REF)).toBe('dormant');
  });

  it('kosong, invalid, atau tanggal masa depan -> unknown', () => {
    expect(getRepoFreshness(null, REF)).toBe('unknown');
    expect(getRepoFreshness(undefined, REF)).toBe('unknown');
    expect(getRepoFreshness(Number.NaN, REF)).toBe('unknown');
    expect(getRepoFreshness(REF, null)).toBe('unknown');
    expect(getRepoFreshness(REF + DAY, REF)).toBe('unknown');
  });
});

describe('parseRepoTimestamp()', () => {
  it('menerima ISO berzona eksplisit', () => {
    expect(parseRepoTimestamp('2026-12-10T10:00:00Z')).toBe(Date.parse('2026-12-10T10:00:00Z'));
    expect(parseRepoTimestamp('2026-12-10T17:00:00+07:00')).toBe(
      Date.parse('2026-12-10T10:00:00Z'),
    );
  });

  it('menolak tanpa zona, tanggal mustahil, dan teks kosong', () => {
    expect(parseRepoTimestamp('2026-12-10T10:00:00')).toBeNull();
    expect(parseRepoTimestamp('2026-02-30T10:00:00Z')).toBeNull();
    expect(parseRepoTimestamp('bukan-tanggal')).toBeNull();
    expect(parseRepoTimestamp(null)).toBeNull();
  });
});
