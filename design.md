# Design — Waypost

A locked design system for the Waypost hosted workbench, Power Pages self-service portal, PCF side pane, and Outlook add-in. Every surface reads from this file and `tokens.css` so the whole product reads like one engineered instrument panel.

## Genre
`modern-minimal` (Theme: **Cobalt**)

## Macrostructure family
- **Landing & Workbench host:** Workbench (`05-workbench`) paired with H2 Split Diptych (7/5) hero, one dark graphite F3 Tabular Spec Sheet band (`light -> dark -> light`), N13 Inline ⌘K Search Pill navigation, and Ft2 Inline-rule single-line footer.
- **App / Portal views:** Hairline-divided operational workspaces with zero card-in-card nesting and zero decorative enrichment.

## Theme (Cobalt — cool-light · grotesk-sans · electric-cobalt)
- `--color-paper` `oklch(98.5% 0.004 250)`
- `--color-paper-2` `oklch(96.0% 0.007 252)`
- `--color-ink` `oklch(20.0% 0.022 258)`
- `--color-ink-2` `oklch(32.0% 0.019 257)`
- `--color-rule` `oklch(88.0% 0.012 254)`
- `--color-accent` `oklch(50.0% 0.210 256)`
- `--color-accent-ink` `oklch(98.5% 0.004 250)`
- `--color-graphite` `oklch(19.0% 0.016 260)`
- `--color-focus` `oklch(48.0% 0.220 256)`

## Typography
- **Display:** Space Grotesk, weights 500/600/700, roman (`font-style: normal`), tracking `-0.03em`.
- **Body:** Geist, weights 400/500, 16px base, line-height 1.55.
- **Mono / Machine Readout:** JetBrains Mono, weights 400/500/600, `tabular-nums`, used for ticket keys, Dataverse logical names, SLA timers, CLI snippets, and `⌘K` hints.

## Spacing & Radii
- 4-point named spacing scale (`--space-3xs` through `--space-3xl`).
- Ruler-drawn 6px control radii (`--radius-md`), 10px code/dialog frames (`--radius-lg`). Hairline 1px borders carry elevation; no heavy drop shadows or glassmorphism.

## Motion & Microinteractions
- Easings: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-in: cubic-bezier(0.7, 0, 0.84, 0)`.
- Three primitives maximum: (1) subtle CTA press/lift, (2) ⌘K command-palette open/close, (3) Undo toast on reversible ticket resolution.
- Silent success on inline edits, replies, votes, and copy-to-clipboard (`Copy` → `✓ Copied`).
- Constant 1px input border across all 8 states; instant `:focus-visible` ring (never animated).
- Full `prefers-reduced-motion: reduce` support.

## CTA Voice
- Primary CTA: solid `--color-accent` with `--color-accent-ink`, 6px radius, single-line (`white-space: nowrap`), concrete verb (`Open Workbench`, `Download .zip`, `Resolve`).
- Secondary CTA: 1px `--color-rule-2` outlined button or typographic link with arrow (`→`).

## Exports

### tokens.css
Canonical source lives at [`tokens.css`](tokens.css) and is imported directly by `web/src/styles.css`.

### Tailwind v4 `@theme`
```css
@theme {
  --color-paper: oklch(98.5% 0.004 250);
  --color-paper-2: oklch(96.0% 0.007 252);
  --color-ink: oklch(20.0% 0.022 258);
  --color-ink-2: oklch(32.0% 0.019 257);
  --color-rule: oklch(88.0% 0.012 254);
  --color-accent: oklch(50.0% 0.210 256);
  --color-graphite: oklch(19.0% 0.016 260);
  --font-display: "Space Grotesk", ui-sans-serif, sans-serif;
  --font-body: "Geist", ui-sans-serif, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --spacing-md: 1.5rem;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}
```

### DTCG `tokens.json`
```json
{
  "color": {
    "paper": { "$value": "oklch(98.5% 0.004 250)", "$type": "color" },
    "ink": { "$value": "oklch(20.0% 0.022 258)", "$type": "color" },
    "accent": { "$value": "oklch(50.0% 0.210 256)", "$type": "color" },
    "graphite": { "$value": "oklch(19.0% 0.016 260)", "$type": "color" }
  },
  "font": {
    "display": { "$value": "Space Grotesk", "$type": "fontFamily" },
    "body": { "$value": "Geist", "$type": "fontFamily" },
    "mono": { "$value": "JetBrains Mono", "$type": "fontFamily" }
  },
  "space": {
    "md": { "$value": "1.5rem", "$type": "dimension" }
  }
}
```

### shadcn/ui CSS variables
```css
:root {
  --background: 98.5% 0.004 250;
  --foreground: 20.0% 0.022 258;
  --primary: 50.0% 0.210 256;
  --primary-foreground: 98.5% 0.004 250;
  --muted: 96.0% 0.007 252;
  --muted-foreground: 46.0% 0.016 256;
  --border: 88.0% 0.012 254;
  --input: 76.0% 0.016 255;
  --ring: 48.0% 0.220 256;
  --radius: 6px;
}
```
