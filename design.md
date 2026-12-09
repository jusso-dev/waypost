# Design — Waypost Enterprise ITSM Workspace

A locked design system for Waypost across its hosted Dynamics 365 workspace, Power Pages self-service portal, PCF productivity side pane, and Outlook add-in.

## Visual Philosophy
Waypost is designed as an operational enterprise Service Management workspace — never a marketing landing page. Users land immediately inside a full-viewport application shell with:
1. A compact `48px` deep maritime-slate global header bar (`⌘K` global search, `+ New Ticket`, environment indicator, alerts bell, agent identity).
2. A persistent collapsible `232px` left operational navigation rail grouped by ITSM domain (*Service Operations*, *Configuration & Assets*, *Channels & Platform*, *Administration*).
3. A multi-tab workspace bar supporting concurrent open records (`WP-001042`, `CHG-00109`) alongside Operations Home.
4. Enterprise record forms featuring chevron Business Process Flow stage bars, 2-column editable Dataverse field grids, related-list tabs, and a docked right Agent Assist / Productivity side rail.

## Locked OKLCH Palette
All colours are declared exclusively in [`tokens.css`](tokens.css):
- **App Shell Chrome:** `--color-chrome: oklch(22.0% 0.032 250)` with `--color-chrome-signal: oklch(72.0% 0.125 210)`
- **Canvas & Surfaces:** `--color-canvas: oklch(96.4% 0.006 248)` and `--color-paper: oklch(99.2% 0.002 250)` with `1px` `--color-rule` hairlines
- **Primary Action:** `--color-accent: oklch(45.5% 0.135 236)` with `--color-accent-ink: oklch(98.5% 0.003 248)`
- **Status Pairs:** High-contrast semantic pairs (`--color-ok`, `--color-warn`, `--color-danger`, `--color-info`) always paired with text labels or icons.

## Typography
- **Display / KPIs:** Space Grotesk (600/700, roman)
- **Body / Enterprise UI:** IBM Plex Sans (400/500/600, `13px–14px` operational density)
- **Machine Readouts / IDs / Timers:** JetBrains Mono (400/500/600, `tabular-nums`)

## Interaction & Accessibility Discipline
- Constant `1px` input borders across every state with instant `:focus-visible` outlines.
- Single-line clickable affordances (`white-space: nowrap`), `44px` coarse-pointer touch targets, and responsive off-canvas navigation below `64rem`.
- Silent success on inline edits; Undo toast for reversible ticket resolution.
- Strict `prefers-reduced-motion: reduce` support.
