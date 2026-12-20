import { useId } from 'react';

/**
 * A label, an input and its error message, linked for screen readers.
 * Use `as` for other controls: <Field as="select" label="Severity">…</Field>
 */
export function Field({ as: Control = 'input', label, hint, error, ...controlProps }) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        {...controlProps}
      />
      {message && (
        <p id={`${id}-message`} className={error ? 'field-error' : 'field-hint'}>
          {message}
        </p>
      )}
    </div>
  );
}
