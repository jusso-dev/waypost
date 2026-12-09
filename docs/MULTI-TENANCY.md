# Multi-Tenant & Managed Service Provider (MSP) Guide

Waypost supports both single-organisation IT departments and multi-customer MSPs inside a single Dataverse environment using native **Dataverse Business Units**.

## Compartmentalisation Model

1. **Root Business Unit:** Holds shared Service Catalogue templates, global SLA definitions, and `Waypost System Administrator` staff.
2. **One Child Business Unit per Customer (or Department):**
   - Assign customer-scoped records (`wp_ticket`, `wp_configurationitem`, `wp_agreement`, `wp_timeentry`) to the customer's Business Unit or team.
   - Assign agents `Waypost Service Desk Agent` (Local Business Unit scope) for strict customer isolation, or `Waypost Service Desk Manager` (Deep scope) for cross-customer oversight.
3. **Per-Customer Agreements & SLAs:**
   - Create an `account` + `wp_agreement` record per customer with their specific `wp_slapolicy`, `wp_businesshours`, and `wp_entitledhours`.
   - Time captured via the Stopwatch pane automatically deducts approved billable hours from that customer's active agreement.
4. **Power Pages Portal Isolation:**
   - Table Permissions enforce Contact-scope (`wp_callerid = current user`) and Account-scope boundaries so customer contacts can never read tickets, approvals, or CIs belonging to another organisation.
   - Note that external customer users authenticating to a shared Power Pages site count against the host tenant's Power Pages authenticated-user capacity.
