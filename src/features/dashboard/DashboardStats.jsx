import { useGetDashboardSummaryQuery } from '../../services/api';

export function DashboardStats() {
  const { data, isLoading, error } = useGetDashboardSummaryQuery();

  if (isLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (error) {
    return <p className="error">Unable to load dashboard metrics.</p>;
  }

  const stats = [
    ['Total Projects', data?.total_projects ?? 0],
    ['Pending Tasks', data?.pending_tasks ?? 0],
    ['Completed Tasks', data?.completed_tasks ?? 0],
    ['Team Workload', data?.team_workload ?? 0],
    ['Client Tickets', data?.client_ticket_count ?? 0],
  ];

  return (
    <section className="stats-grid">
      {stats.map(([label, value]) => (
        <article className="stat-card" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </article>
      ))}
    </section>
  );
}
