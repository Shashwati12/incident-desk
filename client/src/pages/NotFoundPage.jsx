import { Link } from 'react-router-dom';
import { EmptyState } from '../components/Feedback.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <EmptyState title="Page not found">
      <Link to="/">Go to the dashboard</Link>
    </EmptyState>
  );
}
