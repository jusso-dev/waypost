# Waypost

**Open-source IT Service Management (ITSM) built natively on Dynamics 365, Dataverse, Power Pages, and Power Automate.**

[![CI](https://github.com/jusso-dev/waypost/actions/workflows/ci.yml/badge.svg)](https://github.com/jusso-dev/waypost/actions/workflows/ci.yml)
[![Hosted Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0ea5e9)](https://jusso-dev.github.io/waypost/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)

> **Enterprise Product Website & Release Downloads:** [https://jusso-dev.github.io/waypost/](https://jusso-dev.github.io/waypost/)
> Explore the 4-layer Microsoft-native architecture, inspect all 28 Dataverse tables and 15 Power Automate flows, review Intune & Defender CMDB discovery and legacy ITSM migration tooling, and download ready-to-import solution archives.

---

## Why Waypost?

Organisations invested in Microsoft 365 and Dynamics 365 deserve full-featured, tenant-resident IT Service Management without seat minimums, opaque add-on fees, or black-box hosting:

- **100% Tenant-Resident Data** — Runs entirely inside your own Dataverse environment (including regional data residency such as Australia East / Australia Southeast). No external SaaS database holds your tickets, CIs, or customer records.
- **No Seat Minimums, MIT Licensed** — Deploy for a 2-person service desk, a multi-tenant MSP using Business Units, or an enterprise IT department.
- **Built on First-Party Platform Primitives** — Model-Driven Power App on Dataverse (reusing native `account`, `contact`, `team`, `businessunit`, and `email` tables), Power Pages Enhanced Data Model portal, Power Automate Cloud Flows, PCF Productivity Side Panes, Power BI TMDL semantic model, Outlook Add-in, and Copilot Studio agent blueprint.
- **Zero Configuration Sprawl** — Single guided setup checklist, declarative JSON/YAML artefacts, and layered solution architecture so your customisations stay cleanly isolated across upgrades.

---

## Feature Coverage

| Domain | Capabilities | Platform Component |
|---|---|---|
| **Incident Management** | Email, portal, phone, chat, and event intake; Impact × Urgency priority matrix; auto-routing; SLA countdown clocks; escalation; parent/child linking | Dataverse + Model-Driven App + Power Automate |
| **Service Request Fulfilment** | Service request catalogue, dynamic conditional question schemas, child fulfilment work items across IT/HR/Finance, touchless workflows | Dataverse + Power Pages + Automation Streams |
| **Problem & Known Error DB** | Root cause analysis, workarounds, Known Error publication to portal for ticket deflection, linked incidents and related changes | Dataverse + Power Pages |
| **Change & Release Management** | Standard, Normal, and Emergency changes; Business Process Flow; Change Calendar & Kanban board; conditional Impact Assessment question sets; template-driven deployment Work Plans; Change Notices | Dataverse + Business Process Flows + Power BI |
| **Advanced Multi-Step Approvals** | Parallel, serial, and pre-conditional chains (`First to Respond`, `Everyone Must Approve`, `Majority`), master approval view, Teams & Email actionable approvals, plus external contact portal approvals | Dataverse + Power Automate + Power Pages + Teams |
| **Knowledge-Centred Service (KCS)** | Audience-targeted articles, review/expiry dates, usefulness voting, Research Center unified search, AI draft-from-ticket with mandatory human approval | Dataverse + Power Pages + Power Automate |
| **CMDB, Asset Register & Microsoft Discovery** | Hardware & Software Asset Register (`wp_asset`), 360° CMDB CIs & visual Service Dependency Topology, automated before/after CI drift audit, and native Power Automate discovery from **Microsoft Intune**, **Microsoft Defender for Endpoint**, **Microsoft Entra ID**, and **Azure Resource Graph** | Dataverse + Power Automate + Managed Identity |
| **ITSM Migration Studio & Importer** | Open-standard CSV/JSON migration CLI (`scripts/migrate-itsm.mjs`) and interactive field-mapping studio (`wp_migrationjob`) to migrate Incidents, Requests, Knowledge, CIs, and Assets from legacy ITSM or issue-tracking service desks | Node.js CLI + Dataverse Web API |
| **Agreements, SLAs & Time Capture** | Customer agreements & entitlements, business hours & holiday calendars, per-customer/CI/ticket-type SLAs, live stopwatch & activity time logging, approval before billing, automatic entitlement burn | Dataverse + PCF Control + Power Automate |
| **Long-Running Automation Streams** | Dataverse-backed codeless orchestration supporting 50+ step multi-month processes (delays, manual steps, parallel/serial branches, runbook/script webhooks) beyond standard 30-day flow limits | Dataverse + Power Automate |
| **Recurring Procedures** | Scheduled recurring creation of Incidents, Service Requests, or Standard Changes from Dataverse schedules | Dataverse + Power Automate |
| **Productivity Side Panes** | 8 configurable panes inside every ticket: Ticket Brief (summary + sentiment), Activities & Stopwatch, Conversation, Contacts & Entitlement, Guidance & Research Center, Conditional Answers, Impacted Services & CIs, and Correlated Events | PCF Controls + Model-Driven App |
| **Self-Service Portal** | Modern, responsive, brandable customer portal: search-first knowledge base, real-time ticket deflection, conditional request forms, ticket tracking, announcements, known issues, external approvals, CSAT surveys, Entra ID / External ID auth | Power Pages (Enhanced Data Model) |
| **Event & Availability Gateways** | Standards-based webhook event ingestor with alert deduplication, CMDB impact traversal, auto-incident creation, and service availability KPIs | Power Automate + Dataverse |
| **Work Item & Collaboration Sync** | Generic bi-directional REST/Webhook issue tracker sync, Outlook Add-in for one-click ticket capture, Microsoft Teams swarming chats, Copilot Studio Self-Service AI Agent blueprint | Power Automate + Outlook Add-in + Copilot Studio |
| **Power BI Analytics** | Direct-to-Dataverse semantic model (no separate data warehouse): Service Desk Workload, SLA Compliance, Change Success Rate, Availability, Root Cause, and Entitlement Burn | Power BI (PBIP / TMDL) |
| **Multi-Tenant & Security Roles** | Six least-privilege Dataverse security roles + Business Unit compartmentalisation for multi-customer MSP or multi-department operations | Dataverse Security Roles & Business Units |

---

## Repository Structure

```text
waypost/
├── solution/                  # Unpacked Dataverse / Dynamics 365 solution source
│   └── src/
│       ├── Other/             # Solution.xml, Customizations.xml, Relationships.xml
│       ├── Entities/          # 28 Dataverse custom tables (wp_* schema)
│       ├── OptionSets/        # 26 global choice definitions
│       ├── BusinessProcessFlows/ # Incident, Change, and Problem BPFs
│       ├── AppModules/        # Dynamics 365 / Model-Driven App sitemap & definition
│       ├── Roles/             # 6 least-privilege Dataverse security roles
│       └── Workflows/         # 15 Power Automate Cloud Flow definitions (incl. Intune, Defender, Entra)
├── power-pages/
│   └── waypost-portal/        # Complete PAC-CLI deployable Power Pages site (Liquid + FetchXML)
├── pcf-controls/
│   └── TicketProductivityPane/ # TypeScript PCF side-pane control (8 ticket panes)
├── outlook-addin/             # Standards-based Outlook add-in manifest & taskpane
├── copilot-studio/            # Declarative Copilot Studio & Teams AI agent blueprint
├── power-bi/                  # Power BI Project (PBIP / TMDL) connecting directly to Dataverse
├── web/                       # Hosted interactive sandbox, live portal preview & docs (GitHub Pages)
├── scripts/                   # Solution validator, packager, PAC deploy scripts & sample seeder
└── docs/                      # Architecture, Data Residency, Multi-Tenancy & Setup Guide
```

---

## Quick Start

### 1. Try the Hosted Sandbox Immediately
Open **[https://jusso-dev.github.io/waypost/](https://jusso-dev.github.io/waypost/)** to explore the Agent Workspace, Power Pages Self-Service Portal, Automation Streams, CMDB Impact Graph, and Power BI dashboards with realistic pre-loaded sample data.

### 2. Deploy to Your Dataverse / Dynamics 365 Environment

**Prerequisites:**
- A Power Platform / Dynamics 365 Dataverse environment (supports any geo, including Australia East / Southeast)
- [Power Platform CLI (`pac`)](https://learn.microsoft.com/en-us/power-platform/developer/cli/introduction)
- Node.js 20+

```bash
# 1. Clone the repository
git clone https://github.com/jusso-dev/waypost.git
cd waypost

# 2. Validate and package the Dataverse solution & Power Pages portal
npm run validate
npm run pack

# 3. Authenticate to your target Dataverse environment
pac auth create --environment https://<your-org>.crm6.dynamics.com

# 4. Run the automated deployment script (imports solution, uploads portal, seeds starter data)
./scripts/deploy.sh --env https://<your-org>.crm6.dynamics.com --seed-sample-data
```

PowerShell users on Windows can run `./scripts/deploy.ps1 -EnvironmentUrl https://<your-org>.crm6.dynamics.com -SeedSampleData`.

Or download pre-packaged `.zip` archives directly from **[GitHub Releases](https://github.com/jusso-dev/waypost/releases)** and import via `make.powerapps.com` → **Solutions** → **Import solution**.

---

## Architecture Overview

```mermaid
flowchart TB
    subgraph Channels["Intake & Self-Service Channels"]
        PP["Power Pages Portal\n(Entra ID / External ID)"]
        Teams["Microsoft Teams &\nCopilot Studio Agent"]
        Outlook["Outlook Add-in &\nInbound Email"]
        Events["Monitoring & Webhook\nEvent Gateways"]
    end

    subgraph Automation["Power Automate & Orchestration"]
        Flows["12 Core Cloud Flows\n(Email, SLA, Approvals, Events, AI, Sync)"]
        Streams["Automation Streams Engine\n(Long-Running Multi-Step Processes)"]
    end

    subgraph Core["Microsoft Dataverse (Tenant-Resident)"]
        Tables["25 Waypost Tables (wp_*)\n+ Native Account, Contact, Team, BU"]
        Roles["6 Security Roles &\nBusiness Unit Isolation"]
        BPF["Business Process Flows\n(Incident, Change, Problem)"]
    end

    subgraph Experience["Agent & Analytics Experience"]
        MDA["Dynamics 365 / Model-Driven App\n+ 8 PCF Productivity Side Panes"]
        PBI["Power BI Direct-to-Dataverse\nSemantic Model & Dashboards"]
    end

    PP --> Core
    Teams --> Flows
    Outlook --> Flows
    Events --> Flows
    Flows <--> Core
    Streams <--> Core
    Core --> MDA
    Core --> PBI
```

---

## Documentation

- [Architecture & Data Model](docs/ARCHITECTURE.md)
- [Guided Deployment & Setup Checklist](docs/DEPLOYMENT.md)
- [Regional Data Residency & Governance](docs/DATA-RESIDENCY.md)
- [Multi-Tenant & MSP Business Unit Guide](docs/MULTI-TENANCY.md)
- [Webhook & Gateway Contracts](docs/GATEWAYS.md)

---

## Contributing & License

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
Licensed under the **MIT License** — see [LICENSE](LICENSE).
