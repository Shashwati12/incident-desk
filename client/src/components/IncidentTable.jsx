import { Link } from 'react-router-dom';
import { formatAge, formatDateTime } from '../utils/time.js';
import { SeverityBadge, StatusBadge } from './Badges.jsx';

export function IncidentTable({ incidents, caption }) {
  return (
    <div className="table-wrap">
      <table className="incident-table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Incident</th>
            <th scope="col">Severity</th>
            <th scope="col">Status</th>
            <th scope="col">Assignee</th>
            <th scope="col">Reported</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident._id}>
              <td className="incident-cell">
                <Link to={`/incidents/${incident._id}`}>{incident.title}</Link>
                <span className="muted">{incident.service?.name}</span>
              </td>
              <td>
                <SeverityBadge severity={incident.severity} />
              </td>
              <td>
                <StatusBadge status={incident.status} />
              </td>
              <td>{incident.assignee?.name ?? <span className="muted">Unassigned</span>}</td>
              <td>
                <time dateTime={incident.createdAt} title={formatDateTime(incident.createdAt)}>
                  {formatAge(incident.createdAt)}
                </time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
