import { DashboardStats } from './DashboardStats';

export function ClientDashboard() {
  return (
    <section className="page">
      <p className="eyebrow">Client</p>
      <h1>My projects and tickets</h1>
      <DashboardStats />
    </section>
  );
}
