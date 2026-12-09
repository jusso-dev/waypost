import React, { useState } from 'react';
import { BarChart3, Compass, Globe, LayoutDashboard, Rocket, Workflow } from 'lucide-react';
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

type MainTab = 'agent' | 'portal' | 'automation' | 'analytics' | 'deploy';

export default function App() {
  const [tab, setTab] = useState<MainTab>('agent');
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [problems, setProblems] = useState<ProblemRecord[]>(INITIAL_PROBLEMS);
  const [changes, setChanges] = useState<ChangeRequest[]>(INITIAL_CHANGES);
  const [approvals, setApprovals] = useState<ApprovalStep[]>(INITIAL_APPROVALS);
  const [kb, setKb] = useState<KnowledgeArticle[]>(INITIAL_KB);
  const [agreements, setAgreements] = useState<CustomerAgreement[]>(INITIAL_AGREEMENTS);
  const [events, setEvents] = useState<EventAlert[]>(INITIAL_EVENTS);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3600);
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
    notify('Conversation update saved to Dataverse timeline.');
  };

  const handleResolveTicket = (ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, stage: 'Resolved', slaStatus: 'Succeeded' } : t
      )
    );
    notify('Ticket resolved — CSAT survey flow queued.');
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
    notify(`Created ${nextNum} (AI Draft) for human review in Research Center.`);
  };

  const handleLogBillableTime = (businessUnit: string, minutes: number, ticketNumber: string) => {
    const hours = minutes / 60;
    setAgreements((prev) =>
      prev.map((a) =>
        a.businessUnit === businessUnit
          ? { ...a, consumedHours: Number((a.consumedHours + hours).toFixed(2)) }
          : a
      )
    );
    notify(`Approved ${minutes}m on ${ticketNumber} — deducted ${hours.toFixed(2)}h from customer entitlement.`);
  };

  const handleSimulateEvent = () => {
    const nextNum = `WP-${String(1045 + tickets.length).padStart(6, '0')}`;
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
        id: `t-${Date.now()}`,
        number: nextNum,
        title: `[Alert] ${newEvent.summary}`,
        description: 'Auto-created by Power Automate wp-event-webhook-ingestor with CMDB service impact traversal.',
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
    notify(`Monitoring webhook received — auto-created P1 Incident ${nextNum} and tagged CI-APP-PORTAL.`);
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
    notify('Change Business Process Flow advanced to next stage.');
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
    notify('Updated Known Error visibility on Power Pages Self-Service Portal.');
  };

  const handleDecideApproval = (approvalId: string, decision: 'Approved' | 'Rejected') => {
    setApprovals((prev) =>
      prev.map((a) => (a.id === approvalId ? { ...a, decision } : a))
    );
    notify(`Approval recorded as ${decision} in Dataverse.`);
  };

  const handleSubmitPortalTicket = (payload: {
    title: string;
    description: string;
    type: 'Incident' | 'Service Request';
    serviceId: string;
    answers: Record<string, string>;
  }) => {
    const nextNum = `WP-${String(1045 + tickets.length).padStart(6, '0')}`;
    setTickets((prev) => [
      {
        id: `t-${Date.now()}`,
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
    notify(`Submitted ${nextNum} from Power Pages — now live in the D365 Agent Workspace!`);
  };

  const handleDeflectWithKb = (kbId: string) => {
    setKb((prev) =>
      prev.map((a) => (a.id === kbId ? { ...a, deflections: a.deflections + 1 } : a))
    );
    notify('Ticket deflected! Knowledge deflection counter incremented in Dataverse.');
  };

  const handleVoteHelpful = (kbId: string) => {
    setKb((prev) =>
      prev.map((a) => (a.id === kbId ? { ...a, helpfulVotes: a.helpfulVotes + 1 } : a))
    );
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><Compass size={18} /></div>
          <div>
            <span className="brand-title">Waypost ITSM</span>
            <span className="brand-sub">Open Source · Dynamics 365 · Dataverse · Power Pages · Power Automate</span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Waypost Workspaces">
          <button className={`nav-tab ${tab === 'agent' ? 'active' : ''}`} onClick={() => setTab('agent')}>
            <LayoutDashboard size={15} /> D365 Agent Workspace
          </button>
          <button className={`nav-tab ${tab === 'portal' ? 'active' : ''}`} onClick={() => setTab('portal')}>
            <Globe size={15} /> Power Pages Portal
          </button>
          <button className={`nav-tab ${tab === 'automation' ? 'active' : ''}`} onClick={() => setTab('automation')}>
            <Workflow size={15} /> Power Automate &amp; Streams
          </button>
          <button className={`nav-tab ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>
            <BarChart3 size={15} /> Power BI Analytics
          </button>
          <button className={`nav-tab ${tab === 'deploy' ? 'active' : ''}`} onClick={() => setTab('deploy')}>
            <Rocket size={15} /> Deploy &amp; Schema
          </button>
        </nav>

        <div className="topbar-actions">
          <a
            className="btn btn-sm"
            href="https://github.com/jusso-dev/waypost"
            target="_blank"
            rel="noreferrer"
          >
            GitHub Repo
          </a>
          <button className="btn btn-primary btn-sm" onClick={() => setTab('deploy')}>
            Download .zip
          </button>
        </div>
      </header>

      <main className="main-container">
        {tab === 'agent' && (
          <AgentWorkspace
            tickets={tickets}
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
      </main>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
