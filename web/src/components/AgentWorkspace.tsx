import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  GitBranch,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Search,
  Server,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ApprovalStep,
  ChangeRequest,
  ConfigurationItem,
  CustomerAgreement,
  EventAlert,
  KnowledgeArticle,
  ProblemRecord,
  ServiceItem,
  Ticket,
} from '../data/demoData';

interface Props {
  tickets: Ticket[];
  selectedTicketId: string;
  onSelectTicketId: (id: string) => void;
  services: ServiceItem[];
  cis: ConfigurationItem[];
  problems: ProblemRecord[];
  changes: ChangeRequest[];
  approvals: ApprovalStep[];
  kb: KnowledgeArticle[];
  agreements: CustomerAgreement[];
  events: EventAlert[];
  onAddReply: (ticketId: string, text: string, channel: string) => void;
  onResolveTicket: (ticketId: string) => void;
  onGenerateKcsDraft: (ticket: Ticket) => void;
  onLogBillableTime: (businessUnit: string, minutes: number, ticketNumber: string) => void;
  onSimulateEvent: () => void;
  onAdvanceChange: (changeId: string) => void;
  onToggleWorkPlanStep: (changeId: string, stepIdx: number) => void;
  onToggleProblemPortal: (problemId: string) => void;
  onDecideApproval: (approvalId: string, decision: 'Approved' | 'Rejected') => void;
}

type SubView = 'tickets' | 'changes' | 'problems' | 'cmdb' | 'approvals';
type PaneId = 'brief' | 'stopwatch' | 'conversation' | 'contacts' | 'guidance' | 'answers' | 'services' | 'events';

export const AgentWorkspace: React.FC<Props> = ({
  tickets,
  selectedTicketId,
  onSelectTicketId,
  services,
  cis,
  problems,
  changes,
  approvals,
  kb,
  agreements,
  events,
  onAddReply,
  onResolveTicket,
  onGenerateKcsDraft,
  onLogBillableTime,
  onSimulateEvent,
  onAdvanceChange,
  onToggleWorkPlanStep,
  onToggleProblemPortal,
  onDecideApproval,
}) => {
  const [subView, setSubView] = useState<SubView>('tickets');
  const [activePane, setActivePane] = useState<PaneId>('brief');
  const [buFilter, setBuFilter] = useState<string>('ALL');
  const [replyDraft, setReplyDraft] = useState('');
  const [kbQuery, setKbQuery] = useState('');
  const [selectedCiId, setSelectedCiId] = useState<string>(cis[0]?.id ?? '');
  const [swRunning, setSwRunning] = useState(false);
  const [swSeconds, setSwSeconds] = useState(145);
  const [timeLoggedHint, setTimeLoggedHint] = useState<string | null>(null);
  const [kcsDraftedFor, setKcsDraftedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!swRunning) return;
    const h = window.setInterval(() => setSwSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(h);
  }, [swRunning]);

  const filteredTickets =
    buFilter === 'ALL' ? tickets : tickets.filter((t) => t.businessUnit === buFilter);
  const selectedTicket =
    filteredTickets.find((t) => t.id === selectedTicketId) || filteredTickets[0];

  const ticketService = services.find((s) => s.id === selectedTicket?.serviceId);
  const ticketCi = cis.find((c) => c.id === selectedTicket?.primaryCiId);
  const ticketAgreement = agreements.find((a) => a.businessUnit === selectedTicket?.businessUnit);
  const ticketEvents = events.filter(
    (e) => e.ciId === selectedTicket?.primaryCiId || e.ticketNumber === selectedTicket?.number
  );

  const selectedCi = cis.find((c) => c.id === selectedCiId) || cis[0];
  const downstreamCis = cis.filter((c) => c.dependsOn.includes(selectedCi?.id ?? ''));

  const matchingKb = kb.filter(
    (a) =>
      !kbQuery ||
      a.title.toLowerCase().includes(kbQuery.toLowerCase()) ||
      a.summary.toLowerCase().includes(kbQuery.toLowerCase())
  );

  const priorityTag = (p: Ticket['priority']) =>
    `tag ${p === 'P1' ? 'tag--danger' : p === 'P2' ? 'tag--warn' : p === 'P3' ? 'tag--accent' : ''}`;

  const pendingApprovalsCount = approvals.filter((a) => a.decision === 'Pending').length;

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar__group" role="tablist" aria-label="Agent workspace views">
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'tickets'}
            className={`btn btn--sm ${subView === 'tickets' ? 'btn--primary' : ''}`}
            onClick={() => setSubView('tickets')}
          >
            <Activity size={13} aria-hidden="true" /> Tickets ({tickets.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'changes'}
            className={`btn btn--sm ${subView === 'changes' ? 'btn--primary' : ''}`}
            onClick={() => setSubView('changes')}
          >
            <GitBranch size={13} aria-hidden="true" /> Changes ({changes.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'problems'}
            className={`btn btn--sm ${subView === 'problems' ? 'btn--primary' : ''}`}
            onClick={() => setSubView('problems')}
          >
            <AlertTriangle size={13} aria-hidden="true" /> Problems ({problems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'cmdb'}
            className={`btn btn--sm ${subView === 'cmdb' ? 'btn--primary' : ''}`}
            onClick={() => setSubView('cmdb')}
          >
            <Server size={13} aria-hidden="true" /> CMDB ({cis.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'approvals'}
            className={`btn btn--sm ${subView === 'approvals' ? 'btn--primary' : ''}`}
            onClick={() => setSubView('approvals')}
          >
            <CheckCircle2 size={13} aria-hidden="true" /> Approvals ({pendingApprovalsCount})
          </button>
        </div>

        <div className="toolbar__group">
          <label htmlFor="bu-filter" className="sr-only">Filter by Business Unit</label>
          <select
            id="bu-filter"
            className="select"
            style={{ width: 'auto', minHeight: 34, paddingBlock: 4 }}
            value={buFilter}
            onChange={(e) => setBuFilter(e.target.value)}
          >
            <option value="ALL">All Business Units</option>
            <option value="Northside Health (BU-01)">Northside Health (BU-01)</option>
            <option value="Harbour Logistics (BU-02)">Harbour Logistics (BU-02)</option>
          </select>
          <button type="button" className="btn btn--sm" onClick={onSimulateEvent}>
            <Plus size={13} aria-hidden="true" /> Simulate Alert
          </button>
        </div>
      </div>

      {subView === 'tickets' && (
        <div className="split-pane">
          <section className="surface" aria-label="Active tickets queue">
            <div className="surface__head">
              <div>
                <h3 className="surface__title">Active Tickets Queue</h3>
                <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                  Dataverse <span className="mono">wp_ticket</span> · Sample sandbox dataset
                </span>
              </div>
              <span className="tag mono">{filteredTickets.length} rows</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Summary</th>
                    <th>Priority</th>
                    <th>Stage</th>
                    <th>SLA</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map((t) => (
                    <tr
                      key={t.id}
                      className={`is-clickable ${selectedTicket?.id === t.id ? 'is-selected' : ''}`}
                      onClick={() => onSelectTicketId(t.id)}
                    >
                      <td className="mono">
                        <strong>{t.number}</strong>
                        <div className="muted" style={{ fontSize: 11 }}>{t.channel}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500, color: 'var(--color-ink)' }}>{t.title}</div>
                        <div className="muted" style={{ fontSize: 12 }}>
                          {t.businessUnit} · {t.caller}
                        </div>
                      </td>
                      <td><span className={priorityTag(t.priority)}>{t.priority}</span></td>
                      <td><span className="tag">{t.stage}</span></td>
                      <td>
                        <span
                          className={`tag ${
                            t.slaStatus === 'Nearing Breach'
                              ? 'tag--warn'
                              : t.slaStatus === 'Breached'
                              ? 'tag--danger'
                              : 'tag--ok'
                          }`}
                        >
                          <Clock size={11} aria-hidden="true" />
                          {t.stage === 'Resolved' ? 'Met' : `${t.slaRemainingMins}m`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {selectedTicket && (
            <aside className="surface" aria-label="Ticket productivity side pane">
              <div className="surface__head">
                <div style={{ minWidth: 0 }}>
                  <div className="mono muted" style={{ fontSize: 11 }}>
                    {selectedTicket.number} · {selectedTicket.type} · PCF Side Pane
                  </div>
                  <h3 className="surface__title" style={{ marginTop: 2 }}>{selectedTicket.title}</h3>
                </div>
                {selectedTicket.stage !== 'Resolved' && (
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => onResolveTicket(selectedTicket.id)}
                  >
                    <CheckCircle2 size={13} aria-hidden="true" /> Resolve
                  </button>
                )}
              </div>

              <div className="pane-bar" role="tablist" aria-label="Productivity side panes">
                {(
                  [
                    ['brief', 'Brief'],
                    ['stopwatch', 'Stopwatch'],
                    ['conversation', 'Thread'],
                    ['contacts', 'Entitlement'],
                    ['guidance', 'Research'],
                    ['answers', 'Answers'],
                    ['services', 'Services'],
                    ['events', 'Events'],
                  ] as [PaneId, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activePane === id}
                    className={`pane-btn ${activePane === id ? 'is-active' : ''}`}
                    onClick={() => setActivePane(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activePane === 'brief' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className={priorityTag(selectedTicket.priority)}>{selectedTicket.priority}</span>
                    <span
                      className={`tag ${
                        selectedTicket.sentiment.includes('Negative')
                          ? 'tag--danger'
                          : selectedTicket.sentiment === 'Positive'
                          ? 'tag--ok'
                          : ''
                      }`}
                    >
                      Sentiment: {selectedTicket.sentiment}
                    </span>
                  </div>
                  <p style={{ color: 'var(--color-ink)' }}>{selectedTicket.aiSummary}</p>
                  <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>{selectedTicket.description}</p>
                  <div style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => {
                        onGenerateKcsDraft(selectedTicket);
                        setKcsDraftedFor(selectedTicket.number);
                      }}
                    >
                      <Sparkles size={13} aria-hidden="true" />
                      {kcsDraftedFor === selectedTicket.number ? 'Drafted in Research ✓' : 'Draft KCS Article'}
                    </button>
                  </div>
                </div>
              )}

              {activePane === 'stopwatch' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                  <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                    Logs directly to <span className="mono">wp_timeentry</span> and deducts approved billable hours from the customer agreement.
                  </p>
                  <div className="mono" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-ink)' }}>
                    {String(Math.floor(swSeconds / 60)).padStart(2, '0')}:
                    {String(swSeconds % 60).padStart(2, '0')}
                  </div>
                  <div className="toolbar__group">
                    <button type="button" className="btn btn--sm" onClick={() => setSwRunning((r) => !r)}>
                      {swRunning ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
                      {swRunning ? 'Pause' : 'Start'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => {
                        const mins = Math.max(15, Math.ceil(swSeconds / 60) * 5);
                        onLogBillableTime(selectedTicket.businessUnit, mins, selectedTicket.number);
                        setSwRunning(false);
                        setSwSeconds(0);
                        setTimeLoggedHint(`Logged ${mins}m (${(mins / 60).toFixed(2)}h deducted from entitlement).`);
                      }}
                    >
                      Log &amp; Deduct Time
                    </button>
                  </div>
                  {timeLoggedHint && (
                    <div className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-ok)' }} aria-live="polite">
                      {timeLoggedHint}
                    </div>
                  )}
                </div>
              )}

              {activePane === 'conversation' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                  <div className="row-list">
                    {selectedTicket.conversation.map((m, idx) => (
                      <div key={idx} className="row-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                          <strong style={{ color: 'var(--color-ink)' }}>{m.author}</strong>
                          <span className="mono muted">{m.channel} · {m.at}</span>
                        </div>
                        <p style={{ marginTop: 4, fontSize: 'var(--text-sm)' }}>{m.text}</p>
                      </div>
                    ))}
                  </div>
                  <form
                    style={{ display: 'flex', gap: 8 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!replyDraft.trim()) return;
                      onAddReply(selectedTicket.id, replyDraft.trim(), 'Teams Swarm / Portal');
                      setReplyDraft('');
                    }}
                  >
                    <label htmlFor="reply-input" className="sr-only">Reply to ticket</label>
                    <input
                      id="reply-input"
                      className="input"
                      placeholder="Reply to portal, email, or Teams swarm…"
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                    />
                    <button type="submit" className="btn btn--primary">
                      <MessageSquare size={14} aria-hidden="true" /> Send
                    </button>
                  </form>
                </div>
              )}

              {activePane === 'contacts' && (
                <div className="row-list">
                  <div className="row-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-ink)', fontWeight: 600 }}>
                      <Users size={15} aria-hidden="true" /> {selectedTicket.caller}
                    </div>
                    <div className="mono muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {selectedTicket.callerEmail} · {selectedTicket.businessUnit}
                    </div>
                  </div>
                  {ticketAgreement && (
                    <div className="row-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <strong style={{ color: 'var(--color-ink)' }}>{ticketAgreement.customer} Agreement</strong>
                        <span className="mono">
                          {ticketAgreement.consumedHours.toFixed(1)} / {ticketAgreement.entitledHours} h
                        </span>
                      </div>
                      <div className="meter">
                        <div
                          className="meter__fill"
                          style={{
                            width: `${Math.min(100, (ticketAgreement.consumedHours / ticketAgreement.entitledHours) * 100)}%`,
                          }}
                        />
                      </div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                        SLA Policy: {ticketAgreement.slaTier}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activePane === 'guidance' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <div className="field">
                    <label htmlFor="kb-research" className="sr-only">Search Knowledge Base</label>
                    <input
                      id="kb-research"
                      className="input"
                      type="search"
                      placeholder="Search KCS articles and known errors…"
                      value={kbQuery}
                      onChange={(e) => setKbQuery(e.target.value)}
                    />
                  </div>
                  <div className="row-list">
                    {matchingKb.map((a) => (
                      <div key={a.id} className="row-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent)' }}>{a.number}</span>
                          <span className={`tag ${a.status === 'Published' ? 'tag--ok' : 'tag--warn'}`}>{a.status}</span>
                        </div>
                        <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 3 }}>{a.title}</div>
                        <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{a.summary}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activePane === 'answers' && (
                <div className="row-list">
                  {Object.entries(selectedTicket.answers).length === 0 ? (
                    <p className="muted">No conditional answers recorded on this ticket.</p>
                  ) : (
                    Object.entries(selectedTicket.answers).map(([k, v]) => (
                      <div key={k} className="row-item" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                        <span className="mono muted" style={{ fontSize: 12 }}>{k}</span>
                        <strong style={{ color: 'var(--color-ink)' }}>{v}</strong>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activePane === 'services' && (
                <div className="row-list">
                  {ticketService && (
                    <div className="row-item">
                      <div className="mono muted" style={{ fontSize: 11 }}>IMPACTED SERVICE</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                        <strong style={{ color: 'var(--color-ink)' }}>{ticketService.name}</strong>
                        <span className={`tag ${ticketService.health === 'Operational' ? 'tag--ok' : 'tag--warn'}`}>
                          {ticketService.health}
                        </span>
                      </div>
                      <div className="mono muted" style={{ fontSize: 12, marginTop: 2 }}>
                        30d availability: {ticketService.availabilityPct}% · Tier {ticketService.criticality}
                      </div>
                    </div>
                  )}
                  {ticketCi && (
                    <div className="row-item">
                      <div className="mono muted" style={{ fontSize: 11 }}>PRIMARY CONFIGURATION ITEM</div>
                      <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 4 }}>
                        {ticketCi.name} <span className="mono muted">({ticketCi.tag})</span>
                      </div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {ticketCi.ciClass} · {ticketCi.region} · {ticketCi.environment}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activePane === 'events' && (
                <div className="row-list">
                  {ticketEvents.length === 0 ? (
                    <p className="muted">No monitoring alerts correlated to this ticket.</p>
                  ) : (
                    ticketEvents.map((ev) => (
                      <div key={ev.id} className="row-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <span className={`tag ${ev.severity === 'Critical' ? 'tag--danger' : 'tag--warn'}`}>
                            {ev.severity}
                          </span>
                          <span className="mono muted" style={{ fontSize: 11 }}>{ev.source} · {ev.at}</span>
                        </div>
                        <div style={{ marginTop: 4, fontWeight: 500, color: 'var(--color-ink)' }}>{ev.summary}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </aside>
          )}
        </div>
      )}

      {subView === 'changes' && (
        <div className="kanban">
          {(['Draft', 'Impact Assessment', 'CAB Authorization', 'Scheduled', 'Closed'] as ChangeRequest['stage'][]).map(
            (stage) => (
              <div key={stage} className="kanban__col">
                <div className="kanban__head">{stage}</div>
                {changes
                  .filter((c) => c.stage === stage)
                  .map((chg) => {
                    const doneCount = chg.workPlan.filter((w) => w.done).length;
                    return (
                      <article key={chg.id} className="kanban__item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <span className="mono" style={{ color: 'var(--color-accent)', fontSize: 12 }}>{chg.number}</span>
                          <span className={`tag ${chg.type === 'Emergency' ? 'tag--danger' : chg.type === 'Normal' ? 'tag--warn' : 'tag--ok'}`}>
                            {chg.type}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginBlock: 6 }}>{chg.title}</div>
                        <div className="mono muted" style={{ fontSize: 11, marginBottom: 8 }}>
                          Risk {chg.riskScore}/100 · {chg.plannedWindow}
                        </div>
                        <div style={{ fontSize: 12, marginBottom: 8 }}>
                          <div className="mono muted" style={{ fontSize: 11, marginBottom: 4 }}>
                            Work Plan ({doneCount}/{chg.workPlan.length})
                          </div>
                          {chg.workPlan.map((step, i) => (
                            <label
                              key={i}
                              style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginBottom: 4, cursor: 'pointer' }}
                            >
                              <input
                                type="checkbox"
                                style={{ accentColor: 'var(--color-accent)', marginTop: 3 }}
                                checked={step.done}
                                onChange={() => onToggleWorkPlanStep(chg.id, i)}
                              />
                              <span style={{ textDecoration: step.done ? 'line-through' : 'none', opacity: step.done ? 0.6 : 1 }}>
                                {step.step}
                              </span>
                            </label>
                          ))}
                        </div>
                        {chg.stage !== 'Closed' && (
                          <button type="button" className="btn btn--primary btn--sm" onClick={() => onAdvanceChange(chg.id)}>
                            Advance Stage →
                          </button>
                        )}
                      </article>
                    );
                  })}
              </div>
            )
          )}
        </div>
      )}

      {subView === 'problems' && (
        <div className="grid-2">
          {problems.map((p) => (
            <article key={p.id} className="surface">
              <div className="surface__head">
                <div>
                  <span className="mono" style={{ color: 'var(--color-accent)', fontSize: 12 }}>{p.number}</span>
                  <h3 className="surface__title">{p.title}</h3>
                </div>
                <span className="tag mono">{p.linkedIncidents} incidents</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--text-sm)' }}>
                <p><strong style={{ color: 'var(--color-ink)' }}>Root cause:</strong> {p.rootCause}</p>
                <p><strong style={{ color: 'var(--color-ink)' }}>Workaround:</strong> {p.workaround}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, flexWrap: 'wrap', gap: 8 }}>
                  <span className={`tag ${p.publishOnPortal ? 'tag--ok' : ''}`}>
                    {p.publishOnPortal ? 'Published on Portal' : 'Internal Only'}
                  </span>
                  <button type="button" className="btn btn--sm" onClick={() => onToggleProblemPortal(p.id)}>
                    <BookOpen size={13} aria-hidden="true" />
                    {p.publishOnPortal ? 'Hide from Portal' : 'Publish to Portal'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {subView === 'cmdb' && (
        <div className="split-pane">
          <section className="surface">
            <div className="surface__head">
              <h3 className="surface__title">CMDB Configuration Items</h3>
              <span className="muted" style={{ fontSize: 12 }}>Select a CI to inspect blast radius &amp; audit trail</span>
            </div>
            <div className="row-list">
              {cis.map((ci) => {
                const svc = services.find((s) => s.id === ci.serviceId);
                return (
                  <div
                    key={ci.id}
                    className={`row-item row-item--interactive ${selectedCi?.id === ci.id ? 'row-item--selected' : ''}`}
                    onClick={() => setSelectedCiId(ci.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span className="mono" style={{ fontSize: 12, color: 'var(--color-accent)' }}>{ci.tag}</span>
                      <span className="tag">{ci.ciClass}</span>
                    </div>
                    <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginTop: 2 }}>{ci.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      Supports {svc?.name} · {ci.region} · {ci.dependsOn.length} upstream dependency(ies)
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {selectedCi && (
            <aside className="surface">
              <div className="surface__head">
                <div>
                  <span className="mono" style={{ color: 'var(--color-accent)', fontSize: 12 }}>{selectedCi.tag}</span>
                  <h3 className="surface__title">{selectedCi.name}</h3>
                </div>
                <span className="tag">{selectedCi.region}</span>
              </div>

              <div className="row-list">
                <div className="row-item">
                  <div className="mono muted" style={{ fontSize: 11, marginBottom: 4 }}>DOWNSTREAM BLAST RADIUS</div>
                  {downstreamCis.length === 0 ? (
                    <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>Leaf CI — no downstream dependents.</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: 18 }}>
                      {downstreamCis.map((d) => (
                        <li key={d.id}>
                          <strong style={{ color: 'var(--color-ink)' }}>{d.name}</strong>{' '}
                          <span className="mono muted">({d.tag})</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="row-item">
                  <div className="mono muted" style={{ fontSize: 11, marginBottom: 6 }}>BEFORE / AFTER CI AUDIT (wp_ciauditlog)</div>
                  {selectedCi.auditLog.map((log, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                      <div className="mono muted" style={{ fontSize: 11 }}>{log.at} · {log.source}</div>
                      <div className="mono" style={{ fontSize: 12, color: 'var(--color-danger)', marginTop: 2 }}>− {log.before}</div>
                      <div className="mono" style={{ fontSize: 12, color: 'var(--color-ok)' }}>+ {log.after}</div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      )}

      {subView === 'approvals' && (
        <div className="grid-2">
          {approvals.map((ap) => (
            <article key={ap.id} className="surface">
              <div className="surface__head">
                <span className="mono" style={{ color: 'var(--color-accent)', fontSize: 12 }}>{ap.reference}</span>
                <span className={`tag ${ap.decision === 'Approved' ? 'tag--ok' : ap.decision === 'Rejected' ? 'tag--danger' : 'tag--warn'}`}>
                  {ap.decision}
                </span>
              </div>
              <h3 className="surface__title" style={{ marginBottom: 6 }}>{ap.title}</h3>
              <p className="muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 12 }}>
                Mode: <strong style={{ color: 'var(--color-ink)' }}>{ap.mode}</strong> · Rule:{' '}
                <strong style={{ color: 'var(--color-ink)' }}>{ap.rule}</strong> · {ap.approver}
              </p>
              {ap.decision === 'Pending' && (
                <div className="toolbar__group">
                  <button type="button" className="btn btn--primary btn--sm" onClick={() => onDecideApproval(ap.id, 'Approved')}>
                    Approve
                  </button>
                  <button type="button" className="btn btn--danger btn--sm" onClick={() => onDecideApproval(ap.id, 'Rejected')}>
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
