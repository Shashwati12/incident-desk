import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthCard } from '../components/AuthCard.jsx';
import { ErrorMessage } from '../components/Feedback.jsx';
import { Field } from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useSubmit } from '../hooks/useSubmit.js';

export function RegisterPage() {
  usePageTitle('Create an account');
  const { register } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const { submit, saving, error, fieldErrors } = useSubmit(register);

  const bind = (name) => ({
    name,
    value: values[name],
    error: fieldErrors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  return (
    <AuthCard title="Create an account">
      <form
        className="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(values);
        }}
      >
        <ErrorMessage error={error} />
        <Field label="Name" autoComplete="name" maxLength={60} {...bind('name')} />
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          {...bind('password')}
        />
        <button type="submit" className="button button-primary" disabled={saving}>
          Create account
        </button>
      </form>
      <p className="auth-switch">
        Already have an account?{' '}
        <Link to="/login" state={location.state}>
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
