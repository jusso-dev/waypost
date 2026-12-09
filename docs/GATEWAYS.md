# Open Webhook & Gateway Contracts

Waypost replaces proprietary, vendor-locked connectors with clean JSON over HTTPS webhooks backed by Power Automate and Microsoft Graph.

## 1. Event & Availability Gateway (`wp-event-webhook-ingestor`)

Send any monitoring alert (cloud monitors, open-source metrics/alertmanagers, or infrastructure probes) via HTTP `POST`:

```json
{
  "source": "cloud-monitor-au-east",
  "dedupeKey": "db-prod-01:high-cpu:2026-12-09",
  "severity": "critical",
  "summary": "Primary SQL Cluster CPU sustained > 95% for 10m",
  "ciAssetTag": "CI-DB-PROD-01",
  "details": {
    "metric": "cpu_percent",
    "value": 97.4,
    "region": "australiaeast"
  }
}
```

Waypost automatically deduplicates alerts, traverses `wp_cirelationship` to find impacted Business Services, updates `wp_service.wp_healthstatus`, and creates a linked P1/P2 `wp_ticket`.

## 2. Bi-Directional Engineering Issue Sync (`wp-external-issue-sync`)

Outbound payload sent when a `wp_externalsync` record changes:

```json
{
  "externalKey": "ENG-4821",
  "externalStatus": "In Review",
  "ticketId": "00000000-0000-0000-0000-000000000000",
  "changeRequestId": null,
  "syncedAt": "2026-12-09T11:30:00Z"
}
```

## 3. Discovery & Automation Runbooks

- **Directory & Endpoint Discovery:** Use Microsoft Graph scheduled Power Automate flows or Azure Automation PowerShell runbooks to upsert `contact` and `wp_configurationitem` records; `wp-cmdb-ci-change-tracker` automatically logs before/after attribute snapshots in `wp_ciauditlog`.
- **Runbook Execution:** Automation Stream steps of type `RunbookWebhook` POST step context to `wp_RunbookWebhookUrl` for automated provisioning, group membership updates, or self-healing scripts.
