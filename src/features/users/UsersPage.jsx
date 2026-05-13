import { useState } from 'react';

import { DataList } from '../../components/DataList';
import { FormSection } from '../../components/FormSection';
import { StatusMessage } from '../../components/StatusMessage';
import { useCreateUserMutation, useGetUsersQuery } from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

const initialForm = {
  email: '',
  password: '',
  first_name: '',
  last_name: '',
  phone: '',
  role: 'team_member',
};

export function UsersPage() {
  const { data, isLoading, error } = useGetUsersQuery();
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const users = unwrapResults(data);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setFormError('');

    try {
      await createUser(form).unwrap();
      setForm(initialForm);
      setMessage('User created successfully.');
    } catch {
      setFormError('Unable to create user. Check email, password, and role.');
    }
  }

  return (
    <section className="page">
      <p className="eyebrow">Admin</p>
      <h1>User management</h1>

      <FormSection
        title="Create user"
        description="Create team members or client portal users. Client users can be linked to client profiles from the Clients page."
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              required
            />
          </label>
          <label>
            Temporary password
            <input
              type="password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              minLength={8}
              required
            />
          </label>
          <label>
            First name
            <input
              value={form.first_name}
              onChange={(event) => updateField('first_name', event.target.value)}
            />
          </label>
          <label>
            Last name
            <input
              value={form.last_name}
              onChange={(event) => updateField('last_name', event.target.value)}
            />
          </label>
          <label>
            Phone
            <input value={form.phone} onChange={(event) => updateField('phone', event.target.value)} />
          </label>
          <label>
            Role
            <select value={form.role} onChange={(event) => updateField('role', event.target.value)}>
              <option value="team_member">Team member</option>
              <option value="client">Client</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="form-actions">
            <button type="submit" disabled={isCreating}>
              {isCreating ? 'Creating...' : 'Create user'}
            </button>
            <StatusMessage error={formError} success={message} />
          </div>
        </form>
      </FormSection>

      {isLoading ? <p>Loading users...</p> : null}
      {error ? <p className="error">Unable to load users.</p> : null}
      <DataList
        title="Users"
        items={users}
        emptyMessage="No users yet."
        renderItem={(item) => (
          <>
            <div className="list-main">
              <strong>{item.first_name || item.email}</strong>
              <p className="muted">{item.email}</p>
            </div>
            <div className="list-actions">
              <span className="status-badge status-badge--small">{item.role}</span>
              <span className="muted">{item.is_active ? 'Active' : 'Inactive'}</span>
            </div>
          </>
        )}
      />
    </section>
  );
}
