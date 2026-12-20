import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useSubmit } from '../hooks/useSubmit.js';
import { ErrorMessage } from './Feedback.jsx';

export function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const { submit, saving, error } = useSubmit(logout);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="brand">
            <img src="/favicon.svg" alt="" width="26" height="26" />
            Incident Desk
          </Link>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Dashboard
            </NavLink>
            <NavLink to="/incidents">Incidents</NavLink>
            {isAdmin && <NavLink to="/services">Services</NavLink>}
            {isAdmin && <NavLink to="/users">Users</NavLink>}
          </nav>
          <div className="account">
            <span>
              {user.name} <span className="muted">({user.role})</span>
            </span>
            <button type="button" className="button" onClick={() => submit()} disabled={saving}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <ErrorMessage error={error} />
        <Outlet />
      </main>
    </>
  );
}
