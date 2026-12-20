import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { SeverityBadge } from '../components/Badges.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import { IncidentForm } from '../components/IncidentForm.jsx';
import { StatusTrack } from '../components/StatusTrack.jsx';
import { Timeline } from '../components/Timeline.jsx';
import { UpdateComposer } from '../components/UpdateComposer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { useFormOptions } from '../hooks/useFormOptions.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { formatDateTime } from '../utils/time.js';

function EditIncident({ incident, onSaved, onCancel }) {
  const { data: options, error, reload } = useFormOptions();

  async function save(values) {
    const { incident: updated } = await api.updateIncident(incident._id, values);
    onSaved(updated);
  }

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!options) return <Loading />;
  return (
    <IncidentForm
      {...options}
      initial={{
        title: incident.title,
        description: incident.description,
        service: incident.service._id,
        severity: incident.severity,
        assignee: incident.assignee?._id ?? '',
      }}
      submitLabel="Save changes"
      onSave={save}
      onCancel={onCancel}
    />
  );
}

function DeleteIncident({ incident }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const { submit, saving, error } = useSubmit(async () => {
    await api.deleteIncident(incident._id);
    navigate('/incidents');
  });

  return (
    <>
      <button type="button" className="button button-danger" onClick={() => setConfirming(true)}>
        Delete
      </button>
      {confirming && (
        <ConfirmDialog
          title="Delete this incident?"
          confirmLabel="Delete incident"
          saving={saving}
          error={error}
          onConfirm={() => submit()}
          onCancel={() => setConfirming(false)}
        >
          “{incident.title}” and its timeline will be gone for good.
        </ConfirmDialog>
      )}
    </>
  );
}

export function IncidentDetailPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [editing, setEditing] = useState(false);
  const load = useCallback(() => api.getIncident(id), [id]);
  const { data, error, reload, setData } = useApi(load);
  const incident = data?.incident;
  usePageTitle(incident?.title ?? 'Incident');

  if (error) {
    return (
      <>
        <ErrorMessage error={error} onRetry={error.status === 404 ? undefined : reload} />
        <Link to="/incidents">Back to all incidents</Link>
      </>
    );
  }
  if (!incident) return <Loading />;

  const show = (updated) => {
    setData({ incident: updated });
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="narrow">
        <h1>Edit incident</h1>
        <EditIncident incident={incident} onSaved={show} onCancel={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <>
      <p>
        <Link to="/incidents">All incidents</Link>
      </p>
      <div className="page-header">
        <h1>{incident.title}</h1>
        <div className="button-row">
          <button type="button" className="button" onClick={() => setEditing(true)}>
            Edit
          </button>
          {isAdmin && <DeleteIncident incident={incident} />}
        </div>
      </div>

      <StatusTrack incident={incident} />

      <div className="detail-columns">
        <div>
          <section>
            <h2>What happened</h2>
            <p className="description">{incident.description}</p>
          </section>
          <section>
            <h2>Timeline</h2>
            <UpdateComposer incident={incident} onChange={show} />
            <Timeline entries={incident.timeline} />
          </section>
        </div>
        <dl className="facts">
          <dt>Severity</dt>
          <dd>
            <SeverityBadge severity={incident.severity} />
          </dd>
          <dt>Service</dt>
          <dd>{incident.service.name}</dd>
          <dt>Assignee</dt>
          <dd>{incident.assignee?.name ?? 'Unassigned'}</dd>
          <dt>Reported by</dt>
          <dd>{incident.reporter?.name ?? 'Unknown user'}</dd>
          <dt>Reported</dt>
          <dd>{formatDateTime(incident.createdAt)}</dd>
          {incident.resolvedAt && (
            <>
              <dt>Resolved</dt>
              <dd>{formatDateTime(incident.resolvedAt)}</dd>
            </>
          )}
        </dl>
      </div>
    </>
  );
}
