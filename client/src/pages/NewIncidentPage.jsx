import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback.jsx';
import { IncidentForm } from '../components/IncidentForm.jsx';
import { useFormOptions } from '../hooks/useFormOptions.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export function NewIncidentPage() {
  usePageTitle('Report incident');
  const navigate = useNavigate();
  const { data, error, reload } = useFormOptions();

  async function create(values) {
    const { incident } = await api.createIncident(values);
    navigate(`/incidents/${incident._id}`);
  }

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  if (data.services.length === 0) {
    return (
      <EmptyState title="No services yet">
        An admin needs to add a service before incidents can be reported.
      </EmptyState>
    );
  }

  return (
    <div className="narrow">
      <h1>Report incident</h1>
      <IncidentForm
        {...data}
        submitLabel="Report incident"
        onSave={create}
        onCancel={() => navigate('/incidents')}
      />
    </div>
  );
}
