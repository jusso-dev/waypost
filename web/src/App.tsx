import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  Compass,
  Copy,
  Download,
  Globe,
  LayoutDashboard,
  Rocket,
  RotateCcw,
  Search,
  Workflow,
} from 'lucide-react';
import {
  ApprovalStep,
  ChangeRequest,
  CustomerAgreement,
  EventAlert,
  INITIAL_AGREEMENTS,
  INITIAL_APPROVALS,
  INITIAL_CHANGES,
  INITIAL_CIS,
  INITIAL_EVENTS,
  INITIAL_KB,
  INITIAL_PROBLEMS,
  INITIAL_SERVICES,
  INITIAL_TICKETS,
  KnowledgeArticle,
  ProblemRecord,
  ServiceItem,
  Ticket,
} from './data/demoData';
import { AgentWorkspace } from './components/AgentWorkspace';
import { PortalPreview } from './components/PortalPreview';
import { AutomationStudio } from './components/AutomationStudio';
import { AnalyticsView } from './components/AnalyticsView';
import { DeployHub } from './components/DeployHub';
import { CommandPalette } from './components/CommandPalette';

type MainTab = 'agent' | 'portal' | 'automation' | 'analytics' | 'deploy';

const HERO_CLI = `pac auth create --environment https://<your-org>.crm6.dynamics.com
./scripts/deploy.sh --env https://<your-org>.crm6.dynamics.com --seed-sample-data`;

const WEBHOOK_SAMPLE = `{
  "source": "cloud-monitor-au-east",
  "dedupeKey": "ci-net-gw01:tls-queue:2026-12-09",
  "severity": "critical",
  "summary": "Sydney VPN Gateway TLS queue > 92% for 5m",
  "ciAssetTag": "CI-NET-GW01"
}`;

export default function App() {
  const [tab, setTab] = useState<MainTab>('agent');
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [heroCopied, setHeroCopied] = useState(false);
  const [webhookCopied, setWebhookCopied] = useState(false);

  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState<string>(INITIAL_TICKETS[0].id);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [problems, setProblems] = useState<ProblemRecord[]>(INITIAL_PROBLEMS);
  const [changes, setChanges] = useState<ChangeRequest[]>(INITIAL_CHANGES);
  const [approvals, setApprovals] = useState<ApprovalStep[]>(INITIAL_APPROVALS);
  const [kb, setKb] = useState<KnowledgeArticle[]>(INITIAL_KB);
  const [agreements, setAgreements] = useState<CustomerAgreement[]>(INITIAL_AGREEMENTS);
  const [events, setEvents] = useState<EventAlert[]>(INITIAL_EVENTS);

  // Toast reserved strictly for reversible Undo actions or cross-workspace mutations (silent success elsewhere)
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdkOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (message: string, undo?: () => void) => {
    setToast({ message, undo });
    window.setTimeout(() => {
      setToast((cur) => (cur?.message === message ? null : cur));
    }, 6000);
  };

  const handleCopy = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      window.setTimeout(() => setter(false), 2400);
    } catch {
      setter(false);
    }
  };

  const handleAddReply = (ticketId: string, text: string, channel: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              conversation: [
                ...t.conversation,
                { author: 'Service Desk Agent', channel, text, at: 'Just now' },
              ],
            }
          : t
      )
    );
  };

  const handleResolveTicket = (ticketId: string) => {
    const previous = tickets.find((t) => t.id === ticketId);
    if (!previous) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, stage: 'Resolved', slaStatus: 'Succeeded' } : t
      )
    );
    showToast(`Resolved ${previous.number} — CSAT flow queued.`, () => {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, stage: previous.stage, slaStatus: previous.slaStatus }
            : t
        )
      );
      setToast(null);
    });
  };

  const handleGenerateKcsDraft = (ticket: Ticket) => {
    const nextNum = `KB-${String(204 + kb.length).padStart(5, '0')}`;
    setKb((prev) => [
      {
        id: `kb-${Date.now()}`,
        number: nextNum,
        title: `Resolution Guide: ${ticket.title}`,
        category: 'AI-Drafted KCS',
        summary: `Drafted from ${ticket.number}. Pending Knowledge Manager review before portal publication.`,
        audience: 'Internal Agents Only',
        status: 'AI Draft',
        helpfulVotes: 0,
        deflections: 0,
      },
      ...prev,
    ]);
  };

  const handleLogBillableTime = (businessUnit: string, minutes: number) => {
    const hours = minutes / 60;
    setAgreements((prev) =>
      prev.map((a) =>
        a.businessUnit === businessUnit
          ? { ...a, consumedHours: Number((a.consumedHours + hours).toFixed(2)) }
          : a
      )
    );
  };

  const handleSimulateEvent = () => {
    const nextNum = `WP-${String(1045 + tickets.length).padStart(6, '0')}`;
    const newId = `t-${Date.now()}`;
    const newEvent: EventAlert = {
      id: `ev-${Date.now()}`,
      source: 'webhook-event-gateway',
      severity: 'Critical',
      summary: 'Power Pages Portal TLS certificate expiry warning (< 7 days)',
      ciId: 'ci-app-01',
      serviceId: 'svc-portal',
      at: 'Just now',
      ticketNumber: nextNum,
    };
    setEvents((prev) => [newEvent, ...prev]);
    setServices((prev) =>
      prev.map((s) => (s.id === 'svc-portal' ? { ...s, health: 'Degraded Performance' } : s))
    );
    setTickets((prev) => [
      {
        id: newId,
        number: nextNum,
        title: `[Alert] ${newEvent.summary}`,
        description: 'Auto-created by wp-event-webhook-ingestor with CMDB service impact traversal.',
        type: 'Incident',
        priority: 'P1',
        stage: 'New',
        channel: 'Event Gateway',
        businessUnit: 'Northside Health (BU-01)',
        caller: 'Monitoring Gateway',
        callerEmail: 'events@waypost.local',
        serviceId: 'svc-portal',
        primaryCiId: 'ci-app-01',
        slaRemainingMins: 240,
        slaStatus: 'In Progress',
        sentiment: 'Neutral',
        aiSummary: 'Event correlated to CI-APP-PORTAL impacting Customer Self-Service Portal.',
        answers: { source: 'webhook-event-gateway', severity: 'Critical' },
        conversation: [{ author: 'Event Gateway', channel: 'Webhook', text: newEvent.summary, at: 'Just now' }],
      },
      ...prev,
    ]);
    setSelectedTicketId(newId);
    showToast(`Webhook ingested — created P1 Incident ${nextNum} on CI-APP-PORTAL.`);
  };

  const handleAdvanceChange = (changeId: string) => {
    const order: ChangeRequest['stage'][] = [
      'Draft',
      'Impact Assessment',
      'CAB Authorization',
      'Scheduled',
      'Closed',
    ];
    setChanges((prev) =>
      prev.map((c) => {
        if (c.id !== changeId) return c;
        const idx = order.indexOf(c.stage);
        const nextStage = order[Math.min(order.length - 1, idx + 1)];
        return {
          ...c,
          stage: nextStage,
          outcomeSuccess: nextStage === 'Closed' ? true : c.outcomeSuccess,
        };
      })
    );
  };

  const handleToggleWorkPlanStep = (changeId: string, stepIdx: number) => {
    setChanges((prev) =>
      prev.map((c) =>
        c.id === changeId
          ? {
              ...c,
              workPlan: c.workPlan.map((w, i) => (i === stepIdx ? { ...w, done: !w.done } : w)),
            }
          : c
      )
    );
  };

  const handleToggleProblemPortal = (problemId: string) => {
    setProblems((prev) =>
      prev.map((p) => (p.id === problemId ? { ...p, publishOnPortal: !p.publishOnPortal } : p))
    );
  };

  const handleDecideApproval = (approvalId: string, decision: 'Approved' | 'Rejected') => {
    setApprovals((prev) =>
      prev.map((a) => (a.id === approvalId ? { ...a, decision } : a))
    );
  };

  const handleSubmitPortalTicket = (payload: {
    title: string;
    description: string;
    type: 'Incident' | 'Service Request';
    serviceId: string;
    answers: Record<string, string>;
  }) => {
    const nextNum = `WP-${String(1045 + tickets.length).padStart(6, '0')}`;
    const newId = `t-${Date.now()}`;
    setTickets((prev) => [
      {
        id: newId,
        number: nextNum,
        title: payload.title,
        description: payload.description,
        type: payload.type,
        priority: payload.type === 'Incident' ? 'P2' : 'P3',
        stage: 'New',
        channel: 'Power Pages Portal',
        businessUnit: 'Harbour Logistics (BU-02)',
        caller: 'Portal User',
        callerEmail: 'user@harbour.example',
        serviceId: payload.serviceId,
        primaryCiId: 'ci-id-01',
        slaRemainingMins: 480,
        slaStatus: 'In Progress',
        sentiment: 'Neutral',
        aiSummary: `Logged via Power Pages Portal (${payload.type}).`,
        answers: payload.answers,
        conversation: [
          { author: 'Portal User', channel: 'Power Pages Portal', text: payload.description, at: 'Just now' },
        ],
      },
      ...prev,
    ]);
    setSelectedTicketId(newId);
    showToast(`Logged ${nextNum} from Power Pages — synced to D365 Agent Workspace.`);
  };

  const handleDeflectWithKb = (kbId: string) => {
    setKb((prev) =>
      prev.map((a) => (a.id === kbId ? { ...a, deflections: a.deflections + 1 } : a))
    );
  };

  const handleVoteHelpful = (kbId: string) => {
    setKb((prev) =>
      prev.map((a) => (a.id === kbId ? { ...a, helpfulVotes: a.helpfulVotes + 1 } : a))
    );
  };

  const jumpToWorkbench = (nextTab: MainTab) => {
    setTab(nextTab);
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="app-shell">
      {/* N13 Navigation — Flush hairline bar + inline ⌘K search pill + cobalt CTA */}
      <header className="nav">
        <div className="container nav__inner">
          <a className="nav__brand" href="#top">
            <span className="nav__mark" aria-hidden="true"><Compass size={15} /></span>
            <span>Waypost</span>
            <span className="nav__version">v1.0.0</span>
          </a>

          <button
            type="button"
            className="searchpill"
            onClick={() => setCmdkOpen(true)}
            aria-label="Open command palette (Command K)"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Search size={14} aria-hidden="true" />
              <span className="searchpill__text">Search tickets, flows, tables…</span>
            </span>
            <span className="searchpill__kbd" aria-hidden="true">
              <kbd>⌘</kbd><kbd>K</kbd>
            </span>
          </button>

          <div className="nav__right">
            <nav className="nav__links" aria-label="Primary links">
              <a className="nav__link" href="#workbench">Workbench</a>
              <a className="nav__link" href="#architecture">Architecture</a>
              <a
                className="nav__link"
                href="https://github.com/jusso-dev/waypost"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
            </nav>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => jumpToWorkbench('deploy')}
            >
              <Download size={13} aria-hidden="true" /> Deploy .zip
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* H2 Split Diptych Hero (7/5) — Title + lede + verified counts left, live CLI deploy card right */}
        <section className="hero">
          <div className="container hero__grid">
            <div>
              <h1 className="hero__title">Tenant-resident ITSM on Dataverse.</h1>
              <p className="hero__lede">
                Open-source Incidents, Service Requests, Change Management, CMDB, and SLAs built on
                Dynamics 365, Power Pages, and Power Automate — deployed inside your own Microsoft
                tenant with zero seat minimums.
              </p>

              <div className="hero__actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => jumpToWorkbench('agent')}
                >
                  Open Live Workbench
                </button>
                <a
                  className="link-inline"
                  href="https://github.com/jusso-dev/waypost/releases/tag/v1.0.0"
                  target="_blank"
                  rel="noreferrer"
                >
                  Release v1.0.0 <ArrowRight size={14} aria-hidden="true" />
                </a>
              </div>

              <div className="hero__facts" aria-label="Verified repository specifications">
                <div>
                  <div className="fact__val">25</div>
                  <div className="fact__label">Dataverse tables</div>
                </div>
                <div>
                  <div className="fact__val">12</div>
                  <div className="fact__label">Power Automate flows</div>
                </div>
                <div>
                  <div className="fact__val">6</div>
                  <div className="fact__label">Security roles</div>
                </div>
                <div>
                  <div className="fact__val">MIT</div>
                  <div className="fact__label">Zero seat floor</div>
                </div>
              </div>
            </div>

            <div className="code-frame" aria-label="PAC CLI deployment snippet">
              <div className="code-frame__head">
                <span className="code-frame__file">scripts/deploy.sh · Australia East</span>
                <div className="code-frame__right">
                  <span className="status-ok">200 OK</span>
                  <button
                    type="button"
                    className="code-frame__copy"
                    onClick={() => handleCopy(HERO_CLI, setHeroCopied)}
                  >
                    {heroCopied ? <><Check size={11} aria-hidden="true" /> Copied</> : <><Copy size={11} aria-hidden="true" /> Copy</>}
                  </button>
                </div>
              </div>
              <pre className="code-frame__pre">
                <span className="tok-prompt">$ </span>{`pac auth create --environment https://<org>.crm6.dynamics.com\n`}
                <span className="tok-prompt">$ </span>{`./scripts/deploy.sh --env https://<org>.crm6.dynamics.com --seed-sample-data\n\n`}
                <span className="tok-muted">{`==> Validated: 25 Dataverse tables · 12 Cloud Flows · 6 Roles\n`}</span>
                <span className="tok-muted">{`==> Imported:  Waypost_Core_Unmanaged.zip (85.6 KB)\n`}</span>
                <span className="tok-muted">{`==> Uploaded:  power-pages/waypost-portal (Enhanced Data Model v2)\n`}</span>
                <span className="tok-prompt">{`✓ Waypost ready in your tenant.`}</span>
              </pre>
            </div>
          </div>
        </section>

        {/* Interactive 5-Tab Workbench */}
        <section id="workbench" className="workbench">
          <div className="container">
            <div className="workbench__head">
              <div className="workbench__title-row">
                <h2 className="workbench__title">Interactive Workbench</h2>
                <span className="mono muted" style={{ fontSize: 12 }}>
                  Shared browser state across Agent, Portal, Flows &amp; Power BI · Press ⌘K to jump
                </span>
              </div>

              <div className="workbench__tabs" role="tablist" aria-label="Workbench surfaces">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'agent'}
                  className={`wb-tab ${tab === 'agent' ? 'is-active' : ''}`}
                  onClick={() => setTab('agent')}
                >
                  <LayoutDashboard size={15} aria-hidden="true" /> D365 Agent
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'portal'}
                  className={`wb-tab ${tab === 'portal' ? 'is-active' : ''}`}
                  onClick={() => setTab('portal')}
                >
                  <Globe size={15} aria-hidden="true" /> Power Pages Portal
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'automation'}
                  className={`wb-tab ${tab === 'automation' ? 'is-active' : ''}`}
                  onClick={() => setTab('automation')}
                >
                  <Workflow size={15} aria-hidden="true" /> Power Automate
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'analytics'}
                  className={`wb-tab ${tab === 'analytics' ? 'is-active' : ''}`}
                  onClick={() => setTab('analytics')}
                >
                  <BarChart3 size={15} aria-hidden="true" /> Power BI
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'deploy'}
                  className={`wb-tab ${tab === 'deploy' ? 'is-active' : ''}`}
                  onClick={() => setTab('deploy')}
                >
                  <Rocket size={15} aria-hidden="true" /> Deploy &amp; Schema
                </button>
              </div>
            </div>

            {tab === 'agent' && (
              <AgentWorkspace
                tickets={tickets}
                selectedTicketId={selectedTicketId}
                onSelectTicketId={setSelectedTicketId}
                services={services}
                cis={INITIAL_CIS}
                problems={problems}
                changes={changes}
                approvals={approvals}
                kb={kb}
                agreements={agreements}
                events={events}
                onAddReply={handleAddReply}
                onResolveTicket={handleResolveTicket}
                onGenerateKcsDraft={handleGenerateKcsDraft}
                onLogBillableTime={handleLogBillableTime}
                onSimulateEvent={handleSimulateEvent}
                onAdvanceChange={handleAdvanceChange}
                onToggleWorkPlanStep={handleToggleWorkPlanStep}
                onToggleProblemPortal={handleToggleProblemPortal}
                onDecideApproval={handleDecideApproval}
              />
            )}

            {tab === 'portal' && (
              <PortalPreview
                tickets={tickets}
                services={services}
                problems={problems}
                kb={kb}
                approvals={approvals}
                onSubmitPortalTicket={handleSubmitPortalTicket}
                onDeflectWithKb={handleDeflectWithKb}
                onVoteHelpful={handleVoteHelpful}
                onDecideApproval={handleDecideApproval}
              />
            )}

            {tab === 'automation' && <AutomationStudio />}

            {tab === 'analytics' && (
              <AnalyticsView
                tickets={tickets}
                changes={changes}
                services={services}
                kb={kb}
                agreements={agreements}
              />
            )}

            {tab === 'deploy' && <DeployHub />}
          </div>
        </section>

        {/* Cobalt's ONE Dark Graphite Band — F3 Tabular Spec Sheet + Open Webhook Contract */}
        <section id="architecture" className="graphite-band">
          <div className="container split-pane">
            <div>
              <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, letterSpacing: '-0.025em' }}>
                Built for sovereign tenants, small desks, and multi-customer MSPs.
              </h2>
              <p className="muted" style={{ marginTop: 'var(--space-xs)' }}>
                Every ticket, configuration item, approval, and knowledge article stays inside your
                own Microsoft Dataverse database. Customisations layer cleanly above the core
                solution so upgrades never overwrite your work.
              </p>

              <table className="spec-table">
                <thead>
                  <tr>
                    <th>Dimension</th>
                    <th>Waypost Specification</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="mono">Data Residency</td>
                    <td>Deploys in any Dataverse geo including Australia East (NSW) &amp; Australia Southeast (VIC). AI features are strictly opt-in.</td>
                  </tr>
                  <tr>
                    <td className="mono">Multi-Tenancy</td>
                    <td>Native Dataverse Business Unit compartmentalisation with per-customer Agreements, SLAs, and Contact-scoped Power Pages Table Permissions.</td>
                  </tr>
                  <tr>
                    <td className="mono">Long Workflows</td>
                    <td>Dataverse-backed Automation Streams persist state across 50+ step, multi-month processes beyond 30-day flow limits.</td>
                  </tr>
                  <tr>
                    <td className="mono">Integrations</td>
                    <td>Open HTTPS JSON webhooks, Microsoft Graph discovery, Outlook Add-in, Microsoft Teams swarming, and Copilot Studio blueprint.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="code-frame">
              <div className="code-frame__head">
                <span className="code-frame__file">POST /wp-event-webhook-ingestor · JSON</span>
                <div className="code-frame__right">
                  <span className="status-ok">202 ACCEPTED</span>
                  <button
                    type="button"
                    className="code-frame__copy"
                    onClick={() => handleCopy(WEBHOOK_SAMPLE, setWebhookCopied)}
                  >
                    {webhookCopied ? <><Check size={11} aria-hidden="true" /> Copied</> : <><Copy size={11} aria-hidden="true" /> Copy</>}
                  </button>
                </div>
              </div>
              <pre className="code-frame__pre">{WEBHOOK_SAMPLE}</pre>
            </div>
          </div>
        </section>
      </main>

      {/* Ft2 Footer — Single horizontal hairline rule */}
      <footer className="foot-line">
        <div className="container foot-line__inner">
          <span>Waypost ITSM · MIT Licensed · Dynamics 365, Dataverse, Power Pages &amp; Power Automate</span>
          <div className="foot-line__links">
            <a href="https://github.com/jusso-dev/waypost" target="_blank" rel="noreferrer">Source</a>
            <a href="https://github.com/jusso-dev/waypost/releases/tag/v1.0.0" target="_blank" rel="noreferrer">Releases</a>
            <a href="https://github.com/jusso-dev/waypost/blob/main/docs/ARCHITECTURE.md" target="_blank" rel="noreferrer">Architecture</a>
            <a href="https://github.com/jusso-dev/waypost/blob/main/docs/DATA-RESIDENCY.md" target="_blank" rel="noreferrer">Residency</a>
          </div>
        </div>
      </footer>

      <CommandPalette
        open={cmdkOpen}
        onClose={() => setCmdkOpen(false)}
        tickets={tickets}
        onNavigateTab={(t) => jumpToWorkbench(t)}
        onSelectTicket={(id) => {
          setSelectedTicketId(id);
          jumpToWorkbench('agent');
        }}
        onSimulateEvent={handleSimulateEvent}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast.message}</span>
          {toast.undo && (
            <button type="button" className="btn btn--sm" onClick={toast.undo}>
              <RotateCcw size={12} aria-hidden="true" /> Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
