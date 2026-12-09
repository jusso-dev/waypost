import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  Compass,
  Database,
  GitBranch,
  Globe,
  HardDrive,
  Home,
  Inbox,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Server,
  Upload,
  Workflow,
  X,
} from 'lucide-react';
import {
  ApprovalStep,
  AssetRecord,
  ChangeRequest,
  ConfigurationItem,
  CustomerAgreement,
  DiscoverySource,
  EventAlert,
  INITIAL_AGREEMENTS,
  INITIAL_APPROVALS,
  INITIAL_ASSETS,
  INITIAL_CHANGES,
  INITIAL_CIS,
  INITIAL_DISCOVERY_SOURCES,
  INITIAL_EVENTS,
  INITIAL_KB,
  INITIAL_MIGRATION_JOBS,
  INITIAL_PROBLEMS,
  INITIAL_SERVICES,
  INITIAL_TICKETS,
  KnowledgeArticle,
  MigrationJob,
  ProblemRecord,
  ServiceItem,
  Ticket,
} from './data/demoData';
import { OperationsHome } from './components/OperationsHome';
import { TicketRecordView } from './components/TicketRecordView';
import { CmdbTopologyView } from './components/CmdbTopologyView';
import { AssetDiscoveryView } from './components/AssetDiscoveryView';
import { MigrationStudioView } from './components/MigrationStudioView';
import { PortalPreview } from './components/PortalPreview';
import { AutomationStudio } from './components/AutomationStudio';
import { AnalyticsView } from './components/AnalyticsView';
import { DeployHub } from './components/DeployHub';
import { CommandPalette } from './components/CommandPalette';

type NavView =
  | 'home'
  | 'tickets'
  | 'changes'
  | 'problems'
  | 'approvals'
  | 'cmdb'
  | 'assets'
  | 'portal'
  | 'automation'
  | 'analytics'
  | 'migration'
  | 'deploy';

export default function App() {
  const [navView, setNavView] = useState<NavView>('home');
  const [openRecordTabs, setOpenRecordTabs] = useState<string[]>(['t-1']);
  const [activeTab, setActiveTab] = useState<string>('workspace'); // 'workspace' or ticket.id
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [newDrawerOpen, setNewDrawerOpen] = useState(false);

  // Live Operational State (Dataverse Sandbox Mirror)
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [cis, setCis] = useState<ConfigurationItem[]>(INITIAL_CIS);
  const [assets, setAssets] = useState<AssetRecord[]>(INITIAL_ASSETS);
  const [discoverySources, setDiscoverySources] = useState<DiscoverySource[]>(INITIAL_DISCOVERY_SOURCES);
  const [migrationJobs, setMigrationJobs] = useState<MigrationJob[]>(INITIAL_MIGRATION_JOBS);
  const [problems, setProblems] = useState<ProblemRecord[]>(INITIAL_PROBLEMS);
  const [changes, setChanges] = useState<ChangeRequest[]>(INITIAL_CHANGES);
  const [approvals, setApprovals] = useState<ApprovalStep[]>(INITIAL_APPROVALS);
  const [kb, setKb] = useState<KnowledgeArticle[]>(INITIAL_KB);
  const [agreements, setAgreements] = useState<CustomerAgreement[]>(INITIAL_AGREEMENTS);
  const [events, setEvents] = useState<EventAlert[]>(INITIAL_EVENTS);

  // Ticket Queue Filters
  const [ticketFilter, setTicketFilter] = useState<'ALL' | 'OPEN' | 'CRITICAL' | 'RISK' | 'SEC'>('ALL');
  const [buFilter, setBuFilter] = useState('ALL');
  const [queueSearch, setQueueSearch] = useState('');

  // New Ticket Drawer State
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<Ticket['type']>('Incident');
  const [newImpact, setNewImpact] = useState<Ticket['impact']>('Department / Site');
  const [newUrgency, setNewUrgency] = useState<Ticket['urgency']>('High');
  const [newServiceId, setNewServiceId] = useState(INITIAL_SERVICES[0].id);
  const [newCiId, setNewCiId] = useState(INITIAL_CIS[0].id);
  const [newBu, setNewBu] = useState('Northside Health (BU-01)');

  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdkOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (message: string, undo?: () => void) => {
    setToast({ message, undo });
    window.setTimeout(() => setToast((cur) => (cur?.message === message ? null : cur)), 5500);
  };

  const navigateTo = (view: string) => {
    setNavView(view as NavView);
    setActiveTab('workspace');
    setMobileRailOpen(false);
  };

  const openTicketTab = (ticketId: string) => {
    setOpenRecordTabs((prev) => (prev.includes(ticketId) ? prev : [...prev, ticketId]));
    setActiveTab(ticketId);
    setMobileRailOpen(false);
  };

  const closeTicketTab = (ticketId: string) => {
    setOpenRecordTabs((prev) => prev.filter((id) => id !== ticketId));
    if (activeTab === ticketId) setActiveTab('workspace');
  };

  const handleUpdateTicket = (id: string, patch: Partial<Ticket>) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const handleAddReply = (ticketId: string, text: string, channel: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, conversation: [...t.conversation, { author: 'Alex Chen', channel, text, at: 'Just now' }] }
          : t
      )
    );
  };

  const handleToggleWorkItem = (ticketId: string, workItemId: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, workItems: t.workItems.map((w) => (w.id === workItemId ? { ...w, done: !w.done } : w)) }
          : t
      )
    );
  };

  const handleResolveTicket = (ticketId: string) => {
    const prevRec = tickets.find((t) => t.id === ticketId);
    if (!prevRec) return;
    handleUpdateTicket(ticketId, { stage: 'Resolved', slaStatus: 'Succeeded' });
    showToast(`Resolved ${prevRec.number} — CSAT flow triggered.`, () => {
      handleUpdateTicket(ticketId, { stage: prevRec.stage, slaStatus: prevRec.slaStatus });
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
        category: ticket.category,
        summary: `AI KCS draft generated from ${ticket.number}. Awaiting Knowledge Manager review.`,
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

  const handleRunMicrosoftDiscovery = () => {
    const newAssetTag = `AST-${String(1511 + assets.length).padStart(6, '0')}`;
    setDiscoverySources((prev) =>
      prev.map((s) => ({
        ...s,
        lastSync: 'Just now',
        recordsDiscovered: s.recordsDiscovered + (s.id === 'disc-intune' ? 1 : 0),
        driftLogged: s.driftLogged + (s.id === 'disc-defender' ? 1 : 0),
      }))
    );
    setAssets((prev) => [
      {
        id: `ast-${Date.now()}`,
        assetTag: newAssetTag,
        name: `SYD-LT-${Math.floor(500 + Math.random() * 400)} (Discovered)`,
        serialNumber: `PF5R${Math.floor(1000 + Math.random() * 8999)}`,
        assetType: 'Laptop',
        manufacturer: 'Surface',
        model: 'Laptop 7 Business',
        osVersion: 'Windows 11 24H2 (26100.2605)',
        lifecycle: 'Deployed',
        assignedUser: 'Marcus Reid',
        businessUnit: 'Northside Health (BU-01)',
        ciId: 'ci-endpt-01',
        intuneDeviceId: `int-${Math.random().toString(16).slice(2, 10)}`,
        defenderDeviceId: `mde-${Math.random().toString(16).slice(2, 10)}`,
        compliance: 'Compliant',
        defenderExposure: 'Medium',
        warrantyEnd: '2028-11-01',
        lastSynced: 'Just now',
      },
      ...prev,
    ]);
    setCis((prev) =>
      prev.map((c) =>
        c.id === 'ci-endpt-01'
          ? {
              ...c,
              auditLog: [
                { at: 'Just now', source: 'Microsoft Intune + Defender', before: 'devices: 418, exposure_med: 12', after: 'devices: 419, exposure_med: 13' },
                ...c.auditLog,
              ],
            }
          : c
      )
    );
    showToast(`Intune & Defender sync complete — discovered ${newAssetTag} and logged CI drift.`);
  };

  const handleCreateRemediationTicket = (asset: AssetRecord) => {
    const nextNum = `WP-${String(1046 + tickets.length).padStart(6, '0')}`;
    const newId = `t-${Date.now()}`;
    setTickets((prev) => [
      {
        id: newId,
        number: nextNum,
        title: `[Remediation] ${asset.assetTag} (${asset.name}) — ${asset.compliance} / Defender ${asset.defenderExposure}`,
        description: `Triggered from Asset Register. Intune ID: ${asset.intuneDeviceId}, Defender ID: ${asset.defenderDeviceId}.`,
        type: 'Security Event',
        impact: 'Single User',
        urgency: 'High',
        priority: 'P2',
        stage: 'New',
        channel: 'Event Gateway',
        category: 'Endpoint Security',
        subcategory: 'Intune & Defender Remediation',
        assignedTo: 'Alex Chen',
        businessUnit: asset.businessUnit,
        caller: asset.assignedUser,
        callerEmail: 'security@waypost.local',
        serviceId: 'svc-endpt',
        primaryCiId: asset.ciId,
        slaRemainingMins: 240,
        slaTargetMins: 480,
        slaStatus: 'In Progress',
        sentiment: 'Neutral',
        aiSummary: `Remediation workflow opened for ${asset.assetTag} (${asset.osVersion}).`,
        resolutionNotes: '',
        answers: { assetTag: asset.assetTag, intuneCompliance: asset.compliance, defenderExposure: asset.defenderExposure },
        workItems: [{ id: `wi-${Date.now()}`, title: `Push Intune remediation script to ${asset.assetTag}`, department: 'Endpoint Ops', done: false }],
        conversation: [{ author: 'Asset Register', channel: 'Microsoft Defender', text: `Remediation ticket opened for ${asset.assetTag}.`, at: 'Just now' }],
      },
      ...prev,
    ]);
    openTicketTab(newId);
    showToast(`Created Security Event ${nextNum} for ${asset.assetTag}.`);
  };

  const handleImportMigratedTickets = (
    profileName: string,
    rows: { legacyRef: string; title: string; priority: 'P1' | 'P2' | 'P3' | 'P4'; category: string; caller: string; ciTag: string }[]
  ) => {
    const imported: Ticket[] = rows.map((r, i) => ({
      id: `t-mig-${Date.now()}-${i}`,
      number: `WP-${String(1046 + tickets.length + i).padStart(6, '0')}`,
      title: `[Migrated ${r.legacyRef}] ${r.title}`,
      description: `Imported via Waypost Migration Studio (${profileName}). Legacy key: ${r.legacyRef}.`,
      type: 'Incident',
      impact: r.priority === 'P1' ? 'Department / Site' : 'Team / Group',
      urgency: r.priority === 'P1' ? 'Critical' : r.priority === 'P2' ? 'High' : 'Normal',
      priority: r.priority,
      stage: 'Triaged',
      channel: 'Migration Importer',
      category: r.category,
      subcategory: 'Imported',
      assignedTo: 'Alex Chen',
      businessUnit: 'Northside Health (BU-01)',
      caller: r.caller.split('@')[0],
      callerEmail: r.caller,
      serviceId: 'svc-erp',
      primaryCiId: cis.find((c) => c.tag === r.ciTag)?.id || 'ci-id-01',
      slaRemainingMins: 360,
      slaTargetMins: 480,
      slaStatus: 'In Progress',
      sentiment: 'Neutral',
      aiSummary: `Migrated from legacy key ${r.legacyRef} mapped to CI ${r.ciTag}.`,
      resolutionNotes: '',
      answers: { legacyKey: r.legacyRef, sourceProfile: profileName },
      workItems: [],
      conversation: [{ author: 'Migration Importer', channel: 'Dataverse Batch', text: `Imported from ${profileName} (${r.legacyRef}).`, at: 'Just now' }],
    }));

    setTickets((prev) => [...imported, ...prev]);
    setMigrationJobs((prev) => [
      {
        id: `mig-${Date.now()}`,
        name: `Live Cutover Batch (${rows.length} rows)`,
        sourceProfile: profileName,
        targetEntity: 'wp_ticket',
        totalRows: rows.length,
        importedRows: rows.length,
        failedRows: 0,
        completedAt: 'Just now',
      },
      ...prev,
    ]);
    showToast(`Imported ${rows.length} legacy ticket(s) into Dataverse wp_ticket.`);
  };

  const handleCreateNewTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const priority: Ticket['priority'] =
      (newImpact === 'Enterprise-Wide' || newImpact === 'Department / Site') && newUrgency === 'Critical'
        ? 'P1'
        : newUrgency === 'Critical' || newUrgency === 'High'
        ? 'P2'
        : newUrgency === 'Normal'
        ? 'P3'
        : 'P4';
    const nextNum = `WP-${String(1046 + tickets.length).padStart(6, '0')}`;
    const newId = `t-${Date.now()}`;
    setTickets((prev) => [
      {
        id: newId,
        number: nextNum,
        title: newTitle.trim(),
        description: newDesc.trim() || 'Created from Service Operations Workspace.',
        type: newType,
        impact: newImpact,
        urgency: newUrgency,
        priority,
        stage: 'New',
        channel: 'Agent Workspace',
        category: 'General IT',
        subcategory: 'Triage',
        assignedTo: 'Alex Chen',
        businessUnit: newBu,
        caller: 'Alex Chen',
        callerEmail: 'alex.chen@waypost.local',
        serviceId: newServiceId,
        primaryCiId: newCiId,
        slaRemainingMins: priority === 'P1' ? 240 : 480,
        slaTargetMins: priority === 'P1' ? 240 : 480,
        slaStatus: 'In Progress',
        sentiment: 'Neutral',
        aiSummary: `New ${newType} logged directly in D365 Agent Workspace.`,
        resolutionNotes: '',
        answers: {},
        workItems: [],
        conversation: [{ author: 'Alex Chen', channel: 'Agent Workspace', text: newDesc.trim() || newTitle.trim(), at: 'Just now' }],
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewDesc('');
    setNewDrawerOpen(false);
    openTicketTab(newId);
  };

  const filteredQueueTickets = tickets.filter((t) => {
    if (buFilter !== 'ALL' && t.businessUnit !== buFilter) return false;
    if (ticketFilter === 'OPEN' && t.stage === 'Resolved') return false;
    if (ticketFilter === 'CRITICAL' && t.priority !== 'P1' && t.priority !== 'P2') return false;
    if (ticketFilter === 'RISK' && t.slaStatus !== 'Nearing Breach' && t.slaStatus !== 'Breached') return false;
    if (ticketFilter === 'SEC' && t.type !== 'Security Event') return false;
    if (queueSearch.trim()) {
      const q = queueSearch.toLowerCase();
      return t.number.toLowerCase().includes(q) || t.title.toLowerCase().includes(q) || t.caller.toLowerCase().includes(q);
    }
    return true;
  });

  const activeRecord = activeTab !== 'workspace' ? tickets.find((t) => t.id === activeTab) : null;
  const openCount = tickets.filter((t) => t.stage !== 'Resolved').length;
  const pendingApprovalCount = approvals.filter((a) => a.decision === 'Pending').length;
  const exposedAssetCount = assets.filter((a) => a.defenderExposure === 'High' || a.compliance === 'Non-Compliant').length;

  return (
    <div className="shell">
      {/* 48px Enterprise Global Chrome Bar */}
      <header className="chrome-bar">
        <div className="chrome-bar__left">
          <button
            type="button"
            className="chrome-icon-btn"
            aria-label="Toggle navigation rail"
            onClick={() => {
              if (window.innerWidth < 1024) setMobileRailOpen((o) => !o);
              else setRailCollapsed((c) => !c);
            }}
          >
            <Menu size={17} aria-hidden="true" />
          </button>

          <a
            href="#home"
            className="chrome-brand"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
          >
            <span className="chrome-brand__mark" aria-hidden="true"><Compass size={14} /></span>
            <span>Waypost</span>
          </a>

          <span className="chrome-env">
            <span className="chrome-env__dot" aria-hidden="true" />
            AU-East · Dataverse
          </span>
        </div>

        <button
          type="button"
          className="chrome-search"
          onClick={() => setCmdkOpen(true)}
          aria-label="Global workspace search (Command K)"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Search size={13} aria-hidden="true" />
            <span className="chrome-search__label">Search tickets, CIs, assets, flows…</span>
          </span>
          <span className="chrome-search__kbd">⌘K</span>
        </button>

        <div className="chrome-bar__right">
          <button type="button" className="chrome-btn-new" onClick={() => setNewDrawerOpen(true)}>
            <Plus size={14} aria-hidden="true" /> New Ticket
          </button>

          <button
            type="button"
            className="chrome-icon-btn"
            title="View correlated event alerts"
            aria-label="View alerts"
            onClick={() => navigateTo('assets')}
          >
            <Bell size={16} aria-hidden="true" />
            {events.length > 0 && <span className="chrome-badge-dot" aria-hidden="true" />}
          </button>

          <div className="chrome-avatar">
            <span className="chrome-avatar__circle">AC</span>
            <span>Alex Chen</span>
          </div>
        </div>
      </header>

      <div className="shell-body">
        {mobileRailOpen && <div className="rail-backdrop" onClick={() => setMobileRailOpen(false)} aria-hidden="true" />}

        {/* Persistent Collapsible Left Operational Navigation Rail */}
        <aside className={`rail ${railCollapsed ? 'is-collapsed' : ''} ${mobileRailOpen ? 'is-open-mobile' : ''}`} aria-label="Workspace navigation">
          <div className="rail__sections">
            <div>
              <div className="rail__group-title">Service Operations</div>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'home' ? 'is-active' : ''}`} onClick={() => navigateTo('home')}>
                <span className="rail__item-left"><Home size={15} aria-hidden="true" /><span className="rail__label">Operations Home</span></span>
              </button>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'tickets' ? 'is-active' : ''}`} onClick={() => navigateTo('tickets')}>
                <span className="rail__item-left"><Inbox size={15} aria-hidden="true" /><span className="rail__label">Incidents &amp; Requests</span></span>
                <span className="rail__count">{openCount}</span>
              </button>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'changes' ? 'is-active' : ''}`} onClick={() => navigateTo('changes')}>
                <span className="rail__item-left"><GitBranch size={15} aria-hidden="true" /><span className="rail__label">Change Kanban &amp; CAB</span></span>
                <span className="rail__count">{changes.length}</span>
              </button>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'problems' ? 'is-active' : ''}`} onClick={() => navigateTo('problems')}>
                <span className="rail__item-left"><AlertTriangle size={15} aria-hidden="true" /><span className="rail__label">Problems &amp; KEDB</span></span>
                <span className="rail__count">{problems.length}</span>
              </button>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'approvals' ? 'is-active' : ''}`} onClick={() => navigateTo('approvals')}>
                <span className="rail__item-left"><CheckCircle2 size={15} aria-hidden="true" /><span className="rail__label">Master Approvals</span></span>
                {pendingApprovalCount > 0 && <span className="rail__count rail__count--danger">{pendingApprovalCount}</span>}
              </button>
            </div>

            <div>
              <div className="rail__group-title">Assets &amp; CMDB</div>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'cmdb' ? 'is-active' : ''}`} onClick={() => navigateTo('cmdb')}>
                <span className="rail__item-left"><Server size={15} aria-hidden="true" /><span className="rail__label">CMDB Service Map</span></span>
              </button>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'assets' ? 'is-active' : ''}`} onClick={() => navigateTo('assets')}>
                <span className="rail__item-left"><HardDrive size={15} aria-hidden="true" /><span className="rail__label">Assets &amp; MS Discovery</span></span>
                {exposedAssetCount > 0 && <span className="rail__count rail__count--danger">{exposedAssetCount}</span>}
              </button>
            </div>

            <div>
              <div className="rail__group-title">Channels &amp; Platform</div>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'portal' ? 'is-active' : ''}`} onClick={() => navigateTo('portal')}>
                <span className="rail__item-left"><Globe size={15} aria-hidden="true" /><span className="rail__label">Power Pages Portal</span></span>
              </button>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'automation' ? 'is-active' : ''}`} onClick={() => navigateTo('automation')}>
                <span className="rail__item-left"><Workflow size={15} aria-hidden="true" /><span className="rail__label">Power Automate</span></span>
                <span className="rail__count">15</span>
              </button>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'analytics' ? 'is-active' : ''}`} onClick={() => navigateTo('analytics')}>
                <span className="rail__item-left"><BarChart3 size={15} aria-hidden="true" /><span className="rail__label">Power BI Analytics</span></span>
              </button>
            </div>

            <div>
              <div className="rail__group-title">Administration</div>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'migration' ? 'is-active' : ''}`} onClick={() => navigateTo('migration')}>
                <span className="rail__item-left"><Upload size={15} aria-hidden="true" /><span className="rail__label">ITSM Migration Studio</span></span>
              </button>
              <button type="button" className={`rail__item ${activeTab === 'workspace' && navView === 'deploy' ? 'is-active' : ''}`} onClick={() => navigateTo('deploy')}>
                <span className="rail__item-left"><Database size={15} aria-hidden="true" /><span className="rail__label">Schema &amp; Deploy</span></span>
              </button>
            </div>
          </div>

          <div className="rail__foot">
            <span className="rail__foot-meta">MIT · v1.0.0</span>
            <a href="https://github.com/jusso-dev/waypost" target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
        </aside>

        {/* Main Multi-Tab Operational Workspace */}
        <main className="workspace-main">
          {/* Multi-Session Record Tab Bar */}
          <div className="session-tabs" role="tablist" aria-label="Open workspace tabs">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'workspace'}
              className={`session-tab ${activeTab === 'workspace' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('workspace')}
            >
              <Home size={13} aria-hidden="true" />
              <span>Workspace</span>
            </button>

            {openRecordTabs.map((tid) => {
              const rec = tickets.find((t) => t.id === tid);
              if (!rec) return null;
              return (
                <div
                  key={tid}
                  role="tab"
                  aria-selected={activeTab === tid}
                  className={`session-tab ${activeTab === tid ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tid)}
                >
                  <span className={`pill__dot`} style={{ backgroundColor: rec.priority === 'P1' ? 'var(--color-danger)' : rec.priority === 'P2' ? 'var(--color-warn)' : 'var(--color-accent)' }} />
                  <span className="mono">{rec.number}</span>
                  <button
                    type="button"
                    className="session-tab__close"
                    aria-label={`Close ${rec.number}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTicketTab(tid);
                    }}
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="workspace-content">
            {activeRecord ? (
              <TicketRecordView
                ticket={activeRecord}
                services={services}
                cis={cis}
                kb={kb}
                agreements={agreements}
                events={events}
                onUpdateTicket={handleUpdateTicket}
                onAddReply={handleAddReply}
                onToggleWorkItem={handleToggleWorkItem}
                onResolveTicket={handleResolveTicket}
                onGenerateKcsDraft={handleGenerateKcsDraft}
                onLogBillableTime={handleLogBillableTime}
              />
            ) : (
              <>
                {navView === 'home' && (
                  <OperationsHome
                    tickets={tickets}
                    services={services}
                    approvals={approvals}
                    events={events}
                    assets={assets}
                    discoverySources={discoverySources}
                    onOpenTicket={openTicketTab}
                    onNavigate={navigateTo}
                    onDecideApproval={(id, dec) => setApprovals((p) => p.map((a) => (a.id === id ? { ...a, decision: dec } : a)))}
                  />
                )}

                {navView === 'tickets' && (
                  <div>
                    <div className="page-head">
                      <div>
                        <h1 className="page-head__title">Incidents &amp; Service Requests</h1>
                        <p className="page-head__sub">Dataverse <span className="mono">wp_ticket</span> · Click any row to open full Dynamics 365 record tab</p>
                      </div>
                      <button type="button" className="btn btn--primary btn--sm" onClick={() => setNewDrawerOpen(true)}>
                        <Plus size={13} aria-hidden="true" /> New Ticket
                      </button>
                    </div>

                    <section className="panel">
                      <div className="filter-bar">
                        <div className="filter-pills">
                          {(
                            [
                              ['ALL', `All (${tickets.length})`],
                              ['OPEN', `Open (${openCount})`],
                              ['CRITICAL', 'P1 / P2'],
                              ['RISK', 'SLA At Risk'],
                              ['SEC', 'Defender / Security'],
                            ] as const
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              type="button"
                              className={`filter-pill ${ticketFilter === id ? 'is-active' : ''}`}
                              onClick={() => setTicketFilter(id)}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <select
                            className="select"
                            style={{ width: 'auto', minHeight: 30, paddingBlock: 4 }}
                            value={buFilter}
                            onChange={(e) => setBuFilter(e.target.value)}
                            aria-label="Filter Business Unit"
                          >
                            <option value="ALL">All Business Units</option>
                            <option value="Northside Health (BU-01)">Northside Health (BU-01)</option>
                            <option value="Harbour Logistics (BU-02)">Harbour Logistics (BU-02)</option>
                          </select>
                          <input
                            className="input"
                            style={{ width: 200, minHeight: 30, paddingBlock: 4 }}
                            type="search"
                            placeholder="Filter queue…"
                            value={queueSearch}
                            onChange={(e) => setQueueSearch(e.target.value)}
                            aria-label="Search tickets"
                          />
                        </div>
                      </div>

                      <div className="panel__body panel__body--flush table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Number <ArrowUpDown size={11} aria-hidden="true" /></th>
                              <th>Short Description</th>
                              <th>Type</th>
                              <th>Priority</th>
                              <th>State</th>
                              <th>Assigned To</th>
                              <th>SLA</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredQueueTickets.map((t) => (
                              <tr key={t.id} className="is-clickable" onClick={() => openTicketTab(t.id)}>
                                <td><button type="button" className="record-link">{t.number}</button></td>
                                <td>
                                  <div style={{ fontWeight: 500, color: 'var(--color-ink)' }}>{t.title}</div>
                                  <div className="muted" style={{ fontSize: 11.5 }}>{t.businessUnit} · {t.caller} · {t.channel}</div>
                                </td>
                                <td><span className={`pill ${t.type === 'Security Event' ? 'pill--danger' : ''}`}>{t.type}</span></td>
                                <td>
                                  <span className={`pill ${t.priority === 'P1' ? 'pill--p1' : t.priority === 'P2' ? 'pill--p2' : 'pill--p3'}`}>
                                    <span className="pill__dot" /> {t.priority}
                                  </span>
                                </td>
                                <td><span className="pill">{t.stage}</span></td>
                                <td className="muted">{t.assignedTo}</td>
                                <td>
                                  <span className={`pill ${t.slaStatus === 'Nearing Breach' ? 'pill--warn' : t.slaStatus === 'Breached' ? 'pill--danger' : 'pill--ok'}`}>
                                    {t.stage === 'Resolved' ? 'Met' : `${t.slaRemainingMins}m`}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </div>
                )}

                {navView === 'changes' && (
                  <div>
                    <div className="page-head">
                      <div>
                        <h1 className="page-head__title">Change Management Kanban &amp; Deployment Work Plans</h1>
                        <p className="page-head__sub">Standard, Normal, and Emergency changes governed by Dataverse Business Process Flows</p>
                      </div>
                    </div>
                    <div className="kanban">
                      {(['Draft', 'Impact Assessment', 'CAB Authorization', 'Scheduled', 'Closed'] as ChangeRequest['stage'][]).map((stage) => {
                        const colItems = changes.filter((c) => c.stage === stage);
                        return (
                          <div key={stage} className="kanban__col">
                            <div className="kanban__head">
                              <span>{stage}</span>
                              <span className="mono">{colItems.length}</span>
                            </div>
                            {colItems.map((chg) => (
                              <article key={chg.id} className="kanban__card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span className="mono" style={{ fontSize: 11.5, color: 'var(--color-accent)', fontWeight: 600 }}>{chg.number}</span>
                                  <span className={`pill ${chg.type === 'Emergency' ? 'pill--danger' : chg.type === 'Normal' ? 'pill--warn' : 'pill--ok'}`}>{chg.type}</span>
                                </div>
                                <div style={{ fontWeight: 600, color: 'var(--color-ink)', marginBlock: 6, fontSize: 13 }}>{chg.title}</div>
                                <div className="mono muted" style={{ fontSize: 11, marginBottom: 8 }}>
                                  Risk {chg.riskScore}/100 · {chg.plannedWindow}
                                </div>
                                <div style={{ fontSize: 12, marginBottom: 8 }}>
                                  {chg.workPlan.map((step, i) => (
                                    <label key={i} style={{ display: 'flex', gap: 6, marginBottom: 4, cursor: 'pointer' }}>
                                      <input
                                        type="checkbox"
                                        style={{ accentColor: 'var(--color-accent)', marginTop: 2 }}
                                        checked={step.done}
                                        onChange={() =>
                                          setChanges((prev) =>
                                            prev.map((c) =>
                                              c.id === chg.id
                                                ? { ...c, workPlan: c.workPlan.map((w, wi) => (wi === i ? { ...w, done: !w.done } : w)) }
                                                : c
                                            )
                                          )
                                        }
                                      />
                                      <span style={{ textDecoration: step.done ? 'line-through' : 'none', opacity: step.done ? 0.6 : 1 }}>
                                        {step.step}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                                {chg.stage !== 'Closed' && (
                                  <button
                                    type="button"
                                    className="btn btn--primary btn--sm"
                                    onClick={() => {
                                      const order: ChangeRequest['stage'][] = ['Draft', 'Impact Assessment', 'CAB Authorization', 'Scheduled', 'Closed'];
                                      setChanges((prev) =>
                                        prev.map((c) => {
                                          if (c.id !== chg.id) return c;
                                          const next = order[Math.min(order.length - 1, order.indexOf(c.stage) + 1)];
                                          return { ...c, stage: next, outcomeSuccess: next === 'Closed' ? true : c.outcomeSuccess };
                                        })
                                      );
                                    }}
                                  >
                                    Advance BPF Stage →
                                  </button>
                                )}
                              </article>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {navView === 'problems' && (
                  <div>
                    <div className="page-head">
                      <div>
                        <h1 className="page-head__title">Problems &amp; Known Error Database (KEDB)</h1>
                        <p className="page-head__sub">Publish verified workarounds directly to Power Pages to deflect incoming incident volume</p>
                      </div>
                    </div>
                    <div className="grid-2">
                      {problems.map((p) => (
                        <section key={p.id} className="panel">
                          <div className="panel__head">
                            <div>
                              <span className="mono" style={{ color: 'var(--color-accent)', fontSize: 11.5 }}>{p.number}</span>
                              <h2 className="panel__title">{p.title}</h2>
                            </div>
                            <span className="pill mono">{p.linkedIncidents} incidents</span>
                          </div>
                          <div className="panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                            <p><strong style={{ color: 'var(--color-ink)' }}>Root cause:</strong> {p.rootCause}</p>
                            <p><strong style={{ color: 'var(--color-ink)' }}>Workaround:</strong> {p.workaround}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                              <span className={`pill ${p.publishOnPortal ? 'pill--ok' : ''}`}>
                                {p.publishOnPortal ? 'Published on Power Pages' : 'Internal Only'}
                              </span>
                              <button
                                type="button"
                                className="btn btn--sm"
                                onClick={() => setProblems((prev) => prev.map((x) => (x.id === p.id ? { ...x, publishOnPortal: !x.publishOnPortal } : x)))}
                              >
                                <BookOpen size={12} aria-hidden="true" /> {p.publishOnPortal ? 'Hide from Portal' : 'Publish Known Error'}
                              </button>
                            </div>
                          </div>
                        </section>
                      ))}
                    </div>
                  </div>
                )}

                {navView === 'approvals' && (
                  <div>
                    <div className="page-head">
                      <div>
                        <h1 className="page-head__title">Master Approvals Queue</h1>
                        <p className="page-head__sub">Serial, Parallel, and Pre-Conditional approvals synced with Teams, Outlook, and Power Pages</p>
                      </div>
                    </div>
                    <div className="grid-2">
                      {approvals.map((ap) => (
                        <section key={ap.id} className="panel">
                          <div className="panel__head">
                            <span className="mono" style={{ color: 'var(--color-accent)', fontSize: 12 }}>{ap.reference}</span>
                            <span className={`pill ${ap.decision === 'Approved' ? 'pill--ok' : ap.decision === 'Rejected' ? 'pill--danger' : 'pill--warn'}`}>
                              {ap.decision}
                            </span>
                          </div>
                          <div className="panel__body">
                            <h2 className="panel__title" style={{ marginBottom: 6 }}>{ap.title}</h2>
                            <p className="muted" style={{ fontSize: 12.5, marginBottom: 12 }}>
                              {ap.mode} ({ap.rule}) · {ap.approver} · Due {ap.dueAt}
                            </p>
                            {ap.decision === 'Pending' && (
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button type="button" className="btn btn--primary btn--sm" onClick={() => setApprovals((p) => p.map((a) => (a.id === ap.id ? { ...a, decision: 'Approved' } : a)))}>
                                  Approve
                                </button>
                                <button type="button" className="btn btn--danger btn--sm" onClick={() => setApprovals((p) => p.map((a) => (a.id === ap.id ? { ...a, decision: 'Rejected' } : a)))}>
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        </section>
                      ))}
                    </div>
                  </div>
                )}

                {navView === 'cmdb' && <CmdbTopologyView cis={cis} services={services} />}

                {navView === 'assets' && (
                  <AssetDiscoveryView
                    assets={assets}
                    discoverySources={discoverySources}
                    onRunMicrosoftDiscovery={handleRunMicrosoftDiscovery}
                    onCreateRemediationTicket={handleCreateRemediationTicket}
                  />
                )}

                {navView === 'portal' && (
                  <PortalPreview
                    tickets={tickets}
                    services={services}
                    problems={problems}
                    kb={kb}
                    approvals={approvals}
                    onSubmitPortalTicket={(payload) => {
                      const nextNum = `WP-${String(1046 + tickets.length).padStart(6, '0')}`;
                      const newId = `t-${Date.now()}`;
                      setTickets((prev) => [
                        {
                          id: newId,
                          number: nextNum,
                          title: payload.title,
                          description: payload.description,
                          type: payload.type,
                          impact: 'Single User',
                          urgency: payload.type === 'Incident' ? 'High' : 'Normal',
                          priority: payload.type === 'Incident' ? 'P2' : 'P3',
                          stage: 'New',
                          channel: 'Power Pages Portal',
                          category: 'Self-Service',
                          subcategory: payload.type,
                          assignedTo: 'Unassigned',
                          businessUnit: 'Harbour Logistics (BU-02)',
                          caller: 'Portal Contact',
                          callerEmail: 'user@harbour.example',
                          serviceId: payload.serviceId,
                          primaryCiId: 'ci-id-01',
                          slaRemainingMins: 480,
                          slaTargetMins: 480,
                          slaStatus: 'In Progress',
                          sentiment: 'Neutral',
                          aiSummary: `Submitted from Power Pages Portal (${payload.type}).`,
                          resolutionNotes: '',
                          answers: payload.answers,
                          workItems: [],
                          conversation: [{ author: 'Portal Contact', channel: 'Power Pages Portal', text: payload.description, at: 'Just now' }],
                        },
                        ...prev,
                      ]);
                      showToast(`Portal ticket ${nextNum} created — open in Agent Workspace.`);
                    }}
                    onDeflectWithKb={(id) => setKb((prev) => prev.map((k) => (k.id === id ? { ...k, deflections: k.deflections + 1 } : k)))}
                    onVoteHelpful={(id) => setKb((prev) => prev.map((k) => (k.id === id ? { ...k, helpfulVotes: k.helpfulVotes + 1 } : k)))}
                    onDecideApproval={(id, dec) => setApprovals((p) => p.map((a) => (a.id === id ? { ...a, decision: dec } : a)))}
                    onOpenTicket={openTicketTab}
                  />
                )}

                {navView === 'automation' && <AutomationStudio />}

                {navView === 'analytics' && (
                  <AnalyticsView
                    tickets={tickets}
                    changes={changes}
                    services={services}
                    kb={kb}
                    agreements={agreements}
                    assets={assets}
                  />
                )}

                {navView === 'migration' && (
                  <MigrationStudioView jobs={migrationJobs} onImportTickets={handleImportMigratedTickets} />
                )}

                {navView === 'deploy' && <DeployHub />}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Slide-Over + New Ticket Drawer */}
      {newDrawerOpen && (
        <div className="drawer-wrap">
          <div className="drawer-backdrop" onClick={() => setNewDrawerOpen(false)} aria-hidden="true" />
          <form className="drawer-panel" role="dialog" aria-modal="true" aria-label="Create new ticket" onSubmit={handleCreateNewTicket}>
            <div className="drawer-panel__head">
              <h2 className="panel__title">New Incident / Request (wp_ticket)</h2>
              <button type="button" className="btn btn--sm" onClick={() => setNewDrawerOpen(false)} aria-label="Close">
                <X size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="drawer-panel__body">
              <div className="field">
                <label htmlFor="nt-type" className="field__label">Record Type</label>
                <select id="nt-type" className="select" value={newType} onChange={(e) => setNewType(e.target.value as Ticket['type'])}>
                  <option value="Incident">Incident</option>
                  <option value="Service Request">Service Request</option>
                  <option value="Security Event">Security Event</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="nt-title" className="field__label">Short Description</label>
                <input id="nt-title" className="input" required placeholder="Brief summary of the issue or request…" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="nt-imp" className="field__label">Impact</label>
                  <select id="nt-imp" className="select" value={newImpact} onChange={(e) => setNewImpact(e.target.value as Ticket['impact'])}>
                    <option value="Enterprise-Wide">Enterprise-Wide</option>
                    <option value="Department / Site">Department / Site</option>
                    <option value="Team / Group">Team / Group</option>
                    <option value="Single User">Single User</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="nt-urg" className="field__label">Urgency</label>
                  <select id="nt-urg" className="select" value={newUrgency} onChange={(e) => setNewUrgency(e.target.value as Ticket['urgency'])}>
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="nt-bu" className="field__label">Business Unit</label>
                <select id="nt-bu" className="select" value={newBu} onChange={(e) => setNewBu(e.target.value)}>
                  <option value="Northside Health (BU-01)">Northside Health (BU-01)</option>
                  <option value="Harbour Logistics (BU-02)">Harbour Logistics (BU-02)</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="nt-svc" className="field__label">Impacted Service</label>
                <select id="nt-svc" className="select" value={newServiceId} onChange={(e) => setNewServiceId(e.target.value)}>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="nt-ci" className="field__label">Primary Configuration Item</label>
                <select id="nt-ci" className="select" value={newCiId} onChange={(e) => setNewCiId(e.target.value)}>
                  {cis.map((c) => <option key={c.id} value={c.id}>{c.tag} — {c.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="nt-desc" className="field__label">Details</label>
                <textarea id="nt-desc" className="textarea" rows={4} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
              </div>
            </div>
            <div className="drawer-panel__foot">
              <button type="button" className="btn" onClick={() => setNewDrawerOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary">Create &amp; Open Record</button>
            </div>
          </form>
        </div>
      )}

      <CommandPalette
        open={cmdkOpen}
        onClose={() => setCmdkOpen(false)}
        tickets={tickets}
        assets={assets}
        onNavigateView={navigateTo}
        onOpenTicket={openTicketTab}
        onOpenNewDrawer={() => setNewDrawerOpen(true)}
        onRunDiscovery={handleRunMicrosoftDiscovery}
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
