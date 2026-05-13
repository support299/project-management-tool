import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';

import { AttachmentPanel } from '../../components/AttachmentPanel';
import { DataList } from '../../components/DataList';
import { FormSection } from '../../components/FormSection';
import { StatusMessage } from '../../components/StatusMessage';
import {
  useCreateTaskMutation,
  useCreateTicketMutation,
  useGetProjectAttachmentsQuery,
  useGetProjectQuery,
  useGetTasksQuery,
  useGetTicketsQuery,
  useGetUsersQuery,
  useUploadProjectAttachmentMutation,
} from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

const initialTaskForm = {
  title: '',
  description: '',
  assignee: '',
  status: 'todo',
  priority: 'medium',
  start_date: '',
  due_date: '',
};

const initialTicketForm = {
  subject: '',
  description: '',
  priority: 'medium',
  ghl_contact_id: '',
};

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const user = useSelector((state) => state.auth.user);
  const { data: project, isLoading: isProjectLoading, error: projectError } = useGetProjectQuery(projectId);
  const { data: attachmentsData } = useGetProjectAttachmentsQuery(projectId);
  const { data: tasksData, isLoading: areTasksLoading } = useGetTasksQuery({ project: projectId, top_level: true });
  const { data: ticketsData, isLoading: areTicketsLoading } = useGetTicketsQuery({ project: projectId });
  const { data: usersData } = useGetUsersQuery(undefined, { skip: user?.role === 'client' });
  const [createTask, { isLoading: isCreatingTask }] = useCreateTaskMutation();
  const [createTicket, { isLoading: isCreatingTicket }] = useCreateTicketMutation();
  const [uploadProjectAttachment, { isLoading: isUploadingAttachment }] = useUploadProjectAttachmentMutation();
  const [taskForm, setTaskForm] = useState(initialTaskForm);
  const [ticketForm, setTicketForm] = useState(initialTicketForm);
  const [taskMessage, setTaskMessage] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [taskError, setTaskError] = useState('');
  const [ticketError, setTicketError] = useState('');

  const tasks = unwrapResults(tasksData);
  const tickets = unwrapResults(ticketsData);
  const attachments = unwrapResults(attachmentsData);
  const teamMembers = unwrapResults(usersData).filter((item) => item.role !== 'client');
  const canCreateTask = user?.role !== 'client';
  const canUploadAttachments = user?.role !== 'client';

  function updateTaskField(field, value) {
    setTaskForm((current) => ({ ...current, [field]: value }));
  }

  async function handleProjectAttachmentUpload(file) {
    await uploadProjectAttachment({ projectId, file }).unwrap();
  }

  function updateTicketField(field, value) {
    setTicketForm((current) => ({ ...current, [field]: value }));
  }

  async function handleTaskSubmit(event) {
    event.preventDefault();
    setTaskMessage('');
    setTaskError('');

    try {
      await createTask({
        ...taskForm,
        project: Number(projectId),
        assignee: taskForm.assignee ? Number(taskForm.assignee) : null,
        start_date: taskForm.start_date || null,
        due_date: taskForm.due_date || null,
      }).unwrap();
      setTaskForm(initialTaskForm);
      setTaskMessage('Task added to this project.');
    } catch {
      setTaskError('Unable to create task. Please check the form and try again.');
    }
  }

  async function handleTicketSubmit(event) {
    event.preventDefault();
    setTicketMessage('');
    setTicketError('');

    try {
      await createTicket({
        ...ticketForm,
        project: Number(projectId),
        client: user?.role === 'client' ? undefined : project.client,
        status: 'open',
        source: 'portal',
      }).unwrap();
      setTicketForm(initialTicketForm);
      setTicketMessage('Ticket added to this project.');
    } catch {
      setTicketError('Unable to create ticket. Please check the form and try again.');
    }
  }

  if (isProjectLoading) {
    return <p>Loading project...</p>;
  }

  if (projectError || !project) {
    return (
      <section className="page">
        <Link className="text-link" to="/projects">Back to projects</Link>
        <p className="error">Unable to load this project.</p>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="detail-header">
        <div>
          <Link className="text-link" to="/projects">Back to projects</Link>
          <p className="eyebrow">Project detail</p>
          <h1>{project.name}</h1>
          <p className="muted">{project.description || 'No project description yet.'}</p>
        </div>
        <span className="status-badge">{project.status}</span>
      </div>

      <section className="meta-grid">
        <article className="stat-card">
          <span>Tasks</span>
          <strong>{tasks.length}</strong>
        </article>
        <article className="stat-card">
          <span>Tickets</span>
          <strong>{tickets.length}</strong>
        </article>
        <article className="stat-card">
          <span>Due date</span>
          <strong className="meta-value">{project.due_date || 'Not set'}</strong>
        </article>
        <article className="stat-card">
          <span>Budget</span>
          <strong className="meta-value">{project.budget_amount || 'Not set'}</strong>
        </article>
      </section>

      <div className="split-grid">
        {canCreateTask ? (
          <FormSection title="Add project task" description="Create a task directly under this project.">
            <form className="stack" onSubmit={handleTaskSubmit}>
              <label>
                Title
                <input
                  value={taskForm.title}
                  onChange={(event) => updateTaskField('title', event.target.value)}
                  required
                />
              </label>
              <label>
                Assignee
                <select
                  value={taskForm.assignee}
                  onChange={(event) => updateTaskField('assignee', event.target.value)}
                >
                  <option value="">Unassigned</option>
                  {teamMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.first_name || member.email}
                    </option>
                  ))}
                </select>
              </label>
              <div className="compact-grid">
                <label>
                  Priority
                  <select
                    value={taskForm.priority}
                    onChange={(event) => updateTaskField('priority', event.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </label>
                <label>
                  Due date
                  <input
                    type="date"
                    value={taskForm.due_date}
                    onChange={(event) => updateTaskField('due_date', event.target.value)}
                  />
                </label>
              </div>
              <label>
                Description
                <textarea
                  value={taskForm.description}
                  onChange={(event) => updateTaskField('description', event.target.value)}
                />
              </label>
              <div className="form-actions">
                <button type="submit" disabled={isCreatingTask}>
                  {isCreatingTask ? 'Adding...' : 'Add task'}
                </button>
                <StatusMessage error={taskError} success={taskMessage} />
              </div>
            </form>
          </FormSection>
        ) : null}

        <FormSection title="Add project ticket" description="Create a support ticket linked to this project.">
          <form className="stack" onSubmit={handleTicketSubmit}>
            <label>
              Subject
              <input
                value={ticketForm.subject}
                onChange={(event) => updateTicketField('subject', event.target.value)}
                required
              />
            </label>
            <div className="compact-grid">
              <label>
                Priority
                <select
                  value={ticketForm.priority}
                  onChange={(event) => updateTicketField('priority', event.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>
              <label>
                GHL contact ID
                <input
                  value={ticketForm.ghl_contact_id}
                  onChange={(event) => updateTicketField('ghl_contact_id', event.target.value)}
                />
              </label>
            </div>
            <label>
              Description
              <textarea
                value={ticketForm.description}
                onChange={(event) => updateTicketField('description', event.target.value)}
                required
              />
            </label>
            <div className="form-actions">
              <button type="submit" disabled={isCreatingTicket}>
                {isCreatingTicket ? 'Adding...' : 'Add ticket'}
              </button>
              <StatusMessage error={ticketError} success={ticketMessage} />
            </div>
          </form>
        </FormSection>
      </div>

      <div className="split-grid">
        <AttachmentPanel
          title="Project attachments"
          description="Upload documents, screenshots, or reference files for this project."
          attachments={attachments}
          emptyMessage="No project attachments yet."
          canUpload={canUploadAttachments}
          isUploading={isUploadingAttachment}
          onUpload={handleProjectAttachmentUpload}
        />

        <DataList
          title={areTasksLoading ? 'Tasks loading...' : 'Project tasks'}
          items={tasks}
          emptyMessage="No tasks linked to this project yet."
          renderItem={(task) => (
            <>
              <div>
                <strong>{task.title}</strong>
                <p className="muted">{task.description || 'No description'}</p>
              </div>
              <div className="list-actions">
                <span>{task.status} · {task.priority}</span>
                <Link className="text-link" to={`/tasks/${task.id}`}>
                  Open
                </Link>
              </div>
            </>
          )}
        />

        <DataList
          title={areTicketsLoading ? 'Tickets loading...' : 'Project tickets'}
          items={tickets}
          emptyMessage="No tickets linked to this project yet."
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
      </div>
    </section>
  );
}
