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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      <div className="surface surface--tinted" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <strong style={{ color: 'var(--color-ink)' }}>Power BI Direct-to-Dataverse Semantic Model</strong>
          <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
            Reads directly from your Dataverse TDS endpoint (<span className="mono">power-bi/WaypostAnalytics.pbip</span>) — no separate data warehouse.
          </div>
        </div>
        <span className="tag mono">Computed from live sandbox state</span>
      </div>

      <div className="grid-4">
        <div className="surface">
          <div className="mono muted" style={{ fontSize: 11 }}>OPEN ACTIVE TICKETS</div>
          <div className="fact__val" style={{ fontSize: 'var(--text-2xl)', marginTop: 6 }}>{openCount}</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>Tracked in sandbox: {tickets.length}</div>
        </div>
        <div className="surface">
          <div className="mono muted" style={{ fontSize: 11 }}>SLA COMPLIANCE</div>
          <div className="fact__val" style={{ fontSize: 'var(--text-2xl)', marginTop: 6, color: 'var(--color-ok)' }}>{slaPct}%</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>Business-hours aware</div>
        </div>
        <div className="surface">
          <div className="mono muted" style={{ fontSize: 11 }}>CHANGE SUCCESS RATE</div>
          <div className="fact__val" style={{ fontSize: 'var(--text-2xl)', marginTop: 6, color: 'var(--color-accent)' }}>{changeSuccessPct}%</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{changes.length} changes governed</div>
        </div>
        <div className="surface">
          <div className="mono muted" style={{ fontSize: 11 }}>KNOWLEDGE DEFLECTIONS</div>
          <div className="fact__val" style={{ fontSize: 'var(--text-2xl)', marginTop: 6 }}>{totalDeflections}</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>Avg availability: {avgAvailability}%</div>
        </div>
      </div>

      <div className="grid-2">
        <section className="surface">
          <div className="surface__head">
            <h3 className="surface__title">Workload by Priority</h3>
            <span className="mono muted" style={{ fontSize: 11 }}>wp_ticket</span>
          </div>
          <div className="row-list">
            {priorityCounts.map((row) => (
              <div key={row.label} className="row-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong className="mono" style={{ color: 'var(--color-ink)' }}>{row.label}</strong>
                  <span className="mono muted">{row.count} ticket(s)</span>
                </div>
                <div className="meter">
                  <div
                    className={`meter__fill ${
                      row.label === 'P1' ? 'meter__fill--danger' : row.label === 'P2' ? 'meter__fill--warn' : ''
                    }`}
                    style={{ width: `${(row.count / maxPriority) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="surface">
          <div className="surface__head">
            <h3 className="surface__title">Customer Agreement Entitlement Burn</h3>
            <span className="mono muted" style={{ fontSize: 11 }}>wp_agreement</span>
          </div>
          <div className="row-list">
            {agreements.map((a) => {
              const pct = Math.min(100, (a.consumedHours / a.entitledHours) * 100);
              return (
                <div key={a.id} className="row-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <strong style={{ color: 'var(--color-ink)' }}>{a.customer}</strong>
                    <span className="mono">
                      {a.consumedHours.toFixed(1)} / {a.entitledHours} h ({pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="meter">
                    <div
                      className={`meter__fill ${pct > 80 ? 'meter__fill--warn' : 'meter__fill--ok'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{a.slaTier}</div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="surface">
        <div className="surface__head">
          <h3 className="surface__title">30-Day Service Availability</h3>
          <span className="mono muted" style={{ fontSize: 11 }}>wp_service</span>
        </div>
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
                  <td style={{ color: 'var(--color-ink)', fontWeight: 500 }}>{s.name}</td>
                  <td className="muted">{s.type}</td>
                  <td>
                    <span className={`tag ${s.health === 'Operational' ? 'tag--ok' : 'tag--warn'}`}>
                      {s.health}
                    </span>
                  </td>
                  <td className="mono num"><strong>{s.availabilityPct.toFixed(2)}%</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
