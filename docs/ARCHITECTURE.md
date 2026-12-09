# Waypost Architecture & Data Model

Waypost is built strictly on native Microsoft Power Platform and Dynamics 365 primitives so every byte of operational data stays inside your own tenant.

## Solution Layering (Upgrade-Safe Customisation)

```text
+--------------------------------------------------------+
|  Your Organisation's Customisation Layer (Unmanaged)   |  <-- Custom columns, forms, extra flows
+--------------------------------------------------------+
|  Waypost ITSM Core (wp_* prefix, Managed in Prod)      |  <-- 25 tables, 12 flows, 3 BPFs, 6 roles
+--------------------------------------------------------+
|  Microsoft Dataverse / Dynamics 365 Common Data Model  |  <-- account, contact, team, businessunit, email
+--------------------------------------------------------+
```

Keeping your customisations in a separate unmanaged solution layered above `WaypostCore` ensures future Waypost upgrades never overwrite your forms, views, or business rules.

## Core Table Groups (25 Custom Tables)

- **Service Desk & Fulfilment:** `wp_ticket`, `wp_requestoffering`, `wp_workitem`, `wp_surveyresponse`
- **Problem & Change:** `wp_problem`, `wp_changerequest`, `wp_workplan`, `wp_impactassessment`
- **Approvals & Governance:** `wp_approvalpolicy`, `wp_approvalstep`, `wp_recurringschedule`
- **Knowledge & Communications:** `wp_knowledgearticle`, `wp_announcement`
- **Services & CMDB:** `wp_service`, `wp_configurationitem`, `wp_cirelationship`, `wp_ciauditlog`
- **Agreements, SLAs & Billing:** `wp_agreement`, `wp_slapolicy`, `wp_businesshours`, `wp_timeentry`
- **Automation & Gateways:** `wp_automationstream`, `wp_automationrun`, `wp_eventalert`, `wp_externalsync`

## Why Two Automation Engines?

1. **Power Automate Cloud Flows (12 shipped flows)** handle event-driven actions, connectors (Exchange, Teams, Approvals, HTTP webhooks), and short-running automations.
2. **Dataverse Automation Streams (`wp_automationstream` + `wp_automationrun`)** persist multi-step DAG state directly in Dataverse, allowing 50+ step processes (such as employee onboarding with 60-day check-ins, manual HR/IT work items, and parallel branches) to run reliably beyond standard 30-day flow execution limits.
