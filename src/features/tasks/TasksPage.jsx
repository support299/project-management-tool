import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { DataList } from '../../components/DataList';
import { FormSection } from '../../components/FormSection';
import { StatusMessage } from '../../components/StatusMessage';
import {
  useCreateTaskMutation,
  useGetProjectsQuery,
  useGetTasksQuery,
  useGetUsersQuery,
} from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

const initialForm = {
  project: '',
  parent_task: '',
  title: '',
  description: '',
  assignee: '',
  status: 'todo',
  priority: 'medium',
  start_date: '',
  due_date: '',
};

export function TasksPage() {
  const user = useSelector((state) => state.auth.user);
  const { data, isLoading, error } = useGetTasksQuery({ top_level: true });
  const { data: projectsData } = useGetProjectsQuery();
  const { data: usersData } = useGetUsersQuery(undefined, { skip: user?.role === 'client' });
  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const tasks = unwrapResults(data);
  const projects = unwrapResults(projectsData);
  const users = unwrapResults(usersData).filter((item) => item.role !== 'client');
  const canCreate = user?.role !== 'client';

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    const payload = {
      ...form,
      project: Number(form.project),
      parent_task: form.parent_task ? Number(form.parent_task) : null,
      assignee: form.assignee ? Number(form.assignee) : null,
      start_date: form.start_date || null,
      due_date: form.due_date || null,
    };
    await createTask(payload).unwrap();
    setForm(initialForm);
    setMessage('Task created successfully.');
  }

  return (
    <section className="page">
      <p className="eyebrow">Tasks</p>
      <h1>Task management</h1>

      {canCreate ? (
        <FormSection
          title="Create task"
          description="Create tasks or subtasks, assign ownership, and set priority and deadlines."
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Project
              <select
                value={form.project}
                onChange={(event) => updateField('project', event.target.value)}
                required
              >
                <option value="">Select project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Parent task
              <select
                value={form.parent_task}
                onChange={(event) => updateField('parent_task', event.target.value)}
              >
                <option value="">None</option>
                {tasks
                  .filter((task) => !form.project || task.project === Number(form.project))
                  .map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Title
              <input
                value={form.title}
                onChange={(event) => updateField('title', event.target.value)}
                required
              />
            </label>
            <label>
              Assignee
              <select value={form.assignee} onChange={(event) => updateField('assignee', event.target.value)}>
                <option value="">Unassigned</option>
                {users.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.first_name || member.email}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select value={form.status} onChange={(event) => updateField('status', event.target.value)}>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="blocked">Blocked</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </select>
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
              <button type="submit" disabled={isCreating || !projects.length}>
                {isCreating ? 'Creating...' : 'Create task'}
              </button>
              <StatusMessage success={message} />
            </div>
          </form>
        </FormSection>
      ) : null}

      {isLoading ? <p>Loading tasks...</p> : null}
      {error ? <p className="error">Unable to load tasks.</p> : null}
      <DataList
        title="Tasks"
        items={tasks}
        emptyMessage="No tasks yet."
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
    </section>
  );
}
