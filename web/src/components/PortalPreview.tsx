import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, ThumbsUp, Ticket as TicketIcon } from 'lucide-react';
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
  onOpenTicket: (id: string) => void;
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
  onOpenTicket,
}) => {
  const [search, setSearch] = useState('');
  const [ticketType, setTicketType] = useState<'Incident' | 'Service Request'>('Incident');
  const [offeringId, setOfferingId] = useState(REQUEST_OFFERINGS[0].id);
  const [title, setTitle] = useState('');
  const [titleTouched, setTitleTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [serviceId, setServiceId] = useState(services[0]?.id ?? 'svc-m365');
  const [deflectedNote, setDeflectedNote] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({
    role_type: 'Remote',
    needs_vpn: 'Yes',
    app_name: 'Finance ERP',
    access_level: 'Contributor',
  });

  const activeOffering = REQUEST_OFFERINGS.find((o) => o.id === offeringId) || REQUEST_OFFERINGS[0];
  const portalKnownErrors = problems.filter((p) => p.publishOnPortal);
  const portalKb = kb.filter((k) => k.status === 'Published' && k.audience !== 'Internal Agents Only');
  const titleInvalid = titleTouched && title.trim().length < 4;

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
      {/* Realistic Power Pages Employee / Customer Portal Header */}
      <div className="portal-banner">
        <div>
          <h2>Waypost Self-Service Portal (Power Pages v2)</h2>
          <p>
            Search verified knowledge, check live service health, submit conditional requests, or approve items as an external contact.
          </p>
        </div>
        <span className="pill pill--ok"><ShieldCheck size={12} aria-hidden="true" /> Entra ID / External ID Auth</span>
      </div>

      <div className="grid-2">
        <section className="panel">
          <div className="panel__head">
            <h3 className="panel__title">Service Health</h3>
            <span className="mono muted" style={{ fontSize: 11 }}>wp_service</span>
          </div>
          <div className="panel__body list-rows">
            {services.map((s) => (
              <div key={s.id} className="list-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <strong style={{ color: 'var(--color-ink)' }}>{s.name}</strong>
                  <div className="mono muted" style={{ fontSize: 11 }}>30d availability: {s.availabilityPct}%</div>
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
            <h3 className="panel__title">Published Known Issues</h3>
            <span className="mono muted" style={{ fontSize: 11 }}>wp_problem</span>
          </div>
          <div className="panel__body list-rows">
            {portalKnownErrors.length === 0 ? (
              <p className="muted">No known errors currently published.</p>
            ) : (
              portalKnownErrors.map((ke) => (
                <div key={ke.id} className="list-row">
                  <span className="mono" style={{ color: 'var(--color-warn)', fontSize: 11 }}>{ke.number}</span>
                  <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 2 }}>{ke.title}</div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 3 }}>
                    <strong style={{ color: 'var(--color-ink)' }}>Workaround:</strong> {ke.workaround}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="grid-2">
        <section className="panel">
          <div className="panel__head">
            <h3 className="panel__title">Submit Incident or Service Request</h3>
            <span className="muted" style={{ fontSize: 11.5 }}>Type &ldquo;VPN&rdquo; for live deflection</span>
          </div>
          <div className="panel__body">
            <form
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              onSubmit={(e) => {
                e.preventDefault();
                setTitleTouched(true);
                if (title.trim().length < 4) return;
                onSubmitPortalTicket({
                  title: title.trim(),
                  description: description.trim() || 'Submitted via Power Pages self-service portal.',
                  type: ticketType,
                  serviceId,
                  answers: ticketType === 'Service Request' ? answers : {},
                });
                setTitle('');
                setTitleTouched(false);
                setDescription('');
              }}
            >
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className={`btn btn--sm ${ticketType === 'Incident' ? 'btn--primary' : ''}`} onClick={() => setTicketType('Incident')}>
                  Report Incident
                </button>
                <button type="button" className={`btn btn--sm ${ticketType === 'Service Request' ? 'btn--primary' : ''}`} onClick={() => setTicketType('Service Request')}>
                  Service Catalogue
                </button>
              </div>

              {ticketType === 'Service Request' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="field">
                    <label htmlFor="p-off" className="field__label">Request Offering</label>
                    <select id="p-off" className="select" value={offeringId} onChange={(e) => setOfferingId(e.target.value)}>
                      {REQUEST_OFFERINGS.map((off) => (
                        <option key={off.id} value={off.id}>
                          {off.category} — {off.name} (~{off.estimatedHours}h)
                        </option>
                      ))}
                    </select>
                    <span className="field__help">{activeOffering.summary}</span>
                  </div>

                  {activeOffering.questions.map((q) => {
                    if (q.showWhen && answers[q.showWhen.field] !== q.showWhen.equals) return null;
                    return (
                      <div key={q.id} className="field">
                        <label htmlFor={`pq-${q.id}`} className="field__label">
                          {q.label} {q.showWhen && <span className="pill pill--accent" style={{ marginLeft: 4 }}>Conditional</span>}
                        </label>
                        {q.type === 'select' ? (
                          <select
                            id={`pq-${q.id}`}
                            className="select"
                            value={answers[q.id] || ''}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          >
                            {(q.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
                          </select>
                        ) : (
                          <input
                            id={`pq-${q.id}`}
                            className="input"
                            type={q.type}
                            value={answers[q.id] || ''}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                            placeholder={q.type === 'date' ? '2026-12-15' : '42 Wharf St, Brisbane QLD'}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="field">
                <label htmlFor="p-svc" className="field__label">Service</label>
                <select id="p-svc" className="select" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="field">
                <label htmlFor="p-title" className="field__label">Summary</label>
                <input
                  id="p-title"
                  className="input"
                  aria-invalid={titleInvalid}
                  placeholder="VPN timeout on Sydney gateway"
                  value={title}
                  onBlur={() => setTitleTouched(true)}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setDeflectedNote(null);
                  }}
                />
                {titleInvalid ? (
                  <span className="field__error">Enter at least 4 characters so the desk can route this ticket.</span>
                ) : (
                  <span className="field__help">Matching KCS articles surface automatically as you type.</span>
                )}
              </div>

              {deflectionMatches.length > 0 && (
                <div className="callout">
                  <div className="mono" style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--color-accent)', marginBottom: 6 }}>
                    SUGGESTED SELF-SERVICE FIXES
                  </div>
                  <div className="list-rows">
                    {deflectionMatches.map((m) => (
                      <div key={m.id} className="list-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-ink)' }}>{m.title}</div>
                          <div className="muted" style={{ fontSize: 12 }}>{m.summary}</div>
                        </div>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => {
                            onDeflectWithKb(m.id);
                            setTitle('');
                            setTitleTouched(false);
                            setDeflectedNote(`Deflected via ${m.number}.`);
                          }}
                        >
                          Solved It
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {deflectedNote && <div className="mono" style={{ fontSize: 12, color: 'var(--color-ok)' }}>{deflectedNote}</div>}

              <div className="field">
                <label htmlFor="p-desc" className="field__label">Details</label>
                <textarea id="p-desc" className="textarea" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>

              <div>
                <button type="submit" className="btn btn--primary">
                  <TicketIcon size={14} aria-hidden="true" /> Submit to Dataverse
                </button>
              </div>
            </form>
          </div>
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
          <section className="panel">
            <div className="panel__head">
              <h3 className="panel__title">External Contact Approvals</h3>
              <span className="muted" style={{ fontSize: 11.5 }}>Zero internal agent licence needed</span>
            </div>
            <div className="panel__body list-rows">
              {externalApprovals.map((ap) => (
                <div key={ap.id} className="list-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ color: 'var(--color-ink)' }}>{ap.title}</strong>
                    <span className={`pill ${ap.decision === 'Approved' ? 'pill--ok' : ap.decision === 'Rejected' ? 'pill--danger' : 'pill--warn'}`}>
                      {ap.decision}
                    </span>
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginBlock: '4px 8px' }}>{ap.approver} · Due {ap.dueAt}</div>
                  {ap.decision === 'Pending' && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn--primary btn--sm" onClick={() => onDecideApproval(ap.id, 'Approved')}>
                        <CheckCircle2 size={12} aria-hidden="true" /> Approve
                      </button>
                      <button type="button" className="btn btn--danger btn--sm" onClick={() => onDecideApproval(ap.id, 'Rejected')}>
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h3 className="panel__title">Knowledge Base</h3>
              <input
                className="input"
                style={{ width: 180, minHeight: 30, paddingBlock: 4 }}
                type="search"
                placeholder="Search articles…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search portal knowledge base"
              />
            </div>
            <div className="panel__body list-rows">
              {portalKb
                .filter((a) => !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.summary.toLowerCase().includes(search.toLowerCase()))
                .map((a) => (
                  <div key={a.id} className="list-row">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent)' }}>{a.number} · {a.category}</span>
                      <button type="button" className="btn btn--sm" onClick={() => onVoteHelpful(a.id)}>
                        <ThumbsUp size={12} aria-hidden="true" /> <span className="num">{a.helpfulVotes}</span>
                      </button>
                    </div>
                    <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 3 }}>{a.title}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{a.summary}</div>
                  </div>
                ))}
            </div>
          </section>
        </div>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h3 className="panel__title">My Tickets &amp; Requests</h3>
          <span className="mono muted" style={{ fontSize: 11 }}>Contact-scoped Table Permission</span>
        </div>
        <div className="panel__body panel__body--flush table-wrap">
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
                <tr key={t.id} className="is-clickable" onClick={() => onOpenTicket(t.id)}>
                  <td><button type="button" className="record-link">{t.number}</button></td>
                  <td style={{ color: 'var(--color-ink)' }}>{t.title}</td>
                  <td>{t.type}</td>
                  <td><span className="pill">{t.stage}</span></td>
                  <td className="muted">{t.channel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
