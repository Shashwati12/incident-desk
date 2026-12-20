import { useCallback, useEffect, useState } from 'react';

/**
 * Loads data when the component appears and whenever `load` changes.
 * Pass a stable function (defined outside the component or with useCallback).
 */
export function useApi(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // If filters change quickly, an older, slower answer must not win.
    let isCurrent = true;
    setState((previous) => ({ ...previous, error: null, loading: true }));

    load().then(
      (data) => isCurrent && setState({ data, error: null, loading: false }),
      (error) => isCurrent && setState({ data: null, error, loading: false }),
    );
    return () => {
      isCurrent = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const setData = useCallback((data) => setState({ data, error: null, loading: false }), []);

  return { ...state, reload, setData };
}
