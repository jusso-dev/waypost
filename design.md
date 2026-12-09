# Design — Waypost Enterprise ITSM Product Website & Portal

A locked Hallmark design system (`modern-minimal` · **Cobalt Enterprise**) shared across the public Waypost product website (`web/`), Power Pages self-service portal (`power-pages/waypost-portal/`), and Outlook add-in (`outlook-addin/`).

## Macrostructure & Page Rhythm
- **Navigation (`N1b`):** Sticky flush hairline bar — geometric Waypost mark + 5 enterprise destinations + GitHub + primary Cobalt CTA + responsive mobile drawer.
- **Hero (`H2 Split Diptych`, 7/5):** Commanding roman Space Grotesk display headline left, verified engineering proof counts (`28 Dataverse tables · 15 Power Automate flows · 6 Security roles · $0 seat floor`), and a 4-layer Microsoft-native architectural blueprint right.
- **Executive Pillars:** Asymmetric 12-column grid (`7/5` + `5/7`) — zero generic 3-equal-icon-tile grids.
- **6-Suite Interactive Capability Explorer:** Clean left selector + right capability panel covering Service Desk, Change/Problem/Approvals, CMDB/Assets/Microsoft Discovery, Power Pages Portal, Long-Running Automation/SLAs, and Opt-In AI/Power BI/Gateways.
- **Dark Maritime-Slate Showcase Band (`light -> dark -> light`):** Zero-agent Microsoft Discovery (Intune, Defender for Endpoint, Entra ID, Azure Resource Graph) + Legacy ITSM Migration auto-mapper and copyable CLI.
- **Transparent Licensing Spec Sheet + Direct `.zip` Downloads + Expandable 28-Table / 15-Flow Technical Reference + Architecture FAQ + `Ft2` Single-Line Footer.**

## Locked OKLCH Tokens & Typography
Canonical tokens live in [`tokens.css`](tokens.css):
- Paper: `oklch(98.8% 0.003 250)` · Ink: `oklch(19.0% 0.024 254)` · Accent: `oklch(46.5% 0.165 250)` · Dark Band: `oklch(18.5% 0.026 252)`
- Display: Space Grotesk (500/600/700, roman) · Body: IBM Plex Sans (400/500/600) · Mono: JetBrains Mono (400/500/600, `tabular-nums`)
