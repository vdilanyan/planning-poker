import type { Stats } from './types';

export function computeStats(values: number[]): Stats {
  if (values.length === 0) {
    return { count: 0, average: null, min: null, max: null };
  }
  const sum = values.reduce((a, b) => a + b, 0);
  // Integer arithmetic before rounding avoids float errors such as 9.35 * 10 = 93.49999.
  const average = Math.round((sum * 10) / values.length) / 10;
  return { count: values.length, average, min: Math.min(...values), max: Math.max(...values) };
}

export interface VoteGroup {
  value: number;
  count: number;
  names: string[];
}

/**
 * - `unanimous`: every vote is the same value.
 * - `majority`: one value has more than half of the votes.
 * - `plurality`: one value has the most votes, but not more than half.
 * - `tie`: several values share the most votes.
 */
export type DistributionKind = 'unanimous' | 'majority' | 'plurality' | 'tie';

export interface Distribution {
  /** Distinct voted values, most votes first, ties by ascending value. */
  groups: VoteGroup[];
  total: number;
  /** The group(s) with the most votes. */
  leaders: VoteGroup[];
  kind: DistributionKind;
}

/** Groups revealed votes by value. Returns null when nobody has a visible vote. */
export function computeDistribution(
  votes: ReadonlyArray<{ name: string; value?: number }>,
): Distribution | null {
  const byValue = new Map<number, VoteGroup>();
  let total = 0;
  for (const { name, value } of votes) {
    if (value === undefined) continue;
    total += 1;
    const group = byValue.get(value);
    if (group) {
      group.count += 1;
      group.names.push(name);
    } else {
      byValue.set(value, { value, count: 1, names: [name] });
    }
  }
  if (total === 0) return null;

  const groups = [...byValue.values()].sort((a, b) => b.count - a.count || a.value - b.value);
  const top = groups[0].count;
  const leaders = groups.filter((group) => group.count === top);

  let kind: DistributionKind;
  if (groups.length === 1) kind = 'unanimous';
  else if (leaders.length > 1) kind = 'tie';
  else if (top * 2 > total) kind = 'majority';
  else kind = 'plurality';

  return { groups, total, leaders, kind };
}

export function formatAverage(average: number | null): string {
  return average === null ? '—' : average.toFixed(1);
}
