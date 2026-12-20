import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { SeverityBadge } from '../components/Badges.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback.jsx';
import { IncidentTable } from '../components/IncidentTable.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDuration } from '../utils/time.js';

async function loadDashboard() {
  const [stats, recent] = await Promise.all([api.getStats(), api.listIncidents({ limit: 5 })]);
  return { stats, recent: recent.incidents };
}

function Tile({ label, value, to }) {
  return (
    <li className="tile">
      <span className="tile-value">{value}</span>
      {to ? <Link to={to}>{label}</Link> : <span>{label}</span>}
    </li>
  );
}

function BarList({ rows }) {
  const max = Math.max(...rows.map((row) => row.count), 1);
  return (
    <ul className="bar-list">
      {rows.map(({ key, label, count, to, tone = 'plain' }) => (
        <li key={key}>
          <Link to={to}>{label}</Link>
          <span className="bar-track" aria-hidden="true">
            <span className={`bar bar-${tone}`} style={{ width: `${(count / max) * 100}%` }} />
          </span>
          <span className="bar-count">{count}</span>
        </li>
      ))}
    </ul>
  );
}

export function DashboardPage() {
  usePageTitle('Dashboard');
  const { data, error, reload } = useApi(loadDashboard);

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const { stats, recent } = data;
  const severityRows = Object.entries(stats.activeBySeverity).map(([severity, count]) => ({
    key: severity,
    label: <SeverityBadge severity={severity} />,
    count,
    to: `/incidents?status=unresolved&severity=${severity}`,
    tone: severity,
  }));
  const serviceRows = stats.activeByService.map(({ id, name, count }) => ({
    key: id,
    label: name,
    count,
    to: `/incidents?status=unresolved&service=${id}`,
  }));

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <Link to="/incidents/new" className="button button-primary">
          Report incident
        </Link>
      </div>

      <ul className="tiles">
        <Tile label="Open" value={stats.byStatus.open} to="/incidents?status=open" />
        <Tile
          label="Investigating"
          value={stats.byStatus.investigating}
          to="/incidents?status=investigating"
        />
        <Tile label="Waiting for an assignee" value={stats.unassigned} />
        <Tile
          label="Average time to resolve"
          value={
            stats.averageResolutionMs === null ? '–' : formatDuration(stats.averageResolutionMs)
          }
        />
      </ul>

      <div className="panels">
        <section className="panel">
          <h2>Unresolved by severity</h2>
          <BarList rows={severityRows} />
        </section>
        <section className="panel">
          <h2>Unresolved by service</h2>
          {serviceRows.length > 0 ? (
            <BarList rows={serviceRows} />
          ) : (
            <p className="muted">Nothing is broken right now.</p>
          )}
        </section>
      </div>

      <section>
        <div className="section-header">
          <h2>Latest incidents</h2>
          <Link to="/incidents">See all</Link>
        </div>
        {recent.length > 0 ? (
          <IncidentTable incidents={recent} caption="The five latest incidents" />
        ) : (
          <EmptyState title="No incidents yet">Report one when something breaks.</EmptyState>
        )}
      </section>
    </>
  );
}
