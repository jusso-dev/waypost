# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in Waypost (such as a Power Pages Table Permission misconfiguration, Dataverse Security Role privilege escalation, or injection risk in a Liquid template or Cloud Flow):

- **Do not** open a public issue with exploit details.
- Use GitHub's private Security Advisory reporting feature on this repository.

## Security Design Principles

- **Zero external data residency:** All customer and operational data resides strictly inside the adopter's own Dataverse environment.
- **Least-privilege Table Permissions:** Power Pages sites enforce Contact-scoped and Account-scoped Dataverse Table Permissions by default; anonymous access is restricted strictly to explicitly published public Knowledge Articles and public Service Health summaries.
- **No hard-coded secrets:** All Power Automate flows use Dataverse Environment Variables and Connection References. Webhook ingestors validate HMAC signatures or shared tokens stored in Environment Variables / Key Vault.
