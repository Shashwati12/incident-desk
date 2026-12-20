import { SEVERITY_LABELS, STATUS_LABELS } from '../utils/labels.js';

const SEVERITY_BARS = { low: 1, medium: 2, high: 3, critical: 4 };

/** Shows severity as a word and as filled bars, so it never relies on color. */
export function SeverityBadge({ severity }) {
  return (
    <span className={`severity severity-${severity}`}>
      <svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true">
        {[1, 2, 3, 4].map((bar) => (
          <rect
            key={bar}
            x={(bar - 1) * 4}
            y={12 - bar * 3}
            width="3"
            height={bar * 3}
            rx="0.75"
            className={bar <= SEVERITY_BARS[severity] ? 'bar-on' : 'bar-off'}
          />
        ))}
      </svg>
      {SEVERITY_LABELS[severity]}
    </span>
  );
}

export function StatusBadge({ status }) {
  return <span className={`status status-${status}`}>{STATUS_LABELS[status]}</span>;
}
