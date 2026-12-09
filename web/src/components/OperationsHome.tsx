import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Laptop,
  ShieldAlert,
} from 'lucide-react';
import {
  ApprovalStep,
  AssetRecord,
  DiscoverySource,
  EventAlert,
  ServiceItem,
  Ticket,
} from '../data/demoData';

interface Props {
  tickets: Ticket[];
  services: ServiceItem[];
  approvals: ApprovalStep[];
  events: EventAlert[];
  assets: AssetRecord[];
  discoverySources: DiscoverySource[];
  onOpenTicket: (id: string) => void;
  onNavigate: (view: string) => void;
  onDecideApproval: (id: string, decision: 'Approved' | 'Rejected') => void;
}

export const OperationsHome: React.FC<Props> = ({
  tickets,
  services,
  approvals,
  events,
  assets,
  discoverySources,
  onOpenTicket,
  onNavigate,
  onDecideApproval,
}) => {
  const openTickets = tickets.filter((t) => t.stage !== 'Resolved');
  const criticalCount = openTickets.filter((t) => t.priority === 'P1' || t.priority === 'P2').length;
  const slaAtRisk = openTickets.filter((t) => t.slaStatus === 'Nearing Breach' || t.slaStatus === 'Breached').length;
  const pendingApprovals = approvals.filter((a) => a.decision === 'Pending');
  const exposedAssets = assets.filter((a) => a.defenderExposure === 'High' || a.defenderExposure === 'Critical' || a.compliance === 'Non-Compliant').length;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Service Operations Workspace</h1>
          <p className="page-head__sub">
            Live Dynamics 365 &amp; Dataverse queue · Australia East environment · Multi-tenant Business Unit view
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--sm" onClick={() => onNavigate('assets')}>
            <Laptop size={13} aria-hidden="true" /> Asset &amp; Discovery
          </button>
          <button type="button" className="btn btn--sm" onClick={() => onNavigate('migration')}>
            Import Legacy ITSM
          </button>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => onNavigate('tickets')}>
            View Full Queue <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Top 5 Operational KPI Tiles */}
      <div className="grid-kpi">
        <div className="kpi">
          <div className="kpi__label">
            <span>Open P1 / P2</span>
            <span className="pill pill--danger">Priority</span>
          </div>
          <div className="kpi__val">{criticalCount}</div>
          <div className="kpi__foot">{openTickets.length} total active tickets</div>
        </div>

        <div className="kpi">
          <div className="kpi__label">
            <span>SLA At Risk</span>
            <Clock size={14} className="muted" aria-hidden="true" />
          </div>
          <div className="kpi__val" style={{ color: slaAtRisk > 0 ? 'var(--color-warn)' : 'var(--color-ok)' }}>
            {slaAtRisk}
          </div>
          <div className="kpi__foot">Business-hours clocks active</div>
        </div>

        <div className="kpi">
          <div className="kpi__label">
            <span>Pending Approvals</span>
            <CheckCircle2 size={14} className="muted" aria-hidden="true" />
          </div>
          <div className="kpi__val">{pendingApprovals.length}</div>
          <div className="kpi__foot">CAB &amp; external portal</div>
        </div>

        <div className="kpi">
          <div className="kpi__label">
            <span>Defender / Intune Risk</span>
            <ShieldAlert size={14} className="muted" aria-hidden="true" />
          </div>
          <div className="kpi__val" style={{ color: exposedAssets > 0 ? 'var(--color-danger)' : 'var(--color-ok)' }}>
            {exposedAssets}
          </div>
          <div className="kpi__foot">{assets.length} managed assets tracked</div>
        </div>

        <div className="kpi">
          <div className="kpi__label">
            <span>Correlated Alerts</span>
            <AlertTriangle size={14} className="muted" aria-hidden="true" />
          </div>
          <div className="kpi__val">{events.length}</div>
          <div className="kpi__foot">Auto-mapped to CMDB CIs</div>
        </div>
      </div>

      {/* Two-Column Operations Cockpit */}
      <div className="grid-cockpit">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
          {/* Priority Queue Table */}
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2 className="panel__title">Assigned &amp; Escalated Work Queue</h2>
                <span className="muted" style={{ fontSize: 11.5 }}>
                  Click any ticket number to open it in a dedicated workspace tab
                </span>
              </div>
              <button type="button" className="btn btn--sm" onClick={() => onNavigate('tickets')}>
                All Tickets
              </button>
            </div>
            <div className="panel__body panel__body--flush table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Number</th>
                    <th>Short Description</th>
                    <th>Priority</th>
                    <th>State</th>
                    <th>Assigned To</th>
                    <th>SLA Remaining</th>
                  </tr>
                </thead>
                <tbody>
                  {openTickets.map((t) => {
                    const slaPct = Math.max(5, Math.min(100, (t.slaRemainingMins / t.slaTargetMins) * 100));
                    return (
                      <tr key={t.id} className="is-clickable" onClick={() => onOpenTicket(t.id)}>
                        <td>
                          <button
                            type="button"
                            className="record-link"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenTicket(t.id);
                            }}
                          >
                            {t.number}
                          </button>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500, color: 'var(--color-ink)' }}>{t.title}</div>
                          <div className="muted" style={{ fontSize: 11.5 }}>
                            {t.businessUnit} · {t.category}
                          </div>
                        </td>
                        <td>
                          <span className={`pill ${t.priority === 'P1' ? 'pill--p1' : t.priority === 'P2' ? 'pill--p2' : 'pill--p3'}`}>
                            <span className="pill__dot" /> {t.priority}
                          </span>
                        </td>
                        <td><span className="pill">{t.stage}</span></td>
                        <td className="muted">{t.assignedTo}</td>
                        <td style={{ minWidth: 115 }}>
                          <div className="mono" style={{ fontSize: 11.5, marginBottom: 4 }}>
                            {t.slaRemainingMins}m left
                          </div>
                          <div className="meter">
                            <div
                              className={`meter__fill ${
                                t.slaStatus === 'Nearing Breach'
                                  ? 'meter__fill--warn'
                                  : t.slaStatus === 'Breached'
                                  ? 'meter__fill--danger'
                                  : 'meter__fill--ok'
                              }`}
                              style={{ width: `${slaPct}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Microsoft Discovery Health Strip */}
          <section className="panel">
            <div className="panel__head">
              <h2 className="panel__title">Microsoft CMDB &amp; Asset Discovery Connectors</h2>
              <button type="button" className="btn btn--sm" onClick={() => onNavigate('assets')}>
                Manage Sync
              </button>
            </div>
            <div className="panel__body panel__body--flush table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Connector</th>
                    <th>Cadence</th>
                    <th>Discovered</th>
                    <th>CI Drift</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {discoverySources.map((src) => (
                    <tr key={src.id}>
                      <td>
                        <strong style={{ color: 'var(--color-ink)' }}>{src.name}</strong>
                        <div className="mono muted" style={{ fontSize: 11 }}>{src.lastSync}</div>
                      </td>
                      <td className="muted">{src.cadence}</td>
                      <td className="mono num">{src.recordsDiscovered}</td>
                      <td className="mono num">{src.driftLogged}</td>
                      <td>
                        <span className={`pill ${src.status === 'Healthy' ? 'pill--ok' : 'pill--warn'}`}>
                          <span className="pill__dot" /> {src.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column: Service Health + Pending Approvals */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
          <section className="panel">
            <div className="panel__head">
              <h2 className="panel__title">Service Health Monitor</h2>
              <button type="button" className="btn btn--sm" onClick={() => onNavigate('cmdb')}>
                CMDB Map
              </button>
            </div>
            <div className="panel__body list-rows">
              {services.map((s) => (
                <div key={s.id} className="list-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 500, color: 'var(--color-ink)' }}>{s.name}</div>
                    <div className="mono muted" style={{ fontSize: 11 }}>
                      {s.code} · {s.availabilityPct.toFixed(2)}% (30d)
                    </div>
                  </div>
                  <span className={`pill ${s.health === 'Operational' ? 'pill--ok' : 'pill--warn'}`}>
                    <span className="pill__dot" /> {s.health}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2 className="panel__title">Pending Approvals</h2>
              <span className="pill mono">{pendingApprovals.length} waiting</span>
            </div>
            <div className="panel__body list-rows">
              {pendingApprovals.length === 0 ? (
                <p className="muted" style={{ fontSize: 13 }}>All approvals are up to date.</p>
              ) : (
                pendingApprovals.map((ap) => (
                  <div key={ap.id} className="list-row">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span className="mono" style={{ color: 'var(--color-accent)', fontSize: 11.5 }}>{ap.reference}</span>
                      <span className="muted" style={{ fontSize: 11 }}>{ap.dueAt}</span>
                    </div>
                    <div style={{ fontWeight: 500, color: 'var(--color-ink)', marginBlock: 4 }}>{ap.title}</div>
                    <div className="muted" style={{ fontSize: 11.5, marginBottom: 8 }}>
                      {ap.mode} ({ap.rule}) · {ap.approver}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn--primary btn--sm" onClick={() => onDecideApproval(ap.id, 'Approved')}>
                        Approve
                      </button>
                      <button type="button" className="btn btn--danger btn--sm" onClick={() => onDecideApproval(ap.id, 'Rejected')}>
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
