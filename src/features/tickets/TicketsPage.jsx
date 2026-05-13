import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { DataList } from '../../components/DataList';
import { FormSection } from '../../components/FormSection';
import { StatusMessage } from '../../components/StatusMessage';
import {
  useCreateTicketMutation,
  useGetClientsQuery,
  useGetProjectsQuery,
  useGetTicketsQuery,
} from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

const initialForm = {
  client: '',
  project: '',
  subject: '',
  description: '',
  status: 'open',
  priority: 'medium',
  ghl_contact_id: '',
  source: 'portal',
};

export function TicketsPage() {
  const user = useSelector((state) => state.auth.user);
  const { data, isLoading, error } = useGetTicketsQuery();
  const { data: clientsData } = useGetClientsQuery();
  const { data: projectsData } = useGetProjectsQuery();
  const [createTicket, { isLoading: isCreating }] = useCreateTicketMutation();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const tickets = unwrapResults(data);
  const clients = unwrapResults(clientsData);
  const projects = unwrapResults(projectsData);
  const isClient = user?.role === 'client';

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    const payload = {
      ...form,
      client: isClient ? undefined : Number(form.client),
      project: form.project ? Number(form.project) : null,
      ghl_contact_id: form.ghl_contact_id || '',
      status: isClient ? 'open' : form.status,
    };
    await createTicket(payload).unwrap();
    setForm(initialForm);
    setMessage('Ticket created successfully.');
  }

  return (
    <section className="page">
      <p className="eyebrow">Tickets</p>
      <h1>Client ticket system</h1>

      <FormSection
        title={isClient ? 'Create support ticket' : 'Create ticket'}
        description="Capture client issues and optionally link them to a project or GHL contact."
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          {!isClient ? (
            <label>
              Client
              <select
                value={form.client}
                onChange={(event) => updateField('client', event.target.value)}
                required
              >
                <option value="">Select client</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.company_name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label>
            Project
            <select value={form.project} onChange={(event) => updateField('project', event.target.value)}>
              <option value="">No project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Subject
            <input
              value={form.subject}
              onChange={(event) => updateField('subject', event.target.value)}
              required
            />
          </label>
          <label>
            Priority
            <select value={form.priority} onChange={(event) => updateField('priority', event.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </label>
          {!isClient ? (
            <label>
              Status
              <select value={form.status} onChange={(event) => updateField('status', event.target.value)}>
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="waiting_on_client">Waiting on client</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </label>
          ) : null}
          <label>
            GHL contact ID
            <input
              value={form.ghl_contact_id}
              onChange={(event) => updateField('ghl_contact_id', event.target.value)}
            />
          </label>
          <label className="full-width">
            Description
            <textarea
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              required
            />
          </label>
          <div className="form-actions">
            <button type="submit" disabled={isCreating || (!isClient && !clients.length)}>
              {isCreating ? 'Creating...' : 'Create ticket'}
            </button>
            <StatusMessage success={message} />
          </div>
        </form>
      </FormSection>

      {isLoading ? <p>Loading tickets...</p> : null}
      {error ? <p className="error">Unable to load tickets.</p> : null}
      <DataList
        title="Tickets"
        items={tickets}
        emptyMessage="No tickets yet."
        renderItem={(ticket) => (
          <>
            <div>
              <strong>{ticket.subject}</strong>
              <p className="muted">{ticket.description}</p>
            </div>
            <div className="list-actions">
              <span>{ticket.status} · {ticket.priority}</span>
              <Link className="text-link" to={`/tickets/${ticket.id}`}>
                Open
              </Link>
            </div>
          </>
        )}
      />
    </section>
  );
}
