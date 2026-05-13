import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

export function RoleRoute({ admin, team_member, client }) {
  const user = useSelector((state) => state.auth.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleComponentMap = {
    admin,
    team_member,
    client,
  };

  return roleComponentMap[user.role] || <Navigate to="/login" replace />;
}
