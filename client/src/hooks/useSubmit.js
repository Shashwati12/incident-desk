import { useState } from 'react';

/** Runs a save action and keeps track of its progress and errors. */
export function useSubmit(action) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function submit(...args) {
    if (saving) return false;
    setSaving(true);
    setError(null);
    try {
      await action(...args);
      return true;
    } catch (caught) {
      setError(caught);
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { submit, saving, error, fieldErrors: error?.fields ?? {} };
}
