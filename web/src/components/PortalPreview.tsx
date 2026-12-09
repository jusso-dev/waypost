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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      <div className="surface surface--tinted" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <strong style={{ color: 'var(--color-ink)' }}>Power Pages Enhanced Data Model v2 Portal</strong>
          <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
            Synced live with the Dynamics 365 Agent Workspace — submit a ticket or approve a request below.
          </div>
        </div>
        <span className="tag tag--ok"><ShieldCheck size={12} aria-hidden="true" /> Entra ID / External ID Auth</span>
      </div>

      {/* Service Health + Published Known Errors */}
      <div className="grid-2">
        <section className="surface">
          <div className="surface__head">
            <h3 className="surface__title">Live Service Health</h3>
            <span className="mono muted" style={{ fontSize: 11 }}>wp_service</span>
          </div>
          <div className="row-list">
            {services.map((s) => (
              <div key={s.id} className="row-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <strong style={{ color: 'var(--color-ink)' }}>{s.name}</strong>
                  <div className="mono muted" style={{ fontSize: 11 }}>30d availability: {s.availabilityPct}%</div>
                </div>
                <span className={`tag ${s.health === 'Operational' ? 'tag--ok' : 'tag--warn'}`}>
                  {s.health}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="surface">
          <div className="surface__head">
            <h3 className="surface__title">Active Known Issues</h3>
            <span className="mono muted" style={{ fontSize: 11 }}>wp_problem</span>
          </div>
          {portalKnownErrors.length === 0 ? (
            <p className="muted">No known errors currently published to the portal.</p>
          ) : (
            <div className="row-list">
              {portalKnownErrors.map((ke) => (
                <div key={ke.id} className="row-item">
                  <span className="mono" style={{ color: 'var(--color-warn)', fontSize: 11 }}>{ke.number}</span>
                  <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 2 }}>{ke.title}</div>
                  <div className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 4 }}>
                    <strong style={{ color: 'var(--color-ink)' }}>Workaround:</strong> {ke.workaround}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Submit Ticket + External Approvals / Knowledge Base */}
      <div className="grid-2">
        <section className="surface">
          <div className="surface__head">
            <h3 className="surface__title">Submit Incident or Service Request</h3>
            <span className="muted" style={{ fontSize: 12 }}>Type &ldquo;VPN&rdquo; to test live deflection</span>
          </div>

          <form
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}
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
            <div className="toolbar__group">
              <button
                type="button"
                className={`btn btn--sm ${ticketType === 'Incident' ? 'btn--primary' : ''}`}
                onClick={() => setTicketType('Incident')}
              >
                Report Incident
              </button>
              <button
                type="button"
                className={`btn btn--sm ${ticketType === 'Service Request' ? 'btn--primary' : ''}`}
                onClick={() => setTicketType('Service Request')}
              >
                Service Catalogue
              </button>
            </div>

            {ticketType === 'Service Request' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <div className="field">
                  <label htmlFor="portal-offering" className="field__label">Request Offering</label>
                  <select
                    id="portal-offering"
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
                  <span className="field__help">{activeOffering.summary}</span>
                </div>

                {activeOffering.questions.map((q) => {
                  if (q.showWhen && answers[q.showWhen.field] !== q.showWhen.equals) {
                    return null;
                  }
                  const fid = `q-${q.id}`;
                  return (
                    <div key={q.id} className="field">
                      <label htmlFor={fid} className="field__label">
                        {q.label}{' '}
                        {q.showWhen && <span className="tag tag--accent" style={{ marginLeft: 4 }}>Conditional</span>}
                      </label>
                      {q.type === 'select' ? (
                        <select
                          id={fid}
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
                          id={fid}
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
              <label htmlFor="portal-service" className="field__label">Service</label>
              <select id="portal-service" className="select" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="portal-title" className="field__label">Summary</label>
              <input
                id="portal-title"
                className="input"
                required
                aria-required="true"
                aria-invalid={titleInvalid}
                aria-describedby="portal-title-msg"
                placeholder="VPN timeout on Sydney gateway"
                value={title}
                onBlur={() => setTitleTouched(true)}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setDeflectedNote(null);
                }}
              />
              {titleInvalid ? (
                <span id="portal-title-msg" className="field__error">
                  Summary needs at least 4 characters so the desk can route your ticket.
                </span>
              ) : (
                <span id="portal-title-msg" className="field__help">
                  Knowledge articles match automatically as you type.
                </span>
              )}
            </div>

            {deflectionMatches.length > 0 && (
              <div className="callout">
                <div className="mono" style={{ fontSize: 11, color: 'var(--color-accent)', fontWeight: 600, marginBottom: 6 }}>
                  LIVE KNOWLEDGE DEFLECTION
                </div>
                <div className="row-list">
                  {deflectionMatches.map((m) => (
                    <div key={m.id} className="row-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--color-ink)', fontSize: 'var(--text-sm)' }}>{m.title}</div>
                        <div className="muted" style={{ fontSize: 12 }}>{m.summary}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => {
                          onDeflectWithKb(m.id);
                          setTitle('');
                          setTitleTouched(false);
                          setDeflectedNote(`Deflected via ${m.number} — counter incremented in Dataverse.`);
                        }}
                      >
                        Solved It
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {deflectedNote && (
              <div className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-ok)' }} aria-live="polite">
                {deflectedNote}
              </div>
            )}

            <div className="field">
              <label htmlFor="portal-details" className="field__label">Details</label>
              <textarea
                id="portal-details"
                className="textarea"
                rows={3}
                placeholder="Error codes, affected device tag, or required date"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <button type="submit" className="btn btn--primary">
                <TicketIcon size={14} aria-hidden="true" /> Submit to Dataverse
              </button>
            </div>
          </form>
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <section className="surface">
            <div className="surface__head">
              <h3 className="surface__title">External Contact Approvals</h3>
              <span className="muted" style={{ fontSize: 12 }}>No internal Power Apps licence needed</span>
            </div>
            <div className="row-list">
              {externalApprovals.map((ap) => (
                <div key={ap.id} className="row-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ color: 'var(--color-ink)' }}>{ap.title}</strong>
                    <span className={`tag ${ap.decision === 'Approved' ? 'tag--ok' : ap.decision === 'Rejected' ? 'tag--danger' : 'tag--warn'}`}>
                      {ap.decision}
                    </span>
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginBlock: '4px 8px' }}>
                    {ap.approver} · Due {ap.dueAt}
                  </div>
                  {ap.decision === 'Pending' && (
                    <div className="toolbar__group">
                      <button type="button" className="btn btn--primary btn--sm" onClick={() => onDecideApproval(ap.id, 'Approved')}>
                        <CheckCircle2 size={13} aria-hidden="true" /> Approve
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

          <section className="surface">
            <div className="surface__head">
              <h3 className="surface__title">Knowledge Base</h3>
              <span className="mono muted" style={{ fontSize: 11 }}>{portalKb.length} published</span>
            </div>
            <div className="field" style={{ marginBottom: 'var(--space-xs)' }}>
              <label htmlFor="portal-kb-search" className="sr-only">Filter knowledge articles</label>
              <input
                id="portal-kb-search"
                className="input"
                type="search"
                placeholder="Filter articles by keyword…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="row-list">
              {portalKb
                .filter(
                  (a) =>
                    !search ||
                    a.title.toLowerCase().includes(search.toLowerCase()) ||
                    a.summary.toLowerCase().includes(search.toLowerCase())
                )
                .map((a) => (
                  <div key={a.id} className="row-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent)' }}>
                        {a.number} · {a.category}
                      </span>
                      <button type="button" className="btn btn--sm" onClick={() => onVoteHelpful(a.id)} aria-label={`Mark ${a.number} helpful`}>
                        <ThumbsUp size={12} aria-hidden="true" /> <span className="num">{a.helpfulVotes}</span>
                      </button>
                    </div>
                    <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 3 }}>{a.title}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{a.summary}</div>
                    <div className="mono muted" style={{ fontSize: 11, marginTop: 4 }}>
                      {a.deflections} tickets deflected
                    </div>
                  </div>
                ))}
            </div>
          </section>
        </div>
      </div>

      {/* Contact-Scoped My Tickets */}
      <section className="surface">
        <div className="surface__head">
          <h3 className="surface__title">My Tickets &amp; Requests</h3>
          <span className="mono muted" style={{ fontSize: 11 }}>Contact-scoped Table Permission</span>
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
                  <td style={{ color: 'var(--color-ink)' }}>{t.title}</td>
                  <td>{t.type}</td>
                  <td><span className="tag">{t.stage}</span></td>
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
