import React from 'react';
import {
  ChangeRequest,
  CustomerAgreement,
  KnowledgeArticle,
  ServiceItem,
  Ticket,
} from '../data/demoData';

interface Props {
  tickets: Ticket[];
  changes: ChangeRequest[];
  services: ServiceItem[];
  kb: KnowledgeArticle[];
  agreements: CustomerAgreement[];
}

export const AnalyticsView: React.FC<Props> = ({ tickets, changes, services, kb, agreements }) => {
  const openCount = tickets.filter((t) => t.stage !== 'Resolved').length;
  const slaHealthy = tickets.filter((t) => t.slaStatus !== 'Breached').length;
  const slaPct = tickets.length ? ((slaHealthy / tickets.length) * 100).toFixed(1) : '100.0';
  const totalDeflections = kb.reduce((acc, a) => acc + a.deflections, 0);
  const avgAvailability = (
    services.reduce((acc, s) => acc + s.availabilityPct, 0) / Math.max(1, services.length)
  ).toFixed(2);
  const closedChanges = changes.filter((c) => c.stage === 'Closed');
  const changeSuccessPct = closedChanges.length
    ? ((closedChanges.filter((c) => c.outcomeSuccess !== false).length / closedChanges.length) * 100).toFixed(0)
    : '100';

  const priorityCounts = ['P1', 'P2', 'P3', 'P4'].map((p) => ({
    label: p,
    count: tickets.filter((t) => t.priority === p).length,
  }));
  const maxPriority = Math.max(1, ...priorityCounts.map((p) => p.count));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="banner-strip">
        <div>
          <strong>Power BI Direct-to-Dataverse Semantic Model Preview</strong>
          <div className="muted" style={{ fontSize: 12 }}>
            Connects straight to your Dataverse TDS endpoint (<span className="mono">power-bi/WaypostAnalytics.pbip</span>) — no separate data warehouse required.
          </div>
        </div>
        <span className="badge badge-ok">Live Sandbox Telemetry</span>
      </div>

      <div className="grid-4">
        <div className="kpi-card">
          <div className="kpi-label">Open Active Tickets</div>
          <div className="kpi-value">{openCount}</div>
          <div className="kpi-sub">Total tracked: {tickets.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">SLA Compliance Rate</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>{slaPct}%</div>
          <div className="kpi-sub">Business-hours aware KPIs</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Change Success Rate</div>
          <div className="kpi-value" style={{ color: 'var(--accent)' }}>{changeSuccessPct}%</div>
          <div className="kpi-sub">{changes.length} changes governed</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Knowledge Deflections</div>
          <div className="kpi-value" style={{ color: 'var(--purple)' }}>{totalDeflections}</div>
          <div className="kpi-sub">Avg Availability: {avgAvailability}%</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 14 }}>Service Desk Workload by Priority</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {priorityCounts.map((row) => (
              <div key={row.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong>{row.label}</strong>
                  <span className="mono">{row.count} ticket(s)</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${(row.count / maxPriority) * 100}%`,
                      background:
                        row.label === 'P1'
                          ? 'var(--danger)'
                          : row.label === 'P2'
                          ? 'var(--warning)'
                          : 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 14 }}>Customer Agreement Entitlement Burn</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {agreements.map((a) => {
              const pct = Math.min(100, (a.consumedHours / a.entitledHours) * 100);
              return (
                <div key={a.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong>{a.customer}</strong>
                    <span className="mono">
                      {a.consumedHours.toFixed(1)} / {a.entitledHours} hrs ({pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background: pct > 80 ? 'var(--warning)' : 'var(--success)',
                      }}
                    />
                  </div>
                  <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>{a.slaTier}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 12 }}>Service Availability Leaderboard (30 Days)</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Type</th>
                <th>Status</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong></td>
                  <td className="muted">{s.type}</td>
                  <td>
                    <span className={`badge ${s.health === 'Operational' ? 'badge-ok' : 'badge-warn'}`}>
                      {s.health}
                    </span>
                  </td>
                  <td className="mono"><strong>{s.availabilityPct.toFixed(2)}%</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
