import { computeDistribution, type Distribution, type VoteGroup } from '@shared/stats';
import type { Row } from '@shared/types';

interface Props {
  rows: Row[];
  revealed: boolean;
}

function joinValues(groups: VoteGroup[]): string {
  const values = groups.map((group) => String(group.value));
  if (values.length <= 1) return values.join('');
  return `${values.slice(0, -1).join(', ')} and ${values[values.length - 1]}`;
}

function plural(count: number): string {
  return count === 1 ? '1 vote' : `${count} votes`;
}

export function headline(distribution: Distribution): string {
  const { kind, leaders, total } = distribution;
  const top = leaders[0];
  switch (kind) {
    case 'unanimous':
      return total === 1 ? `Only one vote: ${top.value}` : `Unanimous: everyone voted ${top.value}`;
    case 'majority':
      return `Majority voted ${top.value} (${top.count} of ${total})`;
    case 'plurality':
      return `Most voted ${top.value} (${top.count} of ${total})`;
    case 'tie':
      return `Tie between ${joinValues(leaders)} (${plural(top.count)} each)`;
  }
}

/** The revealed votes grouped by value, with a one-line verdict on which value is winning. */
export function ResultsSummary({ rows, revealed }: Props) {
  const distribution = revealed ? computeDistribution(rows) : null;
  if (!distribution) return null;

  const leaderValues = new Set(distribution.leaders.map((group) => group.value));

  return (
    <div className="results" data-testid="results">
      <p className="results__headline" role="status">
        {headline(distribution)}
      </p>
      <ul className="results__groups">
        {distribution.groups.map((group) => (
          <li
            key={group.value}
            className={`results__group${leaderValues.has(group.value) ? ' results__group--leader' : ''}`}
            data-testid="results-group"
          >
            <span className="results__value">{group.value}</span>
            <span className="results__bar" aria-hidden="true">
              <span
                className="results__fill"
                style={{ width: `${(group.count / distribution.total) * 100}%` }}
              />
            </span>
            <span className="results__count">{plural(group.count)}</span>
            <span className="results__names">{group.names.join(', ')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
