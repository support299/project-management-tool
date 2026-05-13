import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';

import { FormSection } from '../../components/FormSection';
import { StatusMessage } from '../../components/StatusMessage';
import {
  useCreateTicketCommentMutation,
  useGetTicketCommentsQuery,
  useGetTicketQuery,
  useUpdateTicketMutation,
} from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

const statusOptions = [
  ['open', 'Open'],
  ['in_progress', 'In progress'],
  ['waiting_on_client', 'Waiting on client'],
  ['resolved', 'Resolved'],
  ['closed', 'Closed'],
];

const priorityOptions = [
  ['low', 'Low'],
  ['medium', 'Medium'],
  ['high', 'High'],
  ['urgent', 'Urgent'],
];

export function TicketDetailPage() {
  const { ticketId } = useParams();
  const user = useSelector((state) => state.auth.user);
  const { data: ticket, isLoading, error } = useGetTicketQuery(ticketId);
  const { data: commentsData, isLoading: areCommentsLoading } = useGetTicketCommentsQuery(ticketId);
  const [updateTicket, { isLoading: isUpdatingTicket }] = useUpdateTicketMutation();
  const [createComment, { isLoading: isCreatingComment }] = useCreateTicketCommentMutation();
  const [commentForm, setCommentForm] = useState({ message: '', is_internal: false });
  const [ticketMessage, setTicketMessage] = useState('');
  const [commentMessage, setCommentMessage] = useState('');
  const [ticketError, setTicketError] = useState('');
  const [commentError, setCommentError] = useState('');
  const canManageTicket = user?.role !== 'client';
  const comments = unwrapResults(commentsData);

  async function handleTicketUpdate(field, value) {
    setTicketMessage('');
    setTicketError('');

    try {
      await updateTicket({ id: ticketId, [field]: value }).unwrap();
      setTicketMessage('Ticket updated.');
    } catch {
      setTicketError('Unable to update ticket.');
    }
  }

  async function handleCommentSubmit(event) {
    event.preventDefault();
    setCommentMessage('');
    setCommentError('');

    try {
      await createComment({
        ticket: Number(ticketId),
        message: commentForm.message,
        is_internal: canManageTicket ? commentForm.is_internal : false,
      }).unwrap();
      setCommentForm({ message: '', is_internal: false });
      setCommentMessage('Comment added.');
    } catch {
      setCommentError('Unable to add comment.');
    }
  }

  if (isLoading) {
    return <p>Loading ticket...</p>;
  }

  if (error || !ticket) {
    return (
      <section className="page">
        <Link className="text-link" to="/tickets">Back to tickets</Link>
        <p className="error">Unable to load this ticket.</p>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="detail-header">
        <div>
          <Link className="text-link" to="/tickets">Back to tickets</Link>
          <p className="eyebrow">Ticket detail</p>
          <h1>{ticket.subject}</h1>
          <p className="muted">{ticket.description}</p>
        </div>
        <span className="status-badge">{ticket.status}</span>
      </div>

      <section className="meta-grid">
        <article className="stat-card">
          <span>Status</span>
          <strong className="meta-value">{ticket.status}</strong>
        </article>
        <article className="stat-card">
          <span>Priority</span>
          <strong className="meta-value">{ticket.priority}</strong>
        </article>
        <article className="stat-card">
          <span>Project ID</span>
          <strong className="meta-value">{ticket.project || 'Not linked'}</strong>
        </article>
        <article className="stat-card">
          <span>GHL Contact</span>
          <strong className="meta-value">{ticket.ghl_contact_id || 'Not linked'}</strong>
        </article>
      </section>

      {canManageTicket ? (
        <FormSection title="Manage ticket" description="Update ticket status and priority for the support workflow.">
          <div className="form-grid">
            <label>
              Status
              <select
                value={ticket.status}
                onChange={(event) => handleTicketUpdate('status', event.target.value)}
                disabled={isUpdatingTicket}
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
                value={ticket.priority}
                onChange={(event) => handleTicketUpdate('priority', event.target.value)}
                disabled={isUpdatingTicket}
              >
                {priorityOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-actions">
              <StatusMessage error={ticketError} success={ticketMessage} />
            </div>
          </div>
        </FormSection>
      ) : null}

      <div className="split-grid">
        <FormSection title="Add comment" description="Reply to this ticket and keep the conversation history in one place.">
          <form className="stack" onSubmit={handleCommentSubmit}>
            <label>
              Comment
              <textarea
                value={commentForm.message}
                onChange={(event) => setCommentForm((current) => ({ ...current, message: event.target.value }))}
                required
              />
            </label>
            {canManageTicket ? (
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={commentForm.is_internal}
                  onChange={(event) =>
                    setCommentForm((current) => ({ ...current, is_internal: event.target.checked }))
                  }
                />
                Internal note
              </label>
            ) : null}
            <div className="form-actions">
              <button type="submit" disabled={isCreatingComment}>
                {isCreatingComment ? 'Adding...' : 'Add comment'}
              </button>
              <StatusMessage error={commentError} success={commentMessage} />
            </div>
          </form>
        </FormSection>

        <section className="panel">
          <div className="section-heading">
            <h2>{areCommentsLoading ? 'Comments loading...' : 'Comments'}</h2>
            <p className="muted">Client users only see public comments.</p>
          </div>
          {comments.length ? (
            <div className="comment-list">
              {comments.map((comment) => (
                <article className="comment-card" key={comment.id}>
                  <div className="comment-header">
                    <strong>{comment.author ? `User #${comment.author}` : 'System user'}</strong>
                    {comment.is_internal ? <span className="internal-badge">Internal</span> : null}
                  </div>
                  <p>{comment.message}</p>
                  <span className="muted">{new Date(comment.created_at).toLocaleString()}</span>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted">No comments yet.</p>
          )}
        </section>
      </div>
    </section>
  );
}
