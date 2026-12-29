export type RepoFreshness = 'active' | 'idle' | 'dormant' | 'unknown';

const DAY_MS = 86_400_000;
const ZONED_ISO = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d+))?(Z|[+-]\d{2}:\d{2})$/;

/** GitHub/snapshot timestamps must carry an explicit zone, never the host's local time. */
export function parseRepoTimestamp(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const match = ZONED_ISO.exec(iso);
  if (!match || match[0] !== iso) return null;

  const [, wallTime, fraction = '', zone] = match;
  const timestamp = `${wallTime}.${fraction.slice(0, 3).padEnd(3, '0')}`;
  const wallTimeAsUtc = new Date(`${timestamp}Z`);
  // Date.parse can roll impossible calendar dates forward; reject them before applying the zone.
  if (!Number.isFinite(wallTimeAsUtc.getTime()) || wallTimeAsUtc.toISOString() !== `${timestamp}Z`) {
    return null;
  }

  const epochMs = zone === 'Z' ? wallTimeAsUtc.getTime() : Date.parse(`${timestamp}${zone}`);
  return Number.isFinite(epochMs) ? epochMs : null;
}

/** Classify a push against the snapshot instant, not the current clock. */
export function getRepoFreshness(
  pushedAtMs: number | null | undefined,
  referenceTimeMs: number | null | undefined,
): RepoFreshness {
  if (pushedAtMs == null || referenceTimeMs == null ||
      !Number.isFinite(pushedAtMs) || !Number.isFinite(referenceTimeMs)) {
    return 'unknown';
  }

  const ageMs = referenceTimeMs - pushedAtMs;
  if (ageMs < 0) return 'unknown';
  if (ageMs < 30 * DAY_MS) return 'active';
  if (ageMs < 180 * DAY_MS) return 'idle';
  return 'dormant';
}
