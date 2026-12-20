import { api } from '../api/client.js';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useSubmit } from '../hooks/useSubmit.js';

export function UsersPage() {
  usePageTitle('Users');
  const { user: currentUser } = useAuth();
  const { data, error, reload } = useApi(api.listUsers);
  const { submit, saving, error: saveError } = useSubmit(async (id, role) => {
    await api.changeRole(id, role);
    reload();
  });

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <h1>Users</h1>
      <p className="muted">
        Admins can manage services and roles, and delete incidents. You cannot change your own role.
      </p>
      <ErrorMessage error={saveError} />
      <div className="table-wrap">
        <table>
          <caption className="visually-hidden">All users</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <select
                    aria-label={`Role of ${user.name}`}
                    value={user.role}
                    disabled={saving || user._id === currentUser.id}
                    onChange={(event) => submit(user._id, event.target.value)}
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
