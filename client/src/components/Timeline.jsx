import { formatDateTime } from '../utils/time.js';
import { StatusBadge } from './Badges.jsx';

/** Newest entry first, because that is what people open the page for. */
export function Timeline({ entries }) {
  return (
    <ol className="timeline">
      {entries.toReversed().map((entry) => (
        <li key={entry._id} className={`timeline-${entry.type}`}>
          <p className="timeline-meta">
            <strong>{entry.author?.name ?? 'Unknown user'}</strong>
            {entry.toStatus && <StatusBadge status={entry.toStatus} />}
            <time dateTime={entry.at}>{formatDateTime(entry.at)}</time>
          </p>
          <p className="timeline-message">{entry.message}</p>
        </li>
      ))}
    </ol>
  );
}
