import React, { useState } from 'react';
import { CheckCircle2, Search, ShieldCheck, ThumbsUp, Ticket as TicketIcon } from 'lucide-react';
import {
  ApprovalStep,
  KnowledgeArticle,
  ProblemRecord,
  REQUEST_OFFERINGS,
  ServiceItem,
  Ticket,
} from '../data/demoData';

interface Props {
  tickets: Ticket[];
  services: ServiceItem[];
  problems: ProblemRecord[];
  kb: KnowledgeArticle[];
  approvals: ApprovalStep[];
  onSubmitPortalTicket: (payload: {
    title: string;
    description: string;
    type: 'Incident' | 'Service Request';
    serviceId: string;
    answers: Record<string, string>;
  }) => void;
  onDeflectWithKb: (kbId: string) => void;
  onVoteHelpful: (kbId: string) => void;
  onDecideApproval: (approvalId: string, decision: 'Approved' | 'Rejected') => void;
}

export const PortalPreview: React.FC<Props> = ({
  tickets,
  services,
  problems,
  kb,
  approvals,
  onSubmitPortalTicket,
  onDeflectWithKb,
  onVoteHelpful,
  onDecideApproval,
}) => {
  const [search, setSearch] = useState('');
  const [ticketType, setTicketType] = useState<'Incident' | 'Service Request'>('Incident');
  const [offeringId, setOfferingId] = useState(REQUEST_OFFERINGS[0].id);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [serviceId, setServiceId] = useState(services[0]?.id ?? 'svc-m365');
  const [answers, setAnswers] = useState<Record<string, string>>({
    role_type: 'Remote',
    needs_vpn: 'Yes',
    app_name: 'Finance ERP',
    access_level: 'Contributor',
  });

  const activeOffering = REQUEST_OFFERINGS.find((o) => o.id === offeringId) || REQUEST_OFFERINGS[0];
  const portalKnownErrors = problems.filter((p) => p.publishOnPortal);
  const portalKb = kb.filter((k) => k.status === 'Published' && k.audience !== 'Internal Agents Only');

  const deflectionMatches =
    title.trim().length >= 3
      ? portalKb.filter(
          (k) =>
            k.title.toLowerCase().includes(title.toLowerCase()) ||
            k.summary.toLowerCase().includes(title.toLowerCase()) ||
            (title.toLowerCase().includes('vpn') && k.title.toLowerCase().includes('vpn')) ||
            (title.toLowerCase().includes('mfa') && k.title.toLowerCase().includes('mfa'))
        )
      : [];

  const externalApprovals = approvals.filter((a) => a.isExternalPortal);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="banner-strip">
        <div>
          <strong>Power Pages Enhanced Data Model Self-Service Portal Preview</strong>
          <div className="muted" style={{ fontSize: 12 }}>
            Connected to live sandbox Dataverse state · Tickets submitted here appear immediately in the D365 Agent Workspace.
          </div>
        </div>
        <span className="badge badge-ok"><ShieldCheck size={12} /> Entra ID / External ID Auth Ready</span>
      </div>

      {/* Live Service Health & Published Known Issues */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Live Service Health</h3>
            <span className="muted">Backed by <span className="mono">wp_service</span></span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {services.map((s) => (
              <div key={s.id} className="kanban-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{s.name}</strong>
                  <div className="muted" style={{ fontSize: 11 }}>30-day availability: {s.availabilityPct}%</div>
                </div>
                <span className={`badge ${s.health === 'Operational' ? 'badge-ok' : 'badge-warn'}`}>
                  {s.health}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Active Known Issues (Ticket Deflection)</h3>
            <span className="muted">Published from <span className="mono">wp_problem</span></span>
          </div>
          {portalKnownErrors.length === 0 ? (
            <p className="muted">No known errors currently published to the portal.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {portalKnownErrors.map((ke) => (
                <div key={ke.id} className="kanban-card">
                  <span className="mono" style={{ color: 'var(--warning)', fontSize: 11 }}>{ke.number}</span>
                  <div style={{ fontWeight: 600, marginTop: 2 }}>{ke.title}</div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                    <strong>Workaround:</strong> {ke.workaround}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Smart Ticket & Conditional Service Request Submission */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Raise Incident or Service Request</h3>
            <span className="muted">Try typing &ldquo;VPN&rdquo; or switching to Service Request</span>
          </div>

          <form
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              onSubmitPortalTicket({
                title: title.trim(),
                description: description.trim() || 'Submitted via Power Pages self-service portal.',
                type: ticketType,
                serviceId,
                answers: ticketType === 'Service Request' ? answers : {},
              });
              setTitle('');
              setDescription('');
            }}
          >
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`btn ${ticketType === 'Incident' ? 'btn-primary' : ''}`}
                onClick={() => setTicketType('Incident')}
              >
                Report Incident
              </button>
              <button
                type="button"
                className={`btn ${ticketType === 'Service Request' ? 'btn-primary' : ''}`}
                onClick={() => setTicketType('Service Request')}
              >
                Service Catalogue Request
              </button>
            </div>

            {ticketType === 'Service Request' && (
              <div>
                <label className="muted" style={{ fontSize: 12 }}>Request Offering</label>
                <select
                  className="select"
                  value={offeringId}
                  onChange={(e) => setOfferingId(e.target.value)}
                >
                  {REQUEST_OFFERINGS.map((off) => (
                    <option key={off.id} value={off.id}>
                      {off.category} — {off.name} (~{off.estimatedHours}h)
                    </option>
                  ))}
                </select>
                <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{activeOffering.summary}</div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                  {activeOffering.questions.map((q) => {
                    if (q.showWhen && answers[q.showWhen.field] !== q.showWhen.equals) {
                      return null;
                    }
                    return (
                      <div key={q.id}>
                        <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                          {q.label}{' '}
                          {q.showWhen && <span className="badge badge-purple">Conditional Field</span>}
                        </label>
                        {q.type === 'select' ? (
                          <select
                            className="select"
                            value={answers[q.id] || ''}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          >
                            {(q.options || []).map((o) => (
                              <option key={o} value={o}>{o}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            className="input"
                            type={q.type}
                            value={answers[q.id] || ''}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                            placeholder={`Enter ${q.label.toLowerCase()}...`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Impacted Service</label>
              <select className="select" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Summary</label>
              <input
                className="input"
                required
                placeholder="e.g., VPN timeout or Need new starter laptop..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {deflectionMatches.length > 0 && (
              <div
                style={{
                  background: 'rgba(2, 132, 199, 0.14)',
                  border: '1px solid var(--accent)',
                  borderRadius: 8,
                  padding: 12,
                }}
              >
                <strong style={{ fontSize: 12, color: 'var(--accent)' }}>
                  Suggested Self-Service Fixes (Live Knowledge Deflection)
                </strong>
                {deflectionMatches.map((m) => (
                  <div key={m.id} style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{m.title}</div>
                      <div className="muted" style={{ fontSize: 12 }}>{m.summary}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        onDeflectWithKb(m.id);
                        setTitle('');
                      }}
                    >
                      This Solved It!
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div>
              <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Details</label>
              <textarea
                className="textarea"
                rows={3}
                placeholder="Include error details, device tag, or required start date..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              <TicketIcon size={14} /> Submit to Dataverse
            </button>
          </form>
        </div>

        {/* Portal Knowledge Base + External Contact Approvals */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">External Contact Approvals</h3>
              <span className="muted">Zero internal Power Apps seat required</span>
            </div>
            {externalApprovals.map((ap) => (
              <div key={ap.id} className="kanban-card">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{ap.title}</strong>
                  <span className={`badge ${ap.decision === 'Approved' ? 'badge-ok' : ap.decision === 'Rejected' ? 'badge-bad' : 'badge-warn'}`}>
                    {ap.decision}
                  </span>
                </div>
                <div className="muted" style={{ fontSize: 12, margin: '4px 0 8px' }}>
                  Approver: {ap.approver} · Due: {ap.dueAt}
                </div>
                {ap.decision === 'Pending' && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => onDecideApproval(ap.id, 'Approved')}>
                      <CheckCircle2 size={13} /> Approve in Portal
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => onDecideApproval(ap.id, 'Rejected')}>
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Searchable Knowledge Base</h3>
              <span className="muted">{portalKb.length} published articles</span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <input
                className="input"
                placeholder="Search articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="btn"><Search size={14} /></span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {portalKb
                .filter(
                  (a) =>
                    !search ||
                    a.title.toLowerCase().includes(search.toLowerCase()) ||
                    a.summary.toLowerCase().includes(search.toLowerCase())
                )
                .map((a) => (
                  <div key={a.id} className="kanban-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
                        {a.number} · {a.category}
                      </span>
                      <button className="btn btn-sm" onClick={() => onVoteHelpful(a.id)}>
                        <ThumbsUp size={12} /> {a.helpfulVotes}
                      </button>
                    </div>
                    <div style={{ fontWeight: 600, marginTop: 4 }}>{a.title}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{a.summary}</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>
                      Deflected {a.deflections} tickets
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* My Tickets Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">My Tickets &amp; Requests Tracker</h3>
          <span className="muted">Contact-scoped Dataverse Table Permission</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Summary</th>
                <th>Type</th>
                <th>Stage</th>
                <th>Channel</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td className="mono"><strong>{t.number}</strong></td>
                  <td>{t.title}</td>
                  <td>{t.type}</td>
                  <td><span className="badge badge-purple">{t.stage}</span></td>
                  <td className="muted">{t.channel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
