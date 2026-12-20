import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Incident Desk` : 'Incident Desk';
  }, [title]);
}
