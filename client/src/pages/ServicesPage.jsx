import { useState } from 'react';
import { api } from '../api/client.js';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback.jsx';
import { Field } from '../components/Field.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useSubmit } from '../hooks/useSubmit.js';

/** Adds a service, or edits the given one. */
function ServiceForm({ service, onSaved, onCancel }) {
  const [name, setName] = useState(service?.name ?? '');
  const [description, setDescription] = useState(service?.description ?? '');

  const { submit, saving, error, fieldErrors } = useSubmit(async () => {
    const values = { name, description };
    if (service) await api.updateService(service._id, values);
    else await api.createService(values);
    setName('');
    setDescription('');
    onSaved();
  });

  return (
    <form
      className="form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      {Object.keys(fieldErrors).length === 0 && <ErrorMessage error={error} />}
      <Field
        label="Name"
        maxLength={60}
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={fieldErrors.name}
      />
      <Field
        label="Description (optional)"
        maxLength={300}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        error={fieldErrors.description}
      />
      <div className="button-row">
        <button type="submit" className="button button-primary" disabled={saving}>
          {service ? 'Save changes' : 'Add service'}
        </button>
        {onCancel && (
          <button type="button" className="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function ServiceItem({ service, onChanged }) {
  const [mode, setMode] = useState('view');
  const backToView = () => setMode('view');
  const { submit, saving, error } = useSubmit(async () => {
    await api.deleteService(service._id);
    onChanged();
  });

  if (mode === 'edit') {
    return (
      <li>
        <ServiceForm
          service={service}
          onCancel={backToView}
          onSaved={() => {
            backToView();
            onChanged();
          }}
        />
      </li>
    );
  }

  return (
    <li>
      <div>
        <h3>{service.name}</h3>
        {service.description && <p className="muted">{service.description}</p>}
      </div>
      <div className="button-row">
        <button
          type="button"
          className="button"
          onClick={() => setMode('edit')}
          aria-label={`Edit ${service.name}`}
        >
          Edit
        </button>
        <button
          type="button"
          className="button button-danger"
          onClick={() => setMode('delete')}
          aria-label={`Delete ${service.name}`}
        >
          Delete
        </button>
      </div>
      {mode === 'delete' && (
        <ConfirmDialog
          title={`Delete ${service.name}?`}
          confirmLabel="Delete service"
          saving={saving}
          error={error}
          onConfirm={() => submit()}
          onCancel={backToView}
        >
          Only services without incidents can be deleted.
        </ConfirmDialog>
      )}
    </li>
  );
}

export function ServicesPage() {
  usePageTitle('Services');
  const { data, error, reload } = useApi(api.listServices);

  return (
    <div className="narrow">
      <h1>Services</h1>
      <p className="muted">The systems your team runs. Every incident belongs to one of them.</p>
      <section className="panel">
        <h2>Add a service</h2>
        <ServiceForm onSaved={reload} />
      </section>
      <ErrorMessage error={error} onRetry={reload} />
      {!data && !error && <Loading />}
      {data?.services.length === 0 && (
        <EmptyState title="No services yet">Add the first one above.</EmptyState>
      )}
      {data && (
        <ul className="item-list">
          {data.services.map((service) => (
            <ServiceItem key={service._id} service={service} onChanged={reload} />
          ))}
        </ul>
      )}
    </div>
  );
}
