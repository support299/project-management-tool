import { Link } from 'react-router-dom';

import { useGetNotificationsQuery, useMarkNotificationReadMutation } from '../../services/api';
import { unwrapResults } from '../../utils/apiResults';

export function NotificationsPage() {
  const { data, isLoading, error } = useGetNotificationsQuery();
  const [markRead, { isLoading: isMarking }] = useMarkNotificationReadMutation();
  const notifications = unwrapResults(data);

  return (
    <section className="page">
      <p className="eyebrow">Notifications</p>
      <h1>Notifications</h1>

      {isLoading ? <p>Loading notifications...</p> : null}
      {error ? <p className="error">Unable to load notifications.</p> : null}

      <section className="panel">
        {notifications.length ? (
          <div className="notification-list">
            {notifications.map((notification) => (
              <article
                className={`notification-card ${notification.is_read ? '' : 'notification-card--unread'}`}
                key={notification.id}
              >
                <div className="list-main">
                  <strong>{notification.title}</strong>
                  <p className="muted">{notification.message || notification.notification_type}</p>
                  <span className="muted">{new Date(notification.created_at).toLocaleString()}</span>
                </div>
                <div className="list-actions">
                  {!notification.is_read ? <span className="status-badge status-badge--small">Unread</span> : null}
                  {notification.related_object_type === 'task' && notification.related_object_id ? (
                    <Link className="text-link" to={`/tasks/${notification.related_object_id}`}>
                      Open task
                    </Link>
                  ) : null}
                  {!notification.is_read ? (
                    <button
                      type="button"
                      className="secondary"
                      disabled={isMarking}
                      onClick={() => markRead(notification.id)}
                    >
                      Mark read
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted">No notifications yet.</p>
        )}
      </section>
    </section>
  );
}
