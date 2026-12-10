import { describe, expect, it } from 'vitest';
import { toCalendarWeeks } from '@/lib/insights';

const NOW = new Date('2026-06-15T12:00:00Z').getTime();
const day = (date: string, contributionCount: number) => ({ date, contributionCount });

describe('toCalendarWeeks()', () => {
  it('mempertahankan struktur minggu x hari', () => {
    expect(
      toCalendarWeeks(
        [
          { contributionDays: [day('2026-06-08', 1), day('2026-06-09', 0)] },
          { contributionDays: [day('2026-06-10', 3)] },
        ],
        NOW,
      ),
    ).toEqual([
      [
        { date: '2026-06-08', count: 1 },
        { date: '2026-06-09', count: 0 },
      ],
      [{ date: '2026-06-10', count: 3 }],
    ]);
  });

  it('menyaring hari di masa depan terhadap now', () => {
    expect(
      toCalendarWeeks(
        [{ contributionDays: [day('2026-06-14', 2), day('2026-06-15', 5), day('2026-06-16', 9)] }],
        NOW,
      ),
    ).toEqual([
      [
        { date: '2026-06-14', count: 2 },
        { date: '2026-06-15', count: 5 },
      ],
    ]);
  });

  it('membuang minggu yang seluruh harinya di masa depan', () => {
    expect(
      toCalendarWeeks(
        [
          { contributionDays: [day('2026-06-14', 1)] },
          { contributionDays: [day('2026-06-16', 4), day('2026-06-17', 7)] },
        ],
        NOW,
      ),
    ).toEqual([[{ date: '2026-06-14', count: 1 }]]);
  });

  it('kasus kosong: undefined / kosong / tanpa contributionDays', () => {
    expect(toCalendarWeeks(undefined, NOW)).toEqual([]);
    expect(toCalendarWeeks([], NOW)).toEqual([]);
    expect(toCalendarWeeks([{}], NOW)).toEqual([]);
    expect(toCalendarWeeks([{ contributionDays: [] }], NOW)).toEqual([]);
  });
});
