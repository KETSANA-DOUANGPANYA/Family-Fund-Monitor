import type { ReactNode } from "react";

export function StatCard({ label, value, sub, icon }: { label: string; value: string; sub?: string; icon?: ReactNode }) {
  return (
    <section className="stat-card">
      <div className="stat-card-head">
        {icon}
        <p style={{ margin: 0 }}>{label}</p>
      </div>
      <strong>{value}</strong>
      {sub ? <span className="sub">{sub}</span> : null}
    </section>
  );
}
