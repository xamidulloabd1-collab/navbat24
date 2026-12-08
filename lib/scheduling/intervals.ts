import type { Interval } from '@/types';

export function overlaps(a: Interval, b: Interval): boolean {
  return a.startMs < b.endMs && b.startMs < a.endMs;
}

export function areAdjacent(a: Interval, b: Interval): boolean {
  return a.endMs === b.startMs || b.endMs === a.startMs;
}

export function intersect(a: Interval, b: Interval): Interval | null {
  const startMs = Math.max(a.startMs, b.startMs);
  const endMs = Math.min(a.endMs, b.endMs);
  if (startMs >= endMs) return null;
  return { startMs, endMs };
}

export function subtract(a: Interval, b: Interval): Interval[] {
  if (!overlaps(a, b)) return [a];
  const result: Interval[] = [];
  if (a.startMs < b.startMs) result.push({ startMs: a.startMs, endMs: b.startMs });
  if (b.endMs < a.endMs) result.push({ startMs: b.endMs, endMs: a.endMs });
  return result;
}

export function subtractAll(base: Interval[], blockers: Interval[]): Interval[] {
  let result = [...base];
  for (const blocker of blockers) {
    const next: Interval[] = [];
    for (const interval of result) {
      next.push(...subtract(interval, blocker));
    }
    result = next;
  }
  return result;
}

export function merge(intervals: Interval[]): Interval[] {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a.startMs - b.startMs);
  const result: Interval[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = result[result.length - 1];
    if (sorted[i].startMs <= last.endMs) {
      last.endMs = Math.max(last.endMs, sorted[i].endMs);
    } else {
      result.push({ ...sorted[i] });
    }
  }
  return result;
}

export function fitsInside(inner: Interval, containers: Interval[]): boolean {
  return containers.some(
    (c) => c.startMs <= inner.startMs && inner.endMs <= c.endMs
  );
}

export function durationMinutes(i: Interval): number {
  return (i.endMs - i.startMs) / 60000;
}
