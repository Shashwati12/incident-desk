import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client.js';
import { AuthCard } from '../components/AuthCard.jsx';
import { ErrorMessage } from '../components/Feedback.jsx';
import { Field } from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useSubmit } from '../hooks/useSubmit.js';

// These accounts only exist when the sample data is loaded.
const DEMO_ACCOUNTS = [
  { label: 'Log in as admin', email: 'admin@incidentdesk.dev', password: 'DemoAdmin123' },
  { label: 'Log in as member', email: 'member@incidentdesk.dev', password: 'DemoMember123' },
];

export function LoginPage() {
  usePageTitle('Log in');
  const { login } = useAuth();
  const location = useLocation();
  const { data: config } = useApi(api.getConfig);
  const [values, setValues] = useState({ email: '', password: '' });
  const { submit, saving, error, fieldErrors } = useSubmit(login);

  const bind = (name) => ({
    name,
    value: values[name],
    error: fieldErrors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  // After logging in, GuestOnly sends the user to the page they wanted.
  return (
    <AuthCard title="Log in">
      <form
        className="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(values);
        }}
      >
        <ErrorMessage error={error} />
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          {...bind('password')}
        />
        <button type="submit" className="button button-primary" disabled={saving}>
          Log in
        </button>
      </form>

      {config?.demoMode && (
        <section className="demo-accounts">
          <h2>Try the demo</h2>
          <p>Anyone can use these accounts, so do not enter private information.</p>
          <div className="button-row">
            {DEMO_ACCOUNTS.map(({ label, email, password }) => (
              <button
                key={email}
                type="button"
                className="button"
                disabled={saving}
                onClick={() => submit({ email, password })}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      )}

      <p className="auth-switch">
        New here?{' '}
        <Link to="/register" state={location.state}>
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}
