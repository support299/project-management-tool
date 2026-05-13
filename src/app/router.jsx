import { createBrowserRouter, Navigate } from 'react-router-dom';

import { AppLayout } from '../layouts/AppLayout';
import { RoleRoute } from '../routes/RoleRoute';
import { AdminDashboard } from '../features/dashboard/AdminDashboard';
import { ClientDashboard } from '../features/dashboard/ClientDashboard';
import { TeamDashboard } from '../features/dashboard/TeamDashboard';
import { LoginPage } from '../features/auth/LoginPage';
import { ClientsPage } from '../features/clients/ClientsPage';
import { NotificationsPage } from '../features/notifications/NotificationsPage';
import { ProjectDetailPage } from '../features/projects/ProjectDetailPage';
import { ProjectsPage } from '../features/projects/ProjectsPage';
import { TaskDetailPage } from '../features/tasks/TaskDetailPage';
import { TasksPage } from '../features/tasks/TasksPage';
import { TicketDetailPage } from '../features/tickets/TicketDetailPage';
import { TicketsPage } from '../features/tickets/TicketsPage';
import { UsersPage } from '../features/users/UsersPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: 'dashboard',
        element: (
          <RoleRoute
            admin={<AdminDashboard />}
            team_member={<TeamDashboard />}
            client={<ClientDashboard />}
          />
        ),
      },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'users', element: <RoleRoute admin={<UsersPage />} /> },
      { path: 'clients', element: <ClientsPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'projects/:projectId', element: <ProjectDetailPage /> },
      { path: 'tasks', element: <TasksPage /> },
      { path: 'tasks/:taskId', element: <TaskDetailPage /> },
      { path: 'tickets', element: <TicketsPage /> },
      { path: 'tickets/:ticketId', element: <TicketDetailPage /> },
    ],
  },
]);
