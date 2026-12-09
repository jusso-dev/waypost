import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  GitBranch,
  MessageSquare,
  Play,
  Pause,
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
  const [selectedTicketId, setSelectedTicketId] = useState<string>(tickets[0]?.id ?? '');
  const [activePane, setActivePane] = useState<PaneId>('brief');
  const [buFilter, setBuFilter] = useState<string>('ALL');
  const [replyDraft, setReplyDraft] = useState('');
  const [kbQuery, setKbQuery] = useState('');
  const [selectedCiId, setSelectedCiId] = useState<string>(cis[0]?.id ?? '');

  // Live Stopwatch state
  const [swRunning, setSwRunning] = useState(false);
  const [swSeconds, setSwSeconds] = useState(145);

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

  const priorityBadge = (p: Ticket['priority']) =>
    `badge ${p === 'P1' ? 'badge-p1' : p === 'P2' ? 'badge-p2' : p === 'P3' ? 'badge-p3' : 'badge-p4'}`;

  return (
    <div>
      <div className="subnav">
        <div className="subnav-group">
          <button className={`btn ${subView === 'tickets' ? 'btn-primary' : ''}`} onClick={() => setSubView('tickets')}>
            <Activity size={14} /> Tickets &amp; Incidents ({tickets.length})
          </button>
          <button className={`btn ${subView === 'changes' ? 'btn-primary' : ''}`} onClick={() => setSubView('changes')}>
            <GitBranch size={14} /> Change Kanban ({changes.length})
          </button>
          <button className={`btn ${subView === 'problems' ? 'btn-primary' : ''}`} onClick={() => setSubView('problems')}>
            <AlertTriangle size={14} /> Problems &amp; KEDB ({problems.length})
          </button>
          <button className={`btn ${subView === 'cmdb' ? 'btn-primary' : ''}`} onClick={() => setSubView('cmdb')}>
            <Server size={14} /> CMDB &amp; Service Map ({cis.length})
          </button>
          <button className={`btn ${subView === 'approvals' ? 'btn-primary' : ''}`} onClick={() => setSubView('approvals')}>
            <CheckCircle2 size={14} /> Master Approvals ({approvals.filter((a) => a.decision === 'Pending').length})
          </button>
        </div>

        <div className="subnav-group">
          <select
            className="select"
            style={{ width: 'auto' }}
            value={buFilter}
            onChange={(e) => setBuFilter(e.target.value)}
            aria-label="Filter by Business Unit"
          >
            <option value="ALL">All Business Units (MSP View)</option>
            <option value="Northside Health (BU-01)">Northside Health (BU-01)</option>
            <option value="Harbour Logistics (BU-02)">Harbour Logistics (BU-02)</option>
          </select>
          <button className="btn" onClick={onSimulateEvent}>
            <Plus size={14} /> Simulate Monitoring Event
          </button>
        </div>
      </div>

      {subView === 'tickets' && (
        <div className="split-workspace">
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Dynamics 365 Active Tickets Queue</h2>
                <span className="muted">Dataverse table: <span className="mono">wp_ticket</span> · Business Unit isolated</span>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Summary</th>
                    <th>Priority</th>
                    <th>Stage</th>
                    <th>SLA Clock</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map((t) => (
                    <tr
                      key={t.id}
                      className={`clickable ${selectedTicket?.id === t.id ? 'selected-row' : ''}`}
                      onClick={() => setSelectedTicketId(t.id)}
                    >
                      <td className="mono">
                        <strong>{t.number}</strong>
                        <div className="muted" style={{ fontSize: 11 }}>{t.channel}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{t.title}</div>
                        <div className="muted" style={{ fontSize: 12 }}>
                          {t.businessUnit} · {t.caller}
                        </div>
                      </td>
                      <td><span className={priorityBadge(t.priority)}>{t.priority}</span></td>
                      <td><span className="badge badge-purple">{t.stage}</span></td>
                      <td>
                        <span
                          className={`badge ${
                            t.slaStatus === 'Nearing Breach'
                              ? 'badge-warn'
                              : t.slaStatus === 'Breached'
                              ? 'badge-bad'
                              : 'badge-ok'
                          }`}
                        >
                          <Clock size={11} /> {t.stage === 'Resolved' ? 'Met' : `${t.slaRemainingMins}m left`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedTicket && (
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="mono" style={{ color: 'var(--accent)', fontSize: 12 }}>
                    {selectedTicket.number} · {selectedTicket.type} · PCF Productivity Pane
                  </div>
                  <h3 className="card-title" style={{ marginTop: 2 }}>{selectedTicket.title}</h3>
                </div>
                {selectedTicket.stage !== 'Resolved' && (
                  <button className="btn btn-primary btn-sm" onClick={() => onResolveTicket(selectedTicket.id)}>
                    <CheckCircle2 size={13} /> Resolve
                  </button>
                )}
              </div>

              <div className="pane-tabs" role="tablist">
                {(
                  [
                    ['brief', '1. Brief'],
                    ['stopwatch', '2. Stopwatch'],
                    ['conversation', '3. Conversation'],
                    ['contacts', '4. Entitlement'],
                    ['guidance', '5. Research'],
                    ['answers', '6. Answers'],
                    ['services', '7. Services/CIs'],
                    ['events', '8. Events'],
                  ] as [PaneId, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={activePane === id}
                    className={`pane-tab ${activePane === id ? 'active' : ''}`}
                    onClick={() => setActivePane(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activePane === 'brief' && (
                <div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                    <span className={priorityBadge(selectedTicket.priority)}>{selectedTicket.priority}</span>
                    <span
                      className={`badge ${
                        selectedTicket.sentiment.includes('Negative')
                          ? 'badge-bad'
                          : selectedTicket.sentiment === 'Positive'
                          ? 'badge-ok'
                          : 'badge-p3'
                      }`}
                    >
                      Sentiment: {selectedTicket.sentiment}
                    </span>
                  </div>
                  <p style={{ marginTop: 0 }}>{selectedTicket.aiSummary}</p>
                  <p className="muted" style={{ fontSize: 13 }}>{selectedTicket.description}</p>
                  <button
                    className="btn btn-sm"
                    onClick={() => onGenerateKcsDraft(selectedTicket)}
                  >
                    <Sparkles size={13} /> Generate KCS Knowledge Draft (Human Review Required)
                  </button>
                </div>
              )}

              {activePane === 'stopwatch' && (
                <div>
                  <p className="muted" style={{ marginTop: 0 }}>
                    Capture billable or non-billable time directly into <span className="mono">wp_timeentry</span> and burn approved hours against the customer agreement.
                  </p>
                  <div className="mono" style={{ fontSize: 32, fontWeight: 700, margin: '10px 0' }}>
                    {String(Math.floor(swSeconds / 60)).padStart(2, '0')}:
                    {String(swSeconds % 60).padStart(2, '0')}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn" onClick={() => setSwRunning((r) => !r)}>
                      {swRunning ? <Pause size={14} /> : <Play size={14} />}
                      {swRunning ? 'Pause' : 'Start'} Stopwatch
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        const mins = Math.max(15, Math.ceil(swSeconds / 60) * 5);
                        onLogBillableTime(selectedTicket.businessUnit, mins, selectedTicket.number);
                        setSwRunning(false);
                        setSwSeconds(0);
                      }}
                    >
                      Approve &amp; Deduct Billable Time
                    </button>
                  </div>
                </div>
              )}

              {activePane === 'conversation' && (
                <div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    {selectedTicket.conversation.map((m, idx) => (
                      <div key={idx} className="kanban-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                          <strong>{m.author}</strong>
                          <span className="muted">{m.channel} · {m.at}</span>
                        </div>
                        <div style={{ marginTop: 4 }}>{m.text}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="input"
                      placeholder="Reply to portal / email or post Teams swarm note..."
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                    />
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        if (!replyDraft.trim()) return;
                        onAddReply(selectedTicket.id, replyDraft.trim(), 'Teams Swarm / Portal');
                        setReplyDraft('');
                      }}
                    >
                      <MessageSquare size={14} /> Send
                    </button>
                  </div>
                </div>
              )}

              {activePane === 'contacts' && (
                <div>
                  <div className="kanban-card" style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Users size={16} />
                      <strong>{selectedTicket.caller}</strong>
                    </div>
                    <div className="muted">{selectedTicket.callerEmail} · {selectedTicket.businessUnit}</div>
                  </div>
                  {ticketAgreement && (
                    <div className="kanban-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <strong>{ticketAgreement.customer} Agreement</strong>
                        <span className="mono">
                          {ticketAgreement.consumedHours.toFixed(1)} / {ticketAgreement.entitledHours} hrs
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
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
                <div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <input
                      className="input"
                      placeholder="Research Center: search KCS articles & known errors..."
                      value={kbQuery}
                      onChange={(e) => setKbQuery(e.target.value)}
                    />
                    <span className="btn"><Search size={14} /></span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {matchingKb.map((a) => (
                      <div key={a.id} className="kanban-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="mono" style={{ color: 'var(--accent)', fontSize: 11 }}>{a.number}</span>
                          <span className={`badge ${a.status === 'Published' ? 'badge-ok' : 'badge-warn'}`}>
                            {a.status}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600, marginTop: 4 }}>{a.title}</div>
                        <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{a.summary}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activePane === 'answers' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {Object.entries(selectedTicket.answers).length === 0 ? (
                    <p className="muted">No conditional questionnaire answers recorded on this ticket.</p>
                  ) : (
                    Object.entries(selectedTicket.answers).map(([k, v]) => (
                      <div key={k} className="kanban-card" style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span className="muted">{k}</span>
                        <strong>{v}</strong>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activePane === 'services' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {ticketService && (
                    <div className="kanban-card">
                      <div className="muted" style={{ fontSize: 11 }}>IMPACTED BUSINESS / TECHNICAL SERVICE</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                        <strong>{ticketService.name}</strong>
                        <span className={`badge ${ticketService.health === 'Operational' ? 'badge-ok' : 'badge-warn'}`}>
                          {ticketService.health}
                        </span>
                      </div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        30-day availability: {ticketService.availabilityPct}% · Criticality Tier {ticketService.criticality}
                      </div>
                    </div>
                  )}
                  {ticketCi && (
                    <div className="kanban-card">
                      <div className="muted" style={{ fontSize: 11 }}>PRIMARY CONFIGURATION ITEM (CMDB)</div>
                      <div style={{ fontWeight: 600, marginTop: 4 }}>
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
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {ticketEvents.length === 0 ? (
                    <p className="muted">No monitoring alerts correlated to this ticket.</p>
                  ) : (
                    ticketEvents.map((ev) => (
                      <div key={ev.id} className="kanban-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span className={`badge ${ev.severity === 'Critical' ? 'badge-bad' : 'badge-warn'}`}>
                            {ev.severity}
                          </span>
                          <span className="muted" style={{ fontSize: 11 }}>{ev.source} · {ev.at}</span>
                        </div>
                        <div style={{ marginTop: 6, fontWeight: 500 }}>{ev.summary}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subView === 'changes' && (
        <div>
          <div className="kanban">
            {(['Draft', 'Impact Assessment', 'CAB Authorization', 'Scheduled', 'Closed'] as ChangeRequest['stage'][]).map(
              (stage) => (
                <div key={stage} className="kanban-col">
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{stage}</div>
                  {changes
                    .filter((c) => c.stage === stage)
                    .map((chg) => {
                      const doneCount = chg.workPlan.filter((w) => w.done).length;
                      return (
                        <div key={chg.id} className="kanban-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="mono" style={{ color: 'var(--accent)', fontSize: 12 }}>{chg.number}</span>
                            <span className={`badge ${chg.type === 'Emergency' ? 'badge-bad' : chg.type === 'Normal' ? 'badge-warn' : 'badge-ok'}`}>
                              {chg.type}
                            </span>
                          </div>
                          <div style={{ fontWeight: 600, margin: '6px 0' }}>{chg.title}</div>
                          <div className="muted" style={{ fontSize: 11, marginBottom: 8 }}>
                            Risk Score: {chg.riskScore}/100 · {chg.plannedWindow}
                          </div>
                          <div style={{ fontSize: 12, marginBottom: 8 }}>
                            <div className="muted" style={{ marginBottom: 4 }}>
                              Work Plan Checklist ({doneCount}/{chg.workPlan.length})
                            </div>
                            {chg.workPlan.map((step, i) => (
                              <label
                                key={i}
                                style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginBottom: 4, cursor: 'pointer' }}
                              >
                                <input
                                  type="checkbox"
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
                            <button className="btn btn-sm btn-primary" onClick={() => onAdvanceChange(chg.id)}>
                              Advance BPF Stage →
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {subView === 'problems' && (
        <div className="grid-2">
          {problems.map((p) => (
            <div key={p.id} className="card">
              <div className="card-header">
                <div>
                  <span className="mono" style={{ color: 'var(--accent)' }}>{p.number}</span>
                  <h3 className="card-title">{p.title}</h3>
                </div>
                <span className="badge badge-purple">{p.linkedIncidents} Linked Incidents</span>
              </div>
              <p><strong>Root Cause:</strong> {p.rootCause}</p>
              <p><strong>Workaround:</strong> {p.workaround}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                <span className={`badge ${p.publishOnPortal ? 'badge-ok' : 'badge-p4'}`}>
                  {p.publishOnPortal ? 'Published on Power Pages Portal' : 'Internal Only'}
                </span>
                <button className="btn btn-sm" onClick={() => onToggleProblemPortal(p.id)}>
                  <BookOpen size={13} /> {p.publishOnPortal ? 'Hide from Portal' : 'Publish Known Error to Portal'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subView === 'cmdb' && (
        <div className="split-workspace">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Service Mapping &amp; CMDB Dependency Graph</h3>
              <span className="muted">Click any CI to inspect blast radius &amp; before/after audit</span>
            </div>
            <div className="grid-2">
              {cis.map((ci) => {
                const svc = services.find((s) => s.id === ci.serviceId);
                return (
                  <div
                    key={ci.id}
                    className="kanban-card"
                    style={{
                      cursor: 'pointer',
                      borderColor: selectedCi?.id === ci.id ? 'var(--accent)' : 'var(--border)',
                    }}
                    onClick={() => setSelectedCiId(ci.id)}
                  >
                    <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>{ci.tag} · {ci.ciClass}</div>
                    <div style={{ fontWeight: 600, marginTop: 4 }}>{ci.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      Supports: {svc?.name} · {ci.region}
                    </div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 6 }}>
                      Upstream dependencies: {ci.dependsOn.length || 'None (Core)'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {selectedCi && (
            <div className="card">
              <div className="mono" style={{ color: 'var(--accent)', fontSize: 12 }}>{selectedCi.tag}</div>
              <h3 className="card-title" style={{ marginTop: 4 }}>{selectedCi.name}</h3>
              <p className="muted">{selectedCi.ciClass} · {selectedCi.region} · {selectedCi.environment}</p>

              <h4>Downstream Impact Blast Radius</h4>
              {downstreamCis.length === 0 ? (
                <p className="muted">Leaf CI — no downstream dependent CIs.</p>
              ) : (
                <ul>
                  {downstreamCis.map((d) => (
                    <li key={d.id}>
                      <strong>{d.name}</strong> ({d.tag})
                    </li>
                  ))}
                </ul>
              )}

              <h4>Before &amp; After CI Change Audit (<span className="mono">wp_ciauditlog</span>)</h4>
              {selectedCi.auditLog.map((log, i) => (
                <div key={i} className="kanban-card" style={{ marginBottom: 8 }}>
                  <div className="muted" style={{ fontSize: 11 }}>{log.at} · Source: {log.source}</div>
                  <div style={{ fontSize: 12, marginTop: 4, color: '#fca5a5' }}>− Before: {log.before}</div>
                  <div style={{ fontSize: 12, color: '#86efac' }}>+ After: {log.after}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subView === 'approvals' && (
        <div className="grid-2">
          {approvals.map((ap) => (
            <div key={ap.id} className="card">
              <div className="card-header">
                <span className="mono" style={{ color: 'var(--accent)' }}>{ap.reference}</span>
                <span className={`badge ${ap.decision === 'Approved' ? 'badge-ok' : ap.decision === 'Rejected' ? 'badge-bad' : 'badge-warn'}`}>
                  {ap.decision}
                </span>
              </div>
              <h3 className="card-title">{ap.title}</h3>
              <p className="muted" style={{ fontSize: 12 }}>
                Mode: <strong>{ap.mode}</strong> · Rule: <strong>{ap.rule}</strong> · Approver: {ap.approver}
              </p>
              {ap.decision === 'Pending' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => onDecideApproval(ap.id, 'Approved')}>
                    Approve
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDecideApproval(ap.id, 'Rejected')}>
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
