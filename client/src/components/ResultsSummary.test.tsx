// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Row } from '@shared/types';
import { ResultsSummary } from './ResultsSummary';

afterEach(cleanup);

const rowsOf = (values: Array<number | undefined>): Row[] =>
  values.map((value, i) => ({
    id: `row-${i}`,
    name: `P${i}`,
    hasVoted: value !== undefined,
    online: true,
    ...(value === undefined ? {} : { value }),
  }));

describe('ResultsSummary', () => {
  it('renders nothing while hidden', () => {
    const { container } = render(<ResultsSummary rows={rowsOf([5, 5])} revealed={false} />);
    expect(container.textContent).toBe('');
  });

  it('renders nothing when revealed with no votes', () => {
    const { container } = render(<ResultsSummary rows={rowsOf([undefined])} revealed />);
    expect(container.textContent).toBe('');
  });

  it('announces a majority and highlights the winning group', () => {
    render(<ResultsSummary rows={rowsOf([5, 5, 5, 8, 13])} revealed />);
    expect(screen.getByRole('status').textContent).toBe('Majority voted 5 (3 of 5)');
    const groups = screen.getAllByTestId('results-group');
    expect(groups.map((g) => g.classList.contains('results__group--leader'))).toEqual([
      true,
      false,
      false,
    ]);
    expect(groups[0].textContent).toContain('3 votes');
    expect(groups[0].textContent).toContain('P0, P1, P2');
    expect(groups[1].textContent).toContain('1 vote');
  });

  it('says "Most voted" when the leader has no majority', () => {
    render(<ResultsSummary rows={rowsOf([5, 5, 8, 13, 3])} revealed />);
    expect(screen.getByRole('status').textContent).toBe('Most voted 5 (2 of 5)');
  });

  it('announces a tie and highlights every tied group', () => {
    render(<ResultsSummary rows={rowsOf([3, 8, 3, 8, 13])} revealed />);
    expect(screen.getByRole('status').textContent).toBe('Tie between 3 and 8 (2 votes each)');
    const leaders = screen
      .getAllByTestId('results-group')
      .filter((g) => g.classList.contains('results__group--leader'));
    expect(leaders).toHaveLength(2);
  });

  it('lists three tied values with commas', () => {
    render(<ResultsSummary rows={rowsOf([3, 5, 8])} revealed />);
    expect(screen.getByRole('status').textContent).toBe('Tie between 3, 5 and 8 (1 vote each)');
  });

  it('announces unanimity', () => {
    render(<ResultsSummary rows={rowsOf([5, 5, undefined])} revealed />);
    expect(screen.getByRole('status').textContent).toBe('Unanimous: everyone voted 5');
  });

  it('handles a single vote', () => {
    render(<ResultsSummary rows={rowsOf([13])} revealed />);
    expect(screen.getByRole('status').textContent).toBe('Only one vote: 13');
  });
});
