# ITSM Migration & Microsoft-Native Asset / CMDB Discovery

## 1. Migrating from Legacy ITSM & Service Desk Tools

Waypost ships an open-standard migration pipeline (`scripts/migrate-itsm.mjs` + the `wp_migrationjob` ledger) that maps CSV and JSON exports from enterprise ITSM tables and issue-tracking service desks directly into Dataverse (`wp_ticket`, `wp_problem`, `wp_changerequest`, `wp_configurationitem`, `wp_asset`, `wp_knowledgearticle`).

### Supported Automatic Field Mapping
| Legacy Column Aliases | Waypost Dataverse Column |
|---|---|
| `number`, `ticket_number`, `issue_key`, `key` | `wp_ticketnumber` (preserved in migration notes) |
| `short_description`, `summary`, `title`, `subject` | `wp_title` |
| `description`, `details`, `body` | `wp_description` |
| `priority`, `severity` (`1–4`, `P1–P4`, `Critical–Low`, `Highest–Lowest`) | `wp_priority` |
| `state`, `status`, `stage` (`New`, `In Progress`, `On Hold`, `Resolved`, `Closed`) | `wp_ticketstatus` |
| `cmdb_ci`, `configuration_item`, `asset_tag` | `wp_primaryciid` |
| `caller_id`, `reporter`, `requester_email` | `wp_callerid` |

```bash
# Dry-run validation against an exported CSV or JSON file
node scripts/migrate-itsm.mjs --input ./legacy-incidents.csv --dry-run

# Generate Dataverse Web API import batch
node scripts/migrate-itsm.mjs --input ./legacy-incidents.csv --out ./dataverse-import.json
```

## 2. Microsoft-Native Asset Register & CMDB Discovery

Waypost discovers endpoints, security risk posture, identities, and cloud resources directly from your Microsoft tenant via Managed Identity Power Automate flows — no third-party discovery agent required:

- **Microsoft Intune (`wp-discovery-intune-sync.json`):** Polls `GET /v1.0/deviceManagement/managedDevices` every 4 hours, upserts hardware assets into `wp_asset` and `wp_configurationitem`, tracks OS builds, serial numbers, assigned users, and compliance state.
- **Microsoft Defender for Endpoint (`wp-discovery-defender-sync.json`):** Polls `GET /api/machines` every 2 hours, enriches `wp_asset` with Defender Device IDs and Exposure Levels, and automatically opens high-priority Security Event tickets for exposed endpoints.
- **Microsoft Entra ID & Azure Resource Graph (`wp-discovery-entra-and-azure.json`):** Discovers cloud infrastructure CIs (VMs, SQL databases, VPN gateways, App Services) and directory identities into `wp_configurationitem`, recording every attribute change in `wp_ciauditlog`.
