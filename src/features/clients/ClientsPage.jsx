import { useState } from 'react';
import { useSelector } from 'react-redux';

import { DataList } from '../../components/DataList';
import { FormSection } from '../../components/FormSection';
import { StatusMessage } from '../../components/StatusMessage';
import {
  useCreateClientMutation,
  useGetClientsQuery,
  useGetUsersQuery,
  useUpdateClientMutation,
} from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

const initialForm = {
  company_name: '',
  contact_name: '',
  email: '',
  phone: '',
  ghl_contact_id: '',
  notes: '',
};

export function ClientsPage() {
  const user = useSelector((state) => state.auth.user);
  const { data, isLoading, error } = useGetClientsQuery();
  const { data: usersData } = useGetUsersQuery(undefined, { skip: user?.role !== 'admin' });
  const [createClient, { isLoading: isCreating }] = useCreateClientMutation();
  const [updateClient, { isLoading: isLinking }] = useUpdateClientMutation();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [linkMessage, setLinkMessage] = useState('');
  const [linkError, setLinkError] = useState('');
  const clients = unwrapResults(data);
  const clientUsers = unwrapResults(usersData).filter((item) => item.role === 'client');
  const canCreate = user?.role === 'admin';

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    await createClient(form).unwrap();
    setForm(initialForm);
    setMessage('Client created successfully.');
  }

  async function handleUserLink(clientId, userId) {
    setLinkMessage('');
    setLinkError('');

    try {
      await updateClient({ id: clientId, user: userId ? Number(userId) : null }).unwrap();
      setLinkMessage('Client user link updated.');
    } catch {
      setLinkError('Unable to link this client user.');
    }
  }

  return (
    <section className="page">
      <p className="eyebrow">Clients</p>
      <h1>Client management</h1>

      {canCreate ? (
        <FormSection
          title="Create client"
          description="Add a client company or contact before creating projects and tickets."
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Company name
              <input
                value={form.company_name}
                onChange={(event) => updateField('company_name', event.target.value)}
                required
              />
            </label>
            <label>
              Contact name
              <input
                value={form.contact_name}
                onChange={(event) => updateField('contact_name', event.target.value)}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                value={form.phone}
                onChange={(event) => updateField('phone', event.target.value)}
              />
            </label>
            <label>
              GHL contact ID
              <input
                value={form.ghl_contact_id}
                onChange={(event) => updateField('ghl_contact_id', event.target.value)}
              />
            </label>
            <label className="full-width">
              Notes
              <textarea
                value={form.notes}
                onChange={(event) => updateField('notes', event.target.value)}
              />
            </label>
            <div className="form-actions">
              <button type="submit" disabled={isCreating}>
                {isCreating ? 'Creating...' : 'Create client'}
              </button>
              <StatusMessage success={message} />
            </div>
          </form>
        </FormSection>
      ) : null}

      {isLoading ? <p>Loading clients...</p> : null}
      {error ? <p className="error">Unable to load clients.</p> : null}
      <StatusMessage error={linkError} success={linkMessage} />
      <DataList
        title="Clients"
        items={clients}
        emptyMessage="No clients yet."
        renderItem={(client) => (
          <>
            <div>
              <strong>{client.company_name}</strong>
              <p className="muted">{client.contact_name || client.email || 'No contact details'}</p>
            </div>
            <div className="list-actions">
              <span>{client.ghl_contact_id || 'No GHL link'}</span>
              {canCreate ? (
                <label className="inline-field">
                  Portal user
                  <select
                    value={client.user || ''}
                    onChange={(event) => handleUserLink(client.id, event.target.value)}
                    disabled={isLinking}
                  >
                    <option value="">Not linked</option>
                    {clientUsers.map((clientUser) => (
                      <option key={clientUser.id} value={clientUser.id}>
                        {clientUser.first_name || clientUser.email}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
            </div>
          </>
        )}
      />
    </section>
  );
}
