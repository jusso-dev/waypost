# Contributing to Waypost

Thank you for contributing to Waypost!

## Guidelines

1. **Keep Waypost vendor-neutral** — integrations should use open protocols (webhooks, REST, OpenTelemetry-style JSON payloads, Microsoft Graph) and native Power Platform primitives rather than proprietary vendor lock-in.
2. **Validate before opening a pull request:**
   ```bash
   npm run check
   ```
   This runs:
   - Dataverse solution XML & Power Automate JSON schema validation
   - Power Pages Liquid/YAML manifest validation
   - PCF control TypeScript checks
   - Hosted demo web app build
   - Clean-copy audit
3. **Dataverse naming conventions:**
   - Publisher prefix: `wp_`
   - Table logical names: singular lowercase (`wp_ticket`, `wp_changerequest`, `wp_configurationitem`)
   - Power Automate flows: `wp-<domain>-<purpose>.json`
   - Keep customisations additive and cleanly structured so downstream adopters can layer their own unmanaged solutions above Waypost.

## Reporting Issues

Open a GitHub issue with reproduction steps, your Dataverse environment region/version, and any `pac` CLI output (redacting tenant URLs and secrets).
