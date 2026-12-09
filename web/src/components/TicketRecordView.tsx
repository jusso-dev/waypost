import React, { useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock,
  MessageSquare,
  Pause,
  Play,
  Server,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ConfigurationItem,
  CustomerAgreement,
  EventAlert,
  KnowledgeArticle,
  ServiceItem,
  Ticket,
} from '../data/demoData';

interface Props {
  ticket: Ticket;
  services: ServiceItem[];
  cis: ConfigurationItem[];
  kb: KnowledgeArticle[];
  agreements: CustomerAgreement[];
  events: EventAlert[];
  onUpdateTicket: (id: string, patch: Partial<Ticket>) => void;
  onAddReply: (ticketId: string, text: string, channel: string) => void;
  onToggleWorkItem: (ticketId: string, workItemId: string) => void;
  onResolveTicket: (ticketId: string) => void;
  onGenerateKcsDraft: (ticket: Ticket) => void;
  onLogBillableTime: (businessUnit: string, minutes: number) => void;
}

const BPF_STAGES: { id: Ticket['stage']; label: string }[] = [
  { id: 'New', label: '1. Capture & Triage' },
  { id: 'Triaged', label: '2. Investigate & Swarm' },
  { id: 'In Progress', label: '3. Fulfil & Remediate' },
  { id: 'Resolved', label: '4. Resolve & KCS' },
];

type AssistTab = 'brief' | 'stopwatch' | 'assist' | 'cmdb' | 'entitlement' | 'events';
type RelatedTab = 'activity' | 'workitems' | 'answers' | 'alerts';

function computePriority(impact: Ticket['impact'], urgency: Ticket['urgency']): Ticket['priority'] {
  if ((impact === 'Enterprise-Wide' || impact === 'Department / Site') && urgency === 'Critical') return 'P1';
  if (urgency === 'Critical' || urgency === 'High') return 'P2';
  if (urgency === 'Normal') return 'P3';
  return 'P4';
}

export const TicketRecordView: React.FC<Props> = ({
  ticket,
  services,
  cis,
  kb,
  agreements,
  events,
  onUpdateTicket,
  onAddReply,
  onToggleWorkItem,
  onResolveTicket,
  onGenerateKcsDraft,
  onLogBillableTime,
}) => {
  const [assistTab, setAssistTab] = useState<AssistTab>('brief');
  const [relatedTab, setRelatedTab] = useState<RelatedTab>('activity');
  const [replyText, setReplyText] = useState('');
  const [replyChannel, setReplyChannel] = useState('Work Note (Internal)');
  const [kbSearch, setKbSearch] = useState('');
  const [swRunning, setSwRunning] = useState(false);
  const [swSeconds, setSwSeconds] = useState(145);
  const [loggedMsg, setLoggedMsg] = useState<string | null>(null);
  const [drafted, setDrafted] = useState(false);

  useEffect(() => {
    if (!swRunning) return;
    const h = window.setInterval(() => setSwSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(h);
  }, [swRunning]);

  const currentStageIdx = Math.max(
    0,
    BPF_STAGES.findIndex((s) => s.id === (ticket.stage === 'Awaiting Approval' ? 'In Progress' : ticket.stage))
  );

  const ticketService = services.find((s) => s.id === ticket.serviceId);
  const ticketCi = cis.find((c) => c.id === ticket.primaryCiId);
  const ticketAgreement = agreements.find((a) => a.businessUnit === ticket.businessUnit);
  const relatedAlerts = events.filter((e) => e.ciId === ticket.primaryCiId || e.ticketNumber === ticket.number);

  const matchingKb = kb.filter(
    (k) =>
      !kbSearch ||
      k.title.toLowerCase().includes(kbSearch.toLowerCase()) ||
      k.summary.toLowerCase().includes(kbSearch.toLowerCase())
  );

  return (
    <div className="record-shell">
      {/* Sticky Record Action Header */}
      <div className="record-header">
        <div className="record-header__meta">
          <span className="mono" style={{ fontWeight: 700, fontSize: 15, color: 'var(--color-ink)' }}>
            {ticket.number}
          </span>
          <span className={`pill ${ticket.priority === 'P1' ? 'pill--p1' : ticket.priority === 'P2' ? 'pill--p2' : 'pill--p3'}`}>
            <span className="pill__dot" /> {ticket.priority}
          </span>
          <span className="pill">{ticket.type}</span>
          <span className="pill">{ticket.stage}</span>
          <span
            className={`pill ${
              ticket.slaStatus === 'Nearing Breach'
                ? 'pill--warn'
                : ticket.slaStatus === 'Breached'
                ? 'pill--danger'
                : 'pill--ok'
            }`}
          >
            <Clock size={11} aria-hidden="true" />
            {ticket.stage === 'Resolved' ? 'SLA Met' : `${ticket.slaRemainingMins}m remaining`}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {ticket.assignedTo !== 'Alex Chen' && (
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => onUpdateTicket(ticket.id, { assignedTo: 'Alex Chen', stage: 'In Progress' })}
            >
              Assign to Me
            </button>
          )}
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => {
              onGenerateKcsDraft(ticket);
              setDrafted(true);
            }}
          >
            <Sparkles size={13} aria-hidden="true" /> {drafted ? 'KCS Draft Created ✓' : 'Draft KCS Article'}
          </button>
          {ticket.stage !== 'Resolved' && (
            <button type="button" className="btn btn--primary btn--sm" onClick={() => onResolveTicket(ticket.id)}>
              <CheckCircle2 size={13} aria-hidden="true" /> Resolve Ticket
            </button>
          )}
        </div>
      </div>

      {/* Dynamics 365 Business Process Flow Chevron Bar */}
      <div className="bpf-bar" role="list" aria-label="Business Process Flow stages">
        {BPF_STAGES.map((st, idx) => {
          const isDone = idx < currentStageIdx;
          const isActive = idx === currentStageIdx;
          return (
            <button
              key={st.id}
              type="button"
              className={`bpf-stage ${isActive ? 'is-active' : isDone ? 'is-done' : ''}`}
              onClick={() =>
                st.id === 'Resolved'
                  ? onResolveTicket(ticket.id)
                  : onUpdateTicket(ticket.id, { stage: st.id })
              }
            >
              {isDone && <CheckCircle2 size={13} aria-hidden="true" />}
              <span>{st.label}</span>
            </button>
          );
        })}
      </div>

      {/* Split Record Body: Editable 2-Col Dataverse Form + Docked Right Agent Assist Panel + Icon Rail */}
      <div className="record-body">
        <div className="record-form-col">
          {/* Structured 2-Column Enterprise Form Grid */}
          <div className="form-grid">
            <div className="field form-grid__full">
              <label htmlFor="rec-title" className="field__label">Short Description (wp_title)</label>
              <input
                id="rec-title"
                className="input"
                value={ticket.title}
                onChange={(e) => onUpdateTicket(ticket.id, { title: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="rec-caller" className="field__label">Caller Contact</label>
              <input id="rec-caller" className="input" value={`${ticket.caller} (${ticket.callerEmail})`} readOnly />
            </div>

            <div className="field">
              <label htmlFor="rec-bu" className="field__label">Customer Business Unit</label>
              <input id="rec-bu" className="input" value={ticket.businessUnit} readOnly />
            </div>

            <div className="field">
              <label htmlFor="rec-service" className="field__label">Impacted Service (wp_serviceid)</label>
              <select
                id="rec-service"
                className="select"
                value={ticket.serviceId}
                onChange={(e) => onUpdateTicket(ticket.id, { serviceId: e.target.value })}
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="rec-ci" className="field__label">Configuration Item (wp_primaryciid)</label>
              <select
                id="rec-ci"
                className="select"
                value={ticket.primaryCiId}
                onChange={(e) => onUpdateTicket(ticket.id, { primaryCiId: e.target.value })}
              >
                {cis.map((c) => (
                  <option key={c.id} value={c.id}>{c.tag} — {c.name}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="rec-impact" className="field__label">Impact (auto-calculates Priority)</label>
              <select
                id="rec-impact"
                className="select"
                value={ticket.impact}
                onChange={(e) => {
                  const impact = e.target.value as Ticket['impact'];
                  onUpdateTicket(ticket.id, { impact, priority: computePriority(impact, ticket.urgency) });
                }}
              >
                <option value="Enterprise-Wide">1 — Enterprise-Wide</option>
                <option value="Department / Site">2 — Department / Site</option>
                <option value="Team / Group">3 — Team / Group</option>
                <option value="Single User">4 — Single User</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="rec-urgency" className="field__label">Urgency</label>
              <select
                id="rec-urgency"
                className="select"
                value={ticket.urgency}
                onChange={(e) => {
                  const urgency = e.target.value as Ticket['urgency'];
                  onUpdateTicket(ticket.id, { urgency, priority: computePriority(ticket.impact, urgency) });
                }}
              >
                <option value="Critical">1 — Critical</option>
                <option value="High">2 — High</option>
                <option value="Normal">3 — Normal</option>
                <option value="Low">4 — Low</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="rec-cat" className="field__label">Category / Subcategory</label>
              <input id="rec-cat" className="input" value={`${ticket.category} · ${ticket.subcategory}`} readOnly />
            </div>

            <div className="field">
              <label htmlFor="rec-owner" className="field__label">Assigned Agent</label>
              <select
                id="rec-owner"
                className="select"
                value={ticket.assignedTo}
                onChange={(e) => onUpdateTicket(ticket.id, { assignedTo: e.target.value })}
              >
                <option value="Alex Chen">Alex Chen (L2 Operations)</option>
                <option value="Priya Nair">Priya Nair (Service Desk)</option>
                <option value="Marcus Reid">Marcus Reid (Network &amp; Cloud)</option>
                <option value="Unassigned">Unassigned</option>
              </select>
            </div>

            <div className="field form-grid__full">
              <label htmlFor="rec-desc" className="field__label">Description</label>
              <textarea
                id="rec-desc"
                className="textarea"
                rows={3}
                value={ticket.description}
                onChange={(e) => onUpdateTicket(ticket.id, { description: e.target.value })}
              />
            </div>

            <div className="field form-grid__full">
              <label htmlFor="rec-res" className="field__label">Resolution Notes (feeds KCS draft on close)</label>
              <textarea
                id="rec-res"
                className="textarea"
                rows={2}
                placeholder="Document root fix or verified workaround…"
                value={ticket.resolutionNotes}
                onChange={(e) => onUpdateTicket(ticket.id, { resolutionNotes: e.target.value })}
              />
            </div>
          </div>

          {/* Related Lists & Activity Stream */}
          <div>
            <div className="sub-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={relatedTab === 'activity'}
                className={`sub-tab ${relatedTab === 'activity' ? 'is-active' : ''}`}
                onClick={() => setRelatedTab('activity')}
              >
                Activity Stream ({ticket.conversation.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={relatedTab === 'workitems'}
                className={`sub-tab ${relatedTab === 'workitems' ? 'is-active' : ''}`}
                onClick={() => setRelatedTab('workitems')}
              >
                Fulfilment Work Items ({ticket.workItems.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={relatedTab === 'answers'}
                className={`sub-tab ${relatedTab === 'answers' ? 'is-active' : ''}`}
                onClick={() => setRelatedTab('answers')}
              >
                Conditional Answers ({Object.keys(ticket.answers).length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={relatedTab === 'alerts'}
                className={`sub-tab ${relatedTab === 'alerts' ? 'is-active' : ''}`}
                onClick={() => setRelatedTab('alerts')}
              >
                Correlated Alerts ({relatedAlerts.length})
              </button>
            </div>

            <div style={{ paddingTop: 12 }}>
              {relatedTab === 'activity' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <form
                    style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!replyText.trim()) return;
                      onAddReply(ticket.id, replyText.trim(), replyChannel);
                      setReplyText('');
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <select
                        className="select"
                        style={{ width: 'auto' }}
                        value={replyChannel}
                        onChange={(e) => setReplyChannel(e.target.value)}
                        aria-label="Note channel"
                      >
                        <option value="Work Note (Internal)">Work Note (Internal)</option>
                        <option value="Customer Reply (Portal & Email)">Customer Reply (Portal &amp; Email)</option>
                        <option value="Microsoft Teams Swarm">Microsoft Teams Swarm</option>
                      </select>
                      <input
                        className="input"
                        style={{ flex: 1, minWidth: 200 }}
                        placeholder="Add work note or customer update…"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                      />
                      <button type="submit" className="btn btn--primary">
                        <MessageSquare size={14} aria-hidden="true" /> Post
                      </button>
                    </div>
                  </form>

                  <div className="list-rows">
                    {ticket.conversation.map((m, idx) => (
                      <div key={idx} className="list-row">
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                          <strong style={{ color: 'var(--color-ink)' }}>{m.author}</strong>
                          <span className="mono muted">{m.channel} · {m.at}</span>
                        </div>
                        <p style={{ marginTop: 4, fontSize: 13 }}>{m.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {relatedTab === 'workitems' && (
                <div className="list-rows">
                  {ticket.workItems.length === 0 ? (
                    <p className="muted">No child fulfilment tasks attached.</p>
                  ) : (
                    ticket.workItems.map((wi) => (
                      <label
                        key={wi.id}
                        className="list-row"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, cursor: 'pointer' }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="checkbox"
                            style={{ accentColor: 'var(--color-accent)' }}
                            checked={wi.done}
                            onChange={() => onToggleWorkItem(ticket.id, wi.id)}
                          />
                          <span style={{ textDecoration: wi.done ? 'line-through' : 'none', opacity: wi.done ? 0.6 : 1, color: 'var(--color-ink)' }}>
                            {wi.title}
                          </span>
                        </span>
                        <span className="pill">{wi.department}</span>
                      </label>
                    ))
                  )}
                </div>
              )}

              {relatedTab === 'answers' && (
                <div className="list-rows">
                  {Object.entries(ticket.answers).map(([k, v]) => (
                    <div key={k} className="list-row" style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="mono muted" style={{ fontSize: 12 }}>{k}</span>
                      <strong style={{ color: 'var(--color-ink)' }}>{v}</strong>
                    </div>
                  ))}
                </div>
              )}

              {relatedTab === 'alerts' && (
                <div className="list-rows">
                  {relatedAlerts.length === 0 ? (
                    <p className="muted">No monitoring alerts correlated to this ticket.</p>
                  ) : (
                    relatedAlerts.map((ev) => (
                      <div key={ev.id} className="list-row">
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span className={`pill ${ev.severity === 'Critical' ? 'pill--danger' : 'pill--warn'}`}>{ev.severity}</span>
                          <span className="mono muted" style={{ fontSize: 11 }}>{ev.source} · {ev.at}</span>
                        </div>
                        <div style={{ marginTop: 4, color: 'var(--color-ink)' }}>{ev.summary}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Docked Right Agent Assist / PCF Side Panel */}
        <aside className="assist-panel" aria-label="Agent Assist side panel">
          <div className="assist-panel__head">
            <strong style={{ fontSize: 13, color: 'var(--color-ink)' }}>
              {assistTab === 'brief' && 'Ticket Brief & Sentiment'}
              {assistTab === 'stopwatch' && 'Time Capture & Billing'}
              {assistTab === 'assist' && 'Agent Assist (KCS Search)'}
              {assistTab === 'cmdb' && 'Impacted Service & CI'}
              {assistTab === 'entitlement' && 'Caller & Entitlement'}
              {assistTab === 'events' && 'Correlated Events'}
            </strong>
            <span className="mono muted" style={{ fontSize: 10.5 }}>PCF Pane</span>
          </div>

          <div className="assist-panel__body">
            {assistTab === 'brief' && (
              <>
                <span className={`pill ${ticket.sentiment.includes('Negative') ? 'pill--danger' : ticket.sentiment === 'Positive' ? 'pill--ok' : 'pill--info'}`}>
                  Sentiment: {ticket.sentiment}
                </span>
                <p style={{ fontSize: 13, color: 'var(--color-ink)' }}>{ticket.aiSummary}</p>
                <div className="callout">
                  <div className="mono" style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--color-accent)' }}>
                    SUGGESTED NEXT STEP
                  </div>
                  <div style={{ fontSize: 12.5, marginTop: 4, color: 'var(--color-ink)' }}>
                    Link this record to Known Error <span className="mono">PRB-00018</span> or post the AU-Secondary workaround from KCS.
                  </div>
                </div>
              </>
            )}

            {assistTab === 'stopwatch' && (
              <>
                <p className="muted" style={{ fontSize: 12.5 }}>
                  Captures billable time into <span className="mono">wp_timeentry</span> and deducts approved hours from customer agreements.
                </p>
                <div className="mono" style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-ink)' }}>
                  {String(Math.floor(swSeconds / 60)).padStart(2, '0')}:
                  {String(swSeconds % 60).padStart(2, '0')}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="btn btn--sm" onClick={() => setSwRunning((r) => !r)}>
                    {swRunning ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
                    {swRunning ? 'Pause' : 'Start'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => {
                      const mins = Math.max(15, Math.ceil(swSeconds / 60) * 5);
                      onLogBillableTime(ticket.businessUnit, mins);
                      setSwRunning(false);
                      setSwSeconds(0);
                      setLoggedMsg(`Logged ${mins}m (${(mins / 60).toFixed(2)}h) against ${ticket.businessUnit}.`);
                    }}
                  >
                    Log &amp; Deduct
                  </button>
                </div>
                {loggedMsg && <div className="mono" style={{ fontSize: 11.5, color: 'var(--color-ok)' }}>{loggedMsg}</div>}
              </>
            )}

            {assistTab === 'assist' && (
              <>
                <input
                  className="input"
                  type="search"
                  placeholder="Search Knowledge & Known Errors…"
                  value={kbSearch}
                  onChange={(e) => setKbSearch(e.target.value)}
                />
                <div className="list-rows">
                  {matchingKb.map((k) => (
                    <div key={k.id} className="list-row">
                      <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent)' }}>{k.number}</span>
                      <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-ink)', marginTop: 2 }}>{k.title}</div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{k.summary}</div>
                      <button
                        type="button"
                        className="btn btn--sm"
                        style={{ marginTop: 6 }}
                        onClick={() => onAddReply(ticket.id, `Shared ${k.number}: ${k.title} — ${k.summary}`, 'Customer Reply (Portal & Email)')}
                      >
                        Insert into Reply
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {assistTab === 'cmdb' && (
              <div className="list-rows">
                {ticketService && (
                  <div className="list-row">
                    <div className="mono muted" style={{ fontSize: 10.5 }}>SERVICE</div>
                    <strong style={{ color: 'var(--color-ink)' }}>{ticketService.name}</strong>
                    <div style={{ marginTop: 4 }}>
                      <span className={`pill ${ticketService.health === 'Operational' ? 'pill--ok' : 'pill--warn'}`}>
                        {ticketService.health}
                      </span>
                    </div>
                  </div>
                )}
                {ticketCi && (
                  <div className="list-row">
                    <div className="mono muted" style={{ fontSize: 10.5 }}>CONFIGURATION ITEM</div>
                    <strong style={{ color: 'var(--color-ink)' }}>{ticketCi.name}</strong>
                    <div className="mono muted" style={{ fontSize: 11.5 }}>{ticketCi.tag} · {ticketCi.discoverySource}</div>
                  </div>
                )}
              </div>
            )}

            {assistTab === 'entitlement' && ticketAgreement && (
              <div className="list-rows">
                <div className="list-row">
                  <strong style={{ color: 'var(--color-ink)' }}>{ticketAgreement.customer}</strong>
                  <div className="muted" style={{ fontSize: 12 }}>{ticketAgreement.slaTier}</div>
                </div>
                <div className="list-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
                    <span>Entitlement Burn</span>
                    <span className="mono">{ticketAgreement.consumedHours.toFixed(1)} / {ticketAgreement.entitledHours} h</span>
                  </div>
                  <div className="meter">
                    <div
                      className="meter__fill"
                      style={{ width: `${Math.min(100, (ticketAgreement.consumedHours / ticketAgreement.entitledHours) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {assistTab === 'events' && (
              <div className="list-rows">
                {relatedAlerts.length === 0 ? (
                  <p className="muted" style={{ fontSize: 12.5 }}>No alerts correlated.</p>
                ) : (
                  relatedAlerts.map((ev) => (
                    <div key={ev.id} className="list-row">
                      <span className={`pill ${ev.severity === 'Critical' ? 'pill--danger' : 'pill--warn'}`}>{ev.severity}</span>
                      <div style={{ fontSize: 12.5, color: 'var(--color-ink)', marginTop: 4 }}>{ev.summary}</div>
                      <div className="mono muted" style={{ fontSize: 11 }}>{ev.source} · {ev.at}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Far-Right Compact Vertical Icon Rail */}
        <div className="assist-rail" role="tablist" aria-label="Productivity side rail">
          <button type="button" title="Ticket Brief" className={`assist-rail__btn ${assistTab === 'brief' ? 'is-active' : ''}`} onClick={() => setAssistTab('brief')}>
            <Sparkles size={16} aria-hidden="true" />
          </button>
          <button type="button" title="Stopwatch & Time Capture" className={`assist-rail__btn ${assistTab === 'stopwatch' ? 'is-active' : ''}`} onClick={() => setAssistTab('stopwatch')}>
            <Clock size={16} aria-hidden="true" />
          </button>
          <button type="button" title="Agent Assist (KCS)" className={`assist-rail__btn ${assistTab === 'assist' ? 'is-active' : ''}`} onClick={() => setAssistTab('assist')}>
            <BookOpen size={16} aria-hidden="true" />
          </button>
          <button type="button" title="Impacted Service & CI" className={`assist-rail__btn ${assistTab === 'cmdb' ? 'is-active' : ''}`} onClick={() => setAssistTab('cmdb')}>
            <Server size={16} aria-hidden="true" />
          </button>
          <button type="button" title="Caller & Entitlement" className={`assist-rail__btn ${assistTab === 'entitlement' ? 'is-active' : ''}`} onClick={() => setAssistTab('entitlement')}>
            <Users size={16} aria-hidden="true" />
          </button>
          <button type="button" title="Correlated Events" className={`assist-rail__btn ${assistTab === 'events' ? 'is-active' : ''}`} onClick={() => setAssistTab('events')}>
            <Activity size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
