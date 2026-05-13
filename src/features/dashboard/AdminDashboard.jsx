import { DashboardStats } from './DashboardStats';

export function AdminDashboard() {
  return (
    <section className="page">
      <p className="eyebrow">Admin</p>
      <h1>Business overview</h1>
      <DashboardStats />
    </section>
  );
}
