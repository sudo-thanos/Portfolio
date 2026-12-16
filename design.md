# Design: Daniel Udechukwu portfolio

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Shape of the first page: Bento Grid (/), Index (/projects), Long Document (/resume), Corridor (/contact); app screen for /login and /dashboard
- Theme: Studio (paper, ink, one cadmium accent, crop marks, a dot-grid proof ground)
- Axes: light/roman-serif/warm · posture: restrained
- Signature: the name in Hedvig Letters Serif on its real metric guides (ascender 800, cap 700, x-height 520, descender -247); the logo is built the same way

## Tokens
`src/app/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(97.2% 0.006 215);  --color-paper-2: oklch(94% 0.009 215);  --color-paper-3: oklch(90.5% 0.011 215);
  --color-paper-hi: oklch(99% 0.004 215);
  --color-ink: oklch(16% 0.032 250);  --color-ink-2: oklch(34% 0.022 245);  --color-muted: oklch(49% 0.018 240);
  --color-rule: oklch(84% 0.010 225);
  --color-accent: oklch(68% 0.172 50);  --color-accent-ink: oklch(16% 0.032 250);  --color-focus: oklch(52% 0.15 48);
  --color-error: oklch(52% 0.19 27);  --color-success: oklch(50% 0.12 150);
  --font-display: var(--font-hedvig), "Hedvig Letters Serif", ui-serif, Georgia, serif;
  --font-body: var(--font-geist), "Geist", ui-sans-serif, system-ui, sans-serif;
  --radius-card: 3px;  --radius-pill: 3px;  --rule-hair: 1px;  --shadow-card: none;
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `tokens.css`.
Hex equivalents for places that cannot read CSS (OG image, favicon): paper #f1f7f8, ink #030e1a, ink-2 #2f3943, muted #58626a, accent #e97219.

## Controls
- Primary: accent fill, ink text, 2px radius, 48px (40px small, 32px in dashboard rows), inner hairline
- Secondary: ink outline, same radius and height
- Danger (dashboard only): error outline; solid error only on the confirm-delete button

## App screens
- Same palette and faces; Hedvig for page titles only, Geist for every label, control and figure
- Sidebar on paper-2 (8 destinations), collapses to a sheet under 60rem; current page = paper-hi with a 2px accent edge
- One container recipe (`.panel`); lists are `.records`; dialogs only for add, edit and confirm delete
- Every data region draws loading, empty, error and full

## Motion
- Character: calm; one reveal at most (the construction guides draw in); under reduced motion everything ends at once.

## Exports
`src/app/tokens.css` in this project. Tailwind, DTCG or shadcn blocks are added here on request.
