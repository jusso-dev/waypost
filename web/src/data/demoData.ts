export interface Ticket {
  id: string;
  number: string;
  title: string;
  description: string;
  type: 'Incident' | 'Service Request';
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  stage: 'New' | 'Triaged' | 'In Progress' | 'Awaiting Approval' | 'Resolved';
  channel: string;
  businessUnit: string;
  caller: string;
  callerEmail: string;
  serviceId: string;
  primaryCiId: string;
  slaRemainingMins: number;
  slaStatus: 'In Progress' | 'Nearing Breach' | 'Succeeded' | 'Breached';
  sentiment: 'Positive' | 'Neutral' | 'Negative / Escalation Risk';
  aiSummary: string;
  answers: Record<string, string>;
  conversation: { author: string; channel: string; text: string; at: string }[];
  teamsSwarmUrl?: string;
  deflectedByKb?: boolean;
}

export interface ServiceItem {
  id: string;
  code: string;
  name: string;
  type: 'Business Service' | 'Technical Service' | 'Managed Service';
  health: 'Operational' | 'Degraded Performance' | 'Partial Outage' | 'Planned Maintenance';
  availabilityPct: number;
  criticality: number;
}

export interface ConfigurationItem {
  id: string;
  tag: string;
  name: string;
  ciClass: string;
  serviceId: string;
  region: string;
  environment: string;
  dependsOn: string[];
  auditLog: { at: string; source: string; before: string; after: string }[];
}

export interface ProblemRecord {
  id: string;
  number: string;
  title: string;
  serviceId: string;
  rootCause: string;
  workaround: string;
  isKnownError: boolean;
  publishOnPortal: boolean;
  linkedIncidents: number;
}

export interface ChangeRequest {
  id: string;
  number: string;
  title: string;
  type: 'Standard' | 'Normal' | 'Emergency';
  stage: 'Draft' | 'Impact Assessment' | 'CAB Authorization' | 'Scheduled' | 'Closed';
  serviceId: string;
  riskScore: number;
  plannedWindow: string;
  outcomeSuccess?: boolean;
  workPlan: { step: string; owner: string; done: boolean }[];
}

export interface ApprovalStep {
  id: string;
  title: string;
  reference: string;
  mode: 'Serial' | 'Parallel' | 'Pre-Conditional';
  rule: 'First to Respond' | 'Everyone Must Approve' | 'Majority';
  approver: string;
  isExternalPortal: boolean;
  decision: 'Pending' | 'Approved' | 'Rejected';
  dueAt: string;
}

export interface KnowledgeArticle {
  id: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  audience: 'Internal Agents Only' | 'Authenticated Portal Users' | 'Public';
  status: 'AI Draft' | 'Published';
  helpfulVotes: number;
  deflections: number;
}

export interface CustomerAgreement {
  id: string;
  customer: string;
  businessUnit: string;
  slaTier: string;
  entitledHours: number;
  consumedHours: number;
}

export interface EventAlert {
  id: string;
  source: string;
  severity: 'Critical' | 'Error' | 'Warning';
  summary: string;
  ciId: string;
  serviceId: string;
  at: string;
  ticketNumber?: string;
}

export interface RequestOffering {
  id: string;
  name: string;
  category: string;
  summary: string;
  estimatedHours: number;
  questions: {
    id: string;
    label: string;
    type: 'text' | 'date' | 'select';
    options?: string[];
    showWhen?: { field: string; equals: string };
  }[];
}

export const INITIAL_SERVICES: ServiceItem[] = [
  { id: 'svc-m365', code: 'SVC-M365', name: 'Microsoft 365 & Identity', type: 'Business Service', health: 'Operational', availabilityPct: 99.98, criticality: 1 },
  { id: 'svc-vpn', code: 'SVC-VPN', name: 'Corporate VPN & Remote Access', type: 'Technical Service', health: 'Degraded Performance', availabilityPct: 99.42, criticality: 1 },
  { id: 'svc-erp', code: 'SVC-ERP', name: 'Finance & Payroll ERP', type: 'Business Service', health: 'Operational', availabilityPct: 99.95, criticality: 1 },
  { id: 'svc-endpt', code: 'SVC-ENDPT', name: 'Managed Endpoint Fleet', type: 'Managed Service', health: 'Operational', availabilityPct: 99.91, criticality: 2 },
  { id: 'svc-portal', code: 'SVC-PORTAL', name: 'Customer Self-Service Portal', type: 'Business Service', health: 'Operational', availabilityPct: 99.99, criticality: 1 },
];

export const INITIAL_CIS: ConfigurationItem[] = [
  {
    id: 'ci-gw-01',
    tag: 'CI-NET-GW01',
    name: 'Sydney VPN Gateway Primary',
    ciClass: 'Network Device',
    serviceId: 'svc-vpn',
    region: 'Australia East',
    environment: 'Production',
    dependsOn: ['ci-id-01'],
    auditLog: [
      { at: '2026-12-09 08:14', source: 'Discovery Webhook', before: 'firmware: 11.4.2, tunnel_cap: 1500', after: 'firmware: 11.4.3, tunnel_cap: 2000' },
    ],
  },
  {
    id: 'ci-id-01',
    tag: 'CI-ENTRA-01',
    name: 'Entra ID Conditional Access Core',
    ciClass: 'Identity / Directory',
    serviceId: 'svc-m365',
    region: 'Australia East',
    environment: 'Production',
    dependsOn: [],
    auditLog: [
      { at: '2026-12-08 17:40', source: 'Microsoft Graph Sync', before: 'mfa_policy_rev: 14', after: 'mfa_policy_rev: 15' },
    ],
  },
  {
    id: 'ci-db-01',
    tag: 'CI-SQL-ERP01',
    name: 'Finance ERP Primary SQL Cluster',
    ciClass: 'Database',
    serviceId: 'svc-erp',
    region: 'Australia East',
    environment: 'Production',
    dependsOn: ['ci-id-01'],
    auditLog: [
      { at: '2026-12-07 22:05', source: 'Change CHG-00104', before: 'vcores: 8, storage_gb: 512', after: 'vcores: 16, storage_gb: 1024' },
    ],
  },
  {
    id: 'ci-app-01',
    tag: 'CI-APP-PORTAL',
    name: 'Power Pages Portal Runtime',
    ciClass: 'Application',
    serviceId: 'svc-portal',
    region: 'Australia East',
    environment: 'Production',
    dependsOn: ['ci-id-01', 'ci-db-01'],
    auditLog: [
      { at: '2026-12-09 06:00', source: 'PAC CLI Deploy', before: 'template_ver: 0.9.4', after: 'template_ver: 1.0.0' },
    ],
  },
];

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: 't-1',
    number: 'WP-001042',
    title: 'Intermittent VPN handshake timeouts for Sydney remote staff',
    description: 'Multiple users on hybrid connections report TLS handshake failures when connecting through the Sydney gateway after 08:30 AEDT.',
    type: 'Incident',
    priority: 'P1',
    stage: 'In Progress',
    channel: 'Event Gateway',
    businessUnit: 'Northside Health (BU-01)',
    caller: 'Maya Patel',
    callerEmail: 'maya.patel@northside.example',
    serviceId: 'svc-vpn',
    primaryCiId: 'ci-gw-01',
    slaRemainingMins: 42,
    slaStatus: 'Nearing Breach',
    sentiment: 'Negative / Escalation Risk',
    aiSummary: 'Gateway handshake spike correlates with CI-NET-GW01 firmware 11.4.3 rollout at 08:14. 14 users impacted; PRB-00018 workaround active.',
    answers: { location: 'Sydney Metro', affectedUsers: '10-25 staff', errorCode: 'TLS_TIMEOUT_408' },
    conversation: [
      { author: 'Event Gateway', channel: 'Webhook', text: 'Auto-correlated CI-NET-GW01 alert (CPU/TLS queue > 92%).', at: '08:31' },
      { author: 'Maya Patel', channel: 'Power Pages Portal', text: 'Our clinical team cannot reach the rostering app remotely.', at: '08:36' },
      { author: 'Alex Chen (Agent)', channel: 'Teams Swarm', text: 'Swarming with network lead; testing split-tunnel fallback.', at: '08:44' },
    ],
  },
  {
    id: 't-2',
    number: 'WP-001043',
    title: 'New Employee Onboarding — Jordan Blake (Remote Hybrid)',
    description: 'Standard onboarding request spawning parallel IT, HR, and Facilities work items via Automation Stream.',
    type: 'Service Request',
    priority: 'P3',
    stage: 'Awaiting Approval',
    channel: 'Power Pages Portal',
    businessUnit: 'Harbour Logistics (BU-02)',
    caller: 'Samira Haddad',
    callerEmail: 'samira@harbour.example',
    serviceId: 'svc-m365',
    primaryCiId: 'ci-id-01',
    slaRemainingMins: 820,
    slaStatus: 'In Progress',
    sentiment: 'Positive',
    aiSummary: 'Onboarding Automation Stream at Step 4/12 (Waiting on External Manager Approval in Power Pages).',
    answers: { start_date: '2026-12-15', role_type: 'Remote', shipping_address: '42 Wharf St, Brisbane QLD', needs_vpn: 'Yes' },
    conversation: [
      { author: 'Samira Haddad', channel: 'Power Pages Portal', text: 'Submitted via New Employee Onboarding request offering.', at: '09:10' },
    ],
  },
  {
    id: 't-3',
    number: 'WP-001044',
    title: 'Finance ERP monthly close report query timeout',
    description: 'End-of-month ledger export takes >90s and disconnects during peak payroll batch.',
    type: 'Incident',
    priority: 'P2',
    stage: 'Triaged',
    channel: 'Outlook Add-in',
    businessUnit: 'Northside Health (BU-01)',
    caller: 'Liam O’Connor',
    callerEmail: 'liam.oconnor@northside.example',
    serviceId: 'svc-erp',
    primaryCiId: 'ci-db-01',
    slaRemainingMins: 185,
    slaStatus: 'In Progress',
    sentiment: 'Neutral',
    aiSummary: 'Submitted via Outlook Add-in. Linked to CI-SQL-ERP01; index maintenance change CHG-00109 scheduled.',
    answers: { module: 'General Ledger', batchSize: '120,000 rows' },
    conversation: [
      { author: 'Liam O’Connor', channel: 'Outlook Add-in', text: 'Attached execution log from this morning’s export.', at: '10:02' },
    ],
  },
];

export const INITIAL_PROBLEMS: ProblemRecord[] = [
  {
    id: 'prb-1',
    number: 'PRB-00018',
    title: 'VPN TLS Handshake Timeout on Firmware 11.4.3',
    serviceId: 'svc-vpn',
    rootCause: 'Default keepalive interval dropped from 30s to 10s in firmware 11.4.3 under high concurrent load.',
    workaround: 'Switch VPN profile to "AU-Secondary (Melbourne)" in the client tray menu while patch is rolled out.',
    isKnownError: true,
    publishOnPortal: true,
    linkedIncidents: 7,
  },
  {
    id: 'prb-2',
    number: 'PRB-00019',
    title: 'MFA push prompt delayed on older mobile OS builds',
    serviceId: 'svc-m365',
    rootCause: 'Background push token refresh throttled on legacy battery-saver mode.',
    workaround: 'Use the 6-digit TOTP verification code in Microsoft Authenticator instead of push approval.',
    isKnownError: true,
    publishOnPortal: true,
    linkedIncidents: 4,
  },
];

export const INITIAL_CHANGES: ChangeRequest[] = [
  {
    id: 'chg-1',
    number: 'CHG-00109',
    title: 'Rollback VPN keepalive parameter on CI-NET-GW01',
    type: 'Emergency',
    stage: 'CAB Authorization',
    serviceId: 'svc-vpn',
    riskScore: 68,
    plannedWindow: '2026-12-09 21:00–21:30 AEDT',
    workPlan: [
      { step: 'Snapshot current gateway configuration to Dataverse CI Audit', owner: 'Network Lead', done: true },
      { step: 'Apply keepalive=30s policy to secondary cluster first', owner: 'Network Lead', done: false },
      { step: 'Verify 50 synthetic TLS handshakes pass < 300ms', owner: 'Service Desk', done: false },
      { step: 'Update Power Pages Service Health banner to Operational', owner: 'Change Manager', done: false },
    ],
  },
  {
    id: 'chg-2',
    number: 'CHG-00110',
    title: 'Finance ERP SQL Non-Clustered Index Optimisation',
    type: 'Normal',
    stage: 'Scheduled',
    serviceId: 'svc-erp',
    riskScore: 34,
    plannedWindow: '2026-12-12 02:00–03:30 AEDT',
    workPlan: [
      { step: 'Confirm full point-in-time backup on CI-SQL-ERP01', owner: 'DBA', done: true },
      { step: 'Execute online index rebuild script via Automation Runbook', owner: 'DBA', done: false },
      { step: 'Validate ledger export runs under 12 seconds', owner: 'Finance App Owner', done: false },
    ],
  },
  {
    id: 'chg-3',
    number: 'CHG-00104',
    title: 'Scale Finance ERP SQL Cluster to 16 vCores',
    type: 'Standard',
    stage: 'Closed',
    serviceId: 'svc-erp',
    riskScore: 22,
    plannedWindow: '2026-12-07 22:00–22:20 AEDT',
    outcomeSuccess: true,
    workPlan: [
      { step: 'Apply compute tier scale', owner: 'Cloud Ops', done: true },
      { step: 'Verify CI audit before/after snapshot recorded', owner: 'Cloud Ops', done: true },
    ],
  },
];

export const INITIAL_APPROVALS: ApprovalStep[] = [
  {
    id: 'ap-1',
    title: 'CAB Emergency Authorization — CHG-00109 (VPN Keepalive Fix)',
    reference: 'CHG-00109',
    mode: 'Parallel',
    rule: 'First to Respond',
    approver: 'CAB Duty Approver (Teams + Email)',
    isExternalPortal: false,
    decision: 'Pending',
    dueAt: 'Today 19:00 AEDT',
  },
  {
    id: 'ap-2',
    title: 'External Customer Manager Sign-Off — WP-001043 (New Employee Onboarding)',
    reference: 'WP-001043',
    mode: 'Serial',
    rule: 'Everyone Must Approve',
    approver: 'Samira Haddad (External Portal Contact)',
    isExternalPortal: true,
    decision: 'Pending',
    dueAt: 'Tomorrow 12:00 AEDT',
  },
];

export const INITIAL_KB: KnowledgeArticle[] = [
  {
    id: 'kb-1',
    number: 'KB-00201',
    title: 'Fix VPN handshake timeout by switching to AU-Secondary gateway',
    category: 'Remote Access & VPN',
    summary: 'Open the VPN client menu, choose AU-Secondary (Melbourne), and reconnect. Takes 15 seconds and bypasses the Sydney TLS timeout.',
    audience: 'Public',
    status: 'Published',
    helpfulVotes: 48,
    deflections: 31,
  },
  {
    id: 'kb-2',
    number: 'KB-00202',
    title: 'Reset Microsoft Entra ID MFA or switch from push to 6-digit code',
    category: 'Identity & Access',
    summary: 'Step-by-step self-service guide to register a new authenticator device or sign in using offline TOTP codes.',
    audience: 'Authenticated Portal Users',
    status: 'Published',
    helpfulVotes: 92,
    deflections: 64,
  },
  {
    id: 'kb-3',
    number: 'KB-00203',
    title: 'Requesting Finance ERP access or time-bound admin elevation',
    category: 'Business Applications',
    summary: 'Use the Security Group / Application Access offering in the Service Catalogue for automated manager approval.',
    audience: 'Authenticated Portal Users',
    status: 'Published',
    helpfulVotes: 27,
    deflections: 19,
  },
];

export const INITIAL_AGREEMENTS: CustomerAgreement[] = [
  { id: 'agr-1', customer: 'Northside Health', businessUnit: 'Northside Health (BU-01)', slaTier: 'Enterprise 24x7 (P1: 15m)', entitledHours: 80, consumedHours: 54.5 },
  { id: 'agr-2', customer: 'Harbour Logistics', businessUnit: 'Harbour Logistics (BU-02)', slaTier: 'Business Hours AU-East', entitledHours: 40, consumedHours: 18.0 },
];

export const INITIAL_EVENTS: EventAlert[] = [
  {
    id: 'ev-1',
    source: 'cloud-monitor-au-east',
    severity: 'Critical',
    summary: 'Sydney VPN Gateway TLS queue depth > 92% for 5m',
    ciId: 'ci-gw-01',
    serviceId: 'svc-vpn',
    at: '08:31 AEDT',
    ticketNumber: 'WP-001042',
  },
  {
    id: 'ev-2',
    source: 'sql-telemetry-probe',
    severity: 'Warning',
    summary: 'ERP SQL long-running query threshold (>45s) triggered',
    ciId: 'ci-db-01',
    serviceId: 'svc-erp',
    at: '09:58 AEDT',
    ticketNumber: 'WP-001044',
  },
];

export const REQUEST_OFFERINGS: RequestOffering[] = [
  {
    id: 'off-onboard',
    name: 'New Employee Onboarding',
    category: 'People & Access',
    summary: 'Provision laptop, Entra ID account, security groups, and facility access across IT, HR, and Facilities.',
    estimatedHours: 48,
    questions: [
      { id: 'start_date', label: 'Start Date', type: 'date' },
      { id: 'role_type', label: 'Work Arrangement', type: 'select', options: ['Hybrid', 'Remote', 'On-Site'] },
      { id: 'shipping_address', label: 'Hardware Delivery Address (Remote Staff)', type: 'text', showWhen: { field: 'role_type', equals: 'Remote' } },
      { id: 'needs_vpn', label: 'Requires Remote VPN Access?', type: 'select', options: ['Yes', 'No'] },
    ],
  },
  {
    id: 'off-access',
    name: 'Security Group / Application Access',
    category: 'Access & Identity',
    summary: 'Manager-approved role or Entra ID security group membership with optional time-bound expiry.',
    estimatedHours: 4,
    questions: [
      { id: 'app_name', label: 'Target Application', type: 'select', options: ['Finance ERP', 'Analytics Workspace', 'Engineering Repo', 'CRM Workspace'] },
      { id: 'access_level', label: 'Access Level', type: 'select', options: ['Read Only', 'Contributor', 'Admin (Time-Bound)'] },
      { id: 'justification', label: 'Business Justification', type: 'text' },
    ],
  },
];
