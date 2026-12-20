import { useState } from 'react';
import { api } from '../api/client.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { ErrorMessage } from './Feedback.jsx';
import { Field } from './Field.jsx';

const NEXT_STEP = {
  open: { status: 'investigating', label: 'Start investigating' },
  investigating: { status: 'resolved', label: 'Mark as resolved' },
  resolved: { status: 'investigating', label: 'Reopen' },
};

/** One text box: post it as an update, or use it as the note for a status change. */
export function UpdateComposer({ incident, onChange }) {
  const [text, setText] = useState('');
  const next = NEXT_STEP[incident.status];

  const { submit, saving, error, fieldErrors } = useSubmit(async (save) => {
    const { incident: updated } = await save();
    setText('');
    onChange(updated);
  });

  const postUpdate = () => submit(() => api.addUpdate(incident._id, text));
  const moveOn = () =>
    submit(() => api.changeStatus(incident._id, { status: next.status, note: text }));

  const fieldError = fieldErrors.message ?? fieldErrors.note;

  return (
    <form
      className="form composer"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        postUpdate();
      }}
    >
      {!fieldError && <ErrorMessage error={error} />}
      <Field
        as="textarea"
        label="Add an update"
        rows={3}
        maxLength={2000}
        value={text}
        onChange={(event) => setText(event.target.value)}
        error={fieldError}
        hint={
          next.status === 'resolved'
            ? 'To resolve the incident, explain here how it was fixed.'
            : 'You can also use this as the note for a status change.'
        }
      />
      <div className="button-row">
        <button type="submit" className="button" disabled={saving}>
          Post update
        </button>
        <button type="button" className="button button-primary" onClick={moveOn} disabled={saving}>
          {next.label}
        </button>
      </div>
    </form>
  );
}
