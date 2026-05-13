import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';

import { AttachmentPanel } from '../../components/AttachmentPanel';
import { DataList } from '../../components/DataList';
import { FormSection } from '../../components/FormSection';
import { StatusMessage } from '../../components/StatusMessage';
import {
  useCreateTaskMutation,
  useGetTaskAttachmentsQuery,
  useGetTaskQuery,
  useGetTasksQuery,
  useGetUsersQuery,
  useUploadTaskAttachmentMutation,
  useUpdateTaskMutation,
} from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

const statusOptions = [
  ['todo', 'To do'],
  ['in_progress', 'In progress'],
  ['blocked', 'Blocked'],
  ['review', 'Review'],
  ['completed', 'Completed'],
];

const priorityOptions = [
  ['low', 'Low'],
  ['medium', 'Medium'],
  ['high', 'High'],
  ['urgent', 'Urgent'],
];

const initialSubtaskForm = {
  title: '',
  description: '',
  assignee: '',
  priority: 'medium',
  due_date: '',
};

export function TaskDetailPage() {
  const { taskId } = useParams();
  const user = useSelector((state) => state.auth.user);
  const { data: task, isLoading, error } = useGetTaskQuery(taskId);
  const { data: attachmentsData } = useGetTaskAttachmentsQuery(taskId);
  const { data: subtasksData, isLoading: areSubtasksLoading } = useGetTasksQuery({ parent_task: taskId });
  const { data: usersData } = useGetUsersQuery(undefined, { skip: user?.role === 'client' });
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();
  const [createTask, { isLoading: isCreatingSubtask }] = useCreateTaskMutation();
  const [uploadTaskAttachment, { isLoading: isUploadingAttachment }] = useUploadTaskAttachmentMutation();
  const [subtaskForm, setSubtaskForm] = useState(initialSubtaskForm);
  const [taskMessage, setTaskMessage] = useState('');
  const [taskError, setTaskError] = useState('');
  const [subtaskMessage, setSubtaskMessage] = useState('');
  const [subtaskError, setSubtaskError] = useState('');
  const subtasks = unwrapResults(subtasksData);
  const attachments = unwrapResults(attachmentsData);
  const teamMembers = unwrapResults(usersData).filter((item) => item.role !== 'client');
  const canManageTask = user?.role !== 'client';

  function updateSubtaskField(field, value) {
    setSubtaskForm((current) => ({ ...current, [field]: value }));
  }

  async function handleTaskUpdate(field, value) {
    setTaskMessage('');
    setTaskError('');

    try {
      await updateTask({ id: taskId, [field]: value || null }).unwrap();
      setTaskMessage('Task updated.');
    } catch {
      setTaskError('Unable to update task.');
    }
  }

  async function handleSubtaskSubmit(event) {
    event.preventDefault();
    setSubtaskMessage('');
    setSubtaskError('');

    try {
      await createTask({
        ...subtaskForm,
        project: task.project,
        parent_task: Number(taskId),
        assignee: subtaskForm.assignee ? Number(subtaskForm.assignee) : null,
        due_date: subtaskForm.due_date || null,
      }).unwrap();
      setSubtaskForm(initialSubtaskForm);
      setSubtaskMessage('Subtask created.');
    } catch {
      setSubtaskError('Unable to create subtask.');
    }
  }

  async function handleTaskAttachmentUpload(file) {
    await uploadTaskAttachment({ taskId, file }).unwrap();
  }

  if (isLoading) {
    return <p>Loading task...</p>;
  }

  if (error || !task) {
    return (
      <section className="page">
        <Link className="text-link" to="/tasks">Back to tasks</Link>
        <p className="error">Unable to load this task.</p>
      </section>
    );
  }

  const isSubtask = Boolean(task.parent_task);
  const canCreateSubtask = canManageTask && !isSubtask;

  return (
    <section className="page">
      <div className="detail-header">
        <div>
          <Link className="text-link" to={isSubtask ? `/tasks/${task.parent_task}` : '/tasks'}>
            {isSubtask ? 'Back to parent task' : 'Back to tasks'}
          </Link>
          <p className="eyebrow">Task detail</p>
          <h1>{task.title}</h1>
          <p className="muted">{task.description || 'No task description yet.'}</p>
        </div>
        <span className="status-badge">{task.status}</span>
      </div>

      <section className="meta-grid">
        <article className="stat-card">
          <span>Status</span>
          <strong className="meta-value">{task.status}</strong>
        </article>
        <article className="stat-card">
          <span>Priority</span>
          <strong className="meta-value">{task.priority}</strong>
        </article>
        <article className="stat-card">
          <span>Due date</span>
          <strong className="meta-value">{task.due_date || 'Not set'}</strong>
        </article>
        <article className="stat-card">
          <span>Completed</span>
          <strong className="meta-value">{task.completed_at ? 'Yes' : 'No'}</strong>
        </article>
      </section>

      {canManageTask ? (
        <FormSection title="Manage task" description="Update status, priority, dates, and assignee.">
          <div className="form-grid">
            <label>
              Status
              <select
                value={task.status}
                onChange={(event) => handleTaskUpdate('status', event.target.value)}
                disabled={isUpdating}
              >
                {statusOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Priority
              <select
                value={task.priority}
                onChange={(event) => handleTaskUpdate('priority', event.target.value)}
                disabled={isUpdating}
              >
                {priorityOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Assignee
              <select
                value={task.assignee || ''}
                onChange={(event) => handleTaskUpdate('assignee', event.target.value)}
                disabled={isUpdating}
              >
                <option value="">Unassigned</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.first_name || member.email}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Due date
              <input
                type="date"
                value={task.due_date || ''}
                onChange={(event) => handleTaskUpdate('due_date', event.target.value)}
                disabled={isUpdating}
              />
            </label>
            <div className="form-actions">
              <StatusMessage error={taskError} success={taskMessage} />
            </div>
          </div>
        </FormSection>
      ) : null}

      <div className="split-grid">
        <AttachmentPanel
          title="Task attachments"
          description="Upload documents, screenshots, or reference files for this task."
          attachments={attachments}
          emptyMessage="No task attachments yet."
          canUpload={canManageTask}
          isUploading={isUploadingAttachment}
          onUpload={handleTaskAttachmentUpload}
        />

        {canCreateSubtask ? (
          <FormSection title="Create subtask" description="Break this task into smaller trackable work items.">
            <form className="stack" onSubmit={handleSubtaskSubmit}>
              <label>
                Title
                <input
                  value={subtaskForm.title}
                  onChange={(event) => updateSubtaskField('title', event.target.value)}
                  required
                />
              </label>
              <label>
                Assignee
                <select
                  value={subtaskForm.assignee}
                  onChange={(event) => updateSubtaskField('assignee', event.target.value)}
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
                    value={subtaskForm.priority}
                    onChange={(event) => updateSubtaskField('priority', event.target.value)}
                  >
                    {priorityOptions.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Due date
                  <input
                    type="date"
                    value={subtaskForm.due_date}
                    onChange={(event) => updateSubtaskField('due_date', event.target.value)}
                  />
                </label>
              </div>
              <label>
                Description
                <textarea
                  value={subtaskForm.description}
                  onChange={(event) => updateSubtaskField('description', event.target.value)}
                />
              </label>
              <div className="form-actions">
                <button type="submit" disabled={isCreatingSubtask}>
                  {isCreatingSubtask ? 'Creating...' : 'Create subtask'}
                </button>
                <StatusMessage error={subtaskError} success={subtaskMessage} />
              </div>
            </form>
          </FormSection>
        ) : null}

        {!isSubtask ? (
          <DataList
            title={areSubtasksLoading ? 'Subtasks loading...' : 'Subtasks'}
            variant="compact"
            items={subtasks}
            emptyMessage="No subtasks yet."
            renderItem={(subtask) => (
              <>
                <div className="list-main">
                  <strong>{subtask.title}</strong>
                  <p className="muted">{subtask.description || 'No description'}</p>
                </div>
                <div className="list-actions">
                  <span className="status-badge status-badge--small">{subtask.status}</span>
                  <span className="muted">{subtask.priority}</span>
                </div>
              </>
            )}
          />
        ) : (
          <section className="panel">
            <div className="section-heading">
              <h2>Subtask</h2>
              <p className="muted">This item belongs to a parent task. Manage its status above.</p>
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
