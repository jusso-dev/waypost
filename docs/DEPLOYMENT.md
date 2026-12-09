# Guided Deployment & Setup Checklist

Waypost eliminates configuration sprawl by walking through five linear steps.

## Prerequisites

- A Dataverse environment (Power Apps or Dynamics 365) in your target geo (e.g. `Australia`)
- Power Platform CLI (`pac`) installed
- Node.js 20+ (only needed if packing from source rather than using a GitHub Release `.zip`)

## Step 1 — Pack or Download the Solution

```bash
npm run validate
npm run pack
```

This generates:
- `dist/Waypost_Core_Unmanaged.zip` — Dataverse schema, Model-Driven App, BPFs, Security Roles, and 12 Power Automate flows
- `dist/Waypost_Portal_Package.zip` — Power Pages Enhanced Data Model portal bundle
- `dist/Waypost_PowerBI_Template.zip` — Power BI TMDL semantic model & report definition

## Step 2 — Import into Dataverse

```bash
pac auth create --environment https://<your-org>.crm6.dynamics.com
./scripts/deploy.sh --env https://<your-org>.crm6.dynamics.com --seed-sample-data
```

## Step 3 — Configure 4 Required Environment Variables

Open **Solutions → WaypostCore → Environment Variables** and set:
1. `wp_SupportMailbox` — Shared mailbox for Email-to-Ticket intake
2. `wp_PortalBaseUrl` — Your Power Pages custom domain (e.g. `https://support.yourdomain.org`)
3. `wp_WebhookSigningSecret` — Store in Azure Key Vault and bind as a secret environment variable
4. `wp_AiFeaturesEnabled` — Set to `yes` only after confirming your regional `wp_AiEndpointUrl`

## Step 4 — Upload the Power Pages Self-Service Portal

```bash
pac pages upload --path power-pages/waypost-portal --modelVersion 2
```

Then bind Microsoft Entra ID (internal staff) or Microsoft Entra External ID (external customer contacts) in the Power Pages Management workspace.

## Step 5 — Connect Power BI (Optional)

Open `power-bi/WaypostAnalytics.pbip` in Power BI Desktop, enter your `DataverseOrgUrl`, and publish to your Power BI workspace.
