import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Copy,
  Download,
  Layers,
  Lock,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import modelData from './data/dataverse-model.json';
import flowsCatalog from './data/flows-catalog.json';

interface EntityDef {
  logicalName: string;
  displayName: string;
  description: string;
  columns: { name: string }[];
}

interface FlowDef {
  id: string;
  file: string;
  displayName: string;
  category: string;
  triggerSummary: string;
}

interface Suite {
  id: string;
  label: string;
  tag: string;
  summary: string;
  points: { title: string; body: string }[];
  components: string[];
}

const SUITES: Suite[] = [
  {
    id: 'desk',
    label: 'Service Desk & Fulfilment',
    tag: 'INCIDENT · REQUEST · PCF PANES',
    summary:
      'Capture, prioritise, route, and resolve Incidents and Service Requests inside a unified Dynamics 365 Model-Driven App without configuration sprawl.',
    points: [
      {
        title: 'Multi-Channel Intake',
        body: 'Ingest tickets from the Power Pages portal, shared Exchange mailboxes, Outlook Add-in taskpane, Microsoft Teams, Copilot Studio, or monitoring webhooks.',
      },
      {
        title: 'Impact × Urgency Matrix',
        body: 'Automatic P1–P4 prioritisation linked to customer agreements, business hours, and tiered SLA countdown targets.',
      },
      {
        title: 'Conditional Service Catalogue',
        body: 'Define reusable Request Offerings with dynamic conditional questions and parallel IT, HR, and Finance fulfilment work items under one ticket.',
      },
      {
        title: '8 PCF Productivity Side Panes',
        body: 'Ticket Brief & Sentiment, Live Stopwatch, Conversation Thread, Contacts & Entitlement, KCS Research Center, Answers, Services/CIs, and Correlated Events.',
      },
    ],
    components: ['wp_ticket', 'wp_requestoffering', 'wp_workitem', 'wp_surveyresponse', 'TicketProductivityPane PCF', 'Outlook Add-in'],
  },
  {
    id: 'governance',
    label: 'Change, Problem & Approvals',
    tag: 'BPF · CAB · KEDB · APPROVALS',
    summary:
      'Govern Standard, Normal, and Emergency changes on Dynamics 365 Business Process Flows while deflecting recurring incidents through a published Known Error Database.',
    points: [
      {
        title: 'Change Lifecycle & Work Plans',
        body: 'Structured Draft → Assess → CAB Authorize → Schedule → Implement → Review stages with reusable deployment checklist templates and portal Change Notices.',
      },
      {
        title: 'Conditional Impact Assessments',
        body: 'Dynamic risk questionnaires show only relevant questions and calculate change risk scores directly on the change record.',
      },
      {
        title: 'Advanced Multi-Step Approvals',
        body: 'Serial, Parallel, and Pre-Conditional chains supporting First to Respond, Everyone Must Approve, or Majority rules across Teams, Email, and external portal contacts.',
      },
      {
        title: 'Problem & Known Error Deflection',
        body: 'Link recurring incidents to root causes and publish verified workarounds directly to the Power Pages portal to prevent repeat tickets.',
      },
    ],
    components: ['wp_changerequest', 'wp_workplan', 'wp_impactassessment', 'wp_problem', 'wp_approvalpolicy', 'wp_approvalstep'],
  },
  {
    id: 'cmdb',
    label: 'CMDB, Assets & Microsoft Discovery',
    tag: 'ITAM · INTUNE · DEFENDER · ENTRA',
    summary:
      'Maintain a single, self-updating Hardware & Software Asset Register and CMDB synced natively from your Microsoft 365 and Azure tenant.',
    points: [
      {
        title: 'Hardware & Software Asset Register',
        body: 'Track serial numbers, models, OS builds, lifecycle stages, assigned contacts, warranties, and software licence pools in Dataverse.',
      },
      {
        title: 'Microsoft Intune & Defender Sync',
        body: 'Scheduled Managed-Identity flows pull Intune compliance and Defender for Endpoint exposure scores, opening Security Event tickets for high-risk devices.',
      },
      {
        title: 'Service Mapping & Blast Radius',
        body: 'Map Configuration Items to Business, Technical, and Managed Services so monitoring alerts automatically identify impacted services.',
      },
      {
        title: 'Before & After CI Drift Audit',
        body: 'Every manual or discovered configuration change writes a structured before/after snapshot into wp_ciauditlog for audit compliance.',
      },
    ],
    components: ['wp_asset', 'wp_configurationitem', 'wp_cirelationship', 'wp_ciauditlog', 'wp_discoverysource', 'wp_service'],
  },
  {
    id: 'portal',
    label: 'Power Pages Self-Service Portal',
    tag: 'ENHANCED DATA MODEL V2 · ENTRA ID',
    summary:
      'A responsive, brandable customer and employee portal built on Power Pages Enhanced Data Model v2 with direct Dataverse FetchXML and least-privilege Table Permissions.',
    points: [
      {
        title: 'Real-Time Knowledge Deflection',
        body: 'As users describe an issue, matching KCS articles and published Known Errors surface live to resolve problems before a ticket is raised.',
      },
      {
        title: 'External Contact Portal Approvals',
        body: 'External customer managers review and approve Changes or Service Requests directly in the portal without needing an internal Power Apps seat.',
      },
      {
        title: 'Entra ID & External ID Auth',
        body: 'Pre-configured for Microsoft Entra ID and Entra External ID with local login disabled and strict Contact-scoped and Account-scoped Dataverse isolation.',
      },
      {
        title: 'Live Service Health & CSAT',
        body: 'Publishes 30-day service availability, planned maintenance notices, ticket status tracking, and post-resolution satisfaction surveys.',
      },
    ],
    components: ['power-pages/waypost-portal', 'Liquid + FetchXML Templates', 'Table Permissions', 'Web Roles', 'wp_announcement'],
  },
  {
    id: 'automation',
    label: 'Automation, SLAs & Billing',
    tag: '15 CLOUD FLOWS · STREAMS · ENTITLEMENTS',
    summary:
      'Combine 15 event-driven Power Automate Cloud Flows with Dataverse-backed Automation Streams designed for multi-month, 50+ step enterprise workflows.',
    points: [
      {
        title: 'Long-Running Automation Streams',
        body: 'Persist DAG state in Dataverse so onboarding and provisioning processes with 30-day/60-day timers, approvals, and parallel tasks never hit 30-day flow limits.',
      },
      {
        title: 'Business-Hours SLAs & Escalation',
        body: 'Define regional business hours, holiday calendars, and per-customer SLA policies with 75% warning flags and automated Teams breach escalations.',
      },
      {
        title: 'Recurring Procedures Scheduler',
        body: 'Generate scheduled preventive maintenance tickets, compliance audits, or standard changes automatically on Daily, Weekly, Monthly, or Quarterly cadences.',
      },
      {
        title: 'Stopwatch Time Capture & Entitlements',
        body: 'Record billable and non-billable work directly from the ticket pane, route for billing approval, and burn approved hours against Customer Agreements.',
      },
    ],
    components: ['wp_automationstream', 'wp_automationrun', 'wp_recurringschedule', 'wp_agreement', 'wp_slapolicy', 'wp_timeentry'],
  },
  {
    id: 'ai',
    label: 'AI, Power BI & Open Gateways',
    tag: 'COPILOT STUDIO · TMDL · WEBHOOKS',
    summary:
      'Extend Waypost with opt-in regional AI assistance, zero-warehouse Power BI executive reporting, and open HTTPS webhook gateways with zero vendor lock-in.',
    points: [
      {
        title: 'Opt-In Regional AI & KCS Drafting',
        body: 'Disabled by default for strict data residency. When enabled against your regional endpoint, classifies tickets, updates Ticket Briefs, flags sentiment, and drafts KCS articles for human review.',
      },
      {
        title: 'Copilot Studio Teams Agent Blueprint',
        body: 'Declarative conversational agent grounded strictly in published Knowledge Articles that requires explicit user confirmation before logging a ticket.',
      },
      {
        title: 'Direct-to-Dataverse Power BI',
        body: 'PBIP / TMDL semantic model connects straight to the Dataverse TDS endpoint — Service Desk Workload, SLA Compliance, Change Success, Availability, and Entitlement Burn.',
      },
      {
        title: 'Open Event & Issue-Sync Gateways',
        body: 'Signed JSON webhooks ingest alerts from any monitoring stack and sync engineering work items bi-directionally without proprietary connector fees.',
      },
    ],
    components: ['copilot-studio/', 'power-bi/WaypostAnalytics.pbip', 'wp-event-webhook-ingestor', 'wp-external-issue-sync', 'wp-ai-triage-and-kcs-draft'],
  },
];

const FAQS = [
  {
    q: 'Does Waypost require Dynamics 365 Customer Service licences?',
    a: 'No. Waypost installs into either a standard Power Apps Dataverse environment or an existing Dynamics 365 environment. It uses its own custom wp_* tables alongside native Dataverse Account, Contact, Team, and Business Unit tables, avoiding expensive Dynamics 365 add-on seats when you do not need them.',
  },
  {
    q: 'Can we keep all data strictly inside Australia or our own regional geography?',
    a: 'Yes. Waypost has no external SaaS backend and holds zero customer data. All 28 Dataverse tables, 15 Power Automate flows, and Power Pages reads/writes run inside your own Microsoft Power Platform geography (such as Australia East in New South Wales and Australia Southeast in Victoria). AI features default to off until you point wp_AiEndpointUrl at an approved regional endpoint.',
  },
  {
    q: 'How do upgrades work once we add custom fields, forms, or flows?',
    a: 'Follow standard Power Platform solution layering: import WaypostCore as a managed layer in production and place all organisation-specific columns, views, business rules, and extra flows in a separate unmanaged solution above it. Future Waypost releases upgrade cleanly without overwriting your customisations.',
  },
  {
    q: 'Can Managed Service Providers (MSPs) run multiple customers in one environment?',
    a: 'Yes. Waypost ships 6 least-privilege Dataverse Security Roles scoped around native Business Units. Assign each customer its own child Business Unit, Customer Agreement, SLA Policy, and Business Hours calendar, while Power Pages Table Permissions strictly isolate each customer contact to their own records.',
  },
  {
    q: 'How do we migrate historical tickets, knowledge, and CIs from our legacy ITSM tool?',
    a: 'Export your legacy records to CSV or JSON and run scripts/migrate-itsm.mjs. The CLI auto-maps common enterprise ITSM and service-desk column aliases (number, issue_key, short_description, summary, priority, state, cmdb_ci, caller_id) into validated Dataverse Web API import batches and logs every batch in wp_migrationjob.',
  },
  {
    q: 'How does Microsoft Intune and Defender CMDB discovery work without third-party agents?',
    a: 'Three shipped Power Automate flows authenticate via Managed Identity to Microsoft Graph (/deviceManagement/managedDevices, /users, /applications), Microsoft Defender for Endpoint (/api/machines), and Azure Resource Graph. Discovered devices and cloud resources upsert directly into wp_asset and wp_configurationitem with automatic before/after CI drift tracking.',
  },
];

const DEPLOY_CLI = `git clone https://github.com/jusso-dev/waypost.git
cd waypost
npm run validate && npm run pack

# Deploy into your Dataverse / Dynamics 365 tenant (Australia East or any geo)
pac auth create --environment https://<your-org>.crm6.dynamics.com
./scripts/deploy.sh --env https://<your-org>.crm6.dynamics.com --seed-sample-data`;

const MIGRATE_CLI = `# Dry-run validate a legacy ITSM CSV or JSON export
node scripts/migrate-itsm.mjs --input ./legacy-incidents.csv --dry-run

# Generate Dataverse Web API batch import payload
node scripts/migrate-itsm.mjs --input ./legacy-incidents.csv --out ./dataverse-import.json`;

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSuiteId, setActiveSuiteId] = useState<string>(SUITES[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showSchemaRef, setShowSchemaRef] = useState(false);
  const [showFlowsRef, setShowFlowsRef] = useState(false);
  const [deployCopied, setDeployCopied] = useState(false);
  const [migrateCopied, setMigrateCopied] = useState(false);

  const entities = modelData.entities as EntityDef[];
  const flows = flowsCatalog as FlowDef[];
  const activeSuite = SUITES.find((s) => s.id === activeSuiteId) || SUITES[0];

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      window.setTimeout(() => setter(false), 2400);
    } catch {
      setter(false);
    }
  };

  return (
    <div>
      {/* N1b Enterprise Sticky Navigation */}
      <header className="site-nav">
        <div className="container site-nav__inner">
          <a href="#top" className="brand">
            <span className="brand__mark" aria-hidden="true"><Compass size={16} /></span>
            <span>Waypost</span>
            <span className="brand__tag">MIT · v1.0.0</span>
          </a>

          <nav className="site-nav__links" aria-label="Primary navigation">
            <a className="site-nav__link" href="#platform">Platform</a>
            <a className="site-nav__link" href="#capabilities">Capabilities</a>
            <a className="site-nav__link" href="#discovery-migration">Discovery &amp; Migration</a>
            <a className="site-nav__link" href="#licensing">Licensing</a>
            <a className="site-nav__link" href="#deploy">Deploy</a>
          </nav>

          <div className="site-nav__actions">
            <a
              className="btn btn--sm nav-github-desktop"
              href="https://github.com/jusso-dev/waypost"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <a className="btn btn--primary btn--sm" href="#deploy">
              <Download size={14} aria-hidden="true" /> Download v1.0.0
            </a>
            <button
              type="button"
              className="nav-menu-btn"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-menu" aria-label="Mobile navigation">
            <a href="#platform" onClick={() => setMobileMenuOpen(false)}>Platform</a>
            <a href="#capabilities" onClick={() => setMobileMenuOpen(false)}>Capabilities</a>
            <a href="#discovery-migration" onClick={() => setMobileMenuOpen(false)}>Discovery &amp; Migration</a>
            <a href="#licensing" onClick={() => setMobileMenuOpen(false)}>Licensing</a>
            <a href="#deploy" onClick={() => setMobileMenuOpen(false)}>Deploy &amp; Downloads</a>
            <a href="https://github.com/jusso-dev/waypost" target="_blank" rel="noreferrer">GitHub Repository ↗</a>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero — H2 Split Diptych (7/5) with Architectural 4-Layer Platform Blueprint */}
        <section className="hero">
          <div className="container hero__grid">
            <div>
              <div className="hero__status">
                <span className="hero__status-dot" aria-hidden="true" />
                <span>Open Source · Built for Dynamics 365 &amp; Microsoft Dataverse</span>
              </div>

              <h1 className="hero__title">Enterprise ITSM. Inside your Microsoft tenant.</h1>

              <p className="hero__lede">
                Full-lifecycle Incident, Request, Problem, Change, CMDB, Asset Register, and
                Self-Service Portal — architected natively on Dataverse, Power Pages, and Power
                Automate. Zero per-seat vendor fees. Zero external data hosting.
              </p>

              <div className="hero__cta-row">
                <a className="btn btn--primary" href="#deploy">
                  <Download size={16} aria-hidden="true" /> Download Solution v1.0.0
                </a>
                <a
                  className="text-cta"
                  href="https://github.com/jusso-dev/waypost"
                  target="_blank"
                  rel="noreferrer"
                >
                  Inspect Source on GitHub <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>

              <div className="hero__proof" aria-label="Verified repository architecture counts">
                <div>
                  <div className="proof-stat__val">{entities.length}</div>
                  <div className="proof-stat__label">Dataverse tables</div>
                </div>
                <div>
                  <div className="proof-stat__val">{flows.length}</div>
                  <div className="proof-stat__label">Power Automate flows</div>
                </div>
                <div>
                  <div className="proof-stat__val">6</div>
                  <div className="proof-stat__label">Security roles</div>
                </div>
                <div>
                  <div className="proof-stat__val">$0</div>
                  <div className="proof-stat__label">Seat minimum (MIT)</div>
                </div>
              </div>
            </div>

            {/* 4-Layer Architectural Platform Blueprint */}
            <div className="blueprint" aria-label="Waypost four-layer Microsoft platform architecture">
              <div className="blueprint__head">
                <span>WAYPOST REFERENCE ARCHITECTURE</span>
                <span>100% TENANT-RESIDENT</span>
              </div>

              <div className="blueprint__layer">
                <div className="blueprint__layer-top">
                  <span className="blueprint__layer-title">1. Channels &amp; Self-Service Experience</span>
                  <span className="blueprint__layer-tag">ENGAGEMENT</span>
                </div>
                <div className="blueprint__chips">
                  <span className="blueprint__chip">Power Pages Portal v2</span>
                  <span className="blueprint__chip">Dynamics 365 Agent App</span>
                  <span className="blueprint__chip">8 PCF Side Panes</span>
                  <span className="blueprint__chip">Outlook Add-in</span>
                  <span className="blueprint__chip">Copilot Studio / Teams</span>
                </div>
              </div>

              <div className="blueprint__layer">
                <div className="blueprint__layer-top">
                  <span className="blueprint__layer-title">2. Automation &amp; Orchestration Engine</span>
                  <span className="blueprint__layer-tag">POWER AUTOMATE</span>
                </div>
                <div className="blueprint__chips">
                  <span className="blueprint__chip">15 Cloud Flows</span>
                  <span className="blueprint__chip">Long-Running Streams</span>
                  <span className="blueprint__chip">Multi-Step Approvals</span>
                  <span className="blueprint__chip">SLA Escalations</span>
                  <span className="blueprint__chip">Webhook Gateways</span>
                </div>
              </div>

              <div className="blueprint__layer blueprint__layer--core">
                <div className="blueprint__layer-top">
                  <span className="blueprint__layer-title">3. Microsoft Dataverse Operational Core</span>
                  <span className="blueprint__layer-tag">AUSTRALIA &amp; ALL GEOS</span>
                </div>
                <div className="blueprint__chips">
                  <span className="blueprint__chip">28 Custom wp_* Tables</span>
                  <span className="blueprint__chip">Native Account &amp; Contact</span>
                  <span className="blueprint__chip">3 Business Process Flows</span>
                  <span className="blueprint__chip">Business Unit Multi-Tenancy</span>
                </div>
              </div>

              <div className="blueprint__layer">
                <div className="blueprint__layer-top">
                  <span className="blueprint__layer-title">4. Microsoft Discovery, Migration &amp; BI</span>
                  <span className="blueprint__layer-tag">ZERO-AGENT SYNC</span>
                </div>
                <div className="blueprint__chips">
                  <span className="blueprint__chip">Microsoft Intune</span>
                  <span className="blueprint__chip">Defender for Endpoint</span>
                  <span className="blueprint__chip">Entra ID &amp; Azure Graph</span>
                  <span className="blueprint__chip">Legacy CSV/JSON Migrator</span>
                  <span className="blueprint__chip">Power BI Direct TDS</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1 — Executive Platform Pillars (Asymmetric 7/5 + 5/7 Grid) */}
        <section id="platform" className="section section--tinted">
          <div className="container">
            <div className="section__intro">
              <h2 className="section__title">Built to run inside your security perimeter — not someone else’s cloud.</h2>
              <p className="section__sub">
                Traditional ITSM suites lock your operational records behind external SaaS databases,
                rigid 30-seat minimums, and paid integration add-ons. Waypost runs entirely on the
                Microsoft platform your security team already governs.
              </p>
            </div>

            <div className="pillar-grid">
              <article className="pillar pillar--wide">
                <div>
                  <div className="pillar__head">
                    <Lock size={20} className="pillar__icon" aria-hidden="true" />
                    <h3 className="pillar__title">Sovereign Data Residency by Architecture</h3>
                  </div>
                  <p style={{ marginTop: 10 }}>
                    Every ticket, asset record, configuration item, approval, and knowledge article
                    lives strictly inside your own Microsoft Dataverse environment — including
                    Australia East (NSW) and Australia Southeast (VIC). There is no external Waypost
                    cloud, no third-party data store, and AI processing remains strictly opt-in.
                  </p>
                </div>
                <div className="pillar__meta">Dataverse Geo Residency · Managed Identity · Opt-In Regional AI</div>
              </article>

              <article className="pillar pillar--narrow">
                <div>
                  <div className="pillar__head">
                    <ShieldCheck size={20} className="pillar__icon" aria-hidden="true" />
                    <h3 className="pillar__title">Zero Seat Floor. Zero Paywalls.</h3>
                  </div>
                  <p style={{ marginTop: 10 }}>
                    Deploy for a two-person internal service desk or a 500-agent enterprise IT
                    department under the permissive MIT licence. Every enterprise module — Change
                    Management, CMDB, Asset Register, Power Pages Portal, and Discovery — ships in one
                    open codebase.
                  </p>
                </div>
                <div className="pillar__meta">MIT Licensed · Full Enterprise Scope Included</div>
              </article>

              <article className="pillar pillar--narrow">
                <div>
                  <div className="pillar__head">
                    <Building2 size={20} className="pillar__icon" aria-hidden="true" />
                    <h3 className="pillar__title">Multi-Tenant Ready for MSPs</h3>
                  </div>
                  <p style={{ marginTop: 10 }}>
                    Compartmentalise multiple customer organisations inside a single Dataverse
                    environment using native Business Units, per-customer Agreements, Business Hours
                    SLAs, billable time consumption, and Contact-scoped Power Pages Table Permissions.
                  </p>
                </div>
                <div className="pillar__meta">6 Security Roles · Business Unit Isolation · Entitlement Burn</div>
              </article>

              <article className="pillar pillar--wide">
                <div>
                  <div className="pillar__head">
                    <Layers size={20} className="pillar__icon" aria-hidden="true" />
                    <h3 className="pillar__title">Upgrade-Safe Layered Solutions &amp; Native D365 Reuse</h3>
                  </div>
                  <p style={{ marginTop: 10 }}>
                    Waypost reuses standard Dynamics 365 Account, Contact, Team, and Email tables so
                    your CRM, Finance, and IT records stay unified. Layer your organisation’s own
                    custom columns, forms, and flows in an unmanaged solution above WaypostCore so
                    future releases upgrade cleanly without overwriting customisations.
                  </p>
                </div>
                <div className="pillar__meta">PAC CLI Deployable · Clean Unmanaged / Managed Layering</div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 2 — Interactive 6-Suite Capability Explorer */}
        <section id="capabilities" className="section">
          <div className="container">
            <div className="section__intro">
              <h2 className="section__title">Complete enterprise ITSM &amp; ITAM — engineered natively on Power Platform.</h2>
              <p className="section__sub">
                Select any operational suite below to inspect its capabilities, Dataverse schema
                tables, and Power Automate automation components.
              </p>
            </div>

            <div className="suite-layout">
              <div className="suite-nav" role="tablist" aria-label="Waypost capability suites">
                {SUITES.map((suite) => (
                  <button
                    key={suite.id}
                    type="button"
                    role="tab"
                    aria-selected={suite.id === activeSuite.id}
                    className={`suite-nav__btn ${suite.id === activeSuite.id ? 'is-active' : ''}`}
                    onClick={() => setActiveSuiteId(suite.id)}
                  >
                    <span>{suite.label}</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                ))}
              </div>

              <article className="suite-detail" role="tabpanel">
                <div className="suite-detail__head">
                  <h3 className="suite-detail__title">{activeSuite.label}</h3>
                  <span className="mono" style={{ fontSize: 11.5, color: 'var(--color-accent)' }}>
                    {activeSuite.tag}
                  </span>
                </div>

                <p>{activeSuite.summary}</p>

                <div className="suite-points">
                  {activeSuite.points.map((pt) => (
                    <div key={pt.title} className="suite-point">
                      <h4 className="suite-point__title">{pt.title}</h4>
                      <p className="suite-point__body">{pt.body}</p>
                    </div>
                  ))}
                </div>

                <div className="suite-tech-strip" aria-label="Underlying platform components">
                  {activeSuite.components.map((comp) => (
                    <span key={comp} className="tech-pill">{comp}</span>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 3 — Dark Maritime-Slate Band: Microsoft-Native Discovery & Legacy ITSM Migration */}
        <section id="discovery-migration" className="dark-band">
          <div className="container">
            <div className="section__intro" style={{ marginBottom: 0 }}>
              <h2 className="section__title">
                Zero-agent Microsoft CMDB discovery. Clean migration from legacy ITSM.
              </h2>
              <p className="dark-band__sub">
                Keep your Asset Register and CMDB accurate directly from Microsoft Intune, Defender
                for Endpoint, Entra ID, and Azure Resource Graph — and cut over historical tickets
                and knowledge in an afternoon.
              </p>
            </div>

            <div className="dark-grid">
              {/* Left: Native Microsoft Asset & CMDB Discovery */}
              <div className="dark-panel">
                <h3 style={{ fontSize: 'var(--text-lg)' }}>Microsoft-Native Asset &amp; CMDB Discovery</h3>
                <p style={{ color: 'var(--color-dark-muted)', marginTop: 6, fontSize: 'var(--text-sm)' }}>
                  Managed-Identity Power Automate flows synchronise endpoints, security risk posture,
                  identities, and cloud infrastructure into <span className="mono">wp_asset</span> and{' '}
                  <span className="mono">wp_configurationitem</span> with automatic CI drift logs.
                </p>

                <div className="dark-list">
                  <div className="dark-list__row">
                    <div className="dark-list__head">
                      <span className="dark-list__title">Microsoft Intune</span>
                      <span className="dark-list__api">/deviceManagement/managedDevices</span>
                    </div>
                    <p className="dark-list__desc">
                      Discovers laptops, workstations, and mobile devices every 4 hours — syncing serial
                      numbers, OS builds, assigned users, and compliance status.
                    </p>
                  </div>

                  <div className="dark-list__row">
                    <div className="dark-list__head">
                      <span className="dark-list__title">Microsoft Defender for Endpoint</span>
                      <span className="dark-list__api">/api/machines</span>
                    </div>
                    <p className="dark-list__desc">
                      Enriches assets with Defender Device IDs and exposure levels every 2 hours,
                      automatically raising Security Event tickets when high-risk exposure is detected.
                    </p>
                  </div>

                  <div className="dark-list__row">
                    <div className="dark-list__head">
                      <span className="dark-list__title">Microsoft Entra ID</span>
                      <span className="dark-list__api">/v1.0/users · /applications</span>
                    </div>
                    <p className="dark-list__desc">
                      Synchronises directory contacts, security groups, and enterprise application CIs
                      to keep caller lookup and access requests accurate.
                    </p>
                  </div>

                  <div className="dark-list__row">
                    <div className="dark-list__head">
                      <span className="dark-list__title">Azure Resource Graph</span>
                      <span className="dark-list__api">/Microsoft.ResourceGraph/resources</span>
                    </div>
                    <p className="dark-list__desc">
                      Maps virtual machines, SQL clusters, VPN gateways, and web apps into the CMDB with
                      before/after drift snapshots in <span className="mono">wp_ciauditlog</span>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Legacy ITSM Migration Studio */}
              <div className="dark-panel">
                <h3 style={{ fontSize: 'var(--text-lg)' }}>Migrate from Legacy ITSM &amp; Service Desks</h3>
                <p style={{ color: 'var(--color-dark-muted)', marginTop: 6, fontSize: 'var(--text-sm)' }}>
                  Move historical incidents, service requests, knowledge articles, and CIs out of
                  legacy platforms using our open-standard CSV/JSON importer and auditable{' '}
                  <span className="mono">wp_migrationjob</span> ledger.
                </p>

                <div className="table-wrap" style={{ marginTop: 18 }}>
                  <table className="spec-table spec-table--dark">
                    <thead>
                      <tr>
                        <th>Legacy Export Column Aliases</th>
                        <th>Waypost Dataverse Target</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="mono">number, issue_key, ticket_number</td>
                        <td className="mono" style={{ color: 'var(--color-dark-signal)' }}>wp_ticketnumber</td>
                      </tr>
                      <tr>
                        <td className="mono">short_description, summary, title</td>
                        <td className="mono" style={{ color: 'var(--color-dark-signal)' }}>wp_title</td>
                      </tr>
                      <tr>
                        <td className="mono">priority, severity (1–4 / Critical–Low)</td>
                        <td className="mono" style={{ color: 'var(--color-dark-signal)' }}>wp_priority</td>
                      </tr>
                      <tr>
                        <td className="mono">state, status, stage</td>
                        <td className="mono" style={{ color: 'var(--color-dark-signal)' }}>wp_ticketstatus</td>
                      </tr>
                      <tr>
                        <td className="mono">cmdb_ci, asset_tag, configuration_item</td>
                        <td className="mono" style={{ color: 'var(--color-dark-signal)' }}>wp_primaryciid</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="code-frame">
                  <div className="code-frame__head">
                    <span>scripts/migrate-itsm.mjs · Dry-Run &amp; Batch Export</span>
                    <button
                      type="button"
                      className="code-frame__copy"
                      onClick={() => copyText(MIGRATE_CLI, setMigrateCopied)}
                    >
                      {migrateCopied ? <><Check size={12} aria-hidden="true" /> Copied</> : <><Copy size={12} aria-hidden="true" /> Copy</>}
                    </button>
                  </div>
                  <pre className="code-frame__pre">{MIGRATE_CLI}</pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4 — Transparent Licensing & Architecture Economics */}
        <section id="licensing" className="section">
          <div className="container">
            <div className="section__intro">
              <h2 className="section__title">Transparent economics. Pay only for the Microsoft platform you use.</h2>
              <p className="section__sub">
                Waypost itself is 100% open source under the MIT licence — no seat minimums, no
                edition paywalls, and no commercial renewal cliff.
              </p>
            </div>

            <div className="table-wrap">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th>Layer</th>
                    <th>What You Get</th>
                    <th>Licensing Model</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Waypost ITSM Core</strong></td>
                    <td>
                      All 28 Dataverse tables, 15 Power Automate flows, 3 BPFs, 6 Security Roles,
                      Model-Driven App, 8 PCF Side Panes, Power Pages Portal, Outlook Add-in,
                      Intune/Defender Discovery, and Migration CLI.
                    </td>
                    <td className="mono" style={{ color: 'var(--color-ok)', fontWeight: 600 }}>
                      $0 / seat · MIT Open Source · Unlimited agents
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Agent Workspace Runtime</strong></td>
                    <td>
                      Your organisation’s own Power Apps or Dynamics 365 Dataverse environment in
                      your chosen Microsoft Cloud region.
                    </td>
                    <td>Existing Dynamics 365 or Power Apps Premium per agent</td>
                  </tr>
                  <tr>
                    <td><strong>Self-Service Portal (Optional)</strong></td>
                    <td>
                      Authenticated employee or external customer portal with Entra ID / External ID
                      sign-in, knowledge deflection, and external approvals.
                    </td>
                    <td>Standard Microsoft Power Pages capacity (only if portal is deployed)</td>
                  </tr>
                  <tr>
                    <td><strong>Analytics &amp; AI Agents (Optional)</strong></td>
                    <td>
                      Direct-to-Dataverse Power BI dashboards and optional Copilot Studio / Teams
                      conversational self-service agent.
                    </td>
                    <td>Power BI Pro for report authors · Copilot Studio only if AI agent enabled</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section 5 — Deploy in Your Tenant + Direct .zip Downloads + Technical Reference */}
        <section id="deploy" className="section section--tinted">
          <div className="container">
            <div className="section__intro">
              <h2 className="section__title">Deploy into your Dataverse tenant in five minutes.</h2>
              <p className="section__sub">
                Download pre-packaged release archives directly below or automate deployment with
                Microsoft Power Platform CLI (<span className="mono">pac</span>).
              </p>
            </div>

            <div className="deploy-grid">
              <div>
                <div className="release-row">
                  <div>
                    <strong style={{ color: 'var(--color-ink)' }}>Waypost_Core_Unmanaged.zip</strong>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                      {entities.length} Dataverse tables, 26 choice sets, 3 BPFs, 6 security roles, Model-Driven App, and {flows.length} Power Automate flows.
                    </div>
                  </div>
                  <a className="btn btn--primary btn--sm" href="./downloads/Waypost_Core_Unmanaged.zip" download>
                    <Download size={14} aria-hidden="true" /> Core .zip
                  </a>
                </div>

                <div className="release-row">
                  <div>
                    <strong style={{ color: 'var(--color-ink)' }}>Waypost_Portal_Package.zip</strong>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                      Power Pages Enhanced Data Model v2 portal templates (Liquid + FetchXML), Entra ID settings, and Table Permissions.
                    </div>
                  </div>
                  <a className="btn btn--sm" href="./downloads/Waypost_Portal_Package.zip" download>
                    <Download size={14} aria-hidden="true" /> Portal .zip
                  </a>
                </div>

                <div className="release-row">
                  <div>
                    <strong style={{ color: 'var(--color-ink)' }}>Waypost_PowerBI_Template.zip</strong>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                      Power BI Project (PBIP / TMDL) connecting directly to your Dataverse TDS endpoint.
                    </div>
                  </div>
                  <a className="btn btn--sm" href="./downloads/Waypost_PowerBI_Template.zip" download>
                    <Download size={14} aria-hidden="true" /> Power BI .zip
                  </a>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => setShowSchemaRef((v) => !v)}
                    aria-expanded={showSchemaRef}
                  >
                    {showSchemaRef ? 'Hide' : 'Inspect'} All {entities.length} Dataverse Tables
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => setShowFlowsRef((v) => !v)}
                    aria-expanded={showFlowsRef}
                  >
                    {showFlowsRef ? 'Hide' : 'Inspect'} All {flows.length} Power Automate Flows
                  </button>
                </div>
              </div>

              <div className="code-frame code-frame--on-light" style={{ marginTop: 0 }}>
                <div className="code-frame__head">
                  <span>scripts/deploy.sh · Power Platform CLI</span>
                  <button
                    type="button"
                    className="code-frame__copy"
                    onClick={() => copyText(DEPLOY_CLI, setDeployCopied)}
                  >
                    {deployCopied ? <><Check size={12} aria-hidden="true" /> Copied</> : <><Copy size={12} aria-hidden="true" /> Copy</>}
                  </button>
                </div>
                <pre className="code-frame__pre">{DEPLOY_CLI}</pre>
              </div>
            </div>

            {showSchemaRef && (
              <div className="table-wrap" style={{ marginTop: 'var(--space-lg)' }}>
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Dataverse Table</th>
                      <th>Display Name</th>
                      <th>Cols</th>
                      <th>Purpose</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entities.map((e) => (
                      <tr key={e.logicalName}>
                        <td className="mono" style={{ color: 'var(--color-accent)' }}>{e.logicalName}</td>
                        <td><strong>{e.displayName}</strong></td>
                        <td className="mono num">{e.columns.length}</td>
                        <td>{e.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {showFlowsRef && (
              <div className="table-wrap" style={{ marginTop: 'var(--space-lg)' }}>
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Power Automate Flow</th>
                      <th>Category</th>
                      <th>Trigger</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flows.map((f) => (
                      <tr key={f.id}>
                        <td>
                          <strong>{f.displayName.replace('Waypost — ', '')}</strong>
                          <div className="mono" style={{ fontSize: 11.5, color: 'var(--color-muted)' }}>{f.file}</div>
                        </td>
                        <td className="mono">{f.category}</td>
                        <td>{f.triggerSummary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Section 6 — Technical & Executive FAQ */}
        <section id="faq" className="section">
          <div className="container" style={{ maxWidth: 920 }}>
            <div className="section__intro">
              <h2 className="section__title">Architecture &amp; Governance FAQ</h2>
              <p className="section__sub">
                Straight answers for CIOs, Microsoft Solutions Architects, and MSP engineering leads.
              </p>
            </div>

            <div className="accordion">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="accordion__item">
                    <button
                      type="button"
                      className="accordion__btn"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        aria-hidden="true"
                        style={{
                          flexShrink: 0,
                          transform: isOpen ? 'rotate(180deg)' : 'none',
                          transition: 'transform 160ms var(--ease-out)',
                        }}
                      />
                    </button>
                    {isOpen && (
                      <div className="accordion__body">
                        <p>{item.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing Enterprise CTA Strip */}
        <section className="closing-cta">
          <div className="container closing-cta__inner">
            <div>
              <h2 className="section__title" style={{ fontSize: 'var(--text-xl)' }}>
                Own your service desk. Keep every record in your tenant.
              </h2>
              <p style={{ marginTop: 6, color: 'var(--color-ink-2)' }}>
                Download Waypost v1.0.0, deploy with Power Platform CLI, or fork the repository on GitHub.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a className="btn btn--primary" href="./downloads/Waypost_Core_Unmanaged.zip" download>
                <Download size={16} aria-hidden="true" /> Download v1.0.0 Solution
              </a>
              <a
                className="btn"
                href="https://github.com/jusso-dev/waypost"
                target="_blank"
                rel="noreferrer"
              >
                View on GitHub <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Ft2 Single-Line Inline Footer */}
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <span>Waypost ITSM · MIT Licensed · Open-Source IT Service Management for Dynamics 365, Dataverse, Power Pages &amp; Power Automate</span>
          <div className="site-footer__links">
            <a href="https://github.com/jusso-dev/waypost" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://github.com/jusso-dev/waypost/releases/tag/v1.0.0" target="_blank" rel="noreferrer">Releases</a>
            <a href="https://github.com/jusso-dev/waypost/blob/main/docs/ARCHITECTURE.md" target="_blank" rel="noreferrer">Architecture</a>
            <a href="https://github.com/jusso-dev/waypost/blob/main/docs/DATA-RESIDENCY.md" target="_blank" rel="noreferrer">Data Residency</a>
            <a href="https://github.com/jusso-dev/waypost/blob/main/docs/MIGRATION-AND-DISCOVERY.md" target="_blank" rel="noreferrer">Migration &amp; Discovery</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
