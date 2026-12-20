import { useState } from 'react';
import { useSubmit } from '../hooks/useSubmit.js';
import { SEVERITY_LABELS } from '../utils/labels.js';
import { ErrorMessage } from './Feedback.jsx';
import { Field } from './Field.jsx';

const EMPTY = { title: '', description: '', service: '', severity: '', assignee: '' };

/** Used both to report a new incident and to edit an existing one. */
export function IncidentForm({ initial = EMPTY, services, users, submitLabel, onSave, onCancel }) {
  const [values, setValues] = useState(initial);
  const { submit, saving, error, fieldErrors } = useSubmit(() =>
    onSave({ ...values, assignee: values.assignee || null }),
  );

  const bind = (name) => ({
    name,
    value: values[name],
    error: fieldErrors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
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
      <ErrorMessage error={error} />
      <Field label="Title" maxLength={120} hint="Say what is broken, in one line" {...bind('title')} />
      <Field
        as="textarea"
        label="Description"
        rows={5}
        maxLength={4000}
        hint="What do users see? When did it start?"
        {...bind('description')}
      />
      <div className="form-columns">
        <Field as="select" label="Service" {...bind('service')}>
          <option value="">Choose a service</option>
          {services.map((service) => (
            <option key={service._id} value={service._id}>
              {service.name}
            </option>
          ))}
        </Field>
        <Field as="select" label="Severity" {...bind('severity')}>
          <option value="">Choose a severity</option>
          {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
        <Field as="select" label="Assignee" {...bind('assignee')}>
          <option value="">Unassigned</option>
          {users.map((user) => (
            <option key={user._id} value={user._id}>
              {user.name}
            </option>
          ))}
        </Field>
      </div>
      <div className="button-row">
        <button type="submit" className="button button-primary" disabled={saving}>
          {submitLabel}
        </button>
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
