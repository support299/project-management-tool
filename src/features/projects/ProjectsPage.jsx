import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { DataList } from '../../components/DataList';
import { FormSection } from '../../components/FormSection';
import { StatusMessage } from '../../components/StatusMessage';
import { useCreateProjectMutation, useGetClientsQuery, useGetProjectsQuery } from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

const initialForm = {
  client: '',
  name: '',
  description: '',
  status: 'planning',
  start_date: '',
  due_date: '',
  budget_amount: '',
};

export function ProjectsPage() {
  const user = useSelector((state) => state.auth.user);
  const { data, isLoading, error } = useGetProjectsQuery();
  const { data: clientsData } = useGetClientsQuery();
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const projects = unwrapResults(data);
  const clients = unwrapResults(clientsData);
  const canCreate = user?.role === 'admin';

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    const payload = {
      ...form,
      client: Number(form.client),
      budget_amount: form.budget_amount || null,
      start_date: form.start_date || null,
      due_date: form.due_date || null,
    };
    await createProject(payload).unwrap();
    setForm(initialForm);
    setMessage('Project created successfully.');
  }

  return (
    <section className="page">
      <p className="eyebrow">Projects</p>
      <h1>Project management</h1>

      {canCreate ? (
        <FormSection
          title="Create project"
          description="Create a client project with schedule, budget, and current status."
        >
          <form className="form-grid" onSubmit={handleSubmit}>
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
            <label>
              Project name
              <input
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                required
              />
            </label>
            <label>
              Status
              <select value={form.status} onChange={(event) => updateField('status', event.target.value)}>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On hold</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </label>
            <label>
              Budget amount
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.budget_amount}
                onChange={(event) => updateField('budget_amount', event.target.value)}
              />
            </label>
            <label>
              Start date
              <input
                type="date"
                value={form.start_date}
                onChange={(event) => updateField('start_date', event.target.value)}
              />
            </label>
            <label>
              Due date
              <input
                type="date"
                value={form.due_date}
                onChange={(event) => updateField('due_date', event.target.value)}
              />
            </label>
            <label className="full-width">
              Description
              <textarea
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
              />
            </label>
            <div className="form-actions">
              <button type="submit" disabled={isCreating || !clients.length}>
                {isCreating ? 'Creating...' : 'Create project'}
              </button>
              <StatusMessage success={message} />
            </div>
          </form>
        </FormSection>
      ) : null}

      {isLoading ? <p>Loading projects...</p> : null}
      {error ? <p className="error">Unable to load projects.</p> : null}
      <DataList
        title="Projects"
        items={projects}
        emptyMessage="No projects yet."
        renderItem={(project) => (
          <>
            <div>
              <strong>{project.name}</strong>
              <p className="muted">{project.description || 'No description'}</p>
            </div>
            <div className="list-actions">
              <span>{project.status}</span>
              <Link className="text-link" to={`/projects/${project.id}`}>
                Open
              </Link>
            </div>
          </>
        )}
      />
    </section>
  );
}
