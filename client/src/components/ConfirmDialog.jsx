import { useEffect, useRef } from 'react';
import { ErrorMessage } from './Feedback.jsx';

/** Render it to open it. The browser's <dialog> handles focus and Escape. */
export function ConfirmDialog({ title, children, confirmLabel, saving, error, onConfirm, onCancel }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <p>{children}</p>
      <ErrorMessage error={error} />
      <div className="button-row">
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="button button-danger" onClick={onConfirm} disabled={saving}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
