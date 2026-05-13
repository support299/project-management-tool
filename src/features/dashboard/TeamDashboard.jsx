import { DashboardStats } from './DashboardStats';

export function TeamDashboard() {
  return (
    <section className="page">
      <p className="eyebrow">Team</p>
      <h1>My workload</h1>
      <DashboardStats />
    </section>
  );
}
