import { useState } from 'react';

import { StatusMessage } from './StatusMessage';

export function AttachmentPanel({
  title,
  description,
  attachments,
  emptyMessage,
  canUpload,
  isUploading,
  onUpload,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!selectedFile) {
      setError('Choose a file before uploading.');
      return;
    }

    try {
      await onUpload(selectedFile);
      setSelectedFile(null);
      event.target.reset();
      setMessage('Attachment uploaded.');
    } catch {
      setError('Unable to upload attachment. Check file type and size.');
    }
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>{title}</h2>
        {description ? <p className="muted">{description}</p> : null}
      </div>

      {canUpload ? (
        <form className="attachment-form" onSubmit={handleSubmit}>
          <input type="file" onChange={(event) => setSelectedFile(event.target.files?.[0] || null)} />
          <button type="submit" disabled={isUploading}>
            {isUploading ? 'Uploading...' : 'Upload'}
          </button>
          <StatusMessage error={error} success={message} />
        </form>
      ) : null}

      {attachments?.length ? (
        <div className="attachment-list">
          {attachments.map((attachment) => (
            <article className="attachment-item" key={attachment.id}>
              <div className="list-main">
                <strong>{attachment.original_name || 'Attachment'}</strong>
                <p className="muted">{new Date(attachment.created_at).toLocaleString()}</p>
              </div>
              <a className="text-link" href={attachment.file} target="_blank" rel="noreferrer">
                Open
              </a>
            </article>
          ))}
        </div>
      ) : (
        <p className="muted">{emptyMessage}</p>
      )}
    </section>
  );
}
