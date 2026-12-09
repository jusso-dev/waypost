import React from 'react';
import {
  AssetRecord,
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
  assets: AssetRecord[];
}

export const AnalyticsView: React.FC<Props> = ({ tickets, changes, services, kb, agreements, assets }) => {
  const openCount = tickets.filter((t) => t.stage !== 'Resolved').length;
  const slaHealthy = tickets.filter((t) => t.slaStatus !== 'Breached').length;
  const slaPct = tickets.length ? ((slaHealthy / tickets.length) * 100).toFixed(1) : '100.0';
  const totalDeflections = kb.reduce((acc, a) => acc + a.deflections, 0);
  const compliantPct = assets.length
    ? ((assets.filter((a) => a.compliance === 'Compliant').length / assets.length) * 100).toFixed(0)
    : '100';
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
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Power BI Executive Analytics</h1>
          <p className="page-head__sub">
            Direct-to-Dataverse TMDL semantic model (<span className="mono">power-bi/WaypostAnalytics.pbip</span>) — no separate data warehouse required
          </p>
        </div>
        <span className="pill pill--ok mono">Live TDS Metrics</span>
      </div>

      <div className="grid-kpi">
        <div className="kpi">
          <div className="kpi__label"><span>Open Tickets</span></div>
          <div className="kpi__val">{openCount}</div>
          <div className="kpi__foot">{tickets.length} total tracked</div>
        </div>
        <div className="kpi">
          <div className="kpi__label"><span>SLA Compliance</span></div>
          <div className="kpi__val" style={{ color: 'var(--color-ok)' }}>{slaPct}%</div>
          <div className="kpi__foot">Business-hours aware</div>
        </div>
        <div className="kpi">
          <div className="kpi__label"><span>Change Success</span></div>
          <div className="kpi__val" style={{ color: 'var(--color-accent)' }}>{changeSuccessPct}%</div>
          <div className="kpi__foot">{changes.length} changes governed</div>
        </div>
        <div className="kpi">
          <div className="kpi__label"><span>Intune Compliance</span></div>
          <div className="kpi__val">{compliantPct}%</div>
          <div className="kpi__foot">{assets.length} managed assets</div>
        </div>
        <div className="kpi">
          <div className="kpi__label"><span>KB Deflections</span></div>
          <div className="kpi__val">{totalDeflections}</div>
          <div className="kpi__foot">Self-service resolved</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 'var(--space-sm)' }}>
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Workload by Priority</h2>
            <span className="mono muted" style={{ fontSize: 11 }}>wp_ticket</span>
          </div>
          <div className="panel__body list-rows">
            {priorityCounts.map((row) => (
              <div key={row.label} className="list-row">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong className="mono" style={{ color: 'var(--color-ink)' }}>{row.label}</strong>
                  <span className="mono muted">{row.count} ticket(s)</span>
                </div>
                <div className="meter">
                  <div
                    className={`meter__fill ${row.label === 'P1' ? 'meter__fill--danger' : row.label === 'P2' ? 'meter__fill--warn' : ''}`}
                    style={{ width: `${(row.count / maxPriority) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Customer Entitlement Burn</h2>
            <span className="mono muted" style={{ fontSize: 11 }}>wp_agreement</span>
          </div>
          <div className="panel__body list-rows">
            {agreements.map((a) => {
              const pct = Math.min(100, (a.consumedHours / a.entitledHours) * 100);
              return (
                <div key={a.id} className="list-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <strong style={{ color: 'var(--color-ink)' }}>{a.customer}</strong>
                    <span className="mono">{a.consumedHours.toFixed(1)} / {a.entitledHours} h ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="meter">
                    <div className={`meter__fill ${pct > 80 ? 'meter__fill--warn' : 'meter__fill--ok'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="muted" style={{ fontSize: 11.5, marginTop: 4 }}>{a.slaTier}</div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">30-Day Service Availability Leaderboard</h2>
          <span className="mono muted" style={{ fontSize: 11 }}>wp_service</span>
        </div>
        <div className="panel__body panel__body--flush table-wrap">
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
                  <td><span className={`pill ${s.health === 'Operational' ? 'pill--ok' : 'pill--warn'}`}>{s.health}</span></td>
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
