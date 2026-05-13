import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';

import { logout } from '../features/auth/authSlice';
import { useGetNotificationsQuery } from '../services/api';
import { unwrapResults } from '../utils/apiResults';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/users', label: 'Users', roles: ['admin'] },
  { to: '/clients', label: 'Clients', roles: ['admin', 'team_member'] },
  { to: '/projects', label: 'Projects' },
  { to: '/tasks', label: 'Tasks' },
  { to: '/tickets', label: 'Tickets' },
];

export function AppLayout() {
  const dispatch = useDispatch();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const { data: unreadData } = useGetNotificationsQuery({ is_read: false }, { skip: !user });
  const unreadCount = unwrapResults(unreadData).length;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">SaaS Platform</p>
          <h2>PMT</h2>
        </div>
        <nav>
          {navItems
            .filter((item) => !item.roles || item.roles.includes(user.role))
            .map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={location.pathname === item.to ? 'active' : undefined}
              >
                {item.label}
              {item.to === '/notifications' && unreadCount ? (
                <span className="nav-badge">{unreadCount}</span>
              ) : null}
              </Link>
            ))}
        </nav>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div>
            <strong>{user.first_name || user.email}</strong>
            <span>{user.role}</span>
          </div>
          <div className="topbar-actions">
            <Link className="secondary-link" to="/notifications">
              Notifications {unreadCount ? `(${unreadCount})` : ''}
            </Link>
            <button type="button" className="secondary" onClick={() => dispatch(logout())}>
              Logout
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
