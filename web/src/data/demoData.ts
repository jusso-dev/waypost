export interface Ticket {
  id: string;
  number: string;
  title: string;
  description: string;
  type: 'Incident' | 'Service Request' | 'Security Event';
  impact: 'Enterprise-Wide' | 'Department / Site' | 'Team / Group' | 'Single User';
  urgency: 'Critical' | 'High' | 'Normal' | 'Low';
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  stage: 'New' | 'Triaged' | 'In Progress' | 'Awaiting Approval' | 'Resolved';
  channel: string;
  category: string;
  subcategory: string;
  assignedTo: string;
  businessUnit: string;
  caller: string;
  callerEmail: string;
  serviceId: string;
  primaryCiId: string;
  slaRemainingMins: number;
  slaTargetMins: number;
  slaStatus: 'In Progress' | 'Nearing Breach' | 'Succeeded' | 'Breached';
  sentiment: 'Positive' | 'Neutral' | 'Negative / Escalation Risk';
  aiSummary: string;
  resolutionNotes: string;
  answers: Record<string, string>;
  workItems: { id: string; title: string; department: string; done: boolean }[];
  conversation: { author: string; channel: string; text: string; at: string }[];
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
  discoverySource: 'Microsoft Intune' | 'Microsoft Defender' | 'Microsoft Entra ID' | 'Azure Resource Graph';
  dependsOn: string[];
  auditLog: { at: string; source: string; before: string; after: string }[];
}

export interface AssetRecord {
  id: string;
  assetTag: string;
  name: string;
  serialNumber: string;
  assetType: 'Laptop' | 'Server' | 'Mobile Device' | 'Network Hardware' | 'Software Licence';
  manufacturer: string;
  model: string;
  osVersion: string;
  lifecycle: 'Deployed' | 'In Stock' | 'In Repair' | 'Retired';
  assignedUser: string;
  businessUnit: string;
  ciId: string;
  intuneDeviceId: string;
  defenderDeviceId: string;
  compliance: 'Compliant' | 'Non-Compliant' | 'In Grace Period';
  defenderExposure: 'Low' | 'Medium' | 'High' | 'Critical';
  warrantyEnd: string;
  lastSynced: string;
}

export interface DiscoverySource {
  id: string;
  name: string;
  apiEndpoint: string;
  cadence: string;
  lastSync: string;
  recordsDiscovered: number;
  driftLogged: number;
  status: 'Healthy' | 'Warning';
}

export interface MigrationJob {
  id: string;
  name: string;
  sourceProfile: string;
  targetEntity: string;
  totalRows: number;
  importedRows: number;
  failedRows: number;
  completedAt: string;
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
    id: 'ci-app-01',
    tag: 'CI-APP-PORTAL',
    name: 'Power Pages Portal Runtime',
    ciClass: 'Application',
    serviceId: 'svc-portal',
    region: 'Australia East',
    environment: 'Production',
    discoverySource: 'Azure Resource Graph',
    dependsOn: ['ci-db-01', 'ci-id-01'],
    auditLog: [
      { at: '2026-12-09 06:00', source: 'PAC CLI Deploy', before: 'template_ver: 0.9.4', after: 'template_ver: 1.0.0' },
    ],
  },
  {
    id: 'ci-gw-01',
    tag: 'CI-NET-GW01',
    name: 'Sydney VPN Gateway Primary',
    ciClass: 'Network Device',
    serviceId: 'svc-vpn',
    region: 'Australia East',
    environment: 'Production',
    discoverySource: 'Azure Resource Graph',
    dependsOn: ['ci-id-01'],
    auditLog: [
      { at: '2026-12-09 08:14', source: 'Azure Resource Graph', before: 'firmware: 11.4.2, keepalive: 30s', after: 'firmware: 11.4.3, keepalive: 10s' },
    ],
  },
  {
    id: 'ci-db-01',
    tag: 'CI-SQL-ERP01',
    name: 'Finance ERP SQL Cluster',
    ciClass: 'Database',
    serviceId: 'svc-erp',
    region: 'Australia East',
    environment: 'Production',
    discoverySource: 'Azure Resource Graph',
    dependsOn: ['ci-id-01'],
    auditLog: [
      { at: '2026-12-07 22:05', source: 'Change CHG-00104', before: 'vcores: 8, storage_gb: 512', after: 'vcores: 16, storage_gb: 1024' },
    ],
  },
  {
    id: 'ci-endpt-01',
    tag: 'CI-ENDPT-SYD14',
    name: 'Clinical Fleet Laptop Group',
    ciClass: 'Endpoint / Workstation',
    serviceId: 'svc-endpt',
    region: 'Australia East',
    environment: 'Production',
    discoverySource: 'Microsoft Intune',
    dependsOn: ['ci-gw-01', 'ci-id-01'],
    auditLog: [
      { at: '2026-12-09 09:00', source: 'Microsoft Defender', before: 'exposure: Low, cve_open: 0', after: 'exposure: High, cve_open: 2' },
    ],
  },
  {
    id: 'ci-id-01',
    tag: 'CI-ENTRA-01',
    name: 'Microsoft Entra ID Core',
    ciClass: 'Identity / Directory',
    serviceId: 'svc-m365',
    region: 'Australia East',
    environment: 'Production',
    discoverySource: 'Microsoft Entra ID',
    dependsOn: [],
    auditLog: [
      { at: '2026-12-08 17:40', source: 'Microsoft Graph Sync', before: 'mfa_policy_rev: 14', after: 'mfa_policy_rev: 15' },
    ],
  },
];

export const INITIAL_ASSETS: AssetRecord[] = [
  {
    id: 'ast-1',
    assetTag: 'AST-001482',
    name: 'SYD-LT-0482 (Maya Patel)',
    serialNumber: 'PF4K92ML',
    assetType: 'Laptop',
    manufacturer: 'Surface',
    model: 'Laptop Studio 2',
    osVersion: 'Windows 11 24H2 (26100.2605)',
    lifecycle: 'Deployed',
    assignedUser: 'Maya Patel',
    businessUnit: 'Northside Health (BU-01)',
    ciId: 'ci-endpt-01',
    intuneDeviceId: 'int-9f21a084-41b2',
    defenderDeviceId: 'mde-488c1e90-77a1',
    compliance: 'Compliant',
    defenderExposure: 'Low',
    warrantyEnd: '2028-03-14',
    lastSynced: '14 mins ago',
  },
  {
    id: 'ast-2',
    assetTag: 'AST-001489',
    name: 'BNE-LT-0194 (Jordan Blake)',
    serialNumber: 'PF4M11QX',
    assetType: 'Laptop',
    manufacturer: 'Surface',
    model: 'Laptop 7 Business',
    osVersion: 'Windows 11 24H2 (26100.2314)',
    lifecycle: 'Deployed',
    assignedUser: 'Jordan Blake',
    businessUnit: 'Harbour Logistics (BU-02)',
    ciId: 'ci-endpt-01',
    intuneDeviceId: 'int-3a84c210-9c4e',
    defenderDeviceId: 'mde-712b9d03-12f8',
    compliance: 'Non-Compliant',
    defenderExposure: 'High',
    warrantyEnd: '2027-11-30',
    lastSynced: '14 mins ago',
  },
  {
    id: 'ast-3',
    assetTag: 'AST-000912',
    name: 'SYD-GW-01 (VPN Gateway)',
    serialNumber: 'AZ-AU-EAST-GW01',
    assetType: 'Network Hardware',
    manufacturer: 'Microsoft Azure',
    model: 'VpnGw2AZ Redundant',
    osVersion: 'Gateway OS 11.4.3',
    lifecycle: 'Deployed',
    assignedUser: 'Network Operations',
    businessUnit: 'Northside Health (BU-01)',
    ciId: 'ci-gw-01',
    intuneDeviceId: '—',
    defenderDeviceId: 'mde-net-gw01-au',
    compliance: 'Compliant',
    defenderExposure: 'Medium',
    warrantyEnd: 'Managed Cloud',
    lastSynced: '22 mins ago',
  },
  {
    id: 'ast-4',
    assetTag: 'AST-001510',
    name: 'MEL-MOB-088 (Clinical iPad)',
    serialNumber: 'DMPT921X9',
    assetType: 'Mobile Device',
    manufacturer: 'Enterprise Tablet',
    model: '11-inch Cellular',
    osVersion: 'iPadOS 18.2',
    lifecycle: 'Deployed',
    assignedUser: 'Triage Pool — Ward 4',
    businessUnit: 'Northside Health (BU-01)',
    ciId: 'ci-endpt-01',
    intuneDeviceId: 'int-881c44ab-20d9',
    defenderDeviceId: 'mde-mob-881c44',
    compliance: 'Compliant',
    defenderExposure: 'Low',
    warrantyEnd: '2027-06-01',
    lastSynced: '14 mins ago',
  },
  {
    id: 'ast-5',
    assetTag: 'AST-LIC-365',
    name: 'Microsoft 365 E5 + Power Apps Pool',
    serialNumber: 'TENANT-AU-EA-2026',
    assetType: 'Software Licence',
    manufacturer: 'Microsoft',
    model: '150 Allocated / 142 Assigned',
    osVersion: 'Cloud Subscription',
    lifecycle: 'Deployed',
    assignedUser: 'IT Asset Governance',
    businessUnit: 'Northside Health (BU-01)',
    ciId: 'ci-id-01',
    intuneDeviceId: '—',
    defenderDeviceId: '—',
    compliance: 'Compliant',
    defenderExposure: 'Low',
    warrantyEnd: '2027-06-30',
    lastSynced: '1 hour ago',
  },
];

export const INITIAL_DISCOVERY_SOURCES: DiscoverySource[] = [
  {
    id: 'disc-intune',
    name: 'Microsoft Intune',
    apiEndpoint: 'GET graph.microsoft.com/v1.0/deviceManagement/managedDevices',
    cadence: 'Every 4 hours',
    lastSync: '14 mins ago',
    recordsDiscovered: 418,
    driftLogged: 6,
    status: 'Healthy',
  },
  {
    id: 'disc-defender',
    name: 'Microsoft Defender for Endpoint',
    apiEndpoint: 'GET api.securitycenter.microsoft.com/api/machines',
    cadence: 'Every 2 hours',
    lastSync: '14 mins ago',
    recordsDiscovered: 412,
    driftLogged: 3,
    status: 'Warning',
  },
  {
    id: 'disc-entra',
    name: 'Microsoft Entra ID',
    apiEndpoint: 'GET graph.microsoft.com/v1.0/users · /applications',
    cadence: 'Every 6 hours',
    lastSync: '1 hour ago',
    recordsDiscovered: 1290,
    driftLogged: 2,
    status: 'Healthy',
  },
  {
    id: 'disc-azure',
    name: 'Azure Resource Graph',
    apiEndpoint: 'POST management.azure.com/providers/Microsoft.ResourceGraph/resources',
    cadence: 'Every 6 hours',
    lastSync: '22 mins ago',
    recordsDiscovered: 94,
    driftLogged: 4,
    status: 'Healthy',
  },
];

export const INITIAL_MIGRATION_JOBS: MigrationJob[] = [
  {
    id: 'mig-1',
    name: 'Q4 Historical Incidents Cutover',
    sourceProfile: 'Enterprise ITSM Table Export (CSV/JSON)',
    targetEntity: 'wp_ticket',
    totalRows: 1840,
    importedRows: 1840,
    failedRows: 0,
    completedAt: '2026-12-04 16:20 AEDT',
  },
  {
    id: 'mig-2',
    name: 'Service Desk Knowledge & KEDB Export',
    sourceProfile: 'Issue-Tracker Service Desk Export (JSON)',
    targetEntity: 'wp_knowledgearticle',
    totalRows: 245,
    importedRows: 243,
    failedRows: 2,
    completedAt: '2026-12-05 11:05 AEDT',
  },
];

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: 't-1',
    number: 'WP-001042',
    title: 'Intermittent VPN handshake timeouts for Sydney remote staff',
    description: 'Multiple users on hybrid connections report TLS handshake failures when connecting through the Sydney gateway after 08:30 AEDT.',
    type: 'Incident',
    impact: 'Department / Site',
    urgency: 'Critical',
    priority: 'P1',
    stage: 'In Progress',
    channel: 'Event Gateway',
    category: 'Network & Remote Access',
    subcategory: 'VPN Gateway',
    assignedTo: 'Alex Chen',
    businessUnit: 'Northside Health (BU-01)',
    caller: 'Maya Patel',
    callerEmail: 'maya.patel@northside.example',
    serviceId: 'svc-vpn',
    primaryCiId: 'ci-gw-01',
    slaRemainingMins: 42,
    slaTargetMins: 240,
    slaStatus: 'Nearing Breach',
    sentiment: 'Negative / Escalation Risk',
    aiSummary: 'Gateway handshake spike correlates with CI-NET-GW01 firmware 11.4.3 rollout at 08:14. 14 users impacted; PRB-00018 workaround active.',
    resolutionNotes: '',
    answers: { location: 'Sydney Metro', affectedUsers: '10–25 staff', errorCode: 'TLS_TIMEOUT_408' },
    workItems: [
      { id: 'wi-1', title: 'Capture packet trace on Sydney VPN secondary node', department: 'Network Ops', done: true },
      { id: 'wi-2', title: 'Publish AU-Secondary workaround banner to Power Pages', department: 'Service Desk', done: true },
      { id: 'wi-3', title: 'Coordinate emergency keepalive rollback CHG-00109', department: 'Change Mgmt', done: false },
    ],
    conversation: [
      { author: 'Event Gateway', channel: 'Webhook', text: 'Auto-correlated CI-NET-GW01 alert (TLS queue > 92%).', at: '08:31' },
      { author: 'Maya Patel', channel: 'Power Pages Portal', text: 'Our clinical team cannot reach the rostering app remotely.', at: '08:36' },
      { author: 'Alex Chen', channel: 'Teams Swarm', text: 'Swarming with network lead; testing AU-Secondary failover.', at: '08:44' },
    ],
  },
  {
    id: 't-2',
    number: 'WP-001043',
    title: 'New Employee Onboarding — Jordan Blake (Remote Hybrid)',
    description: 'Standard onboarding request spawning parallel IT, HR, and Facilities work items via Automation Stream.',
    type: 'Service Request',
    impact: 'Single User',
    urgency: 'Normal',
    priority: 'P3',
    stage: 'Awaiting Approval',
    channel: 'Power Pages Portal',
    category: 'People & Access',
    subcategory: 'Onboarding',
    assignedTo: 'Priya Nair',
    businessUnit: 'Harbour Logistics (BU-02)',
    caller: 'Samira Haddad',
    callerEmail: 'samira@harbour.example',
    serviceId: 'svc-m365',
    primaryCiId: 'ci-id-01',
    slaRemainingMins: 820,
    slaTargetMins: 1440,
    slaStatus: 'In Progress',
    sentiment: 'Positive',
    aiSummary: 'Onboarding Automation Stream at Step 4/8 (waiting on External Manager Approval in Power Pages).',
    resolutionNotes: '',
    answers: { start_date: '2026-12-15', role_type: 'Remote', shipping_address: '42 Wharf St, Brisbane QLD', needs_vpn: 'Yes' },
    workItems: [
      { id: 'wi-4', title: 'Provision Entra ID account and M365 licence', department: 'Identity', done: true },
      { id: 'wi-5', title: 'Enroll Surface Laptop 7 in Intune Autopilot', department: 'Endpoint Ops', done: false },
      { id: 'wi-6', title: 'Ship hardware to Brisbane remote address', department: 'Logistics', done: false },
    ],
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
    impact: 'Team / Group',
    urgency: 'High',
    priority: 'P2',
    stage: 'Triaged',
    channel: 'Outlook Add-in',
    category: 'Business Applications',
    subcategory: 'Finance ERP',
    assignedTo: 'Alex Chen',
    businessUnit: 'Northside Health (BU-01)',
    caller: 'Liam O’Connor',
    callerEmail: 'liam.oconnor@northside.example',
    serviceId: 'svc-erp',
    primaryCiId: 'ci-db-01',
    slaRemainingMins: 185,
    slaTargetMins: 480,
    slaStatus: 'In Progress',
    sentiment: 'Neutral',
    aiSummary: 'Submitted via Outlook Add-in. Linked to CI-SQL-ERP01; index maintenance change CHG-00110 scheduled.',
    resolutionNotes: '',
    answers: { module: 'General Ledger', batchSize: '120,000 rows' },
    workItems: [
      { id: 'wi-7', title: 'Capture slow query plan from CI-SQL-ERP01', department: 'Database Ops', done: true },
    ],
    conversation: [
      { author: 'Liam O’Connor', channel: 'Outlook Add-in', text: 'Attached execution log from this morning’s export.', at: '10:02' },
    ],
  },
  {
    id: 't-4',
    number: 'WP-001045',
    title: '[Defender Exposure] High risk detected on BNE-LT-0194 (AST-001489)',
    description: 'Microsoft Defender for Endpoint discovery sync detected 2 unpatched critical CVEs and Intune Non-Compliant status.',
    type: 'Security Event',
    impact: 'Single User',
    urgency: 'High',
    priority: 'P2',
    stage: 'New',
    channel: 'Event Gateway',
    category: 'Endpoint Security',
    subcategory: 'Defender Vulnerability',
    assignedTo: 'Unassigned',
    businessUnit: 'Harbour Logistics (BU-02)',
    caller: 'Microsoft Defender Sync',
    callerEmail: 'discovery@waypost.local',
    serviceId: 'svc-endpt',
    primaryCiId: 'ci-endpt-01',
    slaRemainingMins: 310,
    slaTargetMins: 480,
    slaStatus: 'In Progress',
    sentiment: 'Neutral',
    aiSummary: 'Auto-opened by wp-discovery-defender-sync. Asset AST-001489 requires Windows cumulative patch via Intune remediation.',
    resolutionNotes: '',
    answers: { assetTag: 'AST-001489', defenderExposure: 'High', intuneCompliance: 'Non-Compliant' },
    workItems: [
      { id: 'wi-8', title: 'Trigger Intune expedited quality update ring', department: 'Endpoint Ops', done: false },
    ],
    conversation: [
      { author: 'Defender Sync Flow', channel: 'Power Automate', text: 'Asset AST-001489 exposure shifted Low → High; non-compliant in Intune.', at: '10:42' },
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
    workaround: 'Switch VPN profile to “AU-Secondary (Melbourne)” in the client tray menu while patch rolls out.',
    isKnownError: true,
    publishOnPortal: true,
    linkedIncidents: 7,
  },
  {
    id: 'prb-2',
    number: 'PRB-00019',
    title: 'MFA push prompt delayed on legacy mobile OS builds',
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
      { step: 'Snapshot current gateway config to Dataverse CI Audit', owner: 'Network Lead', done: true },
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
      { step: 'Confirm point-in-time backup on CI-SQL-ERP01', owner: 'DBA', done: true },
      { step: 'Execute online index rebuild via Automation Runbook', owner: 'DBA', done: false },
      { step: 'Validate ledger export finishes under 12 seconds', owner: 'Finance App Owner', done: false },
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
    summary: 'Open the VPN client menu, choose AU-Secondary (Melbourne), and reconnect to bypass the Sydney TLS timeout.',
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
    source: 'azure-monitor-au-east',
    severity: 'Critical',
    summary: 'Sydney VPN Gateway TLS queue depth > 92% for 5m',
    ciId: 'ci-gw-01',
    serviceId: 'svc-vpn',
    at: '08:31 AEDT',
    ticketNumber: 'WP-001042',
  },
  {
    id: 'ev-2',
    source: 'microsoft-defender-endpoint',
    severity: 'Error',
    summary: 'High exposure level detected on BNE-LT-0194 (2 critical CVEs unpatched)',
    ciId: 'ci-endpt-01',
    serviceId: 'svc-endpt',
    at: '10:42 AEDT',
    ticketNumber: 'WP-001045',
  },
  {
    id: 'ev-3',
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
