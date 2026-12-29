import { describe, expect, it } from 'vitest';
import { buildDevlog, eventRows, githubCommitUrl, repoHref } from '@/lib/devlog';
import type { Ghevent, RepoLite } from '@/lib/types';

const SHA_A = 'a'.repeat(40);
const SHA_B = 'b'.repeat(40);
const SHA_C = 'c'.repeat(40);

function ev(partial: Partial<Ghevent>): Ghevent {
  return {
    id: 'e1',
    type: 'PushEvent',
    repo: 'Niumination/web',
    repoUrl: 'https://api.github.com/repos/Niumination/web',
    createdAt: '2026-12-10T10:00:00Z',
    summary: 'Push',
    ...partial,
  };
}

function repo(name: string): RepoLite {
  return {
    name,
    fullName: `Niumination/${name}`,
    url: `https://github.com/Niumination/${name}`,
    description: null,
    language: null,
    stars: 0,
    forks: 0,
    watchers: 0,
    openIssues: 0,
    topics: [],
    homepage: null,
    fork: false,
    archived: false,
    license: null,
    size: 0,
    createdAt: '2026-01-01T00:00:00Z',
    pushedAt: '2026-01-01T00:00:00Z',
  };
}

describe('eventRows()', () => {
  it('push modern tanpa daftar commit -> satu baris push-head, bukan jumlah commit', () => {
    const rows = eventRows(ev({ headSha: SHA_A }), new Set());
    expect(rows).toHaveLength(1);
    expect(rows[0].kind).toBe('push-head');
    expect(rows[0].shortSha).toBe('aaaaaaa');
    expect(rows[0].commitHref).toBe(`https://github.com/Niumination/web/commit/${SHA_A}`);
    // Ringkasan data "Push" dipertahankan; SHA bukan bukti jumlah commit.
    expect(rows[0].message).toBe('Push');
  });

  it('payload lama -> baris per commit, subjek dipakai, dibatasi', () => {
    const rows = eventRows(
      ev({
        commits: [
          { sha: SHA_A, message: 'fix: satu' },
          { sha: SHA_B, message: 'feat: dua' },
          { sha: SHA_C, message: 'chore: tiga' },
        ],
      }),
      new Set(),
      2,
    );
    expect(rows.map((r) => r.kind)).toEqual(['commit', 'commit']);
    expect(rows.map((r) => r.message)).toEqual(['fix: satu', 'feat: dua']);
  });

  it('non-push -> baris event dengan ringkasan asli', () => {
    const rows = eventRows(
      ev({ type: 'ReleaseEvent', summary: 'rilis v1.0.0', headSha: undefined }),
      new Set(),
    );
    expect(rows[0].kind).toBe('event');
    expect(rows[0].message).toBe('rilis v1.0.0');
    expect(rows[0].sha).toBeUndefined();
  });

  it('head tidak valid -> jatuh ke baris event', () => {
    const rows = eventRows(ev({ headSha: 'abc123' }), new Set());
    expect(rows[0].kind).toBe('event');
  });
});

describe('repoHref()', () => {
  it('internal hanya untuk nama yang ada di snapshot (ejaan snapshot)', () => {
    expect(repoHref('Niumination/Niu-OSS-Dashboard', new Set(['Niu-OSS-Dashboard']))).toEqual({
      href: '/repo/Niu-OSS-Dashboard',
      internal: true,
    });
    expect(repoHref('Niumination/niu-oss-dashboard', new Set(['Niu-OSS-Dashboard']))).toEqual({
      href: '/repo/Niu-OSS-Dashboard',
      internal: true,
    });
  });

  it('repo luar snapshot -> GitHub; nama tidak valid -> kosong', () => {
    expect(repoHref('Niumination/judol-hunter', new Set())).toEqual({
      href: 'https://github.com/Niumination/judol-hunter',
      internal: false,
    });
    expect(repoHref('bukan repo/space name', new Set()).href).toBe('');
  });
});

describe('githubCommitUrl()', () => {
  it('hanya repo valid + SHA penuh 40 hex', () => {
    expect(githubCommitUrl('Niumination/web', SHA_A)).toBe(
      `https://github.com/Niumination/web/commit/${SHA_A}`,
    );
    expect(githubCommitUrl('Niumination/web', 'abc')).toBeUndefined();
    expect(githubCommitUrl('bukan repo/space name', SHA_A)).toBeUndefined();
    expect(githubCommitUrl('Niumination/web', undefined)).toBeUndefined();
  });
});

describe('buildDevlog()', () => {
  const snap = {
    repos: [repo('web')],
    events: [
      ev({ id: 'lama', createdAt: '2026-12-01T00:00:00Z', headSha: SHA_A }),
      ev({ id: 'baru', createdAt: '2026-12-10T00:00:00Z', headSha: SHA_B }),
      ev({ id: 'dup', createdAt: '2026-12-09T00:00:00Z', headSha: SHA_A }),
    ],
  };

  it('urut terbaru dulu dan dedup repo+SHA (kemunculan terbaru bertahan)', () => {
    const rows = buildDevlog(snap);
    expect(rows.map((r) => r.eventID)).toEqual(['baru', 'dup']);
    expect(rows.filter((r) => r.sha === SHA_A)).toHaveLength(1);
    expect(rows.find((r) => r.sha === SHA_A)?.eventID).toBe('dup');
  });

  it('batas jumlah baris dihormati', () => {
    expect(buildDevlog(snap, { limit: 1 })).toHaveLength(1);
  });

  it('snapshot kosong -> daftar kosong', () => {
    expect(buildDevlog({ repos: [], events: [] })).toEqual([]);
  });
});
