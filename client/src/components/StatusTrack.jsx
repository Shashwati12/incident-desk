import { STATUS_LABELS } from '../utils/labels.js';
import { formatDuration } from '../utils/time.js';

const STEPS = ['open', 'investigating', 'resolved'];

/** Shows how far an incident has come, and how long it took or is taking. */
export function StatusTrack({ incident }) {
  const current = STEPS.indexOf(incident.status);
  const end = incident.resolvedAt ? new Date(incident.resolvedAt) : new Date();
  const duration = formatDuration(end - new Date(incident.createdAt));

  return (
    <div className="status-track">
      <ol>
        {STEPS.map((step, index) => (
          <li
            key={step}
            className={index <= current ? 'reached' : undefined}
            aria-current={index === current ? 'step' : undefined}
          >
            {STATUS_LABELS[step]}
          </li>
        ))}
      </ol>
      <p>{incident.resolvedAt ? `Resolved in ${duration}` : `Unresolved for ${duration}`}</p>
    </div>
  );
}
