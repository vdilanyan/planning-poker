import { describe, expect, it } from 'vitest';
import { computeDistribution, computeStats, formatAverage } from './stats';

const votesOf = (values: Array<number | undefined>) =>
  values.map((value, i) => ({ name: `P${i}`, value }));

describe('computeDistribution', () => {
  it('returns null when there are no visible votes', () => {
    expect(computeDistribution([])).toBeNull();
    expect(computeDistribution(votesOf([undefined, undefined]))).toBeNull();
  });

  it('reports a single vote as unanimous', () => {
    const result = computeDistribution(votesOf([5]));
    expect(result?.kind).toBe('unanimous');
    expect(result?.total).toBe(1);
  });

  it('reports identical votes as unanimous', () => {
    const result = computeDistribution(votesOf([5, 5, 5]));
    expect(result?.kind).toBe('unanimous');
    expect(result?.groups).toEqual([{ value: 5, count: 3, names: ['P0', 'P1', 'P2'] }]);
  });

  it('reports more than half of the votes as a majority', () => {
    const result = computeDistribution(votesOf([5, 5, 5, 8, 13]));
    expect(result?.kind).toBe('majority');
    expect(result?.leaders.map((g) => g.value)).toEqual([5]);
    expect(result?.groups.map((g) => [g.value, g.count])).toEqual([
      [5, 3],
      [8, 1],
      [13, 1],
    ]);
  });

  it('reports the most votes without more than half as a plurality', () => {
    const result = computeDistribution(votesOf([5, 5, 8, 13, 3]));
    expect(result?.kind).toBe('plurality');
    expect(result?.leaders.map((g) => g.value)).toEqual([5]);
  });

  it('treats exactly half as a plurality, not a majority', () => {
    expect(computeDistribution(votesOf([5, 5, 8, 13]))?.kind).toBe('plurality');
  });

  it('reports a tie for first place, ordering tied values ascending', () => {
    const result = computeDistribution(votesOf([8, 3, 8, 3, 13]));
    expect(result?.kind).toBe('tie');
    expect(result?.leaders.map((g) => g.value)).toEqual([3, 8]);
    expect(result?.groups.map((g) => g.value)).toEqual([3, 8, 13]);
  });

  it('ignores non-voters', () => {
    const result = computeDistribution(votesOf([5, undefined, 5, undefined]));
    expect(result?.total).toBe(2);
    expect(result?.kind).toBe('unanimous');
  });
});

describe('computeStats', () => {
  it('returns nulls for no votes', () => {
    expect(computeStats([])).toEqual({ count: 0, average: null, min: null, max: null });
  });

  it('handles a single vote', () => {
    expect(computeStats([8])).toEqual({ count: 1, average: 8, min: 8, max: 8 });
  });

  it('computes 9.2 for votes 8 9 9 10 10', () => {
    expect(computeStats([8, 9, 9, 10, 10])).toEqual({ count: 5, average: 9.2, min: 8, max: 10 });
  });

  it('rounds half up to one decimal (33 / 4 = 8.25 -> 8.3)', () => {
    expect(computeStats([8, 8, 8, 9]).average).toBe(8.3);
  });

  it('rounds 9.35 up to 9.4 without float error (187 / 20)', () => {
    const values = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 9, 9, 9, 9, 9, 9, 9, 8, 8, 8];
    expect(values.reduce((a, b) => a + b, 0)).toBe(187);
    expect(computeStats(values).average).toBe(9.4);
  });
});

describe('formatAverage', () => {
  it('formats with exactly one decimal', () => {
    expect(formatAverage(9.2)).toBe('9.2');
    expect(formatAverage(9)).toBe('9.0');
  });

  it('formats null as an em dash', () => {
    expect(formatAverage(null)).toBe('—');
  });
});
